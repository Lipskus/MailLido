"""Bilateral ownership transfer for the isolated v2 directory only."""

from django.contrib.sessions.models import Session as StoredSession
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import LoginSession, Membership, Organization
from accounts.permissions import membership_for
from accounts.security import audit, mfa_verified, needs_mfa, require_recent

from .models import OwnershipOffer
from .views import Conflict


def authenticated_member(request):
    user = request.user
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    member = (
        Membership.objects.select_for_update()
        .select_related("user")
        .filter(user=user, organization_id=org, active=True, user__is_active=True)
        .first()
    )
    if not member or request.session.get("security_version") != member.security_version:
        raise PermissionDenied()
    if needs_mfa(user, member) and not mfa_verified(request):
        raise PermissionDenied()
    session = LoginSession.objects.select_for_update().filter(
        user=user, session_key=request.session.session_key, revoked=False
    )
    if (
        not session.exists()
        or not StoredSession.objects.filter(
            session_key=request.session.session_key, expire_date__gt=timezone.now()
        ).exists()
    ):
        raise PermissionDenied()
    require_recent(request)
    return member


@transaction.atomic
def propose(request, successor_id):
    actor = authenticated_member(request)
    if actor.role != "owner":
        raise PermissionDenied()
    target = (
        Membership.objects.select_for_update()
        .select_related("user")
        .filter(
            pk=successor_id,
            organization_id=actor.organization_id,
            active=True,
            user__is_active=True,
        )
        .exclude(role="owner")
        .first()
    )
    if not target:
        raise PermissionDenied()
    if OwnershipOffer.objects.filter(owner=actor, state="pending").exists():
        raise Conflict()
    offer = OwnershipOffer.objects.create(
        owner=actor,
        successor=target,
        owner_version=actor.security_version,
        successor_version=target.security_version,
    )
    audit(request.user, "ownership.proposed", offer.pk)
    return offer.pk


@transaction.atomic
def resolve(request, identifier, action):
    actor = authenticated_member(request)
    offer = OwnershipOffer.objects.select_for_update().filter(pk=identifier).first()
    if not offer or actor.pk not in (offer.owner_id, offer.successor_id):
        raise PermissionDenied()
    if offer.state != "pending":
        raise Conflict()
    if action == "cancel" and actor.pk == offer.owner_id and actor.role == "owner":
        offer.state = "cancelled"
    elif action == "decline" and actor.pk == offer.successor_id:
        offer.state = "declined"
    elif action == "accept" and actor.pk == offer.successor_id:
        owner = (
            Membership.objects.select_for_update()
            .select_related("user")
            .filter(
                pk=offer.owner_id,
                active=True,
                role="owner",
                user__is_active=True,
                organization_id=actor.organization_id,
                security_version=offer.owner_version,
            )
            .first()
        )
        if not owner or actor.role == "owner" or actor.security_version != offer.successor_version:
            raise Conflict()
        for member, role in [(actor, "owner"), (owner, "admin")]:
            member.role = role
            member.security_version += 1
            member.save(update_fields=["role", "security_version"])
            LoginSession.objects.filter(user=member.user).update(revoked=True)
        offer.state = "accepted"
    else:
        raise PermissionDenied()
    offer.save(update_fields=["state"])
    audit(request.user, "ownership." + offer.state, offer.pk)


class OwnershipProposal(serializers.Serializer):
    successor = serializers.IntegerField(min_value=1)


class OwnershipPending(serializers.Serializer):
    id = serializers.UUIDField()
    owner_id = serializers.IntegerField()
    successor_id = serializers.IntegerField()


class OwnershipDecision(serializers.Serializer):
    offer = serializers.UUIDField()
    action = serializers.CharField(max_length=8)


def validated(request, schema):
    body = request.data
    if not isinstance(body, dict) or set(body) != set(schema().fields):
        raise ValidationError("Unexpected ownership fields")
    if schema is OwnershipProposal:
        if type(body["successor"]) is not int or body["successor"] > 2**63 - 1:
            raise ValidationError("Invalid membership")
    elif not isinstance(body["offer"], str) or body["action"] not in (
        "accept",
        "decline",
        "cancel",
    ):
        raise ValidationError("Invalid decision")
    serializer = schema(data=body)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


@extend_schema(
    methods=["GET"], operation_id="ownership_list", responses=OwnershipPending(many=True)
)
@extend_schema(methods=["POST"], request=OwnershipProposal, responses={201: OwnershipPending})
@api_view(["GET", "POST"])
@transaction.atomic
def offers(request):
    if request.method == "POST":
        data = validated(request, OwnershipProposal)
        identifier = propose(request, data["successor"])
        offer = OwnershipOffer.objects.get(pk=identifier)
        return Response(OwnershipPending(offer).data, status=201)
    actor = authenticated_member(request)
    pending = OwnershipOffer.objects.filter(
        Q(owner=actor) | Q(successor=actor),
        state="pending",
        owner__organization_id=actor.organization_id,
        successor__organization_id=actor.organization_id,
    ).order_by("created_at")
    return Response(OwnershipPending(pending, many=True).data)


@extend_schema(request=OwnershipDecision, responses={204: None})
@api_view(["POST"])
def decision(request):
    data = validated(request, OwnershipDecision)
    resolve(request, data["offer"], data["action"])
    return Response(status=204)
