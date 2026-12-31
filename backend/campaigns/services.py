import json
import re
from datetime import timedelta
from datetime import timezone as datetime_timezone
from email.utils import make_msgid
from html import escape
from zoneinfo import ZoneInfo

from django.apps import apps
from django.conf import settings
from django.db import transaction
from django.db.models import Sum
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.security import audit, cipher
from contacts.models import Contact, OutboundBlock
from mailboxes.access import require_mailbox
from mailboxes.models import Mailbox
from mailboxes.transports import submit
from recipient_control.client import PublicClient
from recipient_control.locales import LABELS
from recipient_control.models import Suppression
from recipient_control.services import create_link, marketing_clearance, provision

from .html import clean
from .link_scope import matches_recipient_link, recipient_origin
from .models import Campaign, SendAttempt, SenderSignature, SendIntent


def mailbox_usage(mailbox, now):
    start = now.astimezone(datetime_timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    return (
        SendAttempt.objects.filter(
            intent__campaign__mailbox=mailbox, started_at__gte=start
        ).aggregate(total=Sum("intent__recipient_count"))["total"]
        or 0
    )


def public_client():
    return PublicClient(
        settings.PUBLIC_CONTROL_ORIGIN,
        settings.PUBLIC_CONTROL_CA,
        settings.PUBLIC_CONTROL_CLIENT_CERT,
        settings.PUBLIC_CONTROL_CLIENT_KEY,
    )


def render(value, contact, html=False):
    allowed = {"name": contact.name, "email": contact.identity.email, "company": contact.company}

    def replace(match):
        key = match.group(1).strip()
        if key not in allowed:
            raise ValidationError("Unknown personalization field")
        return escape(allowed[key]) if html else allowed[key]

    result = re.sub(r"{{(.*?)}}", replace, value)
    if "{{" in result or "}}" in result:
        raise ValidationError("Invalid personalization syntax")
    return result


def content(campaign, contact, variants=None, *, signatures=None):
    variants = campaign.variants if variants is None else variants
    language = campaign.fixed_language if campaign.language_mode == "fixed" else contact.language
    sequence = [campaign.variants, *(step["variants"] for step in (campaign.steps or [])), variants]
    if any(language not in step for step in sequence):
        language = campaign.fallback_language
    if not language or any(language not in step for step in sequence):
        raise ValidationError("Missing language variant; explicit fallback required")
    variant = variants[language]
    subject = (
        variant["subject"]
        if campaign.kind == "correspondence"
        else render(variant["subject"], contact)
    )
    if "\r" in subject or "\n" in subject or len(subject) > 998:
        raise ValidationError("Invalid personalized subject")
    text = (
        variant["text"] if campaign.kind == "correspondence" else render(variant["text"], contact)
    )
    signature = (
        signatures.get(language)
        if signatures is not None
        else SenderSignature.objects.filter(mailbox=campaign.mailbox, language=language).first()
    )
    if signature and signature.text:
        text += "\n\n" + signature.text
    markup = ""
    if campaign.purpose == "marketing" and variant.get("html"):
        markup = clean(render(variant["html"], contact, html=True))
        if signature and signature.text:
            markup += "<p>" + escape(signature.text).replace("\n", "<br>") + "</p>"
    return {
        "language": language,
        "subject": subject,
        "text": text,
        "html": markup,
        "sender_name": signature.display_name if signature else "",
    }


def prepare(campaign_id, user, edge=None):
    with transaction.atomic():
        campaign = Campaign.objects.select_for_update().get(pk=campaign_id)
        mailbox = require_mailbox(user, campaign.mailbox_id, write=True)
        if campaign.state != "draft":
            raise ValidationError("Only a draft can be prepared")
        if mailbox.signing_status == "invalid":
            raise ValidationError("Review mailbox signing certificate")
        fresh = timezone.now() - timedelta(hours=24)
        if (
            not mailbox.active
            or mailbox.connectiontest_set.filter(
                configuration_version=mailbox.configuration_version,
                status="passed",
                checked_at__gte=fresh,
            ).count()
            != 2
        ):
            raise ValidationError("Both mailbox tests must pass within the last 24 hours")
        contacts = list(campaign.audience.select_related("identity").all())
        if not contacts or any(contact.state != "active" for contact in contacts):
            raise ValidationError("Audience must contain active contacts")
        signatures = {s.language: s for s in SenderSignature.objects.filter(mailbox=mailbox)}
        rendered = [
            (
                contact,
                [
                    content(campaign, contact, signatures=signatures),
                    *[
                        content(campaign, contact, step["variants"], signatures=signatures)
                        for step in campaign.steps
                    ],
                ],
            )
            for contact in contacts
        ]
        if campaign.purpose == "marketing":
            if not recipient_origin(settings.PUBLIC_RECIPIENT_ORIGIN):
                raise ValidationError("A verified HTTPS recipient origin is required")
            edge = edge or public_client()
        for contact, messages in rendered:
            link = None
            unsubscribe_url = ""
            suppressed = (
                campaign.purpose == "marketing"
                and Suppression.objects.filter(recipient_key=contact.pk).exists()
            )
            blocked = OutboundBlock.objects.filter(identity_id=contact.pk, active=True).exists()
            if campaign.purpose == "marketing" and not suppressed and not blocked:
                language = messages[0]["language"]
                link = create_link(contact.pk, language if language in LABELS else "en")
                token = provision(edge, link)
                unsubscribe_url = (
                    settings.PUBLIC_RECIPIENT_ORIGIN.rstrip("/") + f"/u/{link.handle}/{token}/"
                )
            predecessor = None
            for index, message in enumerate(messages):
                if unsubscribe_url:
                    label = LABELS.get(message["language"], LABELS["en"])
                    message["text"] += "\n\n" + label + ": " + unsubscribe_url
                    if message["html"]:
                        message["html"] += (
                            '<p><a href="'
                            + escape(unsubscribe_url, quote=True)
                            + '">'
                            + label
                            + "</a></p>"
                        )
                predecessor = SendIntent.objects.create(
                    campaign=campaign,
                    contact=contact,
                    recipient=contact.identity.email,
                    sender=mailbox.email,
                    mailbox_configuration_version=mailbox.configuration_version,
                    recipient_link=link,
                    state="blocked" if blocked else "suppressed" if suppressed else "queued",
                    message_id=make_msgid(domain=mailbox.email.split("@")[-1]),
                    unsubscribe_url=unsubscribe_url,
                    step=index,
                    delay_days=campaign.steps[index - 1]["delay_days"] if index else 0,
                    predecessor=predecessor,
                    in_reply_to=predecessor.message_id if predecessor else "",
                    **message,
                )
        if campaign.tracking_enabled:
            if campaign.purpose != "marketing":
                raise ValidationError("Tracking requires marketing purpose")
            from .tracking import attach

            for intent in campaign.sendintent_set.filter(state="queued"):
                attach(intent, edge or public_client())
        campaign.state = "prepared"
        campaign.save(update_fields=["state"])
        audit(user, "campaign.prepared", campaign.pk)


def deliver(intent_id, edge=None, transport=submit):
    from django.conf import settings

    from .models import DeliveryControl

    if (
        not settings.CORE_SENDING_ENABLED
        or DeliveryControl.objects.filter(pk=1, paused=True).exists()
    ):
        return "paused"

    target = SendIntent.objects.values(
        "campaign_id", "contact_id", "additional_recipient_keys"
    ).get(pk=intent_id)
    with transaction.atomic():
        control, _ = DeliveryControl.objects.get_or_create(pk=1, defaults={"paused": False})
        control = DeliveryControl.objects.select_for_update().get(pk=control.pk)
        if control.paused:
            return "paused"
        reviewed_payload = {}
        # The directory pilot takes the workspace lock before campaign locks.
        if apps.is_installed("directory"):
            from directory.acquisition import recheck_reservation

            refusal = recheck_reservation(intent_id, reviewed_payload)
            if refusal:
                return refusal
        # Shared claim lock order: delivery control -> campaign -> mailbox -> contact -> intent.
        campaign = Campaign.objects.select_for_update().get(pk=target["campaign_id"])
        mailbox = Mailbox.objects.select_for_update().get(pk=campaign.mailbox_id)
        contact_keys = [str(target["contact_id"]), *target["additional_recipient_keys"]]
        recipients = list(
            Contact.objects.select_for_update().filter(pk__in=contact_keys).order_by("pk")
        )
        intent = (
            SendIntent.objects.select_for_update(of=("self",))
            .select_related("recipient_link")
            .get(pk=intent_id)
        )
        if intent.state != "queued" or campaign.state != "running":
            return "not_claimed"
        try:
            require_mailbox(campaign.created_by, mailbox.pk, write=True)
        except Exception:
            return "permission_denied"
        if intent.predecessor_id:
            predecessor = SendIntent.objects.get(pk=intent.predecessor_id)
            if predecessor.state != "accepted":
                return "predecessor_not_accepted"
            accepted = SendAttempt.objects.get(intent=predecessor).finished_at
            if accepted is None or timezone.now() < accepted + timedelta(days=intent.delay_days):
                return "followup_not_due"
            intent.conversation_thread_id = predecessor.conversation_thread_id
            intent.save(update_fields=["conversation_thread"])
        if (
            not intent.sender
            or intent.mailbox_configuration_version != mailbox.configuration_version
        ):
            return "configuration_changed"
        if OutboundBlock.objects.filter(identity_id__in=contact_keys, active=True).exists():
            intent.state = "blocked"
            intent.save(update_fields=["state"])
            return "recipient_blocked"
        if len(recipients) != len(contact_keys) or any(c.state != "active" for c in recipients):
            intent.state = "cancelled"
            intent.save(update_fields=["state"])
            return "recipient_inactive"
        if not mailbox.active:
            return "not_ready"
        local_now = timezone.now().astimezone(ZoneInfo(campaign.timezone))
        if not campaign.window_start <= local_now.hour < campaign.window_end:
            return "outside_window"
        # Shared mailbox lock serializes daily claims across campaigns.
        used = mailbox_usage(mailbox, timezone.now())
        if used + intent.recipient_count > min(campaign.daily_limit, mailbox.daily_limit):
            return "daily_limit"
        clearance = None
        if campaign.purpose == "marketing":
            link = intent.recipient_link
            if link and link.recipient_key == intent.contact_id:
                clearance = marketing_clearance(edge or public_client(), link)
            if clearance is None:
                if Suppression.objects.filter(recipient_key=intent.contact_id).exists():
                    intent.state = "suppressed"
                    intent.save(update_fields=["state"])
                return "marketing_blocked"
            if not matches_recipient_link(intent, settings.PUBLIC_RECIPIENT_ORIGIN):
                return "configuration_changed"
        if campaign.tracking_enabled:
            from .tracking import refresh

            if not intent.trackinglink_set.exists() or not refresh(
                intent.trackinglink_set.all(), edge or public_client()
            ):
                return "tracking_unavailable"
            # Tracking is another remote round trip after checking consent.
            current = timezone.now()
            if clearance is not None and not clearance.filter(expires_at__gt=current).exists():
                if Suppression.objects.filter(recipient_key=intent.contact_id).exists():
                    intent.state = "suppressed"
                    intent.save(update_fields=["state"])
                return "marketing_blocked"
        # A public check can take longer than a local permission change.
        # Re-read access and all envelope blocks after the last remote call,
        # before creating an attempt. Do not retry the remote operation here.
        if campaign.purpose == "marketing" or campaign.tracking_enabled:
            try:
                require_mailbox(campaign.created_by, mailbox.pk, write=True)
            except PermissionDenied:
                return "permission_denied"
            if OutboundBlock.objects.filter(identity_id__in=contact_keys, active=True).exists():
                intent.state = "blocked"
                intent.save(update_fields=["state"])
                return "recipient_blocked"
            if apps.is_installed("directory") and campaign.kind in {
                "cold",
                "promotion",
                "newsletter",
            }:
                from directory.acquisition import linked_address_refusal

                reviewed = reviewed_payload.get("person_id")
                if reviewed is None or linked_address_refusal(intent.contact_id, reviewed=reviewed):
                    intent.state = "blocked"
                    intent.save(update_fields=["state"])
                    audit(campaign.created_by, "directory.contact_blocked", intent.pk)
                    return "contact_blocked"
        intent.state = "submitting"
        intent.save(update_fields=["state"])
        attempt = SendAttempt.objects.create(intent=intent)
        config = json.loads(cipher().decrypt(mailbox.configuration_ciphertext.encode()))
    # Commit the attempt BEFORE external SMTP. An interrupted attempt is never blindly retried.
    from conversations.files import delivery_files

    try:
        files = reviewed_payload.get("files")
        if files is None:
            files = delivery_files(intent)
    except Exception:
        result = {"state": "failed", "code": "attachment_unavailable"}
    else:
        try:
            result = transport(
                config["smtp"],
                intent.sender,
                intent.recipient,
                intent.subject,
                intent.text,
                intent.message_id,
                unsubscribe_url=intent.unsubscribe_url,
                html=intent.html,
                in_reply_to=intent.in_reply_to,
                sender_name=intent.sender_name,
                extra_to=intent.extra_to,
                cc=intent.cc,
                bcc=intent.bcc,
                attachments=files,
                signing_ciphertext=mailbox.signing_ciphertext,
            )
        except Exception:
            result = {"state": "unknown", "code": "interrupted_submission"}
    with transaction.atomic():
        campaign = Campaign.objects.select_for_update().get(pk=campaign.pk)
        attempt = SendAttempt.objects.select_for_update().get(pk=attempt.pk)
        recovered = attempt.state == "unknown" and attempt.code == "worker_interrupted"
        attempt.state = result["state"]
        attempt.code = result["code"]
        attempt.finished_at = timezone.now()
        attempt.save()
        SendIntent.objects.filter(
            pk=intent.pk, state__in=["submitting", "unknown"] if recovered else ["submitting"]
        ).update(state=result["state"])
        if result["state"] in {"unknown", "rejected", "failed"}:
            campaign.sendintent_set.filter(contact_id=intent.contact_id, state="queued").update(
                state="blocked"
            )
        if (
            campaign.state == "running"
            and not campaign.sendintent_set.filter(state__in=["queued", "submitting"]).exists()
        ):
            campaign.state = "completed"
            campaign.save(update_fields=["state"])
    if result["state"] == "accepted":
        from conversations.services import record_outbound

        try:
            record_outbound(intent)
        except Exception:
            # Accepted SMTP is durable; the periodic history task retries this projection only.
            pass
    return result["state"]
