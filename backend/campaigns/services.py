import json
import re
from datetime import timedelta
from email.utils import make_msgid
from html import escape
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from accounts.security import audit, cipher
from contacts.models import Contact
from mailboxes.access import require_mailbox
from mailboxes.models import Mailbox
from mailboxes.transports import submit
from recipient_control.client import PublicClient
from recipient_control.models import Suppression
from recipient_control.services import create_link, marketing_allowed, provision

from .html import clean
from .models import Campaign, SendAttempt, SenderSignature, SendIntent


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


def content(campaign, contact):
    language = campaign.fixed_language if campaign.language_mode == "fixed" else contact.language
    if language not in campaign.variants:
        language = campaign.fallback_language
    if not language or language not in campaign.variants:
        raise ValidationError("Missing language variant; explicit fallback required")
    variant = campaign.variants[language]
    subject = render(variant["subject"], contact)
    if "\r" in subject or "\n" in subject or len(subject) > 998:
        raise ValidationError("Invalid personalized subject")
    text = render(variant["text"], contact)
    signature = SenderSignature.objects.filter(mailbox=campaign.mailbox, language=language).first()
    if signature and signature.text:
        text += "\n\n" + signature.text
    markup = ""
    if campaign.purpose == "marketing" and variant.get("html"):
        markup = clean(render(variant["html"], contact, html=True))
        if signature and signature.text:
            markup += "<p>" + escape(signature.text).replace("\n", "<br>") + "</p>"
    return {"language": language, "subject": subject, "text": text, "html": markup}


def prepare(campaign_id, user, edge=None):
    with transaction.atomic():
        campaign = Campaign.objects.select_for_update().get(pk=campaign_id)
        mailbox = require_mailbox(user, campaign.mailbox_id, write=True)
        if campaign.state != "draft":
            raise ValidationError("Only a draft can be prepared")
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
        rendered = [(contact, content(campaign, contact)) for contact in contacts]
        if campaign.purpose == "marketing":
            origin = urlsplit(settings.PUBLIC_RECIPIENT_ORIGIN)
            if (
                origin.scheme != "https"
                or not origin.hostname
                or origin.username
                or origin.password
                or origin.query
                or origin.fragment
                or origin.path not in {"", "/"}
            ):
                raise ValidationError("A verified HTTPS recipient origin is required")
            edge = edge or public_client()
        for contact, message in rendered:
            link = None
            unsubscribe_url = ""
            suppressed = (
                campaign.purpose == "marketing"
                and Suppression.objects.filter(recipient_key=contact.pk).exists()
            )
            if campaign.purpose == "marketing" and not suppressed:
                link = create_link(
                    contact.pk, message["language"] if message["language"] in {"pl", "en"} else "en"
                )
                token = provision(edge, link)
                url = settings.PUBLIC_RECIPIENT_ORIGIN.rstrip("/") + f"/u/{link.handle}/{token}/"
                unsubscribe_url = url
                if message["html"]:
                    message["html"] += (
                        '<p><a href="'
                        + escape(url, quote=True)
                        + '">'
                        + (
                            "Zrezygnuj z wiadomości"
                            if message["language"] == "pl"
                            else "Unsubscribe"
                        )
                        + "</a></p>"
                    )
                message["text"] += (
                    "\n\n"
                    + (
                        "Zrezygnuj z wiadomości: "
                        if message["language"] == "pl"
                        else "Unsubscribe: "
                    )
                    + url
                )
            SendIntent.objects.create(
                campaign=campaign,
                contact=contact,
                recipient=contact.identity.email,
                recipient_link=link,
                state="suppressed" if suppressed else "queued",
                message_id=make_msgid(domain=mailbox.email.split("@")[-1]),
                unsubscribe_url=unsubscribe_url,
                **message,
            )
        campaign.state = "prepared"
        campaign.save(update_fields=["state"])
        audit(user, "campaign.prepared", campaign.pk)


def deliver(intent_id, edge=None, transport=submit):
    target = SendIntent.objects.values("campaign_id", "contact_id").get(pk=intent_id)
    with transaction.atomic():
        # Shared lock order: campaign -> mailbox -> contact -> intent.
        campaign = Campaign.objects.select_for_update().get(pk=target["campaign_id"])
        mailbox = Mailbox.objects.select_for_update().get(pk=campaign.mailbox_id)
        contact = Contact.objects.select_for_update().get(pk=target["contact_id"])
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
        if not mailbox.active or contact.state != "active":
            return "not_ready"
        local_now = timezone.now().astimezone(ZoneInfo(campaign.timezone))
        if not campaign.window_start <= local_now.hour < campaign.window_end:
            return "outside_window"
        # Shared mailbox lock serializes daily claims across campaigns.
        start = local_now.replace(hour=0, minute=0, second=0, microsecond=0)
        if SendAttempt.objects.filter(
            intent__campaign__mailbox=mailbox, started_at__gte=start
        ).count() >= min(campaign.daily_limit, mailbox.daily_limit):
            return "daily_limit"
        if campaign.purpose == "marketing":
            if not intent.recipient_link_id or not marketing_allowed(
                edge or public_client(), intent.recipient_link
            ):
                if Suppression.objects.filter(recipient_key=intent.contact_id).exists():
                    intent.state = "suppressed"
                    intent.save(update_fields=["state"])
                return "marketing_blocked"
        intent.state = "submitting"
        intent.save(update_fields=["state"])
        attempt = SendAttempt.objects.create(intent=intent)
        config = json.loads(cipher().decrypt(mailbox.configuration_ciphertext.encode()))
    # Commit the attempt BEFORE external SMTP. An interrupted attempt is never blindly retried.
    try:
        result = transport(
            config["smtp"],
            mailbox.email,
            intent.recipient,
            intent.subject,
            intent.text,
            intent.message_id,
            unsubscribe_url=intent.unsubscribe_url,
            html=intent.html,
        )
    except Exception:
        result = {"state": "unknown", "code": "interrupted_submission"}
    with transaction.atomic():
        campaign = Campaign.objects.select_for_update().get(pk=campaign.pk)
        attempt = SendAttempt.objects.select_for_update().get(pk=attempt.pk)
        attempt.state = result["state"]
        attempt.code = result["code"]
        attempt.finished_at = timezone.now()
        attempt.save()
        SendIntent.objects.filter(pk=intent.pk, state="submitting").update(state=result["state"])
        if (
            campaign.state == "running"
            and not campaign.sendintent_set.filter(state__in=["queued", "submitting"]).exists()
        ):
            campaign.state = "completed"
            campaign.save(update_fields=["state"])
    return result["state"]
