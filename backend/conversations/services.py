import hashlib
import re
from datetime import timezone as datetime_timezone
from email import policy
from email.parser import BytesParser
from email.utils import getaddresses, parseaddr, parsedate_to_datetime
from pathlib import PurePath

from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone

from campaigns.html import clean
from campaigns.models import RecipientEvent, SendIntent
from contacts.models import Contact, RecipientIdentity
from mailboxes.models import Mailbox

from .models import Attachment, Message, RemoteMessage, Thread, Tombstone

MAX_MESSAGE = 10 * 1024 * 1024


def body(part):
    if part is None:
        return ""
    try:
        result = part.get_content()
        return result if isinstance(result, str) else result.decode("utf-8", errors="replace")
    except (LookupError, UnicodeError, AttributeError):
        return (part.get_payload(decode=True) or b"").decode("utf-8", errors="replace")


def ingest(mailbox_id, folder, uidvalidity, uid, raw):
    if len(raw) > MAX_MESSAGE:
        raise ValueError("Message exceeds configured size limit")
    parsed = BytesParser(policy=policy.default).parsebytes(raw)
    digest = hashlib.sha256(raw).hexdigest()
    sender = parseaddr(str(parsed.get("From", "")))[1].strip().casefold()
    references = re.findall(
        r"<[^<>\s]{1,990}>",
        str(parsed.get("References", "")) + " " + str(parsed.get("In-Reply-To", "")),
    )
    failed_recipients = set()
    for part in parsed.walk():
        if part.get_content_type() == "message/delivery-status":
            for block in part.get_payload() if isinstance(part.get_payload(), list) else []:
                if str(block.get("Action", "")).casefold() == "failed":
                    address = (
                        str(block.get("Final-Recipient", "")).split(";")[-1].strip().casefold()
                    )
                    if address:
                        failed_recipients.add(address)
    if failed_recipients:
        for part in parsed.walk():
            if part is not parsed and part.get("Message-ID"):
                references.extend(re.findall(r"<[^<>\s]{1,990}>", str(part["Message-ID"])))
            if part.get_content_type() == "text/rfc822-headers":
                original = BytesParser(policy=policy.default).parsebytes(
                    part.get_payload(decode=True) or b""
                )
                references.extend(
                    re.findall(r"<[^<>\s]{1,990}>", str(original.get("Message-ID", "")))
                )
    references = references[-100:]
    automatic = str(parsed.get("Auto-Submitted", "no")).lower() != "no" or str(
        parsed.get("Precedence", "")
    ).lower() in {"bulk", "junk", "list"}
    received = timezone.now()
    try:
        header_date = parsedate_to_datetime(str(parsed.get("Date", "")))
        if header_date:
            received = (
                header_date
                if timezone.is_aware(header_date)
                else header_date.replace(tzinfo=datetime_timezone.utc)
            )
    except (ValueError, TypeError, OverflowError):
        pass
    written = []
    try:
        with transaction.atomic():
            from django.db.models import Sum

            from accounts.models import StoragePolicy

            StoragePolicy.objects.get_or_create(pk=1)
            storage_policy = StoragePolicy.objects.select_for_update().get(pk=1)
            used_bytes = Attachment.objects.aggregate(total=Sum("size"))["total"] or 0
            mailbox = Mailbox.objects.select_for_update().get(pk=mailbox_id)
            known = RemoteMessage.objects.filter(
                mailbox=mailbox, folder=folder, uidvalidity=uidvalidity, uid=uid
            ).first()
            if known:
                return known.message
            message = Message.objects.filter(mailbox=mailbox, raw_digest=digest).first()
            if message or Tombstone.objects.filter(mailbox=mailbox, raw_digest=digest).exists():
                RemoteMessage.objects.create(
                    mailbox=mailbox,
                    folder=folder,
                    uidvalidity=uidvalidity,
                    uid=uid,
                    message=message,
                )
                return message
            contact = Contact.objects.filter(identity__email=sender).first()
            if contact:
                contact = Contact.objects.select_for_update().get(pk=contact.pk)
            parent = (
                Message.objects.filter(mailbox=mailbox, rfc_id__in=references)
                .order_by("-received_at")
                .first()
            )
            referenced_intents = list(
                SendIntent.objects.filter(campaign__mailbox=mailbox, message_id__in=references)[
                    :100
                ]
            )
            intent = next(
                (
                    i
                    for i in referenced_intents
                    if sender in [i.recipient, *i.extra_to, *i.cc, *i.bcc]
                ),
                None,
            )
            if parent and (parent.sender == sender or sender in parent.recipients):
                thread = Thread.objects.select_for_update().get(pk=parent.thread_id)
            else:
                thread = Thread.objects.create(
                    mailbox=mailbox, contact=contact, subject=str(parsed.get("Subject", ""))[:998]
                )
            thread.unread = True
            thread.revision += 1
            thread.save()
            plain = body(parsed.get_body(preferencelist=("plain",)))
            markup = body(parsed.get_body(preferencelist=("html",)))
            message = Message.objects.create(
                thread=thread,
                mailbox=mailbox,
                direction="inbound",
                rfc_id=str(parsed.get("Message-ID", ""))[:998],
                raw_digest=digest,
                sender=sender[:254],
                recipients=[
                    a.casefold()
                    for _, a in getaddresses([str(parsed.get("To", "")), str(parsed.get("Cc", ""))])
                    if a
                ][:100],
                to_recipients=[
                    a.casefold() for _, a in getaddresses([str(parsed.get("To", ""))]) if a
                ][:100],
                cc_recipients=[
                    a.casefold() for _, a in getaddresses([str(parsed.get("Cc", ""))]) if a
                ][:100],
                text=plain,
                html=clean(markup),
                automatic=automatic,
                received_at=received,
            )
            for index, part in enumerate(parsed.iter_attachments()):
                if part.get_content_type() in {"message/delivery-status", "text/rfc822-headers"}:
                    continue
                payload = part.get_payload(decode=True)
                if index >= 20 or payload is None or len(payload) > 5 * 1024 * 1024:
                    message.attachment_warning = True
                    continue
                filename = PurePath(part.get_filename() or "attachment").name.replace("\\", "_")[
                    :200
                ]
                if used_bytes + len(payload) > storage_policy.attachment_limit_mb * 1024 * 1024:
                    message.attachment_warning = True
                    continue
                used_bytes += len(payload)
                attachment = Attachment(
                    message=message,
                    name=filename,
                    content_type=part.get_content_type()[:100],
                    size=len(payload),
                )
                attachment.file.save(filename, ContentFile(payload), save=False)
                written.append(attachment.file)
                attachment.save()
            message.save(update_fields=["attachment_warning"])
            RemoteMessage.objects.create(
                mailbox=mailbox, folder=folder, uidvalidity=uidvalidity, uid=uid, message=message
            )
            if intent and not automatic:
                RecipientEvent.objects.get_or_create(
                    intent=intent, kind="replied", source_id=message.pk
                )
                SendIntent.objects.filter(
                    campaign=intent.campaign,
                    contact_id=intent.contact_id,
                    state__in=["queued", "blocked"],
                ).update(state="replied")
            from campaigns.recipients import stop_queued
            from contacts.models import OutboundBlock

            for bounced in referenced_intents:
                affected = failed_recipients.intersection(
                    [bounced.recipient, *bounced.extra_to, *bounced.cc, *bounced.bcc]
                )
                if not affected:
                    continue
                RecipientEvent.objects.get_or_create(
                    intent=bounced, kind="bounced", source_id=message.pk
                )
                for identity in RecipientIdentity.objects.filter(email__in=affected):
                    block, created = OutboundBlock.objects.get_or_create(
                        identity=identity,
                        defaults={
                            "active": True,
                            "reason": "delivery_failure",
                            "note": "Delivery failure report matched the recipient and original message. Review before resuming.",
                        },
                    )
                    if not created and not block.active:
                        block.active = True
                        block.reason = "delivery_failure"
                        block.note = "A new delivery failure report requires review."
                        block.updated_by = None
                        block.save()
                    stop_queued([identity.pk], "blocked")
                SendIntent.objects.filter(
                    campaign=bounced.campaign,
                    contact_id=bounced.contact_id,
                    state__in=["queued", "blocked"],
                ).update(state="bounced")
            return message
    except Exception:
        for file in written:
            file.delete(save=False)
        raise


