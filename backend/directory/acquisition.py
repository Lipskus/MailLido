"""Private directory pilot. Reserving first contact never dispatches mail."""

from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied

from accounts.models import Organization
from accounts.permissions import membership_for
from accounts.security import audit
from campaigns.models import SendAttempt, SendIntent
from contacts.models import OutboundBlock
from conversations.models import Message
from mailboxes.access import require_mailbox
from recipient_control.models import Suppression
from sales.models import Opportunity

from .models import FirstContact, PersonAddress
from .views import scope, writer


@transaction.atomic
def reserve_first_contact(user, person_id, intent_id):
    """Only for acquisition. A reservation is not approval to send."""
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    if writer(user).organization_id != org:
        raise PermissionDenied()
    person = scope(user).select_for_update().filter(pk=person_id).first()
    if person is None:
        raise PermissionDenied()
    intent = (
        SendIntent.objects.select_for_update()
        .select_related("campaign", "contact__identity")
        .filter(pk=intent_id, campaign__created_by=user)
        .first()
    )
    if intent is None:
        raise PermissionDenied()
    require_mailbox(user, intent.campaign.mailbox_id, write=True)
    if (
        intent.campaign.purpose != "marketing"
        or intent.campaign.state != "running"
        or intent.state != "queued"
        or intent.step
        or intent.predecessor_id
        or intent.recipient != intent.contact.identity.email
        or intent.extra_to
        or intent.cc
        or intent.bcc
        or intent.additional_recipient_keys
        or intent.recipient_count != 1
        or intent.contact.state != "active"
    ):
        return "ineligible"

    identities = list(person.addresses.values_list("identity_id", flat=True))
    if intent.contact_id not in identities:
        return "ineligible"
    blocks = OutboundBlock.objects.filter(identity_id__in=identities, active=True)
    opt_outs = Suppression.objects.filter(recipient_key__in=identities)
    if blocks.exists() or opt_outs.exists():
        return "blocked"

    if (
        PersonAddress.objects.filter(identity_id__in=identities, person__merged_into=None)
        .exclude(person=person)
        .exists()
    ):
        return "review"
    opportunities = Opportunity.objects.filter(contact_id__in=identities)
    if opportunities.filter(stage="won").exists():
        return "customer"
    if opportunities.exclude(stage="lost").exists():
        return "review"

    if SendAttempt.objects.filter(intent=intent).exists():
        return "waiting"
    other = SendIntent.objects.filter(contact_id__in=identities).exclude(pk=intent.pk)
    if other.filter(state__in=["submitting", "unknown"]).exists():
        return "waiting"
    if FirstContact.objects.filter(intent__in=other, intent__state="queued").exists():
        return "waiting"

    since = timezone.now() - timedelta(days=14)
    attempts = SendAttempt.objects.filter(intent__in=other)
    if attempts.filter(state__in=["submitting", "unknown"]).exists():
        return "waiting"
    accepted = attempts.filter(state="accepted")
    if other.filter(state="accepted").exclude(pk__in=accepted.values("intent_id")).exists():
        return "waiting"
    if accepted.filter(finished_at=None).exists():
        return "waiting"
    replies = Message.objects.filter(
        thread__contact_id__in=identities,
        direction="inbound",
        automatic=False,
        received_at__gt=since,
    )
    if accepted.filter(finished_at__gt=since).exists() or replies.exists():
        return "review"

    hold, created = FirstContact.objects.get_or_create(intent=intent, defaults={"person": person})
    if not created:
        return "existing" if hold.person_id == person.pk else "review"
    audit(user, "directory.first_contact_reserved", intent.pk)
    return "reserved"
