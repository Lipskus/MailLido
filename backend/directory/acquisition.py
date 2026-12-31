"""Private directory pilot. Reserving first contact never dispatches mail."""

import hashlib
import json
from datetime import timedelta

from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import Organization
from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit
from campaigns.models import SendAttempt, SendIntent
from contacts.models import OutboundBlock
from conversations.models import Message
from mailboxes.access import require_mailbox
from mailboxes.models import MailboxGrant
from recipient_control.models import Suppression
from sales.models import Opportunity, Task

from .contact_review import verify_review
from .models import ContactWindow, FirstContact, PersonAddress
from .views import Conflict, scope, writer


@transaction.atomic
def update_contact_window(user, *, days, revision):
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    member = writer(user)
    require_workspace_admin(member)
    if member.organization_id != org:
        raise PermissionDenied()
    if type(days) is not int or not 1 <= days <= 32767:
        raise ValidationError("Expected a positive whole number of days")
    policy, _ = ContactWindow.objects.get_or_create(organization_id=org)
    if type(revision) is not int or revision != policy.revision:
        raise Conflict()
    if policy.days != days:
        previous = policy.days
        policy.days = days
        policy.revision += 1
        policy.save(update_fields=["days", "revision"])
        audit(user, "directory.contact_window", f"{org}:{previous}:{days}:{policy.revision}")
    return policy


def decision_context(person, intent, deal, identities, user):
    """Bind the decision to one owner, one opportunity, one message and address set."""
    if deal.owner_id != user.pk or person.owner_id != user.pk:
        return None
    if deal.source_thread_id:
        require_mailbox(user, deal.source_thread.mailbox_id)
    values = [
        user.pk,
        str(person.pk),
        person.revision,
        sorted(map(str, identities)),
        str(deal.pk),
        deal.revision,
        deal.stage,
        str(deal.contact_id),
        str(deal.source_thread_id),
        str(intent.pk),
        str(intent.campaign_id),
        str(intent.campaign.mailbox_id),
        str(intent.contact_id),
        intent.recipient,
        intent.subject,
        intent.text,
        intent.html,
    ]
    return hashlib.sha256(json.dumps(values).encode()).hexdigest()


