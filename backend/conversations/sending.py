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
        key: str(value) if key in {"request_key", "mailbox_id", "thread_id", "draft_id"} else value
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
        saved_draft = None
        if data.get("draft_id"):
            from .drafts import scope

            saved_draft = scope(user).select_for_update().filter(pk=data["draft_id"]).first()
            if not saved_draft or saved_draft.revision != data.get("draft_revision"):
                raise ValidationError("Draft changed; reload before sending")
            for key in (
                "mailbox_id",
                "recipient",
                "subject",
                "text",
                "language",
                "purpose",
                "thread_id",
            ):
                if str(getattr(saved_draft, key) or "") != str(data.get(key, "") or ""):
                    raise ValidationError("Save all draft changes before sending")
            for key in ("extra_to", "cc", "bcc"):
                if getattr(saved_draft, key) != data.get(key, []):
                    raise ValidationError("Save all draft changes before sending")
            if saved_draft.thread_revision != data.get("revision"):
                raise ValidationError("Draft thread changed; reload before sending")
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
        extra_addresses = [*data.get("extra_to", []), *data.get("cc", []), *data.get("bcc", [])]
        addresses = [contact.identity.email, *[address.casefold() for address in extra_addresses]]
        if len(addresses) > 20 or len(set(addresses)) != len(addresses):
            raise ValidationError("Choose at most 20 unique recipients")
        if extra_addresses and data.get("purpose", "correspondence") != "correspondence":
            raise ValidationError("Use a campaign for per-recipient marketing preferences")
        additional_contacts = [
            save_contact({"email": address, "language": data["language"]})[0]
            for address in addresses[1:]
        ]
        recipients = [contact, *additional_contacts]
        if any(c.state != "active" for c in recipients):
            raise ValidationError("All recipients must be active contacts")
        from contacts.models import OutboundBlock

        if OutboundBlock.objects.filter(
            identity_id__in=[c.pk for c in recipients], active=True
        ).exists():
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
        intent.extra_to = [address.casefold() for address in data.get("extra_to", [])]
        intent.cc = [address.casefold() for address in data.get("cc", [])]
        intent.bcc = [address.casefold() for address in data.get("bcc", [])]
        intent.additional_recipient_keys = [str(c.pk) for c in additional_contacts]
        intent.recipient_count = len(recipients)
        intent.save(
            update_fields=["extra_to", "cc", "bcc", "additional_recipient_keys", "recipient_count"]
        )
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
        if saved_draft:
            from maildesk.library import check_files

            check_files(user, saved_draft)
            saved_draft.attachment_set.update(draft=None, intent=intent)
            saved_draft.delete()
        return intent
