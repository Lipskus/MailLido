from django.conf import settings
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit, require_recent

from .client import PublicUnavailable
from .models import SyncState
from .services import initialize, validate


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
        },
    )
)
@api_view(["GET"])
def readiness(request):
    require_workspace_admin(membership_for(request.user))
    state = SyncState.objects.filter(pk=1).first()
    return Response(
        {
            "configured": configured(),
            "initialized": bool(state and state.generation),
            "paused": not state or state.paused,
            "tracking_enabled": False,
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
    if action not in {"test", "initialize"}:
        return Response(status=404)
    if not configured():
        return Response({"status": "configuration_required", "ready": False}, status=409)
    from campaigns.services import public_client

    try:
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
