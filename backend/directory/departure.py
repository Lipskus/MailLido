"""Private directory pilot. Inventory ownership without exposing message content."""

from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from accounts.models import LoginSession, Membership
from accounts.permissions import require_workspace_admin
from accounts.security import audit
from mailboxes.models import MailboxGrant
from sales.models import Opportunity, Task

from .exports import finish
from .models import DirectoryExport, MailboxReadKey, OwnershipOffer, Person
from .ownership import authenticated_member


class DepartureCounts(serializers.Serializer):
    people = serializers.IntegerField()
    open_tasks = serializers.IntegerField()
    open_opportunities = serializers.IntegerField()
    sessions = serializers.IntegerField()
    mailboxes = serializers.IntegerField()
    read_keys = serializers.IntegerField()
    exports = serializers.IntegerField()
    pending_ownership = serializers.BooleanField()
    security_version = serializers.IntegerField()


def pending_exports(target):
    return DirectoryExport.objects.filter(membership=target, state__in=["scheduled", "ready"])


def outstanding_keys(target):
    return MailboxReadKey.objects.filter(membership=target, revoked_at=None)


@extend_schema(responses=DepartureCounts)
@api_view(["GET"])
@transaction.atomic
def preview(request, member_id: int):
    actor = authenticated_member(request)
    require_workspace_admin(actor)
    target = (
        Membership.objects.select_for_update()
        .filter(pk=member_id, organization=actor.organization, active=True)
        .exclude(role="owner")
        .exclude(pk=actor.pk)
        .first()
    )
    if not target or (target.role == "admin" and actor.role != "owner"):
        raise PermissionDenied()
    user = target.user
    deals = Opportunity.objects.filter(owner=user).exclude(stage__in=["won", "lost"])
    counts = {
        "people": Person.objects.filter(owner=user, merged_into=None).count(),
        "open_tasks": Task.objects.filter(owner=user, completed_at=None).count(),
        "open_opportunities": deals.count(),
        "sessions": LoginSession.objects.filter(user=user, revoked=False).count(),
        "mailboxes": MailboxGrant.objects.filter(user=user).count(),
        "read_keys": outstanding_keys(target).filter(expires_at__gt=timezone.now()).count(),
        "exports": pending_exports(target).count(),
        "pending_ownership": OwnershipOffer.objects.filter(
            successor=target, state="pending"
        ).exists(),
        "security_version": target.security_version,
    }
    response = Response(DepartureCounts(counts).data)
    response["Cache-Control"] = "private, no-store"
    return response


def invalidate(actor, target):
    """Called under the membership edit transaction before grants are removed."""
    for key in outstanding_keys(target).select_for_update().order_by("pk"):
        key.revoked_at = timezone.now()
        key.save(update_fields=["revoked_at"])
        audit(actor, "directory.read_key_revoked", key.pk)
    for job in pending_exports(target).select_for_update().order_by("pk"):
        finish(job, actor, "blocked")
