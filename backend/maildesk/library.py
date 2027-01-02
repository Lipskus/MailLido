"""Versioned private and team resources for the mail composer."""

import base64
import uuid

from django.db import transaction
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import StoragePolicy
from accounts.permissions import lock_writer, membership_for, require_workspace_admin
from accounts.security import audit
from contacts.serializers import LANGUAGES
from conversations.files import MAX_FILE
from conversations.models import Attachment

from .models import Edition, Enclosure


class Input(serializers.Serializer):
    kind = serializers.ChoiceField(choices=["file", "template"])
    series = serializers.UUIDField(required=False)
    previous = serializers.IntegerField(min_value=0, default=0)
    name = serializers.CharField(max_length=200)
    language = serializers.ChoiceField(choices=LANGUAGES)
    shared = serializers.BooleanField(default=False)
    subject = serializers.CharField(max_length=200, allow_blank=True, default="")
    text = serializers.CharField(max_length=50000, allow_blank=True, default="")
    data = serializers.CharField(max_length=7 * 1024 * 1024, required=False)


def visible(user):
    member = membership_for(user)
    return Edition.objects.filter(
        Q(author=user) | Q(shared=True), organization=member.organization, withdrawn=False
    )


def check_files(user, draft):
    attached = Enclosure.objects.filter(attachment__draft=draft)
    if attached.exclude(edition__in=visible(user)).exists():
        raise ValidationError("Remove withdrawn material before sending")


def describe(item, user):
    return {
        "id": item.pk,
        "series": item.series,
        "number": item.number,
        "author": item.author.username,
        "mine": item.author_id == user.pk,
        "shared": item.shared,
        "name": item.name,
        "language": item.language,
        "subject": item.subject,
        "text": item.text,
        "size": item.size,
        "created": item.created,
        "kind": item.kind,
    }


def file_content(name, data):
    try:
        raw = base64.b64decode(data, validate=True)
    except ValueError:
        raise ValidationError("Invalid encoding") from None
    if not raw or len(raw) > MAX_FILE:
        raise ValidationError("Invalid file size")
    if name.lower().endswith(".txt"):
        try:
            raw.decode("utf-8")
        except UnicodeError:
            raise ValidationError("Use UTF-8") from None
        if b"\0" in raw:
            raise ValidationError("Invalid text")
    elif not (name.lower().endswith(".pdf") and raw.startswith(b"%PDF-") and b"%%EOF" in raw):
        raise ValidationError("Only PDF or plain text")
    policy, _ = StoragePolicy.objects.get_or_create(pk=1)
    used = Attachment.objects.aggregate(n=Sum("size"))["n"] or 0
    used += Edition.objects.aggregate(n=Sum("size"))["n"] or 0
    if used + len(raw) > policy.attachment_limit_mb * 1024 * 1024:
        raise ValidationError("Storage quota exceeded")
    return raw


@extend_schema(methods=["GET"], operation_id="library_read", responses=OpenApiTypes.OBJECT)
@extend_schema(
    methods=["POST"],
    operation_id="library_write",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET", "POST"])
def library(request):
    user = request.user
    rows = visible(user).select_related("author")
    if request.method == "GET":
        params = request.query_params
        if params.get("download"):
            pk = serializers.IntegerField(min_value=1).run_validation(params["download"])
            item = get_object_or_404(rows, pk=pk, kind="file")
            result = Response({"data": base64.b64encode(item.payload).decode()})
            result["Cache-Control"] = "no-store"
            return result
        rows = rows.filter(kind=params.get("kind", "template")).defer("payload")
        if params.get("series"):
            series = serializers.UUIDField().run_validation(params["series"])
            rows = rows.filter(series=series).order_by("-number")
        else:
            from django.db.models import OuterRef, Subquery

            latest = rows.filter(series=OuterRef("series")).order_by("-number")
            rows = rows.filter(pk=Subquery(latest.values("pk")[:1])).order_by("-created", "-id")
            if term := params.get("q", "").strip():
                rows = rows.filter(name__icontains=term[:200])
        offset = serializers.IntegerField(min_value=0).run_validation(params.get("offset", 0))
        return Response(
            {
                "count": rows.count(),
                "results": [describe(i, user) for i in rows[offset : offset + 100]],
            }
        )
    with transaction.atomic():
        member = membership_for(user)
        lock_writer(member)
        if "withdraw" in request.data:
            series = serializers.UUIDField().run_validation(request.data["withdraw"])
            own = rows.filter(author=user, series=series)
            if not own.update(withdrawn=True):
                raise PermissionDenied()
            audit(user, "library.withdrawn", series)
            return Response({"withdrawn": True})
        form = Input(data=request.data)
        form.is_valid(raise_exception=True)
        values = dict(form.validated_data)
        if values["shared"]:
            require_workspace_admin(member)
        number = values.pop("previous") + 1
        if "series" in values:
            versions = rows.filter(series=values["series"], author=user, kind=values["kind"])
            head = versions.order_by("-number").first()
            if not head:
                raise PermissionDenied()
            if number != head.number + 1:
                return Response({"error": "revision_conflict"}, status=409)
            if head.shared != values["shared"]:
                raise ValidationError("Copy into a separate folder")
        elif number == 1:
            values["series"] = uuid.uuid4()
        else:
            raise ValidationError("Missing series")
        name = values["name"]
        if not name.isprintable() or "/" in name or "\\" in name:
            raise ValidationError("Use a simple name")
        data = values.pop("data", "")
        if values["kind"] == "file":
            values["payload"] = file_content(name, data)
            values["size"] = len(values["payload"])
        elif not values["subject"] or not values["text"] or data:
            raise ValidationError("A template needs a subject and text")
        item = Edition.objects.create(
            **values, author=user, organization=member.organization, number=number
        )
        audit(user, "library.created", item.pk)
        return Response(describe(item, user))
