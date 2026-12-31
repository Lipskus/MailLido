"""Isolated directory pilot for reversible, create-only imports before v2 mapping."""

import hashlib
import json
import uuid

from django.db import transaction
from django.db.models import F
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Organization
from accounts.permissions import require_workspace_admin
from accounts.security import audit
from campaigns.models import SendIntent
from campaigns.recipients import stop_queued
from contacts.models import Contact, ContactNote, OutboundBlock
from contacts.serializers import ImportInput
from contacts.services import parse_import, save_contact
from conversations.models import Thread
from recipient_control.models import Suppression
from sales.models import Opportunity, Task

from .models import CompanyInbox, PersonAddress, Receipt
from .views import Conflict, writer


class CreateOnly(ImportInput):
    request_key = serializers.UUIDField()
    duplicate_policy = serializers.ChoiceField(choices=["skip"], default="skip")


class Undo(serializers.Serializer):
    action = serializers.ChoiceField(choices=["preview", "confirm"])
    preview = serializers.UUIDField(required=False)


def lock_workspace(user):
    organization = Organization.objects.select_for_update().get(pk=1)
    member = writer(user)
    require_workspace_admin(member)
    return {"actor": user, "operation": f"legacy_csv_{organization.pk}"}


class ImportCounts(serializers.Serializer):
    created = serializers.IntegerField()
    skipped = serializers.IntegerField()


class UndoCounts(serializers.Serializer):
    preview = serializers.UUIDField(required=False)
    eligible = serializers.IntegerField(required=False)
    trashed = serializers.IntegerField(required=False)
    kept = serializers.IntegerField()


@extend_schema(request=CreateOnly, responses={200: ImportCounts, 201: ImportCounts})
@api_view(["POST"])
@transaction.atomic
def create(request):
    scope = lock_workspace(request.user)
    form = CreateOnly(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    key = data.pop("request_key")
    digest = hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()
    prior = Receipt.objects.filter(**scope, key=key).first()
    if prior:
        if prior.digest != digest:
            raise Conflict()
        return Response(prior.result["summary"])

    rows, errors = parse_import(data)
    if errors or not rows:
        raise ValidationError({"rows": errors or ["An import needs at least one row"]})
    created = {}
    for row in rows:
        contact, outcome = save_contact(row)
        if outcome == "created":
            created[str(contact.pk)] = [contact.revision, contact.created_at.isoformat()]
    summary = {"created": len(created), "skipped": len(rows) - len(created)}
    result = {"summary": summary, "created": created}
    Receipt.objects.create(**scope, key=key, digest=digest, result=result)
    audit(request.user, "directory.csv_imported", key)
    return Response(summary, status=201)


def eligible(created):
    # The same email can be re-created with the same identity and revision.
    contacts = (
        Contact.objects.select_for_update()
        .filter(pk__in=list(created), state="active")
        .order_by("pk")
    )
    candidates = {
        row.pk
        for row in contacts
        if [row.revision, row.created_at.isoformat()] == created[str(row.pk)]
    }
    for model in (ContactNote, Thread, Opportunity, Task, SendIntent):
        linked = model.objects.filter(contact_id__in=candidates)
        candidates.difference_update(linked.values_list("contact_id", flat=True))
    for model in (PersonAddress, CompanyInbox, OutboundBlock):
        linked = model.objects.filter(identity_id__in=candidates)
        candidates.difference_update(linked.values_list("identity_id", flat=True))
    stops = Suppression.objects.filter(recipient_key__in=candidates)
    candidates.difference_update(stops.values_list("recipient_key", flat=True))
    return sorted(map(str, candidates))


@extend_schema(request=Undo, responses=UndoCounts)
@api_view(["POST"])
@transaction.atomic
def undo(request, key):
    scope = lock_workspace(request.user)
    receipt = get_object_or_404(Receipt.objects.select_for_update(), **scope, key=key)
    form = Undo(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    state = receipt.result
    if "completed" in state:
        return Response(state["completed"])

    ids = eligible(state["created"])
    kept = len(state["created"]) - len(ids)
    if data["action"] == "preview":
        token = str(uuid.uuid4())
        state["preview"] = {"token": token, "ids": ids}
        receipt.save(update_fields=["result"])
        return Response({"preview": token, "eligible": len(ids), "kept": kept})

    expected = {"token": str(data.get("preview")), "ids": ids}
    if state.get("preview") != expected:
        raise Conflict()
    count = Contact.objects.filter(pk__in=ids).update(
        state="trash", revision=F("revision") + 1, updated_at=timezone.now()
    )
    if count != len(ids):
        raise Conflict()
    stop_queued(ids, "cancelled")
    summary = {"trashed": count, "kept": kept}
    receipt.result = {"summary": state["summary"], "completed": summary}
    receipt.save(update_fields=["result"])
    audit(request.user, "directory.csv_undone", key)
    return Response(summary)
