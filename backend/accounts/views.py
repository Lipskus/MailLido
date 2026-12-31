import hashlib
import json

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.core.cache import cache
from django.db import connection
from django.db.models import Q
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_GET, require_POST
from drf_spectacular.utils import PolymorphicProxySerializer, extend_schema
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import LoginSession, Membership, MFADevice
from .permissions import can_export, membership_for, require_workspace_admin
from .security import audit, establish_session, mfa_verified, needs_mfa
from .serializers import PendingSessionSerializer, SessionSerializer, WorkspaceSerializer


@require_GET
def live(request):
    return JsonResponse({"status": "ok", "service": "core"})


@require_GET
def ready(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception:
        return JsonResponse({"status": "unavailable"}, status=503)
    return JsonResponse({"status": "ok"})


@require_GET
def csrf(request):
    response = JsonResponse({"csrfToken": get_token(request)})
    response["Cache-Control"] = "no-store"
    return response


@require_POST
@csrf_protect
def sign_in(request):
    if len(request.body) > 4096:
        return JsonResponse({"error": {"code": "invalid_request"}}, status=400)
    try:
        data = json.loads(request.body)
        username, password = data["username"], data["password"]
        if not isinstance(username, str) or not isinstance(password, str):
            raise ValueError
    except (ValueError, KeyError, TypeError):
        return JsonResponse({"error": {"code": "invalid_request"}}, status=400)
    # Resolve only a unique address. Never guess which account an old duplicate denotes.
    if "\x00" in username:
        return JsonResponse({"error": {"code": "invalid_request"}}, status=400)
    ambiguous = False
    if "@" in username:
        address = username.strip()
        matches = list(
            get_user_model()
            .objects.filter(Q(email__iexact=address) | Q(username__iexact=address))
            .values_list("username", flat=True)[:2]
        )
        ambiguous = len(matches) > 1
        if len(matches) == 1:
            username = matches[0]
    # Account and source limits. Do not trust caller-supplied forwarding headers.
    subjects = ["account:" + username.casefold(), "source:" + request.META.get("REMOTE_ADDR", "")]
    try:
        for subject in subjects:
            key = "login:" + hashlib.sha256(subject.encode()).hexdigest()
            cache.add(key, 0, timeout=300)
            if cache.incr(key) > 15:
                response = JsonResponse({"error": {"code": "rate_limited"}}, status=429)
                response["Retry-After"] = "300"
                return response
    except Exception:
        return JsonResponse({"error": {"code": "auth_unavailable"}}, status=503)
    user = authenticate(request, username=username, password=password)
    if ambiguous or user is None or not Membership.objects.filter(user=user, active=True).exists():
        return JsonResponse({"error": {"code": "invalid_credentials"}}, status=401)
    login(request, user)
    establish_session(request, user, Membership.objects.get(user=user))
    audit(user, "session.login")
    return JsonResponse({"csrfToken": get_token(request)})


@require_POST
@csrf_protect
def sign_out(request):
    if request.user.is_authenticated:
        LoginSession.objects.filter(
            user=request.user, session_key=request.session.session_key
        ).update(revoked=True)
        audit(request.user, "session.logout")
    logout(request)
    return JsonResponse({"status": "ok"})


@extend_schema(
    responses=PolymorphicProxySerializer(
        component_name="SessionState",
        serializers=[SessionSerializer, PendingSessionSerializer],
        resource_type_field_name=None,
    )
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def session(request):
    membership = membership_for(request.user)
    if needs_mfa(request.user, membership) and not mfa_verified(request):
        return Response(
            {
                "mfa_required": True,
                "mfa_enrolled": MFADevice.objects.filter(
                    user=request.user, confirmed=True
                ).exists(),
            }
        )
    return Response(
        {
            "mfa_enrolled": MFADevice.objects.filter(user=request.user, confirmed=True).exists(),
            "can_export": can_export(membership),
            "username": request.user.username,
            "role": membership.role,
            "workspace": membership.organization.name,
        }
    )


@extend_schema(request=WorkspaceSerializer, responses=WorkspaceSerializer)
@api_view(["GET", "PATCH"])
def workspace(request):
    membership = membership_for(request.user)
    organization = membership.organization
    if request.method == "PATCH":
        require_workspace_admin(membership)
        serializer = WorkspaceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        for key, value in serializer.validated_data.items():
            setattr(organization, key, value)
        organization.save(update_fields=list(serializer.validated_data))
        audit(request.user, "workspace.updated", organization.pk)
    return Response(
        {
            "name": organization.name,
            "timezone": organization.timezone,
            "currency": organization.currency,
        }
    )


def csrf_failure(request, reason=""):
    return JsonResponse({"error": {"code": "csrf_failed"}}, status=403)
