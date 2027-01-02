"""Bounded private draft files, transferred atomically to the send intent."""

import base64
import binascii
from pathlib import PurePosixPath

from django.core.files.base import ContentFile
from django.db import transaction
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Organization, StoragePolicy
from mailboxes.access import require_mailbox

from .drafts import DraftOutput, describe, scope
from .models import Attachment

MAX_FILE = 5 * 1024 * 1024
MAX_TOTAL = 7 * 1024 * 1024


class FileInput(serializers.Serializer):
    revision = serializers.IntegerField(min_value=1)
    name = serializers.CharField(max_length=200, required=False)
    data = serializers.CharField(max_length=7 * 1024 * 1024, required=False, trim_whitespace=False)
    library_id = serializers.IntegerField(min_value=1, required=False)
    source_id = serializers.UUIDField(required=False)
    remove_id = serializers.UUIDField(required=False)


def delivery_files(intent):
    result = []
    total = 0
    for item in Attachment.objects.filter(intent=intent):
        with item.file.open("rb") as stream:
            data = stream.read(MAX_FILE + 1)
        total += len(data)
        if len(data) != item.size or len(data) > MAX_FILE or total > MAX_TOTAL:
            raise ValueError("Invalid attachment size")
        result.append({"name": item.name, "data": data})
        if len(result) > 20:
            raise ValueError("Too many attachments")
    return result


@extend_schema(request=FileInput, responses=DraftOutput)
@api_view(["POST"])
def mutate(request, draft_id):
    serializer = FileInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    choices = ("data", "source_id", "library_id", "remove_id")
    if sum(key in data for key in choices) != 1:
        raise ValidationError("Choose one attachment operation")
    written = None
    try:
        with transaction.atomic():
            Organization.objects.select_for_update().get(pk=1)
            StoragePolicy.objects.get_or_create(pk=1)
            policy = StoragePolicy.objects.select_for_update().get(pk=1)
            draft = get_object_or_404(scope(request.user).select_for_update(), pk=draft_id)
            require_mailbox(request.user, draft.mailbox_id, write=True)
            if draft.revision != data["revision"]:
                return Response({"error": {"code": "revision_conflict"}}, status=409)
            if "remove_id" in data:
                get_object_or_404(draft.attachment_set, pk=data["remove_id"]).delete()
            else:
                from maildesk.library import visible
                from maildesk.models import Edition, Enclosure

                edition = None
                if "library_id" in data:
                    edition = get_object_or_404(
                        visible(request.user), pk=data["library_id"], kind="file"
                    )
                    payload = bytes(edition.payload)
                    name = edition.name
                elif "source_id" in data:
                    source = get_object_or_404(
                        Attachment.objects.select_related("message"),
                        pk=data["source_id"],
                        message__isnull=False,
                    )
                    require_mailbox(request.user, source.message.mailbox_id)
                    with source.file.open("rb") as stream:
                        payload = stream.read(MAX_FILE + 1)
                    name = source.name
                else:
                    try:
                        payload = base64.b64decode(data["data"], validate=True)
                    except (ValueError, binascii.Error):
                        raise ValidationError("Invalid file encoding") from None
                    name = data.get("name", "attachment")
                name = PurePosixPath(name.replace("\\", "/")).name
                name = "".join(c for c in name if c.isprintable()).strip()[:200] or "attachment"
                size = len(payload)
                if not size or size > MAX_FILE:
                    raise ValidationError("File must be between 1 byte and 5 MiB")
                own = draft.attachment_set.aggregate(total=Sum("size"))["total"] or 0
                used = Attachment.objects.aggregate(total=Sum("size"))["total"] or 0
                used += Edition.objects.aggregate(n=Sum("size"))["n"] or 0
                if draft.attachment_set.count() >= 20 or own + size > MAX_TOTAL:
                    raise ValidationError("At most 20 files and 7 MiB per message")
                if used + size > policy.attachment_limit_mb * 1024 * 1024:
                    raise ValidationError("Attachment storage quota exceeded")
                item = Attachment(
                    draft=draft, name=name, size=size, content_type="application/octet-stream"
                )
                item.file.save(name, ContentFile(payload), save=False)
                written = item.file
                item.save()
                if edition:
                    Enclosure.objects.create(attachment=item, edition=edition)
            draft.revision += 1
            draft.save(update_fields=["revision", "updated_at"])
            return Response(describe(draft))
    except Exception:
        if written:
            written.delete(save=False)
        raise
