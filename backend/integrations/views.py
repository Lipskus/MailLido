"""Owner-private settings. Only counts can cross the CRM boundary."""

import hashlib
import http.client
import json
import os
import secrets
import uuid
from datetime import timedelta
from urllib.parse import urlsplit

from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.http import require_GET
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.permissions import lock_writer, membership_for, require_workspace_admin
from accounts.security import audit
from contacts.models import Contact
from sales.models import Opportunity

from .models import Connection

COUNTS = {"deals": Opportunity, "contacts": Contact}


class Input(serializers.Serializer):
    action = serializers.ChoiceField(
        choices=[
            "create",
            "rotate",
            "revoke",
            "test",
            "pause",
            "enable",
            "send",
            "replace",
            "remove",
        ]
    )
    kind = serializers.ChoiceField(choices=["hooks", "keys", "calendars"])
    name = serializers.CharField(max_length=80, required=False)
    id = serializers.UUIDField(required=False)
    revision = serializers.IntegerField(min_value=1, required=False)
    scopes = serializers.ListField(
        child=serializers.ChoiceField(choices=list(COUNTS)),
        allow_empty=False,
        max_length=2,
        required=False,
    )
    days = serializers.IntegerField(min_value=1, max_value=365, required=False)
    event = serializers.ChoiceField(choices=list(COUNTS), required=False)
    target = serializers.CharField(max_length=60, required=False)
    slots = serializers.ListField(
        child=serializers.ListField(child=serializers.DateTimeField(), min_length=2, max_length=2),
        allow_empty=False,
        max_length=500,
        required=False,
    )


def targets():
    # Server operator chooses destinations. The browser only supplies aliases.
    try:
        table = json.loads(os.environ.get("MAILLIDO_WEBHOOKS", "{}"))
        if not isinstance(table, dict):
            return {}
        return {
            name: url
            for name, url in table.items()
            if isinstance(url, str)
            and url.startswith("https://")
            and urlsplit(url).hostname
            and not urlsplit(url).username
            and not urlsplit(url).fragment
            and 0 < len(name) <= 60
        }
    except ValueError:
        return {}


def post(url, payload):
    u = urlsplit(url)
    connection = http.client.HTTPSConnection(u.hostname, u.port or 443, timeout=4)
    try:
        path = (u.path or "/") + ("?" + u.query if u.query else "")
        connection.request(
            "POST",
            path,
            body=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json"},
        )
        return connection.getresponse().status
    finally:
        connection.close()


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def active_key(item, member):
    return bool(
        item.digest
        and item.config["version"] == member.security_version
        and item.config["expires"] > timezone.now().timestamp()
    )


@require_GET
def summary(request):
    """Bearer keys are only accepted on this read-only route, never as CRM sessions."""
    header = request.headers.get("Authorization", "")
    denied = JsonResponse({"error": "invalid_key"}, status=401)
    if not header.startswith("Bearer ml_") or len(header) > 160:
        return denied
    token = header[7:]
    try:
        pk = uuid.UUID(token.split(".", 1)[0][3:])
        item = Connection.objects.select_related("owner").get(pk=pk, kind="keys")
        if not secrets.compare_digest(item.digest, digest(token)):
            return denied
        member = membership_for(item.owner)
        require_workspace_admin(member)
        if not active_key(item, member):
            return denied
        result = {scope: COUNTS[scope].objects.count() for scope in item.config["scopes"]}
        if not Connection.objects.filter(pk=pk, digest=item.digest, revision=item.revision).update(
            last_used=timezone.now()
        ):
            return denied
        return JsonResponse(result)
    except (ValueError, Connection.DoesNotExist, PermissionDenied):
        return denied


def public(item, member):
    data = dict(item.config)
    if item.kind == "keys":
        data["state"] = (
            "revoked"
            if not item.digest or data.pop("version") != member.security_version
            else "active"
            if active_key(item, member)
            else "expired"
        )
        data.pop("version", None)
    if item.kind == "hooks":
        valid = (
            data.pop("binding", "") == digest(targets().get(data["target"], ""))
            and data.pop("version", None) == member.security_version
        )
        data.pop("version", None)
        if not valid:
            data["state"] = "new"
    return {
        **data,
        "id": item.pk,
        "name": item.name,
        "owner": member.user.username,
        "revision": item.revision,
        "created": item.created,
        "updated": item.updated,
        "used": item.last_used,
    }


def schedule(data):
    if not data.get("slots"):
        raise ValidationError("Missing slots")
    result = set()
    for start, end in data["slots"]:
        if end <= start or end - start > timedelta(days=366):
            raise ValidationError("Invalid interval")
        result.add((start.isoformat(), end.isoformat()))
    return {"slots": sorted(result)}


