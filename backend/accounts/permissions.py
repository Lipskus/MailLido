from rest_framework.exceptions import PermissionDenied

from .models import Membership


def membership_for(user):
    if not user.is_authenticated or not user.is_active:
        raise PermissionDenied("Workspace access denied")
    membership = (
        Membership.objects.select_related("organization").filter(user=user, active=True).first()
    )
    if membership is None:
        raise PermissionDenied("Workspace access denied")
    return membership


def require_workspace_admin(membership):
    if membership.role not in {Membership.Role.OWNER, Membership.Role.ADMIN}:
        raise PermissionDenied("Workspace administration denied")
