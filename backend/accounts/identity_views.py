import secrets
import time
from datetime import UTC, timedelta

import pyotp
from django.apps import apps
from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.hashers import check_password
from django.contrib.auth.password_validation import validate_password
from django.contrib.sessions.models import Session as StoredSession
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.db.models import Count, Q
from django.middleware.csrf import get_token
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from django.views.decorators.csrf import csrf_protect
from drf_spectacular.utils import OpenApiParameter, extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.exceptions import ValidationError as APIValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .handover import TransferConflict, decide
from .models import (
    AuditEvent,
    Invitation,
    LoginSession,
    Membership,
    MFADevice,
    Organization,
    OwnershipRequest,
)
from .permissions import membership_for, require_workspace_admin
from .security import (
    audit,
    cipher,
    establish_session,
    mfa_verified,
    needs_mfa,
    require_pending,
    require_recent,
    token_digest,
    verify_mfa,
)


class TokenSerializer(serializers.Serializer):
    token = serializers.CharField(max_length=128, trim_whitespace=True)
    recovery = serializers.BooleanField(default=False)


class ReauthSerializer(serializers.Serializer):
    password = serializers.CharField(max_length=1024, trim_whitespace=False, write_only=True)
    token = serializers.CharField(max_length=128, required=False, default="", allow_blank=True)


