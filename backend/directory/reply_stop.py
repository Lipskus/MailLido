"""Operator-confirmed marketing objection for an unambiguous inbound STOP."""

from django.db import transaction
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import Organization
from accounts.permissions import membership_for
from accounts.security import audit
from campaigns.models import RecipientEvent
from contacts.models import Contact
from conversations.models import Message
from mailboxes.access import require_mailbox
from recipient_control.models import Suppression

from .views import writer


@transaction.atomic
def confirm_reply_stop(user, message_id):
    """The operator selects a message. The recipient comes only from the linked reply."""
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    if writer(user).organization_id != org:
        raise PermissionDenied()
    reply = Message.objects.filter(pk=message_id).first()
    if not reply:
        raise PermissionDenied()
    require_mailbox(user, reply.mailbox_id, write=True)
    if reply.direction != "inbound" or reply.automatic or reply.text.strip().casefold() != "stop":
        raise ValidationError("Review the scope of the request")
    contact = (
        Contact.objects.select_for_update()
        .filter(pk=reply.thread.contact_id, identity__email=reply.sender)
        .first()
    )
    if (
        not contact
        or not RecipientEvent.objects.filter(
            kind="replied",
            source_id=reply.pk,
            intent__recipient=reply.sender,
            intent__contact=contact,
            intent__campaign__purpose="marketing",
            intent__campaign__mailbox_id=reply.mailbox_id,
            intent__state="accepted",
        ).exists()
    ):
        raise ValidationError("No matching accepted marketing message")
    _, created = Suppression.objects.get_or_create(
        recipient_key=contact.pk, defaults={"source": "confirmed_reply"}
    )
    if created:
        audit(user, "directory.reply_stop", reply.pk)
    return created
