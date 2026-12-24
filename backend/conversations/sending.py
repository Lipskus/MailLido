import hashlib
import json

from django.db import transaction
from rest_framework.exceptions import ValidationError

from accounts.models import Organization
from accounts.security import audit
from campaigns.models import Campaign, SendIntent
from campaigns.services import prepare
from contacts.services import save_contact
from mailboxes.access import require_mailbox
from mailboxes.models import Mailbox

from .models import DeliveryRequest, Thread


def queue_correspondence(user, data):
    payload = {
        key: str(value) if key in {"request_key", "mailbox_id", "thread_id"} else value
        for key, value in data.items()
    }
    digest = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
    require_mailbox(user, data["mailbox_id"], write=True)
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        previous = DeliveryRequest.objects.filter(request_key=data["request_key"]).first()
        if previous:
            if previous.digest != digest or previous.user_id != user.pk:
                raise ValidationError("Request key already used")
            return previous.intent
        mailbox = Mailbox.objects.select_for_update().get(pk=data["mailbox_id"])
        thread = None
        if data.get("thread_id"):
            thread = (
                Thread.objects.select_for_update()
                .filter(pk=data["thread_id"], mailbox=mailbox, state="active")
                .first()
            )
            if not thread or data.get("revision") != thread.revision:
                raise ValidationError("Conversation changed; reload before sending")
        contact, _ = save_contact(
            {"email": data["recipient"].casefold(), "language": data["language"]}
        )
        from contacts.models import OutboundBlock

        if OutboundBlock.objects.filter(identity_id=contact.pk, active=True).exists():
            raise ValidationError(
                "Recipient blocks all outbound mail; administrator review required"
            )
        from recipient_control.models import Suppression

        purpose = data.get("purpose", "correspondence")
        if purpose == "marketing" and Suppression.objects.filter(recipient_key=contact.pk).exists():
            raise ValidationError("Recipient has opted out of marketing")
        campaign = Campaign.objects.create(
            kind="correspondence",
            name=data["subject"][:160],
            mailbox=mailbox,
            created_by=user,
            purpose=purpose,
            language_mode="fixed",
            fixed_language=data["language"],
            variants={data["language"]: {"subject": data["subject"], "text": data["text"]}},
            window_start=0,
            window_end=24,
        )
        campaign.audience.add(contact)
        prepare(campaign.pk, user)
        intent = SendIntent.objects.get(campaign=campaign)
        if thread:
            last = thread.message_set.filter(direction="inbound").order_by("-received_at").first()
            intent.conversation_thread = thread
            intent.in_reply_to = last.rfc_id if last else ""
            intent.save(update_fields=["conversation_thread", "in_reply_to"])
        campaign.state = "running"
        campaign.save(update_fields=["state"])
        DeliveryRequest.objects.create(
            request_key=data["request_key"], digest=digest, user=user, intent=intent
        )
        audit(
            user,
            "marketing_message.queued" if purpose == "marketing" else "correspondence.queued",
            intent.pk,
        )
        return intent
