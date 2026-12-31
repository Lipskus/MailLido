"""Private directory pilot: one review for one prepared message and one address."""

import hashlib
import json
import uuid

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import Organization
from accounts.permissions import membership_for
from accounts.security import audit
from campaigns.models import SendIntent
from conversations.files import delivery_files
from mailboxes.access import require_mailbox
from mailboxes.models import MailboxGrant

from .models import Audience, ContactReview, ListSubscription
from .views import Conflict, scope, writer

KINDS = {"cold", "promotion", "newsletter"}


def lock_member(user):
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    member = writer(user)
    if member.organization_id != org:
        raise PermissionDenied()
    return member


@transaction.atomic
def confirm_subscription(user, audience_id, identity_id, confirmation):
    """Record an explicit, upstream-confirmed event, never infer it from CRM membership."""
    lock_member(user)
    if not isinstance(confirmation, uuid.UUID) or not confirmation.int:
        raise ValidationError("A confirmation event is required")
    audience = Audience.objects.select_for_update().filter(pk=audience_id, owner=user).first()
    if not audience or not scope(user).filter(addresses__identity_id=identity_id).exists():
        raise PermissionDenied()
    previous = (
        ListSubscription.objects.select_for_update().filter(confirmation=confirmation).first()
    )
    if previous:
        if previous.audience_id != audience.pk or previous.identity_id != identity_id:
            raise Conflict()
        if previous.withdrawn_at:
            raise Conflict()
        return previous
    if ListSubscription.objects.filter(
        audience=audience, identity_id=identity_id, withdrawn_at=None
    ).exists():
        raise Conflict()
    sub = ListSubscription.objects.create(
        audience=audience, identity_id=identity_id, confirmation=confirmation
    )
    audit(user, "directory.list_confirmed", sub.pk)
    return sub


@transaction.atomic
def withdraw(user, subscription_id):
    lock_member(user)
    sub = (
        ListSubscription.objects.select_for_update()
        .filter(pk=subscription_id, audience__owner=user)
        .first()
    )
    if not sub:
        raise PermissionDenied()
    if sub.withdrawn_at:
        return False
    sub.withdrawn_at = timezone.now()
    sub.save(update_fields=["withdrawn_at"])
    audit(user, "directory.list_withdrawn", sub.pk)
    return True


@transaction.atomic
def revoke_review(user, intent_id):
    lock_member(user)
    record = (
        ContactReview.objects.select_for_update()
        .filter(intent_id=intent_id, intent__campaign__created_by=user)
        .first()
    )
    if not record:
        raise PermissionDenied()
    if record.withdrawn_at:
        return False
    if record.intent.state != "queued":
        raise Conflict()
    record.withdrawn_at = timezone.now()
    record.save(update_fields=["withdrawn_at"])
    audit(user, "directory.review_revoked", intent_id)
    return True


