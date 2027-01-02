"""Administrative view of a single member. Never return unassigned mailbox names."""

from django.db import transaction
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from mailboxes.access import grant_access
from mailboxes.models import MailboxGrant
from sales.models import Opportunity, Task

from .identity_views import _locked_admin
from .models import Membership
from .permissions import membership_for, require_workspace_admin
from .security import audit

ACCESS = ["none", "read", "send"]


class Change(serializers.Serializer):
    mailbox = serializers.UUIDField()
    previous = serializers.ChoiceField(choices=ACCESS)
    access = serializers.ChoiceField(choices=ACCESS)


class Changes(serializers.Serializer):
    member_id = serializers.IntegerField(min_value=1)
    version = serializers.IntegerField(min_value=1)
    changes = Change(many=True, allow_empty=False, max_length=200)


def assignments(actor, target):
    rights = dict(
        MailboxGrant.objects.filter(user=target.user).values_list("mailbox_id", "can_send")
    )
    visible = (
        MailboxGrant.objects.filter(
            mailbox__organization=actor.organization, user=actor.user, can_send=True
        )
        .select_related("mailbox")
        .order_by("mailbox__email", "pk")
    )
    return [
        {
            "id": g.mailbox_id,
            "email": g.mailbox.email or g.mailbox.name,
            "access": "send"
            if rights.get(g.mailbox_id)
            else "read"
            if g.mailbox_id in rights
            else "none",
        }
        for g in visible
    ]


@extend_schema(methods=["GET"], operation_id="team_control_read", responses=OpenApiTypes.OBJECT)
@extend_schema(
    methods=["POST"],
    operation_id="team_control_write",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET", "POST"])
@transaction.atomic
def team_control(request):
    actor = membership_for(request.user)
    require_workspace_admin(actor)
    writing = request.method == "POST"
    if writing:
        actor = _locked_admin(request, actor)
        form = Changes(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        member_id = data["member_id"]
    else:
        member_id = serializers.IntegerField(min_value=1, max_value=2**63 - 1).run_validation(
            request.query_params.get("member_id")
        )
    target = Membership.objects.filter(organization=actor.organization, pk=member_id).first()
    if not target:
        raise PermissionDenied()
    editable = (
        target.pk != actor.pk
        and target.role != "owner"
        and (actor.role == "owner" or target.role != "admin")
    )
    boxes = assignments(actor, target)
    if writing:
        if not editable or not target.active:
            raise PermissionDenied()
        if target.security_version != data["version"]:
            return Response({"error": "stale"}, status=409)
        before = {item["id"]: item["access"] for item in boxes}
        for change in data["changes"]:
            key = change["mailbox"]
            if key not in before:
                raise PermissionDenied()
            if before.pop(key) != change["previous"]:
                return Response({"error": "stale"}, status=409)
            if change["access"] == "send" and target.role == "viewer":
                raise ValidationError("Viewer cannot send")
        for change in data["changes"]:
            box = (
                MailboxGrant.objects.select_related("mailbox")
                .get(mailbox_id=change["mailbox"], user=actor.user, can_send=True)
                .mailbox
            )
            if change["access"] == "none":
                MailboxGrant.objects.filter(user=target.user, mailbox=box).delete()
                audit(request.user, "mailbox.access_revoked", box.pk)
            else:
                grant_access(request.user, box, target.user, can_send=change["access"] == "send")
        boxes = assignments(actor, target)
    return Response(
        {
            "version": target.security_version,
            "role": target.role,
            "active": target.active,
            "can_export": target.can_export,
            "editable": editable,
            "boxes": boxes,
            "tasks": Task.objects.filter(owner=target.user, completed_at=None).count()
            if editable
            else None,
            "deals": Opportunity.objects.filter(owner=target.user)
            .exclude(stage__in=["won", "lost"])
            .count()
            if editable
            else None,
        }
    )
