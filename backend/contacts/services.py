import csv
import hashlib
import io
import json

from django.db import transaction
from rest_framework.exceptions import ValidationError

from accounts.models import Organization
from recipient_control.models import Suppression

from .models import Company, Contact, ImportBatch, OutboundBlock, RecipientIdentity
from .serializers import ContactInput


def describe(contact):
    extra = {}
    if hasattr(contact, "opt_out_at"):
        block = getattr(contact.identity, "outboundblock", None)
        extra["restrictions"] = []
        if block and block.active:
            extra["restrictions"].append(
                {"scope": "all", "source": block.reason, "at": block.updated_at}
            )
        if contact.opt_out_at:
            extra["restrictions"].append(
                {"scope": "marketing", "source": contact.opt_out_source, "at": contact.opt_out_at}
            )
    return {
        **extra,
        "id": contact.pk,
        "email": contact.identity.email,
        "name": contact.name,
        "company": contact.company,
        "company_id": contact.company_record_id,
        "revision": contact.revision,
        "language": contact.language,
        "tags": contact.tags,
        "custom": contact.custom,
        "state": contact.state,
        "outbound_blocked": bool(block and block.active)
        if extra
        else OutboundBlock.objects.filter(identity_id=contact.pk, active=True).exists(),
        "suppressed": contact.suppressed
        if hasattr(contact, "suppressed")
        else Suppression.objects.filter(recipient_key=contact.pk).exists(),
    }


def company_reference(data):
    if "company" in data:
        name = data["company"].strip()
        company = (
            Company.objects.get_or_create(name_key=name.casefold(), defaults={"name": name})[0]
            if name
            else None
        )
        data["company_record"] = company
        data["company"] = company.name if company else ""
    return data


def save_contact(data, duplicate_policy="skip"):
    data = dict(data)
    email = data.pop("email")
    identity, _ = RecipientIdentity.objects.get_or_create(email=email)
    contact = Contact.objects.filter(pk=identity.pk).first()
    if contact:
        if duplicate_policy == "skip":
            return contact, "skipped"
        # Import cannot silently restore trashed/archived records.
        data.pop("state", None)
        # Old staged batches also contain serializer defaults for unmapped fields.
        data.pop("tags", None)
        data.pop("custom", None)
        if duplicate_policy == "merge":
            data = {k: v for k, v in data.items() if v and not getattr(contact, k)}
        if not data or all(getattr(contact, k) == v for k, v in data.items()):
            return contact, "skipped"
        company_reference(data)
        for key, value in data.items():
            setattr(contact, key, value)
        contact.revision += 1
        contact.save()
        return contact, "updated"
    return Contact.objects.create(identity=identity, **company_reference(data)), "created"


def parse_import(data):
    reader = csv.DictReader(io.StringIO(data["csv"].lstrip("\ufeff")), strict=True)
    headers = reader.fieldnames or []
    if len(headers) != len(set(headers)) or not headers:
        raise ValidationError("Unique CSV headers are required")
    mapping = data["mapping"] or {
        key: key for key in ["email", "name", "company", "language"] if key in headers
    }
    if (
        "email" not in mapping
        or set(mapping) - {"email", "name", "company", "language"}
        or any(v not in headers for v in mapping.values())
    ):
        raise ValidationError("Map email and supported contact fields to CSV columns")
    rows = []
    errors = []
    seen = set()
    try:
        parsed_rows = list(reader)
    except csv.Error:
        raise ValidationError("Malformed CSV or oversized field") from None
    for number, row in enumerate(parsed_rows, start=2):
        if number > 1001:
            raise ValidationError("At most 1000 rows per batch")
        if None in row or any(value is None for value in row.values()):
            errors.append({"row": number, "fields": {"csv": ["Column count mismatch"]}})
            continue
        serializer = ContactInput(data={key: row[source] for key, source in mapping.items()})
        if not serializer.is_valid():
            errors.append({"row": number, "fields": serializer.errors})
            continue
        value = {k: serializer.validated_data[k] for k in mapping}
        if value["email"] in seen:
            errors.append({"row": number, "fields": {"email": ["Duplicate within this file"]}})
            continue
        seen.add(value["email"])
        rows.append(value)
    return rows, errors


def apply_import(data):
    if "request_key" not in data:
        raise ValidationError("request_key is required to apply an import")
    digest = hashlib.sha256(
        json.dumps(
            {key: value for key, value in data.items() if key != "request_key"}, sort_keys=True
        ).encode()
    ).hexdigest()
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        previous = ImportBatch.objects.filter(request_key=data["request_key"]).first()
        if previous:
            if previous.payload_digest != digest:
                raise ValidationError("Idempotency key already used for a different import")
            return previous.result
        rows, errors = parse_import(data)
        if errors:
            raise ValidationError({"rows": errors})
        result = {"created": 0, "updated": 0, "skipped": 0}
        for row in rows:
            _, action = save_contact(row, data["duplicate_policy"])
            result[action] += 1
        ImportBatch.objects.create(
            request_key=data["request_key"], payload_digest=digest, result=result
        )
        return result


def export_csv(contacts):
    stream = io.StringIO()
    writer = csv.writer(stream)
    writer.writerow(["email", "name", "company", "language", "state", "suppressed"])
    for contact in contacts:
        row = describe(contact)
        values = []
        for key in ["email", "name", "company", "language", "state", "suppressed"]:
            text = str(row[key])
            if text.lstrip().startswith(("=", "+", "-", "@")) or text.startswith(
                ("\t", "\r", "\n")
            ):
                text = "'" + text
            values.append(text)
        writer.writerow(values)
    return stream.getvalue()