def fingerprint(user, member, intent, subscription, basis, payload=None):
    campaign = intent.campaign
    box = require_mailbox(user, campaign.mailbox_id, write=True)
    grant = MailboxGrant.objects.select_for_update().filter(user=user, mailbox=box).first()
    if not grant or not grant.can_send:
        raise PermissionDenied()
    if (
        campaign.created_by_id != user.pk
        or campaign.kind not in KINDS
        or campaign.purpose != "marketing"
        or intent.recipient != intent.contact.identity.email
        or intent.recipient_count != 1
        or intent.extra_to
        or intent.cc
        or intent.bcc
        or intent.additional_recipient_keys
        or not intent.recipient_link_id
        or not intent.unsubscribe_url
        or intent.unsubscribe_url not in intent.text
    ):
        raise Conflict()
    linked = scope(user).filter(addresses__identity_id=intent.contact_id)
    people = list(linked.values_list("pk", flat=True)[:2])
    if len(people) != 1:
        raise Conflict()
    if intent.step:
        previous = intent.predecessor
        if (
            not previous
            or previous.campaign_id != intent.campaign_id
            or previous.contact_id != intent.contact_id
            or previous.step != intent.step - 1
            or previous.recipient != intent.recipient
            or previous.message_id != intent.in_reply_to
            or intent.conversation_thread_id not in (None, previous.conversation_thread_id)
        ):
            raise Conflict()
    elif intent.predecessor_id:
        raise Conflict()
    if campaign.kind == "cold" and (
        intent.html or campaign.tracking_enabled or "STOP" not in intent.text
    ):
        raise Conflict()
    if (campaign.kind == "newsletter") != bool(subscription):
        raise Conflict()
    if subscription and (
        subscription.withdrawn_at
        or not subscription.confirmation
        or subscription.identity_id != intent.contact_id
        or subscription.audience.owner_id != user.pk
    ):
        raise Conflict()
    try:
        files = delivery_files(intent)
    except (OSError, ValueError) as error:
        raise Conflict() from error
    if payload is not None:
        payload["files"] = files
        payload["person_id"] = people[0]
    fields = [
        str(people[0]),
        [(item["name"], hashlib.sha256(item["data"]).hexdigest()) for item in files],
        member.role,
        intent.sender_name,
        intent.message_id,
        intent.language,
        intent.in_reply_to,
        intent.unsubscribe_url,
        intent.step,
        str(intent.predecessor_id),
        intent.delay_days,
        str(intent.conversation_thread_id) if not intent.step else None,
        str(member.pk),
        member.security_version,
        str(grant.pk),
        str(box.pk),
        box.configuration_version,
        str(campaign.pk),
        campaign.kind,
        campaign.tracking_enabled,
        campaign.revision,
        str(intent.pk),
        str(intent.contact_id),
        str(intent.recipient_link_id),
        intent.recipient,
        intent.sender,
        intent.subject,
        intent.text,
        intent.html,
        basis,
        str(subscription.pk) if subscription else None,
        str(subscription.audience_id) if subscription else None,
        str(subscription.confirmation) if subscription else None,
    ]
    return hashlib.sha256(json.dumps(fields).encode()).hexdigest()


@transaction.atomic
def review(user, intent_id, basis, *, audience=None):
    if not isinstance(basis, str) or not 1 <= len(basis.strip()) <= 200:
        raise ValidationError("A contact decision reference is required")
    member = lock_member(user)
    intent = (
        SendIntent.objects.select_for_update()
        .select_related("campaign", "contact__identity")
        .filter(pk=intent_id, campaign__created_by=user, campaign__state="prepared", state="queued")
        .first()
    )
    if not intent or ContactReview.objects.filter(intent=intent).exists():
        raise Conflict()
    sub = None
    if audience is not None:
        sub = (
            ListSubscription.objects.select_for_update()
            .filter(
                audience_id=audience,
                identity_id=intent.contact_id,
                audience__owner=user,
                withdrawn_at=None,
            )
            .first()
        )
        if not sub:
            raise Conflict()
    digest = fingerprint(user, member, intent, sub, basis.strip())
    ContactReview.objects.create(
        intent=intent, subscription=sub, basis=basis.strip(), snapshot=digest
    )
    audit(user, "directory.contact_reviewed", intent.pk)


def verify_review(intent_id, payload=None):
    """Called under the worker's transaction with the organization locked."""
    record = ContactReview.objects.select_for_update().filter(intent_id=intent_id).first()
    if not record:
        return not SendIntent.objects.filter(pk=intent_id, campaign__kind__in=KINDS).exists()
    intent = (
        SendIntent.objects.select_for_update()
        .select_related("campaign__created_by", "contact__identity")
        .get(pk=intent_id)
    )
    if record.withdrawn_at or not record.basis.strip():
        return False
    user = intent.campaign.created_by
    sub = None
    if record.subscription_id:
        sub = ListSubscription.objects.select_for_update().get(pk=record.subscription_id)
    try:
        actual = fingerprint(user, writer(user), intent, sub, record.basis, payload)
    except (Conflict, PermissionDenied):
        return False
    return record.snapshot == actual