def record_outbound(intent):
    with transaction.atomic():
        mailbox = Mailbox.objects.select_for_update().get(pk=intent.campaign.mailbox_id)
        digest = hashlib.sha256(("outbound:" + str(intent.pk)).encode()).hexdigest()
        if Message.objects.filter(mailbox=mailbox, raw_digest=digest).exists():
            return
        thread = None
        if intent.conversation_thread_id:
            thread = (
                Thread.objects.select_for_update()
                .filter(pk=intent.conversation_thread_id, mailbox=mailbox)
                .first()
            )
        if thread is None:
            thread = Thread.objects.create(
                mailbox=mailbox, contact=intent.contact, subject=intent.subject, unread=False
            )
        else:
            thread.revision += 1
            thread.save()
        SendIntent.objects.filter(pk=intent.pk).update(conversation_thread=thread)
        message = Message.objects.create(
            thread=thread,
            mailbox=mailbox,
            direction="outbound",
            purpose=intent.campaign.purpose,
            rfc_id=intent.message_id,
            raw_digest=digest,
            sender=intent.sender,
            recipients=[intent.recipient, *intent.extra_to, *intent.cc, *intent.bcc],
            to_recipients=[intent.recipient, *intent.extra_to],
            cc_recipients=intent.cc,
            text=intent.text,
            html=clean(intent.html),
            received_at=timezone.now(),
        )

        Attachment.objects.filter(intent=intent).update(intent=None, message=message)
