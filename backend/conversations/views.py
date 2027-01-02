from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Q
from django.db.models.deletion import ProtectedError
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import Membership
from accounts.permissions import lock_writer, membership_for, require_workspace_admin
from accounts.security import audit
from mailboxes.access import require_mailbox, visible_mailboxes
from mailboxes.models import MailboxGrant
from maildesk import service

from .models import Attachment, Message, Thread, Tombstone


class ThreadOutput(serializers.Serializer):
    id = serializers.UUIDField()
    subject = serializers.CharField()
    mailbox_id = serializers.UUIDField()
    contact_id = serializers.UUIDField(allow_null=True)
    state = serializers.CharField()
    unread = serializers.BooleanField()
    revision = serializers.IntegerField()
    assignee_id = serializers.IntegerField(allow_null=True)
    updated_at = serializers.DateTimeField()
    summary = serializers.DictField(required=False)


def describe(thread):
    return {
        key: getattr(thread, key)
        for key in [
            "id",
            "subject",
            "mailbox_id",
            "contact_id",
            "state",
            "unread",
            "revision",
            "assignee_id",
            "updated_at",
        ]
    }


class ThreadPage(serializers.Serializer):
    count = serializers.IntegerField()
    results = ThreadOutput(many=True)
    active_count = serializers.IntegerField(required=False)
    unlinked_count = serializers.IntegerField(required=False)


def offset(request):
    try:
        value = int(request.query_params.get("offset", "0"))
    except ValueError:
        raise ValidationError("Invalid page offset") from None
    if not 0 <= value <= 1000000:
        raise ValidationError("Invalid page offset")
    return value


@extend_schema(responses=ThreadPage, operation_id="conversations_list")
@api_view(["GET"])
def collection(request):
    state = request.query_params.get("state", "active")
    if state not in {"active", "archived", "trash"}:
        raise ValidationError("Invalid conversation state")
    threads = Thread.objects.filter(mailbox__in=visible_mailboxes(request.user))
    desk = request.query_params.get("desk")
    if not desk:
        threads = threads.filter(state=state)
    if mailbox := request.query_params.get("mailbox"):
        import uuid

        try:
            identifier = uuid.UUID(mailbox)
        except ValueError:
            raise ValidationError("Invalid mailbox") from None
        threads = threads.filter(mailbox_id=identifier)
    query = request.query_params.get("q", "").strip()
    if len(query) > 160:
        raise ValidationError("Search is too long")
    if query and desk:
        threads = service.search(threads, query)
    elif query:
        threads = threads.filter(Q(subject__icontains=query) | Q(contact__name__icontains=query))
    assigned = request.query_params.get("assigned", "all")
    if assigned == "me":
        threads = threads.filter(assignee=request.user)
    elif assigned == "none":
        threads = threads.filter(assignee__isnull=True)
    elif assigned != "all":
        raise ValidationError("Invalid assignment filter")
    start = offset(request)
    if desk:
        return service.listing(request, threads, start, describe)
    return Response(
        {
            "count": threads.count(),
            "results": [
                describe(t) for t in threads.order_by("-updated_at", "-id")[start : start + 100]
            ],
        }
    )


class ThreadChange(serializers.Serializer):
    revision = serializers.IntegerField(min_value=1)
    state = serializers.ChoiceField(choices=["active", "archived", "trash"], required=False)
    unread = serializers.BooleanField(required=False)
    assignee_id = serializers.IntegerField(min_value=1, allow_null=True, required=False)
    personal_read = serializers.BooleanField(required=False)
    starred = serializers.BooleanField(required=False)
    person_id = serializers.UUIDField(required=False)
    company_id = serializers.UUIDField(required=False)
    deal_id = serializers.UUIDField(required=False)


