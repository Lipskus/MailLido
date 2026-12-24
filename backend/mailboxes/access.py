from django.db import transaction
from rest_framework.exceptions import PermissionDenied

from accounts.models import Organization
from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit

from .models import Mailbox, MailboxGrant


def visible_mailboxes(user):
    member = membership_for(user)
    return Mailbox.objects.filter(
        organization=member.organization, mailboxgrant__user=user
    ).distinct()


def require_mailbox(user, mailbox_id, write=False):
    member = membership_for(user)
    mailbox = visible_mailboxes(user).filter(pk=mailbox_id).first()
    if mailbox is None or (
        write
        and (
            member.role == "viewer"
            or not MailboxGrant.objects.filter(mailbox=mailbox, user=user, can_send=True).exists()
        )
    ):
        raise PermissionDenied("Mailbox access denied")
    return mailbox


@transaction.atomic
def grant_access(actor_user, mailbox, target_user, can_send=False):
    actor = membership_for(actor_user)
    Organization.objects.select_for_update().get(pk=actor.organization_id)
    actor = membership_for(actor_user)
    require_workspace_admin(actor)
    target = membership_for(target_user)
    if (
        mailbox.organization_id != actor.organization_id
        or target.organization_id != actor.organization_id
    ):
        raise PermissionDenied("Workspace mismatch")
    grant, _ = MailboxGrant.objects.update_or_create(
        mailbox=mailbox, user=target_user, defaults={"can_send": can_send}
    )
    audit(actor_user, "mailbox.access_granted", grant.pk)
    return grant
