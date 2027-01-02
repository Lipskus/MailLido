from django.db import transaction
from django.db.models import Exists, OuterRef, Q, Subquery
from django.db.models.deletion import ProtectedError
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.permissions import (
    lock_writer,
    membership_for,
    require_export,
    require_workspace_admin,
)
from accounts.security import audit
from recipient_control.models import Suppression

from .models import Contact, CustomField, Segment
from .serializers import (
    LANGUAGES,
    ContactEdit,
    ContactInput,
    ContactOutput,
    CustomFieldInput,
    ImportInput,
)
from .services import (
    apply_import,
    company_reference,
    describe,
    export_csv,
    parse_import,
    save_contact,
)


def writable(request):
    member = membership_for(request.user)
    if member.role == "viewer":
        raise PermissionDenied("Read-only role")
    return member


def filtered(request, *, phrase=None):
    state = request.query_params.get("state", "active")
    if state not in {"active", "archived", "trash"}:
        raise ValidationError("Invalid state")
    query = (
        Contact.objects.select_related("identity")
        .filter(state=state)
        .annotate(suppressed=Exists(Suppression.objects.filter(recipient_key=OuterRef("pk"))))
    )
    if request.query_params.get("excluded") == "1":
        suppression = Suppression.objects.filter(recipient_key=OuterRef("pk"))
        query = query.select_related("identity__outboundblock").annotate(
            opt_out_at=Subquery(suppression.values("created_at")[:1]),
            opt_out_source=Subquery(suppression.values("source")[:1]),
        )
        scopes = {
            "": Q(suppressed=True) | Q(identity__outboundblock__active=True),
            "marketing": Q(suppressed=True),
            "all": Q(identity__outboundblock__active=True),
        }
        scope = request.query_params.get("scope", "")
        if scope not in scopes:
            raise ValidationError("Unknown exclusion scope")
        query = query.filter(scopes[scope])
    if language := request.query_params.get("language"):
        query = query.filter(language=language)
    tag = request.query_params.get("tag")
    if segment_id := request.query_params.get("segment"):
        segment = get_object_or_404(Segment, pk=serializers.UUIDField().run_validation(segment_id))
        if segment.manual:
            query = query.filter(manual_groups=segment)
        if segment.language:
            query = query.filter(language=segment.language)
        if segment.company:
            query = query.filter(company__icontains=segment.company)
        if tag and segment.tag and tag != segment.tag:
            query = query.none()
        tag = segment.tag or tag
    if tag:
        # Portable JSON membership for the bounded current page is not sufficient.
        # PostgreSQL and SQLite both support exact element lookup through JSON containment only on PostgreSQL.
        from django.db import connection

        if connection.vendor == "postgresql":
            query = query.filter(tags__contains=[tag])
        else:
            query = query.filter(
                pk__in=[c.pk for c in query.only("identity_id", "tags") if tag in c.tags]
            )
    if company := request.query_params.get("company"):
        import uuid

        try:
            identifier = uuid.UUID(company)
        except ValueError:
            raise ValidationError("Invalid company") from None
        query = query.filter(company_record_id=identifier)
    if search := phrase or request.query_params.get("q", "")[:200]:
        query = query.filter(
            Q(name__icontains=search)
            | Q(company__icontains=search)
            | Q(identity__email__icontains=search)
        )
    return query.order_by("name", "pk")


