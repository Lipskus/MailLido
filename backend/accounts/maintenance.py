"""Private diagnostics and explicitly requested, mailbox-scoped retention."""

from datetime import timedelta

from django.db import transaction
from django.db.models import Sum
from django.db.models.deletion import ProtectedError
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from campaigns.models import SendAttempt, SendIntent
from contacts.models import Contact
from conversations.models import Attachment, SyncCursor, Thread, Tombstone
from mailboxes.access import visible_mailboxes

from .models import ServiceHeartbeat, StoragePolicy
from .permissions import membership_for, require_workspace_admin
from .security import audit, require_recent


def heartbeat(component):
    if component not in {"dispatch", "mailbox-sync", "recipient-sync"}:
        raise ValueError("Unknown component")
    ServiceHeartbeat.objects.update_or_create(
        component=component, defaults={"checked_at": timezone.now()}
    )


def candidates(user, policy):
    allowed = visible_mailboxes(user).filter(mailboxgrant__user=user, mailboxgrant__can_send=True)
    if not policy.trash_days:
        return Thread.objects.none(), Contact.objects.none()
    cutoff = timezone.now() - timedelta(days=policy.trash_days)
    return Thread.objects.filter(
        mailbox__in=allowed, state="trash", updated_at__lt=cutoff
    ), Contact.objects.filter(state="trash", updated_at__lt=cutoff)


class PolicyInput(serializers.Serializer):
    trash_days = serializers.IntegerField(min_value=0, max_value=3650)
    attachment_limit_mb = serializers.IntegerField(min_value=1, max_value=1048576)

    def validate_trash_days(self, value):
        if 0 < value < 7:
            raise ValidationError("Choose zero or at least seven days")
        return value


class StorageOutput(PolicyInput):
    attachment_bytes = serializers.IntegerField()
    threads_eligible = serializers.IntegerField()
    contacts_eligible = serializers.IntegerField()
    automatic_cleanup = serializers.BooleanField()


def state(user, policy):
    threads, contacts = candidates(user, policy)
    return {
        "trash_days": policy.trash_days,
        "attachment_limit_mb": policy.attachment_limit_mb,
        "attachment_bytes": Attachment.objects.aggregate(total=Sum("size"))["total"] or 0,
        "threads_eligible": threads.count(),
        "contacts_eligible": contacts.count(),
        "automatic_cleanup": False,
    }


@extend_schema(methods=["GET"], responses=StorageOutput)
@extend_schema(methods=["PUT"], request=PolicyInput, responses=StorageOutput)
@api_view(["GET", "PUT"])
def storage(request):
    member = membership_for(request.user)
    require_workspace_admin(member)
    policy, _ = StoragePolicy.objects.get_or_create(pk=1)
    if request.method == "PUT":
        require_recent(request)
        if member.role != "owner":
            raise PermissionDenied("Only owner changes storage policy")
        serializer = PolicyInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            policy = StoragePolicy.objects.select_for_update().get(pk=1)
            for key, value in serializer.validated_data.items():
                setattr(policy, key, value)
            policy.save()
            audit(request.user, "storage.policy_changed")
    return Response(state(request.user, policy))


class CleanupInput(serializers.Serializer):
    confirm = serializers.BooleanField()


class CleanupOutput(serializers.Serializer):
    threads_deleted = serializers.IntegerField()
    contacts_deleted = serializers.IntegerField()
    blocked = serializers.IntegerField()


@extend_schema(request=CleanupInput, responses=CleanupOutput)
@api_view(["POST"])
def cleanup(request):
    require_workspace_admin(membership_for(request.user))
    require_recent(request)
    serializer = CleanupInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    if serializer.validated_data["confirm"] is not True:
        raise ValidationError("Explicit confirmation required")
    policy, _ = StoragePolicy.objects.get_or_create(pk=1)
    threads, contacts = candidates(request.user, policy)
    result = {"threads_deleted": 0, "contacts_deleted": 0, "blocked": 0}
    for identifier in list(threads.order_by("updated_at").values_list("pk", flat=True)[:100]):
        try:
            with transaction.atomic():
                current, _ = candidates(request.user, StoragePolicy.objects.get(pk=1))
                thread = current.select_for_update().filter(pk=identifier).first()
                if not thread:
                    continue
                if SendIntent.objects.filter(
                    conversation_thread=thread, state__in=["queued", "submitting"]
                ).exists():
                    result["blocked"] += 1
                    continue
                for item in thread.message_set.all():
                    Tombstone.objects.get_or_create(
                        mailbox=thread.mailbox, raw_digest=item.raw_digest
                    )
                files = [a.file for a in Attachment.objects.filter(message__thread=thread)]
                thread.delete()
                for file in files:
                    transaction.on_commit(lambda file=file: file.delete(save=False))
                audit(request.user, "conversation.retention_deleted", identifier)
            result["threads_deleted"] += 1
        except ProtectedError:
            result["blocked"] += 1
    for identifier in list(contacts.order_by("updated_at").values_list("pk", flat=True)[:100]):
        try:
            with transaction.atomic():
                _, current = candidates(request.user, StoragePolicy.objects.get(pk=1))
                contact = current.select_for_update().filter(pk=identifier).first()
                if not contact:
                    continue
                contact.delete()
                audit(request.user, "contact.retention_deleted", identifier)
            result["contacts_deleted"] += 1
        except ProtectedError:
            result["blocked"] += 1
    return Response(result)


class Diagnostics(serializers.Serializer):
    recovery = serializers.DictField(child=serializers.DateTimeField(allow_null=True))
    heartbeats = serializers.ListField(child=serializers.DictField())
    mailbox_sync = serializers.ListField(child=serializers.DictField())
    uncertain_submissions = serializers.IntegerField()


@extend_schema(responses=Diagnostics)
@api_view(["GET"])
def diagnostics(request):
    require_workspace_admin(membership_for(request.user))
    allowed = visible_mailboxes(request.user)
    now = timezone.now()
    stored = {h.component: h.checked_at for h in ServiceHeartbeat.objects.all()}
    return Response(
        {
            "recovery": {k: stored.get("recovery-" + k) for k in ("backup", "restore", "offsite")},
            "heartbeats": [
                {
                    "component": name,
                    "checked_at": stored.get(name),
                    "status": "unknown"
                    if name not in stored
                    else "current"
                    if now - stored[name] < timedelta(minutes=5)
                    else "stale",
                }
                for name in ("dispatch", "mailbox-sync", "recipient-sync")
            ],
            "mailbox_sync": list(
                SyncCursor.objects.filter(mailbox__in=allowed).values(
                    "mailbox_id", "folder", "status", "checked_at"
                )
            ),
            "uncertain_submissions": SendAttempt.objects.filter(
                intent__campaign__mailbox__in=allowed, state__in=["unknown", "submitting"]
            ).count(),
        }
    )
