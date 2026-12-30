from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission

from .models import Membership


def membership_for(user):
    if not user.is_authenticated or not user.is_active:
        raise PermissionDenied("Workspace access denied")
    membership = (
        Membership.objects.select_related("organization")
        .filter(user=user, active=True, user__is_active=True)
        .first()
    )
    if membership is None:
        raise PermissionDenied("Workspace access denied")
    return membership


def require_workspace_admin(membership):
    if membership.role not in {Membership.Role.OWNER, Membership.Role.ADMIN}:
        raise PermissionDenied("Workspace administration denied")


class WorkspaceAccess(BasePermission):
    def has_permission(self, request, view):
        from .security import mfa_verified, needs_mfa

        member = membership_for(request.user)
        if needs_mfa(request.user, member) and not mfa_verified(request):
            raise PermissionDenied("MFA verification required")
        return True


def can_export(member):
    return member.role in {"owner", "admin"} or (member.role == "member" and member.can_export)


def require_export(user):
    if not can_export(membership_for(user)):
        raise PermissionDenied("Explicit export permission required")