@extend_schema(
    methods=["GET"],
    operation_id="contacts_list",
    parameters=[
        OpenApiParameter("offset", int, description="Zero-based offset"),
        OpenApiParameter("segment", str),
        OpenApiParameter("excluded", str, enum=["1"]),
        OpenApiParameter("scope", str, enum=["all", "marketing"]),
        OpenApiParameter("limit", int, description="Page size from 1 to 100; defaults to 100"),
    ],
    responses=inline_serializer(
        "ContactPage", {"results": ContactOutput(many=True), "count": serializers.IntegerField()}
    ),
)
@extend_schema(methods=["POST"], request=ContactInput, responses={201: ContactOutput})
@api_view(["GET", "POST"])
def collection(request):
    if request.method == "GET":
        try:
            offset = int(request.query_params.get("offset", 0))
            limit = int(request.query_params.get("limit", 100))
            if offset < 0 or not 1 <= limit <= 100:
                raise ValueError
        except ValueError:
            raise ValidationError("Invalid pagination") from None
        query = filtered(request)
        return Response(
            {
                "results": [describe(c) for c in query[offset : offset + limit]],
                "count": query.count(),
            }
        )
    member = writable(request)
    serializer = ContactInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    with transaction.atomic():
        lock_writer(member)
        contact, action = save_contact(serializer.validated_data)
        audit(request.user, "contact." + action, contact.pk)
    return Response(describe(contact), status=201 if action == "created" else 200)