@transaction.atomic
def reserve_first_contact(user, person_id, intent_id, *, decision=None):
    """Only for acquisition. A reservation is not approval to send."""
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    member = writer(user)
    if member.organization_id != org:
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
    mailbox = require_mailbox(user, intent.campaign.mailbox_id, write=True)
    if (
        intent.campaign.purpose != "marketing"
        or intent.campaign.state != "running"
        or intent.state not in {"candidate", "queued"}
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
    deals = list(
        Opportunity.objects.select_for_update()
        .filter(contact_id__in=identities)
        .exclude(stage="lost")
        .order_by("pk")
    )
    if any(deal.stage == "won" for deal in deals):
        return "customer"
    existing = FirstContact.objects.filter(intent=intent).first()
    approved = existing.decision if existing else {}
    if decision is not None:
        if not isinstance(decision, dict) or type(decision.get("revision")) is not int:
            raise ValidationError("Expected the reviewed opportunity revision")
        if existing or len(deals) != 1:
            return "review"
        reason = decision.get("reason")
        if not isinstance(reason, str) or not 1 <= len(reason.strip()) <= 500:
            raise ValidationError("Give a reason for this recipient")
        deal = deals[0]
        if decision.get("opportunity") != deal.pk or decision.get("revision") != deal.revision:
            return "review"
        approved = {
            "reason": reason.strip(),
            "context": decision_context(person, intent, deal, identities, user),
            "opportunity": str(deal.pk),
            "revision": deal.revision,
            "actor": str(user.pk),
        }
    if deals or approved:
        if len(deals) != 1 or not approved.get("context"):
            return "review"
        if approved["context"] != decision_context(person, intent, deals[0], identities, user):
            return "review"

    if SendAttempt.objects.filter(intent=intent).exists():
        return "waiting"
    other = SendIntent.objects.filter(contact_id__in=identities).exclude(pk=intent.pk)
    if other.filter(state__in=["submitting", "unknown"]).exists():
        return "waiting"
    if FirstContact.objects.filter(intent__in=other, intent__state="queued").exists():
        return "waiting"

    policy = ContactWindow.objects.filter(organization_id=org).first()
    since = timezone.now() - timedelta(days=policy.days if policy else 14)
    if recent_meetings(identities, since).exists():
        return "review"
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

    grant = (
        MailboxGrant.objects.select_for_update()
        .filter(user=user, mailbox=mailbox, can_send=True)
        .first()
    )
    if grant is None:
        raise PermissionDenied()
    # A new grant or a different message requires a fresh review even without an opportunity.
    values = [
        str(member.pk),
        member.security_version,
        str(grant.pk),
        str(mailbox.pk),
        mailbox.configuration_version,
        mailbox.email,
        str(person.pk),
        str(person.owner_id),
        person.revision,
        sorted(map(str, identities)),
        str(intent.pk),
        str(intent.campaign_id),
        str(intent.contact_id),
        intent.recipient,
        intent.subject,
        intent.text,
        intent.html,
    ]
    snapshot = hashlib.sha256(json.dumps(values).encode()).hexdigest()
    hold, created = FirstContact.objects.get_or_create(
        intent=intent, defaults={"person": person, "decision": approved, "snapshot": snapshot}
    )
    if not created:
        if intent.state != "queued" or hold.person_id != person.pk or hold.snapshot != snapshot:
            return "review"
        return "existing"
    if intent.state == "candidate":
        intent.state = "queued"
        intent.save(update_fields=["state"])
    if approved:
        audit(user, "directory.opportunity_exception", intent.pk)
    audit(user, "directory.first_contact_reserved", intent.pk)
    return "reserved"


@transaction.atomic
def qualify_candidates(user, campaign_id, identifiers):
    """Pilot only. Resolve personal addresses before exposing candidates to a worker."""
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    if writer(user).organization_id != org:
        raise PermissionDenied()
    if not 1 <= len(identifiers) <= 100 or len(set(identifiers)) != len(identifiers):
        raise ValidationError("Select between one and 100 distinct candidates")
    candidates = list(
        SendIntent.objects.select_for_update()
        .filter(
            pk__in=identifiers,
            campaign_id=campaign_id,
            campaign__created_by=user,
            campaign__purpose="marketing",
            campaign__state="running",
            state="candidate",
        )
        .order_by("created_at", "pk")
    )
    if len(candidates) != len(identifiers):
        raise Conflict()
    require_mailbox(user, candidates[0].campaign.mailbox_id, write=True)
    visible = scope(user)
    results = {}
    for intent in candidates:
        matching = visible.filter(addresses__identity_id=intent.contact_id)
        people = list(matching.values_list("pk", flat=True)[:2])
        if len(people) != 1:
            results[intent.pk] = "review"
            continue
        results[intent.pk] = reserve_first_contact(user, people[0], intent.pk)
    return results


def recent_meetings(identities, since):
    return Task.objects.filter(
        Q(contact_id__in=identities)
        | Q(thread__contact_id__in=identities)
        | Q(opportunity__contact_id__in=identities),
        duration_minutes__gt=0,
    ).filter(Q(completed_at=None) | Q(completed_at__gt=since))


def valid_continuation(intent):
    # The initial reservation covers this exact series only, never another mailbox or contact.
    first = (
        FirstContact.objects.select_for_update()
        .select_related("person")
        .filter(
            intent__campaign_id=intent.campaign_id,
            intent__contact_id=intent.contact_id,
            intent__recipient=intent.recipient,
            intent__step=0,
            intent__state="accepted",
            person__merged_into=None,
        )
        .first()
    )
    if not first or not first.snapshot:
        return False
    user = intent.campaign.created_by
    if not scope(user).filter(pk=first.person_id).exists():
        return False
    identities = list(first.person.addresses.values_list("identity_id", flat=True))
    if intent.contact_id not in identities:
        return False
    if (
        PersonAddress.objects.filter(identity_id__in=identities, person__merged_into=None)
        .exclude(person=first.person)
        .exists()
    ):
        return False
    if OutboundBlock.objects.filter(identity_id__in=identities, active=True).exists():
        return False
    if Suppression.objects.filter(recipient_key__in=identities).exists():
        return False
    if recent_meetings(identities, first.reserved_at).exists():
        return False
    # A decision about the original opportunity does not cover a new or altered deal.
    deals = list(
        Opportunity.objects.select_for_update()
        .filter(contact_id__in=identities)
        .exclude(stage="lost")
        .order_by("pk")[:2]
    )
    if deals or first.decision:
        if len(deals) != 1 or deals[0].stage == "won" or not first.decision.get("context"):
            return False
        try:
            current = decision_context(first.person, first.intent, deals[0], identities, user)
        except PermissionDenied:
            return False
        if current != first.decision["context"]:
            return False
    return not Message.objects.filter(
        thread__contact_id__in=identities,
        direction="inbound",
        automatic=False,
        received_at__gte=first.reserved_at,
    ).exists()


def alias_refusal(intent):
    """Check linked personal aliases only. Delivery checks the selected address separately."""
    if intent.campaign.kind not in {"promotion", "newsletter"}:
        return False
    return linked_address_refusal(intent.contact_id)


def linked_address_refusal(identity_id, *, reviewed=None):
    """Check current personal links, including changes during the public round trip."""
    people = list(
        PersonAddress.objects.filter(identity_id=identity_id, person__merged_into=None).values_list(
            "person_id", flat=True
        )[:2]
    )
    if len(people) != 1 or (reviewed is not None and people[0] != reviewed):
        return True
    aliases = (
        PersonAddress.objects.filter(person_id=people[0])
        .exclude(identity_id=identity_id)
        .values_list("identity_id", flat=True)
    )
    return (
        PersonAddress.objects.filter(identity_id__in=aliases, person__merged_into=None)
        .exclude(person_id=people[0])
        .exists()
        or OutboundBlock.objects.filter(identity_id__in=aliases, active=True).exists()
        or Suppression.objects.filter(recipient_key__in=aliases).exists()
    )


def recheck_reservation(intent_id, payload=None):
    """Called under the delivery transaction, before locking the campaign."""
    intent = SendIntent.objects.select_related("campaign__created_by", "campaign__mailbox").get(
        pk=intent_id
    )
    if intent.state != "queued" or intent.campaign.state != "running":
        return "not_claimed"
    # Serialize with reserve_first_contact, including the first insertion of a hold.
    org = intent.campaign.mailbox.organization_id
    Organization.objects.select_for_update().get(pk=org)
    if not verify_review(intent_id, payload) or alias_refusal(intent):
        updated = SendIntent.objects.filter(pk=intent_id, state="queued").update(state="blocked")
        if not updated:
            return "not_claimed"
        audit(intent.campaign.created_by, "directory.contact_blocked", intent.pk)
        return "contact_blocked"
    hold = FirstContact.objects.filter(intent_id=intent_id).first()
    if hold is None and intent.campaign.kind != "cold":
        return None
    if hold is None and intent.step:
        if intent.predecessor.state != "accepted":
            return "predecessor_not_accepted"
        if valid_continuation(intent):
            return None
    result = "missing_reservation"
    if hold is not None:
        try:
            result = reserve_first_contact(intent.campaign.created_by, hold.person_id, intent_id)
        except PermissionDenied:
            result = "permission_denied"
    if result == "existing":
        return None
    # A worker retry must not silently release a stopped acquisition.
    updated = SendIntent.objects.filter(pk=intent_id, state="queued").update(state="blocked")
    if not updated:
        return "not_claimed"
    audit(intent.campaign.created_by, "directory.first_contact_blocked", intent.pk)
    return "acquisition_blocked"
