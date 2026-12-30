from datetime import timedelta

from django.conf import settings
from django.db.models import Q
from django.utils import timezone
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit, require_recent
from campaigns.models import Campaign, TrackingLink
from mailboxes.access import visible_mailboxes

from .client import PublicUnavailable
from .models import SyncState
from .services import initialize, retry_paused, validate


def configured():
    return all(
        getattr(settings, key, "")
        for key in [
            "PUBLIC_CONTROL_ORIGIN",
            "PUBLIC_CONTROL_CA",
            "PUBLIC_CONTROL_CLIENT_CERT",
            "PUBLIC_CONTROL_CLIENT_KEY",
            "PUBLIC_RECIPIENT_ORIGIN",
        ]
    )


@extend_schema(
    responses=inline_serializer(
        "RecipientReadiness",
        {
            "configured": serializers.BooleanField(),
            "initialized": serializers.BooleanField(),
            "paused": serializers.BooleanField(),
            "tracking_enabled": serializers.BooleanField(),
            "tracking_health": serializers.CharField(),
        },
    )
)
@api_view(["GET"])
def readiness(request):
    require_workspace_admin(membership_for(request.user))
    state = SyncState.objects.filter(pk=1).first()
    boxes = visible_mailboxes(request.user)
    links = TrackingLink.objects.filter(
        intent__campaign__mailbox__in=boxes, expires_at__gt=timezone.now()
    )
    enabled = Campaign.objects.filter(mailbox__in=boxes, tracking_enabled=True).exists()
    stale = links.filter(
        Q(available=False)
        | Q(checked_at__isnull=True)
        | Q(checked_at__lt=timezone.now() - timedelta(minutes=5))
    ).exists()
    return Response(
        {
            "configured": configured(),
            "initialized": bool(state and state.generation),
            "paused": not state or state.paused,
            "tracking_enabled": enabled,
            "tracking_health": "stale_or_unavailable"
            if stale
            else "current"
            if links.exists()
            else "not_observed"
            if enabled
            else "disabled",
        }
    )


@extend_schema(
    request=None,
    responses=inline_serializer(
        "RecipientCheck", {"status": serializers.CharField(), "ready": serializers.BooleanField()}
    ),
)
@api_view(["POST"])
def check(request, action):
    require_workspace_admin(membership_for(request.user))
    if action == "public-test":
        from .probe import probe

        try:
            probe(settings.PUBLIC_RECIPIENT_ORIGIN)
            return Response({"status": "public_https_reachable_from_core", "ready": True})
        except (PublicUnavailable, ValueError, OSError):
            return Response({"status": "public_https_unavailable", "ready": False}, status=503)
    if action not in {"test", "initialize", "retry-paused"}:
        return Response(status=404)
    if not configured():
        return Response({"status": "configuration_required", "ready": False}, status=409)
    from campaigns.services import public_client

    try:
        if action == "retry-paused":
            require_recent(request)
            state = SyncState.objects.filter(pk=1).first()
            if not state or not state.generation or not state.paused:
                return Response({"status": "paused_state_required", "ready": False}, status=409)
            audit(request.user, "recipient_control.retry_requested")
            try:
                caught_up = retry_paused(public_client())
            except (PublicUnavailable, ValueError, OSError):
                audit(request.user, "recipient_control.retry_failed")
                return Response({"status": "reconciliation_required", "ready": False}, status=503)
            outcome = "caught_up_paused" if caught_up else "more_events_paused"
            audit(request.user, "recipient_control." + outcome)
            return Response({"status": outcome, "ready": False})
        client = public_client()
        if action == "initialize":
            require_recent(request)
            initialize(client)
            audit(request.user, "recipient_control.initialized")
        reply = client.call("status", {})
        state = SyncState.objects.filter(pk=1).first()
        validate(reply, {"sequence"}, state.generation if state else None)
        return Response(
            {"status": "reachable", "ready": bool(state and state.generation and not state.paused)}
        )
    except (PublicUnavailable, ValueError, OSError):
        return Response(
            {"status": "unavailable_or_reconciliation_required", "ready": False}, status=503
        )
