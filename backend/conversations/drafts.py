"""Private author-owned drafts with revision checks and mailbox access gates."""

from django.db import transaction
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Organization
from accounts.security import audit
from contacts.serializers import LANGUAGES
from mailboxes.access import require_mailbox, visible_mailboxes

from .models import ComposerDraft, DeliveryRequest, Thread


class DraftInput(serializers.Serializer):
    revision = serializers.IntegerField(min_value=0)
    mailbox_id = serializers.UUIDField()
    thread_id = serializers.UUIDField(allow_null=True, default=None)
    thread_revision = serializers.IntegerField(min_value=1, allow_null=True, default=None)
    extra_to = serializers.ListField(
        child=serializers.CharField(max_length=254), max_length=19, default=list
    )
    cc = serializers.ListField(
        child=serializers.CharField(max_length=254), max_length=19, default=list
    )
    bcc = serializers.ListField(
        child=serializers.CharField(max_length=254), max_length=19, default=list
    )
    recipient = serializers.CharField(max_length=254, allow_blank=True, default="")
    subject = serializers.CharField(max_length=200, allow_blank=True, default="")
    text = serializers.CharField(
        max_length=50000, allow_blank=True, default="", trim_whitespace=False
    )
    purpose = serializers.ChoiceField(choices=["correspondence", "marketing"])
    language = serializers.ChoiceField(choices=LANGUAGES)


class DraftOutput(DraftInput):
    id = serializers.UUIDField()
    updated_at = serializers.DateTimeField()
    attachments = serializers.ListField(child=serializers.DictField(), read_only=True)


class DraftPage(serializers.Serializer):
    count = serializers.IntegerField()
    results = DraftOutput(many=True)


class DraftDelete(serializers.Serializer):
    revision = serializers.IntegerField(min_value=1)


def describe(draft):
    result = {key: getattr(draft, key) for key in DraftOutput().fields if key != "attachments"}
    result["attachments"] = list(draft.attachment_set.values("id", "name", "size"))
    return result


def scope(user):
    boxes = visible_mailboxes(user).filter(mailboxgrant__user=user, mailboxgrant__can_send=True)
    return ComposerDraft.objects.filter(author=user, mailbox__in=boxes)


@extend_schema(operation_id="drafts_list", responses=DraftPage)
@api_view(["GET"])
def collection(request):
    try:
        offset = int(request.query_params.get("offset", "0"))
        if not 0 <= offset <= 1000000:
            raise ValueError
    except ValueError:
        raise ValidationError("Invalid page offset") from None
    query = scope(request.user).order_by("-updated_at", "-id")
    return Response(
        {"count": query.count(), "results": [describe(d) for d in query[offset : offset + 100]]}
    )


@extend_schema(methods=["GET"], responses=DraftOutput)
@extend_schema(methods=["PUT"], request=DraftInput, responses=DraftOutput)
@extend_schema(methods=["DELETE"], request=DraftDelete, responses={204: None})
@api_view(["GET", "PUT", "DELETE"])
def detail(request, draft_id):
    if request.method == "GET":
        return Response(describe(get_object_or_404(scope(request.user), pk=draft_id)))
    serializer = (
        DraftDelete(data=request.data)
        if request.method == "DELETE"
        else DraftInput(data=request.data)
    )
    serializer.is_valid(raise_exception=True)
    data = dict(serializer.validated_data)
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        item = ComposerDraft.objects.select_for_update().filter(pk=draft_id).first()
        if item:
            get_object_or_404(scope(request.user), pk=item.pk)
            require_mailbox(request.user, item.mailbox_id, write=True)
        revision = data.pop("revision")
        if (item and revision != item.revision) or (not item and revision != 0):
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        if request.method == "DELETE":
            item.delete()
            audit(request.user, "draft.deleted", draft_id)
            return Response(status=204)
        require_mailbox(request.user, data["mailbox_id"], write=True)
        if data["thread_id"]:
            thread = get_object_or_404(
                Thread, pk=data["thread_id"], mailbox_id=data["mailbox_id"], state="active"
            )
            if data["thread_revision"] != thread.revision:
                return Response({"error": {"code": "thread_revision_conflict"}}, status=409)
        elif data["thread_revision"] is not None:
            raise ValidationError("A thread is required for its revision")
        if not item:
            if DeliveryRequest.objects.filter(request_key=draft_id).exists():
                raise ValidationError(
                    "This draft identifier has already been queued; review the outbox"
                )
            item = ComposerDraft(id=draft_id, author=request.user)
        else:
            item.revision += 1
        for key, value in data.items():
            setattr(item, key, value)
        item.save()
        audit(request.user, "draft.saved", item.pk)
    return Response(describe(item))
