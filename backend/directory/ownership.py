"""Bilateral ownership transfer for the isolated v2 directory only."""

from django.db import transaction
from rest_framework.exceptions import PermissionDenied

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
    if not session.exists():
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
