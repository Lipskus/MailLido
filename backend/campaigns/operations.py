from django.conf import settings
from django.db import transaction
from django.db.models import Exists, OuterRef
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit, require_recent
from mailboxes.access import require_mailbox, visible_mailboxes

from .models import AttemptReview, Campaign, DeliveryControl, SendAttempt, SendIntent


class DeliveryState(serializers.Serializer):
    enabled_by_operator = serializers.BooleanField()
    paused = serializers.BooleanField()
    version = serializers.CharField()


def state():
    return {
        "enabled_by_operator": settings.CORE_SENDING_ENABLED,
        "paused": DeliveryControl.objects.filter(pk=1, paused=True).exists(),
        "version": getattr(settings, "CORE_VERSION", "development"),
    }


@extend_schema(methods=["GET"], responses=DeliveryState)
@extend_schema(
    methods=["POST"],
    request=inline_serializer("DeliveryChange", {"paused": serializers.BooleanField()}),
    responses=DeliveryState,
)
@api_view(["GET", "POST"])
def control(request):
    member = membership_for(request.user)
    require_workspace_admin(member)
    if request.method == "POST":
        require_recent(request)
        paused = request.data.get("paused")
        if type(paused) is not bool:
            raise ValidationError("A boolean pause flag is required")
        if not paused and (member.role != "owner" or not settings.CORE_SENDING_ENABLED):
            raise PermissionDenied("Owner and operator enablement are required")
        with transaction.atomic():
            item, _ = DeliveryControl.objects.get_or_create(pk=1)
            item = DeliveryControl.objects.select_for_update().get(pk=item.pk)
            if (
                not paused
                and SendAttempt.objects.annotate(
                    reviewed=Exists(AttemptReview.objects.filter(attempt_id=OuterRef("pk")))
                )
                .filter(state__in=["unknown", "submitting"], reviewed=False)
                .exists()
            ):
                raise ValidationError("Review unresolved attempts before resuming global delivery")
            item.paused = paused
            item.save()
            if paused:
                Campaign.objects.filter(state="running").update(state="paused")
            audit(request.user, "delivery.paused" if paused else "delivery.enabled")
    return Response(state())


class IntentOutput(serializers.Serializer):
    id = serializers.UUIDField()
    campaign_id = serializers.UUIDField()
    recipient = serializers.EmailField()
    recipient_count = serializers.IntegerField()
    subject = serializers.CharField()
    state = serializers.CharField()
    step = serializers.IntegerField()
    attempt_id = serializers.UUIDField(allow_null=True)
    reviewed = serializers.BooleanField()
    result_code = serializers.CharField()
    created_at = serializers.DateTimeField()


@extend_schema(
    responses=inline_serializer(
        "OutboxPage", {"count": serializers.IntegerField(), "results": IntentOutput(many=True)}
    )
)
@api_view(["GET"])
def ledger(request):
    query = (
        SendIntent.objects.filter(campaign__mailbox__in=visible_mailboxes(request.user))
        .select_related("sendattempt")
        .annotate(reviewed=Exists(AttemptReview.objects.filter(attempt__intent_id=OuterRef("pk"))))
        .order_by("-created_at", "id")
    )
    if status := request.query_params.get("state"):
        if status not in {
            "queued",
            "submitting",
            "unknown",
            "accepted",
            "rejected",
            "failed",
            "suppressed",
            "cancelled",
            "blocked",
            "replied",
            "bounced",
        }:
            raise ValidationError("Invalid outbox state")
        query = query.filter(state=status)
    try:
        offset = int(request.query_params.get("offset", "0"))
        if offset < 0 or offset > 1000000:
            raise ValueError
    except ValueError:
        raise ValidationError("Invalid page offset") from None
    result = []
    for intent in query[offset : offset + 100]:
        attempt = getattr(intent, "sendattempt", None)
        result.append(
            {
                "id": intent.pk,
                "campaign_id": intent.campaign_id,
                "recipient": intent.recipient,
                "recipient_count": intent.recipient_count,
                "subject": intent.subject,
                "state": intent.state,
                "step": intent.step,
                "attempt_id": attempt.pk if attempt else None,
                "result_code": attempt.code if attempt else "",
                "reviewed": intent.reviewed,
                "created_at": intent.created_at,
            }
        )
    return Response({"count": query.count(), "results": result})


class ReviewInput(serializers.Serializer):
    note = serializers.CharField(min_length=10, max_length=1000)


@extend_schema(request=ReviewInput, responses={204: None})
@api_view(["POST"])
def review(request, attempt_id):
    require_workspace_admin(membership_for(request.user))
    require_recent(request)
    serializer = ReviewInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    attempt = get_object_or_404(
        SendAttempt.objects.select_related("intent__campaign"), pk=attempt_id
    )
    require_mailbox(request.user, attempt.intent.campaign.mailbox_id, write=True)
    with transaction.atomic():
        attempt = SendAttempt.objects.select_for_update().get(pk=attempt.pk)
        if attempt.state != "unknown":
            raise ValidationError("Only unknown attempts require review")
        AttemptReview.objects.get_or_create(
            attempt=attempt,
            defaults={"actor": request.user, "note": serializer.validated_data["note"]},
        )
        audit(request.user, "delivery.uncertain_attempt_reviewed", attempt.pk)
    return Response(status=204)