@extend_schema(
    request=None,
    responses=inline_serializer(
        "MFAEnrollment", {"secret": serializers.CharField(), "uri": serializers.CharField()}
    ),
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def enroll(request):
    require_pending(request)
    with transaction.atomic():
        get_user_model().objects.select_for_update().get(pk=request.user.pk)
        if MFADevice.objects.filter(user=request.user, confirmed=True).exists():
            raise PermissionDenied("MFA already configured")
        existing = MFADevice.objects.filter(user=request.user).first()
        if existing:
            secret = cipher().decrypt(existing.secret_ciphertext.encode()).decode()
        else:
            secret = pyotp.random_base32()
            MFADevice.objects.create(
                user=request.user, secret_ciphertext=cipher().encrypt(secret.encode()).decode()
            )
            audit(request.user, "mfa.enrollment_started")
    return Response(
        {
            "secret": secret,
            "uri": pyotp.TOTP(secret).provisioning_uri(
                request.user.username, issuer_name="MailLido"
            ),
        }
    )


@extend_schema(
    request=TokenSerializer,
    responses=inline_serializer(
        "MFAVerified", {"recovery_codes": serializers.ListField(child=serializers.CharField())}
    ),
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def verify(request):
    require_pending(request)
    serializer = TokenSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    accepted, codes = verify_mfa(request.user, **serializer.validated_data)
    if not accepted:
        raise PermissionDenied("Invalid or temporarily unavailable verification")
    request.session["mfa_verified_at"] = time.time()
    return Response({"recovery_codes": codes})


@extend_schema(request=ReauthSerializer, responses=None)
@api_view(["POST"])
def reauthenticate(request):
    serializer = ReauthSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = authenticate(
        request, username=request.user.username, password=serializer.validated_data["password"]
    )
    if user is None:
        raise PermissionDenied("Authentication failed")
    if MFADevice.objects.filter(user=user, confirmed=True).exists():
        accepted, _ = verify_mfa(user, serializer.validated_data["token"])
        if not accepted:
            raise PermissionDenied("Authentication failed")
        request.session["mfa_verified_at"] = time.time()
    request.session["authenticated_at"] = time.time()
    audit(user, "session.reauthenticated")
    return Response({"status": "ok"})


@extend_schema(
    responses=inline_serializer(
        "SessionEntry",
        {
            "id": serializers.IntegerField(),
            "created_at": serializers.DateTimeField(),
            "current": serializers.BooleanField(),
        },
        many=True,
    )
)
@extend_schema(methods=["DELETE"], request=None, responses={204: None})
@api_view(["GET", "DELETE"])
def sessions(request, session_id=None):
    if (session_id is None and request.method != "GET") or (
        session_id is not None and request.method != "DELETE"
    ):
        return Response(status=405)
    if request.method == "DELETE":
        revoke_sessions(request, session_id)
        return Response(status=204)
    return Response(
        [
            {
                "id": s.pk,
                "created_at": s.created_at,
                "current": s.session_key == request.session.session_key,
            }
            for s in LoginSession.objects.filter(
                user=request.user,
                revoked=False,
                session_key__in=StoredSession.objects.filter(expire_date__gt=timezone.now()).values(
                    "session_key"
                ),
            ).order_by("-created_at")
        ]
    )


@transaction.atomic
def revoke_sessions(request, session_id):
    _locked_member(request, membership_for(request.user))
    require_recent(request)
    targets = LoginSession.objects.select_for_update().filter(user=request.user, revoked=False)
    if session_id is None:
        targets = targets.exclude(session_key=request.session.session_key)
    else:
        targets = targets.filter(pk=session_id)
    records = list(targets.order_by("pk"))
    if session_id is not None and not records:
        raise PermissionDenied("Session unavailable")
    for record in records:
        record.revoked = True
        record.save(update_fields=["revoked"])
        audit(request.user, "session.revoked", record.pk)


@extend_schema(operation_id="security_revoke_others", request=None, responses={204: None})
@api_view(["DELETE"])
def other_sessions(request):
    revoke_sessions(request, None)
    return Response(status=204)


def _locked_member(request, member):
    # The request can wait for another administrator after passing middleware.
    Organization.objects.select_for_update().get(pk=member.organization_id)
    actor = (
        Membership.objects.select_for_update()
        .filter(
            pk=member.pk,
            organization_id=member.organization_id,
            user=request.user,
            user__is_active=True,
            active=True,
        )
        .first()
    )
    if actor is None or actor.security_version != request.session.get("security_version"):
        raise PermissionDenied("Session changed")
    session = (
        LoginSession.objects.select_for_update()
        .filter(user=request.user, session_key=request.session.session_key, revoked=False)
        .first()
    )
    if (
        not session
        or not StoredSession.objects.filter(
            session_key=session.session_key, expire_date__gt=timezone.now()
        ).exists()
    ):
        raise PermissionDenied("Session changed")
    return actor


def _locked_admin(request, member):
    actor = _locked_member(request, member)
    require_workspace_admin(actor)
    require_recent(request)
    return actor


class PasswordChangeSerializer(serializers.Serializer):
    current = serializers.CharField(max_length=1024, trim_whitespace=False, write_only=True)
    replacement = serializers.CharField(max_length=1024, trim_whitespace=False, write_only=True)
    repeat = serializers.CharField(max_length=1024, trim_whitespace=False, write_only=True)


@extend_schema(request=PasswordChangeSerializer, responses={204: None})
@api_view(["POST"])
def change_password(request):
    member = membership_for(request.user)
    form = PasswordChangeSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    key = f"password-change:{member.pk}"
    try:
        cache.add(key, 0, timeout=300)
        if cache.incr(key) > 5:
            return Response(status=429)
    except Exception:
        return Response(status=503)
    user = request.user
    current_hash = user.password
    replacement = data["replacement"]
    if (
        replacement != data["repeat"]
        or replacement == data["current"]
        or not check_password(data["current"], current_hash)
    ):
        raise APIValidationError("Check current and new passwords")
    try:
        validate_password(replacement, user)
    except ValidationError:
        raise APIValidationError("Choose a stronger password") from None
    with transaction.atomic():
        actor = _locked_member(request, member)
        account = get_user_model().objects.select_for_update().get(pk=user.pk)
        if account.password != current_hash or (
            needs_mfa(account, actor) and not mfa_verified(request)
        ):
            raise PermissionDenied("Session changed")
        account.set_password(replacement)
        account.save(update_fields=["password"])
        actor.security_version += 1
        actor.save(update_fields=["security_version"])
        LoginSession.objects.filter(user=account).update(revoked=True)
        audit(account, "password.changed", actor.pk)
    logout(request)
    return Response(status=204)


class MembershipEditSerializer(serializers.Serializer):
    version = serializers.IntegerField(min_value=1, required=False)
    role = serializers.ChoiceField(choices=["admin", "member", "viewer"], required=False)
    active = serializers.BooleanField(required=False)
    can_export = serializers.BooleanField(required=False)


@extend_schema(
    request=MembershipEditSerializer,
    responses=inline_serializer(
        "Member",
        {
            "id": serializers.IntegerField(),
            "username": serializers.CharField(),
            "role": serializers.CharField(),
            "active": serializers.BooleanField(),
            "can_export": serializers.BooleanField(),
            "mailbox_count": serializers.IntegerField(),
            "last_login": serializers.DateTimeField(allow_null=True),
        },
        many=True,
    ),
)
@api_view(["GET", "PATCH"])
def members(request, member_id=None):
    if (member_id is None and request.method != "GET") or (
        member_id is not None and request.method != "PATCH"
    ):
        return Response(status=405)
    actor = membership_for(request.user)
    require_workspace_admin(actor)
    if request.method == "PATCH":
        require_recent(request)
        data = MembershipEditSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        with transaction.atomic():
            actor = _locked_admin(request, actor)
            target = (
                Membership.objects.select_for_update()
                .filter(pk=member_id, organization=actor.organization)
                .first()
            )
            if not target or target.role == "owner" or target.user_id == request.user.pk:
                raise PermissionDenied("Membership change denied")
            if (
                data.validated_data.get("version", target.security_version)
                != target.security_version
            ):
                return Response({"error": "stale"}, status=409)
            role = data.validated_data.get("role", target.role)
            if actor.role != "owner" and (target.role == "admin" or role == "admin"):
                raise PermissionDenied("Only owner can manage administrators")
            active = data.validated_data.get("active", target.active)
            if not active and data.validated_data.get("can_export"):
                raise APIValidationError("Cannot grant export to an inactive account")
            if not active or role not in {"admin", "owner"}:
                pending = Invitation.objects.select_for_update().filter(
                    created_by=target.user, accepted_at__isnull=True, revoked=False
                )
                for invitation in pending:
                    invitation.revoked = True
                    invitation.save(update_fields=["revoked"])
                    audit(request.user, "invitation.revoked", invitation.pk)
            target.role = role
            target.can_export = active and data.validated_data.get(
                "can_export", target.active and target.can_export
            )
            target.active = active
            target.security_version += 1
            target.save()
            if not target.active:
                from mailboxes.models import MailboxGrant

                if apps.is_installed("directory"):
                    from directory.departure import invalidate

                    invalidate(request.user, target)
                MailboxGrant.objects.filter(user=target.user).delete()
            LoginSession.objects.filter(user=target.user).update(revoked=True)
            audit(request.user, "membership.changed", target.pk)
    return Response(
        [
            {
                "id": m.pk,
                "username": m.user.username,
                "role": m.role,
                "active": m.active,
                "can_export": m.can_export,
                "mailbox_count": m.mailbox_count,
                "last_login": m.user.last_login,
            }
            for m in Membership.objects.filter(organization=actor.organization)
            .select_related("user")
            .annotate(
                mailbox_count=Count(
                    "user__mailboxgrant",
                    filter=Q(user__mailboxgrant__mailbox__organization=actor.organization),
                )
            )
            .order_by("user__username")
        ]
    )


class TransferPending(serializers.Serializer):
    id = serializers.UUIDField()
    owner_id = serializers.IntegerField()
    successor_id = serializers.IntegerField()


class TransferDecision(serializers.Serializer):
    offer = serializers.UUIDField()
    action = serializers.CharField()


def _transfer_actor(request):
    actor = _locked_member(request, membership_for(request.user))
    require_recent(request)
    if needs_mfa(request.user, actor) and not mfa_verified(request):
        raise PermissionDenied()
    return actor


@extend_schema(
    methods=["GET"], operation_id="team_transfer_list", responses=TransferPending(many=True)
)
@extend_schema(
    methods=["POST"],
    request=inline_serializer("TransferOwnership", {"member_id": serializers.IntegerField()}),
    responses={202: TransferPending},
)
@api_view(["GET", "POST"])
@transaction.atomic
def transfer(request):
    require_recent(request)
    actor = _transfer_actor(request)
    if request.method == "GET":
        pending = OwnershipRequest.objects.filter(
            Q(owner=actor) | Q(successor=actor),
            state="pending",
            owner__organization_id=actor.organization_id,
            successor__organization_id=actor.organization_id,
        ).order_by("created_at")
        return Response(TransferPending(pending, many=True).data)
    if actor.role != "owner":
        raise PermissionDenied("Owner required")
    if not isinstance(request.data, dict) or set(request.data) != {"member_id"}:
        raise APIValidationError("Provide the successor membership")
    target_id = serializers.IntegerField(min_value=1, max_value=2**63 - 1).run_validation(
        request.data["member_id"]
    )
    target = (
        Membership.objects.select_for_update()
        .filter(pk=target_id, active=True, user__is_active=True, organization=actor.organization)
        .exclude(role="owner")
        .first()
    )
    if not target:
        raise APIValidationError("Select another active workspace member")
    if apps.is_installed("directory"):
        from directory.models import OwnershipOffer

        if OwnershipOffer.objects.filter(owner=actor, state="pending").exists():
            raise PermissionDenied("Resolve the pending ownership offer first")
    if OwnershipRequest.objects.filter(owner=actor, state="pending").exists():
        raise TransferConflict()
    offer = OwnershipRequest.objects.create(
        owner=actor,
        successor=target,
        owner_version=actor.security_version,
        successor_version=target.security_version,
    )
    audit(request.user, "ownership.proposed", offer.pk)
    return Response(TransferPending(offer).data, status=202)


@extend_schema(request=TransferDecision, responses={204: None})
@api_view(["POST"])
@transaction.atomic
def transfer_decision(request):
    if not isinstance(request.data, dict) or set(request.data) != {"offer", "action"}:
        raise APIValidationError("Provide the proposal and decision")
    if not isinstance(request.data["offer"], str) or request.data["action"] not in (
        "accept",
        "decline",
        "cancel",
    ):
        raise APIValidationError("Unexpected decision")
    data = TransferDecision(data=request.data)
    data.is_valid(raise_exception=True)
    actor = _transfer_actor(request)
    offer = (
        OwnershipRequest.objects.select_for_update().filter(pk=data.validated_data["offer"]).first()
    )
    decide(actor, offer, data.validated_data["action"])
    audit(request.user, "ownership." + offer.state, offer.pk)
    return Response(status=204)


class InvitationSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(choices=["admin", "member", "viewer"])


@extend_schema(
    request=InvitationSerializer,
    responses=inline_serializer(
        "InvitationCreated",
        {"token": serializers.CharField(), "expires_at": serializers.DateTimeField()},
    ),
)
@extend_schema(
    methods=["POST"],
    responses={
        201: inline_serializer(
            "NewInvitation",
            {"token": serializers.CharField(), "expires_at": serializers.DateTimeField()},
        )
    },
)
@extend_schema(
    methods=["GET"],
    request=None,
    responses=inline_serializer(
        "InvitationEntry",
        {
            "id": serializers.IntegerField(),
            "email": serializers.EmailField(),
            "role": serializers.CharField(),
            "expires_at": serializers.DateTimeField(),
            "accepted_at": serializers.DateTimeField(allow_null=True),
            "revoked": serializers.BooleanField(),
        },
        many=True,
    ),
)
@extend_schema(methods=["DELETE"], request=None, responses={204: None})
@api_view(["GET", "POST", "DELETE"])
@transaction.atomic
def invite(request, invitation_id=None):
    if (invitation_id is not None and request.method != "DELETE") or (
        invitation_id is None and request.method == "DELETE"
    ):
        return Response(status=405)
    actor = membership_for(request.user)
    require_workspace_admin(actor)
    require_recent(request)
    actor = _locked_admin(request, actor)
    if request.method == "GET":
        return Response(
            list(
                Invitation.objects.order_by("-pk").values(
                    "id", "email", "role", "expires_at", "accepted_at", "revoked"
                )[:100]
            )
        )
    if request.method == "DELETE":
        invitation = (
            Invitation.objects.select_for_update()
            .filter(pk=invitation_id, accepted_at__isnull=True)
            .first()
        )
        if not invitation or (invitation.role == "admin" and actor.role != "owner"):
            raise PermissionDenied("Invitation unavailable")
        if not invitation.revoked:
            invitation.revoked = True
            invitation.save(update_fields=["revoked"])
            audit(request.user, "invitation.revoked", invitation.pk)
        return Response(status=204)
    data = InvitationSerializer(data=request.data)
    data.is_valid(raise_exception=True)
    if data.validated_data["role"] == "admin" and actor.role != "owner":
        raise PermissionDenied("Owner required")
    email = data.validated_data["email"]
    account = Q(email__iexact=email) | Q(username__iexact=email)
    if get_user_model().objects.filter(account).exists():
        raise APIValidationError("Account already exists")
    pending = Invitation.objects.select_for_update().filter(
        email__iexact=email, accepted_at__isnull=True, revoked=False, expires_at__gt=timezone.now()
    )
    for prior in pending:
        if prior.created_by_id != request.user.pk or prior.role != data.validated_data["role"]:
            raise APIValidationError("Revoke the previous invitation before replacing it")
        prior.revoked = True
        prior.save(update_fields=["revoked"])
        audit(request.user, "invitation.replaced", prior.pk)
    token = secrets.token_urlsafe(32)
    invitation = Invitation.objects.create(
        **data.validated_data,
        created_by=request.user,
        token_digest=token_digest(token),
        expires_at=timezone.now() + timedelta(days=2),
    )
    audit(request.user, "invitation.created", invitation.pk)
    # Display once for manual delivery; automatic mail is not enabled in P1.
    return Response({"token": token, "expires_at": invitation.expires_at}, status=201)


class InvitationAcceptSerializer(serializers.Serializer):
    token = serializers.CharField(max_length=128)
    username = serializers.RegexField(r"^[\w.@+-]+$", max_length=150)
    password = serializers.CharField(max_length=1024, write_only=True)


@extend_schema(
    request=InvitationAcceptSerializer,
    responses={
        201: inline_serializer("AcceptedInvitation", {"csrfToken": serializers.CharField()})
    },
)
@api_view(["POST"])
@permission_classes([AllowAny])
@csrf_protect
def accept_invitation(request):
    if request.user.is_authenticated:
        raise PermissionDenied("Sign out before accepting an invitation")
    data = InvitationAcceptSerializer(data=request.data)
    data.is_valid(raise_exception=True)
    digest = token_digest(data.validated_data["token"])
    candidate = Invitation.objects.filter(
        token_digest=digest, revoked=False, accepted_at__isnull=True, expires_at__gt=timezone.now()
    ).first()
    if not candidate:
        raise APIValidationError("Invitation unavailable")
    try:
        user = get_user_model()(username=data.validated_data["username"], email=candidate.email)
        validate_password(data.validated_data["password"], user)
        user.set_password(data.validated_data["password"])
        with transaction.atomic():
            Organization.objects.select_for_update().get(pk=1)
            inv = (
                Invitation.objects.select_for_update()
                .filter(
                    pk=candidate.pk,
                    token_digest=digest,
                    email=candidate.email,
                    revoked=False,
                    accepted_at__isnull=True,
                    expires_at__gt=timezone.now(),
                )
                .first()
            )
            taken = Q(email__iexact=candidate.email) | Q(username__iexact=candidate.email)
            if "@" in user.username:
                taken |= Q(email__iexact=user.username) | Q(username__iexact=user.username)
            if not inv or get_user_model().objects.filter(taken).exists():
                raise APIValidationError("Invitation unavailable")
            creator = Membership.objects.filter(
                user=inv.created_by, active=True, user__is_active=True
            ).first()
            if (
                not creator
                or creator.role not in {"owner", "admin"}
                or (inv.role == "admin" and creator.role != "owner")
            ):
                raise APIValidationError("Invitation unavailable")
            user.save()
            member = Membership.objects.create(
                user=user, organization=creator.organization, role=inv.role
            )
            inv.accepted_at = timezone.now()
            inv.save(update_fields=["accepted_at"])
            audit(user, "invitation.accepted", inv.pk)
    except (IntegrityError, ValidationError) as exc:
        raise APIValidationError("Unable to create account; review username and password") from exc
    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    establish_session(request, user, member)
    return Response({"csrfToken": get_token(request)}, status=201)


def _audit_boundary(value):
    if not value:
        return None
    try:
        stamp = parse_datetime(value) if len(value) <= 40 else None
        if stamp is not None and timezone.is_aware(stamp):
            return stamp.astimezone(UTC)
    except (ValueError, OverflowError):
        pass
    raise APIValidationError("Expected timestamp with time zone")


@extend_schema(
    parameters=[
        OpenApiParameter("action", str),
        OpenApiParameter("actor", str),
        OpenApiParameter("offset", int),
        OpenApiParameter("q", str),
        OpenApiParameter("since", str),
        OpenApiParameter("target", str),
        OpenApiParameter("until", str),
    ],
    responses=inline_serializer(
        "AuditEntry",
        {
            "id": serializers.IntegerField(),
            "actor__username": serializers.CharField(allow_null=True),
            "action": serializers.CharField(),
            "target_id": serializers.CharField(),
            "created_at": serializers.DateTimeField(),
        },
        many=True,
    ),
)
@api_view(["GET"])
def audit_log(request):
    require_workspace_admin(membership_for(request.user))
    params = request.query_params
    try:
        offset = int(params.get("offset", "0"))
    except ValueError:
        raise APIValidationError("Invalid offset") from None
    search = params.get("q", "").strip()
    if not 0 <= offset <= 1000000 or len(search) > 160:
        raise APIValidationError("Invalid audit filter")
    since = _audit_boundary(params.get("since"))
    until = _audit_boundary(params.get("until"))
    if since and until and since >= until:
        raise APIValidationError("Invalid audit period")
    rows = AuditEvent.objects.order_by("-pk")
    if since:
        rows = rows.filter(created_at__gte=since)
    if until:
        rows = rows.filter(created_at__lt=until)
    for param, field, limit in (
        ("actor", "actor__username", 150),
        ("action", "action", 80),
        ("target", "target_id", 80),
    ):
        value = params.get(param, "").strip()
        if len(value) > limit:
            raise APIValidationError("Invalid audit filter")
        if value:
            rows = rows.filter(**{field: value})
    if search:
        rows = rows.filter(
            Q(action__icontains=search)
            | Q(actor__username__icontains=search)
            | Q(target_id__icontains=search)
        )
    return Response(
        list(
            rows.values("id", "actor__username", "action", "target_id", "created_at")[
                offset : offset + 100
            ]
        )
    )
