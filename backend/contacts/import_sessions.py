"""Author-scoped, durable bounded imports; each advance is one atomic chunk."""

import hashlib
import json

from django.db import transaction
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Organization
from accounts.security import audit

from .models import ImportSession
from .serializers import ImportInput
from .services import parse_import, save_contact
from .views import writable


class SessionOutput(serializers.Serializer):
    id = serializers.UUIDField()
    total = serializers.IntegerField()
    cursor = serializers.IntegerField()
    state = serializers.CharField()
    result = serializers.DictField(child=serializers.IntegerField())
    created_at = serializers.DateTimeField()


def describe(item):
    return {key: getattr(item, key) for key in SessionOutput().fields}


@extend_schema(methods=["GET"], responses=SessionOutput(many=True))
@extend_schema(methods=["POST"], request=ImportInput, responses=SessionOutput)
@api_view(["GET", "POST"])
def collection(request):
    writable(request)
    query = ImportSession.objects.filter(author=request.user)
    if request.method == "GET":
        # Keep unfinished work visible regardless of completed import history.
        return Response([describe(s) for s in query.filter(state="pending").order_by("created_at")])
    data = ImportInput(data=request.data)
    data.is_valid(raise_exception=True)
    data = data.validated_data
    if "request_key" not in data:
        raise ValidationError("request_key is required")
    digest = hashlib.sha256(
        json.dumps({k: v for k, v in data.items() if k != "request_key"}, sort_keys=True).encode()
    ).hexdigest()
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        previous = ImportSession.objects.filter(request_key=data["request_key"]).first()
        if previous:
            if previous.author_id != request.user.pk or previous.payload_digest != digest:
                raise ValidationError("Import key already used")
            return Response(describe(previous))
        if query.filter(state="pending").count() >= 10:
            raise ValidationError("Complete or cancel pending imports first")
        rows, errors = parse_import(data)
        if errors or not rows:
            raise ValidationError({"rows": errors or ["An import needs at least one row"]})
        item = ImportSession.objects.create(
            author=request.user,
            request_key=data["request_key"],
            payload_digest=digest,
            rows=rows,
            total=len(rows),
            duplicate_policy=data["duplicate_policy"],
            result={"created": 0, "updated": 0, "skipped": 0},
        )
        audit(request.user, "contacts.import_staged", item.pk)
    return Response(describe(item), status=201)


class Advance(serializers.Serializer):
    cursor = serializers.IntegerField(min_value=0)
    action = serializers.ChoiceField(choices=["advance", "cancel"])


@extend_schema(methods=["GET"], responses=SessionOutput)
@extend_schema(
    methods=["POST"],
    operation_id="contact_imports_advance",
    request=Advance,
    responses=SessionOutput,
)
@api_view(["GET", "POST"])
def detail(request, session_id):
    writable(request)
    if request.method == "GET":
        return Response(
            describe(get_object_or_404(ImportSession, pk=session_id, author=request.user))
        )
    serializer = Advance(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        item = get_object_or_404(
            ImportSession.objects.select_for_update(), pk=session_id, author=request.user
        )
        if data["cursor"] > item.cursor:
            return Response({"error": {"code": "cursor_conflict"}}, status=409)
        if item.state != "pending":
            return Response(describe(item))
        if data["action"] == "cancel":
            item.state = "cancelled"
            item.rows = []
            audit(request.user, "contacts.import_cancelled", item.pk)
        elif data["cursor"] == item.cursor:
            end = min(item.cursor + 100, item.total)
            for row in item.rows[item.cursor : end]:
                _, outcome = save_contact(row, item.duplicate_policy)
                item.result[outcome] += 1
            item.cursor = end
            if end == item.total:
                item.state = "completed"
                item.rows = []
            audit(request.user, "contacts.import_advanced", item.pk)
        # Retried old cursors return progress without applying the next chunk.
        item.save()
    return Response(describe(item))
