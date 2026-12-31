"""Both APIs call this inside the organization lock and audit in the same transaction."""

from rest_framework.exceptions import APIException, PermissionDenied

from .models import LoginSession, Membership


class TransferConflict(APIException):
    status_code = 409
    default_detail = "Reload the ownership proposal"


def decide(actor, offer, action, conflict=TransferConflict):
    if not offer or actor.pk not in (offer.owner_id, offer.successor_id):
        raise PermissionDenied()
    if offer.state != "pending":
        raise conflict()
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
            raise conflict()
        for member, role in [(actor, "owner"), (owner, "admin")]:
            member.role = role
            member.security_version += 1
            member.save(update_fields=["role", "security_version"])
            LoginSession.objects.filter(user=member.user).update(revoked=True)
        offer.state = "accepted"
    else:
        raise PermissionDenied()
    offer.save(update_fields=["state"])
