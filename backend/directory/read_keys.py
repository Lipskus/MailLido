"""Read-only pilot for the R4 permission boundary. No v1 authentication changes."""

import hashlib
import secrets

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import Membership, Organization
from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit
from conversations.models import Thread
from mailboxes.models import MailboxGrant

from .models import MailboxReadKey


def administrator(user):
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    member = (
        Membership.objects.select_for_update()
        .select_related("user")
        .filter(user=user, organization_id=org, active=True, user__is_active=True)
        .first()
    )
    if not member:
        raise PermissionDenied()
    require_workspace_admin(member)
    return member


@transaction.atomic
def issue(user, mailbox_id, label, expires_at):
    member = administrator(user)
    if not label.strip() or len(label) > 100 or expires_at <= timezone.now():
        raise ValidationError("Name and future expiry required")
    grant = (
        MailboxGrant.objects.select_for_update()
        .filter(user=user, mailbox_id=mailbox_id, mailbox__organization_id=member.organization_id)
        .first()
    )
    if not grant:
        raise PermissionDenied()
    if expires_at <= timezone.now():
        raise ValidationError("Key expired before creation")
    secret = secrets.token_urlsafe(32)
    key = MailboxReadKey.objects.create(
        membership=member,
        grant=grant,
        security_version=member.security_version,
        label=label.strip(),
        digest=hashlib.sha256(secret.encode()).hexdigest(),
        expires_at=expires_at,
    )
    audit(user, "directory.read_key_created", key.pk)
    return key.pk, secret


@transaction.atomic
def revoke(user, identifier):
    member = administrator(user)
    changed = MailboxReadKey.objects.filter(
        pk=identifier, membership__organization_id=member.organization_id, revoked_at=None
    ).update(revoked_at=timezone.now())
    if changed:
        audit(user, "directory.read_key_revoked", identifier)
    return bool(changed)


@transaction.atomic
def read_subject(secret, thread_id):
    """Read only one subject. Never return a user, grant or reusable authorization."""
    if not isinstance(secret, str) or len(secret) != 43:
        raise PermissionDenied()
    digest = hashlib.sha256(secret.encode()).hexdigest()
    candidate = MailboxReadKey.objects.filter(digest=digest).first()
    if not candidate:
        raise PermissionDenied()
    member = (
        Membership.objects.select_for_update()
        .select_related("user")
        .filter(
            pk=candidate.membership_id,
            active=True,
            user__is_active=True,
            security_version=candidate.security_version,
        )
        .first()
    )
    if not member:
        raise PermissionDenied()
    require_workspace_admin(member)
    grant = (
        MailboxGrant.objects.select_for_update()
        .filter(
            pk=candidate.grant_id,
            user_id=member.user_id,
            mailbox__organization_id=member.organization_id,
        )
        .first()
    )
    if not grant:
        raise PermissionDenied()
    key = (
        MailboxReadKey.objects.select_for_update()
        .filter(
            pk=candidate.pk,
            digest=digest,
            membership=member,
            grant=grant,
            security_version=member.security_version,
            revoked_at=None,
            expires_at__gt=timezone.now(),
        )
        .first()
    )
    if not key:
        raise PermissionDenied()
    thread = (
        Thread.objects.filter(pk=thread_id, mailbox_id=grant.mailbox_id).only("subject").first()
    )
    if not thread:
        raise PermissionDenied()
    key.last_used_at = timezone.now()
    if key.last_used_at >= key.expires_at:
        raise PermissionDenied()
    key.save(update_fields=["last_used_at"])
    audit(member.user, "directory.read_key_used", key.pk)
    return thread.subject
