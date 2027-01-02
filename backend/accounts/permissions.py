from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import BasePermission

from .models import Membership, Organization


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


def lock_writer(member):
    """Match the organization-first order of role changes and delegated call outcomes."""
    Organization.objects.select_for_update().get(pk=member.organization_id)
    current = (
        Membership.objects.select_for_update()
        .select_related("user")
        .filter(
            pk=member.pk,
            organization_id=member.organization_id,
            user_id=member.user_id,
            active=True,
            user__is_active=True,
            role=member.role,
            security_version=member.security_version,
        )
        .first()
    )
    if not current or current.role == "viewer":
        raise PermissionDenied("Workspace access changed")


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