def setup(item, data, member):
    kind = item.kind
    if kind == "calendars":
        item.config = schedule(data)
    if kind == "hooks":
        if data.get("target") not in targets() or not data.get("event"):
            raise ValidationError("Unknown destination")
        item.config = {
            "target": data["target"],
            "event": data["event"],
            "state": "new",
            "history": [],
        }
    if kind == "keys":
        if not data.get("scopes") or not data.get("days"):
            raise ValidationError("Choose scopes and lifetime")
        item.config = {
            "scopes": sorted(set(data["scopes"])),
            "version": member.security_version,
            "expires": int((timezone.now() + timedelta(days=data["days"])).timestamp()),
        }
        token = "ml_" + item.pk.hex + "." + secrets.token_urlsafe(32)
        item.digest = digest(token)
        return token


def deliver(item, member, test):
    config = item.config
    url = targets().get(config["target"])
    if not url or (not test and public(item, member)["state"] != "active"):
        raise ValidationError("Test destination first")
    event = config["event"]
    event_id = uuid.uuid4().hex
    payload = {
        "id": event_id,
        "test": test,
        "event": event,
        "count": 3 if test else COUNTS[event].objects.count(),
    }
    try:
        status = post(url, payload)
    except (OSError, http.client.HTTPException, ValueError):
        status = 0
    return {
        "id": event_id,
        "test": test,
        "status": status,
        "at": timezone.now().isoformat(),
    }, digest(url)


def lookup(member, data):
    item = get_object_or_404(Connection, pk=data.get("id"), owner=member.user, kind=data["kind"])
    if item.revision != data.get("revision"):
        return None
    return item


@extend_schema(methods=["GET"], operation_id="integrations_read", responses=OpenApiTypes.OBJECT)
@extend_schema(
    methods=["POST"],
    operation_id="integrations_write",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET", "POST"])
def integrations(request):
    member = membership_for(request.user)
    kind = request.query_params.get("kind") if request.method == "GET" else None
    if request.method == "POST":
        form = Input(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        kind = data["kind"]
    if kind not in ("hooks", "keys", "calendars"):
        raise ValidationError("Unknown kind")
    if kind != "calendars":
        require_workspace_admin(member)
    if request.method == "GET":
        items = Connection.objects.filter(owner=request.user, kind=kind).order_by("-created")
        return Response(
            {
                "items": [public(i, member) for i in items],
                "targets": sorted(targets()) if kind == "hooks" else [],
            }
        )
    action = data["action"]
    conflict = Response({"error": "stale"}, status=409)
    if action in ("test", "send") and kind == "hooks":
        original = lookup(member, data)
        if original is None:
            return conflict
        # Reserve one submission before network I/O; no workspace lock across HTTP.
        with transaction.atomic():
            lock_writer(member)
            if not Connection.objects.filter(pk=original.pk, revision=original.revision).update(
                revision=original.revision + 1
            ):
                return conflict
            data["revision"] += 1
        attempt, binding = deliver(original, member, action == "test")
    with transaction.atomic():
        lock_writer(member)
        token = None
        if action == "create":
            if not data.get("name"):
                raise ValidationError("Name required")
            item = Connection(kind=kind, owner=request.user, name=data["name"])
            token = setup(item, data, member)
        else:
            item = lookup(member, data)
            if item is None:
                return conflict
            item.revision += 1
            if action == "remove" and kind != "keys":
                audit(request.user, "integration.remove", item.pk)
                item.delete()
                return Response({"removed": True})
            if kind == "keys" and action == "revoke":
                item.digest = ""
            elif kind == "keys" and action == "rotate" and active_key(item, member):
                item.save(update_fields=["revision"])
                item = Connection(kind=kind, owner=request.user, name=item.name)
                token = setup(item, data, member)
            elif kind == "calendars" and action == "replace":
                item.config = schedule(data)
            elif kind == "hooks" and action in ("test", "send"):
                c = item.config
                c["history"] = [attempt, *c["history"]][:30]
                if action == "test":
                    ok = 200 <= attempt["status"] < 300
                    c["state"] = (
                        (
                            "active"
                            if c["state"] == "active"
                            and c.get("binding") == binding
                            and c.get("version") == member.security_version
                            else "paused"
                        )
                        if ok
                        else "new"
                    )
                    c.update(binding=binding, version=member.security_version)
                item.last_used = timezone.now()
            elif (
                kind == "hooks"
                and action in ("enable", "pause")
                and public(item, member)["state"] != "new"
            ):
                item.config["state"] = "active" if action == "enable" else "paused"
            else:
                raise ValidationError("Unsupported action")
        item.save()
        audit(request.user, "integration." + action, item.pk)
        return Response({"item": public(item, member), **({"secret": token} if token else {})})