@extend_schema(
    methods=["GET"],
    responses=inline_serializer(
        "ThreadDetail",
        {
            "thread": ThreadOutput(),
            "messages": serializers.ListField(child=serializers.DictField()),
            "remote_policy": serializers.CharField(),
            "message_count": serializers.IntegerField(),
            "attachment_count": serializers.IntegerField(),
            "latest_inbound_sender": serializers.CharField(),
            "latest_inbound_to": serializers.ListField(child=serializers.CharField()),
            "latest_inbound_cc": serializers.ListField(child=serializers.CharField()),
        },
    ),
)
@extend_schema(methods=["PATCH", "DELETE"], request=ThreadChange, responses=ThreadOutput)
@api_view(["GET", "PATCH", "DELETE"])
def detail(request, thread_id):
    thread = get_object_or_404(Thread, pk=thread_id)
    require_mailbox(request.user, thread.mailbox_id, write=request.method != "GET")
    if request.method == "DELETE":
        require_workspace_admin(membership_for(request.user))
    if request.method == "GET":
        start = offset(request)
        messages = list(
            thread.message_set.prefetch_related("attachment_set").order_by("-received_at", "-id")[
                start : start + 200
            ]
        )
        messages.reverse()
        latest = (
            thread.message_set.filter(direction="inbound", automatic=False)
            .order_by("-received_at", "-id")
            .first()
        )
        return Response(
            {
                "thread": describe(thread),
                "messages": [
                    {
                        "id": m.pk,
                        "direction": m.direction,
                        "purpose": m.purpose,
                        "sender": m.sender,
                        "recipients": m.recipients,
                        "to_recipients": m.to_recipients or m.recipients,
                        "cc_recipients": m.cc_recipients,
                        "text": m.text,
                        "html": m.html,
                        "automatic": m.automatic,
                        "received_at": m.received_at,
                        "attachment_warning": m.attachment_warning,
                        "attachments": [
                            {"id": a.pk, "name": a.name, "size": a.size}
                            for a in m.attachment_set.all()
                        ],
                    }
                    for m in messages
                ],
                "remote_policy": "local_only",
                "message_count": thread.message_set.count(),
                "attachment_count": Attachment.objects.filter(message__thread=thread).count(),
                "latest_inbound_to": (latest.to_recipients or latest.recipients) if latest else [],
                "latest_inbound_cc": latest.cc_recipients if latest else [],
                "latest_inbound_sender": thread.message_set.filter(
                    direction="inbound", automatic=False
                )
                .order_by("-received_at", "-id")
                .values_list("sender", flat=True)
                .first()
                or "",
            }
        )
    serializer = ThreadChange(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        lock_writer(membership_for(request.user))
        thread = Thread.objects.select_for_update().get(pk=thread.pk)
        require_mailbox(request.user, thread.mailbox_id, write=True)
        if data.pop("revision") != thread.revision:
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        if request.method == "DELETE":
            if thread.state != "trash":
                raise ValidationError("Move the conversation to trash first")
            for message in thread.message_set.all():
                Tombstone.objects.get_or_create(
                    mailbox=thread.mailbox, raw_digest=message.raw_digest
                )
            files = [a.file for a in Attachment.objects.filter(message__thread=thread)]
            from campaigns.models import SendIntent

            if SendIntent.objects.filter(
                conversation_thread=thread, state__in=["queued", "submitting"]
            ).exists():
                raise ValidationError("Cancel pending replies before deleting the conversation")
            try:
                thread.delete()
            except ProtectedError:
                raise ValidationError("Conversation has retained linked records") from None
            for file in files:
                transaction.on_commit(lambda file=file: file.delete(save=False))
            audit(request.user, "conversation.deleted", thread_id)
            return Response(status=204)
        if service.update(request, thread, data):
            return Response(describe(thread))
        if data.get("assignee_id") is not None:
            user = get_object_or_404(get_user_model(), pk=data["assignee_id"], is_active=True)
            if (
                not MailboxGrant.objects.filter(
                    mailbox_id=thread.mailbox_id, user=user, can_send=True
                ).exists()
                or not Membership.objects.filter(user=user, active=True)
                .exclude(role="viewer")
                .exists()
            ):
                raise ValidationError("Assignee requires active mailbox access")
        for key, value in data.items():
            setattr(thread, key, value)
        thread.revision += 1
        thread.save()
        audit(request.user, "conversation.updated", thread.pk)
    return Response(describe(thread))


def attachment_scope(user, item):
    if item.draft_id:
        from .drafts import scope

        get_object_or_404(scope(user), pk=item.draft_id)
        mailbox_id = item.draft.mailbox_id
    elif item.intent_id:
        mailbox_id = item.intent.campaign.mailbox_id
    else:
        mailbox_id = item.message.mailbox_id
    require_mailbox(user, mailbox_id, write=bool(item.draft_id))
    member = membership_for(user)
    grant = MailboxGrant.objects.filter(user=user, mailbox_id=mailbox_id).first()
    if not grant or (item.draft_id and (not grant.can_send or member.role == "viewer")):
        raise PermissionDenied()
    return (
        member.pk,
        member.role,
        member.security_version,
        grant.pk,
        mailbox_id,
        item.draft_id,
        item.intent_id,
        item.message_id,
        item.file.name,
        item.name,
    )


@extend_schema(responses={(200, "application/octet-stream"): bytes})
@api_view(["GET"])
def attachment(request, attachment_id):
    items = Attachment.objects.select_related("message", "draft", "intent__campaign")
    item = get_object_or_404(items, pk=attachment_id)
    initial = attachment_scope(request.user, item)
    # Opening storage may take time. Recheck the same grant and file before handing it to WSGI.
    stream = item.file.open("rb")
    try:
        current = get_object_or_404(items, pk=attachment_id)
        if attachment_scope(request.user, current) != initial:
            raise PermissionDenied()
        reply = FileResponse(
            stream,
            as_attachment=True,
            filename=item.name,
            content_type="application/octet-stream",
        )
    except Exception:
        stream.close()
        raise
    reply["Cache-Control"] = "no-store"
    reply["X-Content-Type-Options"] = "nosniff"
    return reply


@extend_schema(
    request=None,
    responses=inline_serializer("MailboxSyncRequested", {"status": serializers.CharField()}),
)
@api_view(["POST"])
def sync(request, mailbox_id):
    require_mailbox(request.user, mailbox_id, write=True)
    from .tasks import synchronize_mailbox

    try:
        synchronize_mailbox.apply_async(args=[str(mailbox_id)], retry=False)
    except Exception:
        return Response({"status": "worker_unavailable"}, status=503)
    audit(request.user, "mailbox.sync_requested", mailbox_id)
    return Response({"status": "queued"}, status=202)


class CorrespondenceInput(serializers.Serializer):
    extra_to = serializers.ListField(child=serializers.EmailField(), max_length=19, default=list)
    cc = serializers.ListField(child=serializers.EmailField(), max_length=19, default=list)
    bcc = serializers.ListField(child=serializers.EmailField(), max_length=19, default=list)
    draft_id = serializers.UUIDField(required=False)
    draft_revision = serializers.IntegerField(min_value=1, required=False)
    purpose = serializers.ChoiceField(
        choices=["correspondence", "marketing"], default="correspondence"
    )
    request_key = serializers.UUIDField()
    mailbox_id = serializers.UUIDField()
    thread_id = serializers.UUIDField(required=False)
    revision = serializers.IntegerField(min_value=1, required=False)
    recipient = serializers.EmailField()
    subject = serializers.CharField(max_length=200)
    text = serializers.CharField(max_length=50000, trim_whitespace=False)
    language = serializers.ChoiceField(
        choices=[
            "pl",
            "en",
            "de",
            "tr",
            "ru",
            "lt",
            "lv",
            "it",
            "fr",
            "es",
            "uk",
            "nl",
            "cs",
            "sk",
            "pt",
        ],
        default="en",
    )

    def validate(self, data):
        if ("draft_id" in data) != ("draft_revision" in data):
            raise ValidationError("Draft ID and revision must be supplied together")
        addresses = [data["recipient"], *data["extra_to"], *data["cc"], *data["bcc"]]
        if len(addresses) > 20 or len({address.casefold() for address in addresses}) != len(
            addresses
        ):
            raise ValidationError("Choose at most 20 unique recipients across To, Cc and Bcc")
        if data["purpose"] == "marketing" and len(addresses) > 1:
            raise ValidationError("Use a campaign for per-recipient marketing preferences")
        return data

    def validate_subject(self, value):
        if "\r" in value or "\n" in value:
            raise serializers.ValidationError("Invalid subject")
        return value


@extend_schema(
    request=CorrespondenceInput,
    responses=inline_serializer(
        "CorrespondenceQueued",
        {"intent_id": serializers.UUIDField(), "status": serializers.CharField()},
    ),
)
@api_view(["POST"])
def send(request):
    serializer = CorrespondenceInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    from .sending import queue_correspondence

    intent = queue_correspondence(request.user, serializer.validated_data)
    return Response({"intent_id": intent.pk, "status": intent.state}, status=202)


@extend_schema(request=ThreadChange, responses={204: None})
@api_view(["DELETE"])
def delete_message(request, message_id):
    require_workspace_admin(membership_for(request.user))
    item = get_object_or_404(Message.objects.select_related("thread"), pk=message_id)
    require_mailbox(request.user, item.mailbox_id, write=True)
    serializer = ThreadChange(data=request.data)
    serializer.is_valid(raise_exception=True)
    with transaction.atomic():
        thread = Thread.objects.select_for_update().get(pk=item.thread_id)
        if serializer.validated_data["revision"] != thread.revision:
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        Tombstone.objects.get_or_create(mailbox_id=item.mailbox_id, raw_digest=item.raw_digest)
        files = [a.file for a in item.attachment_set.all()]
        item.delete()
        for file in files:
            transaction.on_commit(lambda file=file: file.delete(save=False))
        thread.revision += 1
        thread.save()
        audit(request.user, "message.deleted", message_id)
    return Response(status=204)


class MailboxAssignee(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()


@extend_schema(responses=MailboxAssignee(many=True))
@api_view(["GET"])
def assignees(request, mailbox_id):
    mailbox = require_mailbox(request.user, mailbox_id)
    members = (
        Membership.objects.filter(organization=mailbox.organization, active=True)
        .exclude(role="viewer")
        .values_list("user_id", flat=True)
    )
    users = (
        get_user_model()
        .objects.filter(
            is_active=True,
            pk__in=members,
            mailboxgrant__mailbox=mailbox,
            mailboxgrant__can_send=True,
        )
        .order_by("username")
    )
    return Response(list(users.values("id", "username")))