@extend_schema(request=ContactEdit, responses=ContactOutput)
@api_view(["GET", "PATCH", "DELETE"])
def detail(request, contact_id):
    contact = get_object_or_404(Contact.objects.select_related("identity"), pk=contact_id)
    if request.method == "GET":
        return Response(describe(contact))
    member = writable(request)
    with transaction.atomic():
        lock_writer(member)
        contact = get_object_or_404(
            Contact.objects.select_related("identity").select_for_update(), pk=contact_id
        )
        if request.method == "DELETE":
            if contact.state != "trash":
                raise ValidationError("Move the contact to trash before permanent deletion")
            key = contact.pk
            try:
                contact.delete()
            except ProtectedError:
                raise ValidationError(
                    "Contact has retained message history; keep it archived"
                ) from None
            audit(request.user, "contact.deleted", key)
            # Keep minimal private recipient identity for suppression-safe re-import.
            return Response(status=204)
        serializer = ContactEdit(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if data.pop("revision", contact.revision) != contact.revision:
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        company_reference(data)
        if "email" in data and data.pop("email") != contact.identity.email:
            raise ValidationError("Email identity cannot be changed; create another contact")
        for key, value in data.items():
            setattr(contact, key, value)
        contact.revision += 1
        contact.save()
        if contact.state != "active":
            from campaigns.recipients import stop_queued

            stop_queued([contact.pk], "cancelled")
        audit(request.user, "contact.updated", contact.pk)
    return Response(describe(contact))


class Correction(ImportInput):
    row = serializers.IntegerField(min_value=2, max_value=1001)
    values = serializers.DictField(
        child=serializers.CharField(allow_blank=True, max_length=2048, trim_whitespace=False)
    )


@extend_schema(
    request=Correction,
    responses=inline_serializer("CorrectedCSV", {"csv": serializers.CharField()}),
)
@api_view(["POST"])
def correct_row(request):
    import csv
    import io

    writable(request)
    payload = Correction(data=request.data)
    payload.is_valid(raise_exception=True)
    data = payload.validated_data
    _, errors = parse_import(data)
    if not any(e["row"] == data["row"] and "csv" not in e["fields"] for e in errors):
        raise ValidationError("Select a row with invalid mapped fields")
    mapping = data["mapping"]
    if not data["values"] or not set(data["values"]) <= mapping.keys():
        raise ValidationError("Only mapped columns may be corrected")
    reader = csv.DictReader(io.StringIO(data["csv"].lstrip("\ufeff")), strict=True)
    out = io.StringIO()
    writer = csv.writer(out)
    headers = reader.fieldnames
    writer.writerow(headers)
    for n, row in enumerate(reader, 2):
        if None in row or None in row.values():
            raise ValidationError("Repair column counts in the original file")
        if n == data["row"]:
            for key, value in data["values"].items():
                row[mapping[key]] = value
        writer.writerow([row[h] for h in headers])
    if out.tell() > 500000:
        raise ValidationError("Corrected file too large")
    return Response({"csv": out.getvalue()})


@extend_schema(
    request=ImportInput,
    responses=inline_serializer(
        "ImportResult",
        {
            "headers": serializers.ListField(child=serializers.CharField(), required=False),
            "rows": serializers.ListField(required=False),
            "errors": serializers.ListField(required=False),
            "created": serializers.IntegerField(required=False),
            "updated": serializers.IntegerField(required=False),
            "skipped": serializers.IntegerField(required=False),
        },
    ),
)
@api_view(["POST"])
def import_contacts(request, operation):
    member = writable(request)
    serializer = ImportInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    if operation == "columns":
        import csv
        import io

        try:
            headers = next(
                csv.reader(
                    io.StringIO(serializer.validated_data["csv"].lstrip("\ufeff")), strict=True
                )
            )
        except (csv.Error, StopIteration):
            raise ValidationError("Invalid CSV header") from None
        if (
            not headers
            or len(headers) > 100
            or len(headers) != len(set(headers))
            or any(not h or len(h) > 160 for h in headers)
        ):
            raise ValidationError("Unique bounded headers required")
        return Response({"headers": headers})
    if operation == "preview":
        rows, errors = parse_import(serializer.validated_data)
        if errors:
            import csv
            import io

            mapping = serializer.validated_data["mapping"]
            problems = {e["row"]: e for e in errors}
            for n, row in enumerate(
                csv.DictReader(
                    io.StringIO(serializer.validated_data["csv"].lstrip("\ufeff")), strict=True
                ),
                2,
            ):
                if n in problems and "csv" not in problems[n]["fields"]:
                    problems[n]["values"] = {key: row[source] for key, source in mapping.items()}
        existing = {
            c.identity.email: c
            for c in Contact.objects.select_related("identity").filter(
                identity__email__in=[r["email"] for r in rows]
            )
        }
        policy = serializer.validated_data["duplicate_policy"]
        for row in rows:
            prior = existing.get(row["email"])
            if prior:
                row["changes"] = {
                    k: {"before": getattr(prior, k), "after": v}
                    for k, v in row.items()
                    if k != "email"
                    and getattr(prior, k) != v
                    and (policy == "update" or (policy == "merge" and v and not getattr(prior, k)))
                }
                row["outcome"] = "updated" if row["changes"] else "skipped"
            else:
                row["outcome"] = "created"
        return Response({"rows": rows, "errors": errors})
    if operation != "apply":
        return Response(status=404)
    with transaction.atomic():
        lock_writer(member)
        result = apply_import(serializer.validated_data)
        audit(request.user, "contacts.imported", serializer.validated_data["request_key"])
    return Response(result)


@extend_schema(responses={(200, "text/csv"): str})
@api_view(["GET"])
def export_contacts(request):
    require_export(request.user)
    query = filtered(request)
    if query.count() > 10000:
        raise ValidationError("Export supports 10000 rows; narrow the filters first")
    response = HttpResponse(export_csv(query), content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = 'attachment; filename="contacts.csv"'
    response["Cache-Control"] = "no-store"
    return response


@extend_schema(methods=["GET"], responses=CustomFieldInput(many=True))
@extend_schema(methods=["POST"], request=CustomFieldInput, responses={201: CustomFieldInput})
@extend_schema(methods=["PATCH"], request=CustomFieldInput, responses=CustomFieldInput)
@api_view(["GET", "POST", "PATCH"])
def custom_fields(request):
    return field_collection(request, Contact.objects.filter(state="active"))


def _field_access(member):
    return member.pk, member.organization_id, member.role, member.security_version


def field_collection(request, active_records):
    if request.method == "GET":
        from django.db.models import Count, Q

        member = membership_for(request.user)
        fields = list(
            CustomField.objects.order_by("label", "key").values(
                "key", "label", "kind", "revision", "options"
            )
        )
        if member.role in {"owner", "admin"}:
            for start in range(0, len(fields), 64):
                group = fields[start : start + 64]
                counts = active_records.aggregate(
                    **{
                        f"field_{i}": Count("pk", filter=Q(custom__has_key=f["key"]))
                        for i, f in enumerate(group)
                    }
                )
                for i, field in enumerate(group):
                    field["usage_count"] = counts[f"field_{i}"]
        # Counting usage can span multiple queries. Do not return an earlier
        # administrator's counts after a role, session version or account change.
        if _field_access(membership_for(request.user)) != _field_access(member):
            raise PermissionDenied("Field access changed")
        return Response(fields)
    require_workspace_admin(membership_for(request.user))
    serializer = CustomFieldInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    revision = data.pop("revision", None)
    if request.method == "PATCH":
        with transaction.atomic():
            field = get_object_or_404(CustomField.objects.select_for_update(), key=data["key"])
            if field.revision != revision:
                return Response({"error": {"code": "revision_conflict"}}, status=409)
            if field.kind != data["kind"] or not set(field.options).issubset(data["options"]):
                raise ValidationError("Field types and existing choices cannot be removed")
            field.label = data["label"]
            field.options = data["options"]
            field.revision += 1
            field.save()
            audit(request.user, "contact_field.updated", field.pk)
            return Response(CustomFieldInput(field).data)
    field, created = CustomField.objects.get_or_create(
        key=serializer.validated_data["key"], defaults=serializer.validated_data
    )
    if not created:
        raise ValidationError("Field already exists")
    audit(request.user, "contact_field.created", field.pk)
    return Response(CustomFieldInput(field).data, status=201)


class SegmentData(serializers.ModelSerializer):
    language = serializers.ChoiceField(choices=LANGUAGES, required=False, allow_blank=True)

    class Meta:
        model = Segment
        fields = ["id", "name", "language", "tag", "company", "manual"]

    def validate(self, data):
        rules = any(data.get(k) for k in ("language", "tag", "company"))
        if data.get("manual"):
            if rules:
                raise ValidationError("Manual groups cannot contain filter rules")
            return data
        if not rules:
            raise ValidationError("Choose at least one rule")
        return data


@extend_schema(methods=["GET"], responses=SegmentData(many=True))
@extend_schema(methods=["POST"], request=SegmentData, responses={201: SegmentData})
@api_view(["GET", "POST"])
def segments(request):
    if request.method == "GET":
        return Response(SegmentData(Segment.objects.order_by("name"), many=True).data)
    member = writable(request)
    with transaction.atomic():
        lock_writer(member)
        serializer = SegmentData(data=request.data)
        serializer.is_valid(raise_exception=True)
        row = serializer.save()
        audit(request.user, "segment.created", row.pk)
        return Response(serializer.data, status=201)


@extend_schema(responses={204: None})
@api_view(["DELETE"])
def remove_segment(request, segment_id):
    member = writable(request)
    with transaction.atomic():
        lock_writer(member)
        get_object_or_404(Segment.objects.select_for_update(), pk=segment_id).delete()
        audit(request.user, "segment.deleted", segment_id)
    return Response(status=204)


class GroupChange(serializers.Serializer):
    operation = serializers.ChoiceField(choices=["add", "remove"])
    ids = serializers.ListField(child=serializers.UUIDField(), min_length=1, max_length=100)


@extend_schema(request=GroupChange, responses={204: None})
@api_view(["POST"])
def group_members(request, segment_id):
    member = writable(request)
    payload = GroupChange(data=request.data)
    payload.is_valid(raise_exception=True)
    ids = set(payload.validated_data["ids"])
    adding = payload.validated_data["operation"] == "add"
    with transaction.atomic():
        lock_writer(member)
        group = get_object_or_404(Segment.objects.select_for_update(), pk=segment_id, manual=True)
        rows = Contact.objects.select_for_update().filter(pk__in=ids).order_by("pk")
        if adding:
            rows = rows.filter(state="active")
        if len(list(rows)) != len(ids):
            raise ValidationError("Unavailable contact")
        if adding:
            group.members.add(*ids)
            audit(request.user, "group.members_added", group.pk)
        else:
            group.members.remove(*ids)
            audit(request.user, "group.members_removed", group.pk)
    return Response(status=204)
