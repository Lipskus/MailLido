import json
import ssl
from contextlib import contextmanager

from django.db import transaction
from django.utils import timezone

from accounts.security import cipher
from mailboxes.models import Mailbox
from mailboxes.transports import IMAP, IMAPSSL

from .models import SyncCursor
from .services import MAX_MESSAGE, ingest


@contextmanager
def imap_connection(config):
    context = ssl.create_default_context()
    cls = IMAPSSL if config["tls"] == "implicit" else IMAP
    kwargs = {"ssl_context": context} if config["tls"] == "implicit" else {}
    client = cls(config["host"], config["port"], timeout=5, **kwargs)
    try:
        if config["tls"] == "starttls":
            client.starttls(ssl_context=context)
        client.login(config["username"], config["password"])
        yield client
    finally:
        try:
            client.logout()
        except Exception:
            try:
                client.shutdown()
            except OSError:
                pass


def synchronize(mailbox_id, connector=imap_connection):
    mailbox = Mailbox.objects.get(pk=mailbox_id)
    config = json.loads(cipher().decrypt(mailbox.configuration_ciphertext.encode()))["imap"]
    try:
        with connector(config) as client:
            status, _ = client.select("INBOX", readonly=True)
            if status != "OK":
                raise ValueError("Inbox unavailable")
            _, value = client.response("UIDVALIDITY")
            validity = int(value[0])
            if validity < 1:
                raise ValueError("Invalid UIDVALIDITY")
            with transaction.atomic():
                cursor, _ = SyncCursor.objects.get_or_create(mailbox=mailbox, folder="INBOX")
                cursor = SyncCursor.objects.select_for_update().get(pk=cursor.pk)
                if cursor.uidvalidity != validity:
                    cursor.uidvalidity = validity
                    cursor.last_uid = 0
                    cursor.save()
                last = cursor.last_uid
            status, values = client.uid("search", None, f"UID {last + 1}:*")
            if status != "OK":
                raise ValueError("Search failed")
            identifiers = sorted(
                {int(value) for value in (values[0] or b"").split() if int(value) > last}
            )[:100]
            for uid in identifiers:
                status, values = client.uid("fetch", str(uid), "(RFC822.SIZE)")
                import re

                sizes = re.findall(
                    rb"RFC822.SIZE (\d+)", b" ".join(v for v in values if isinstance(v, bytes))
                )
                if status != "OK" or not sizes or int(sizes[0]) > MAX_MESSAGE:
                    raise ValueError("Message unavailable or oversized")
                status, values = client.uid("fetch", str(uid), "(BODY.PEEK[])")
                payloads = [value[1] for value in values if isinstance(value, tuple)]
                if status != "OK" or len(payloads) != 1:
                    raise ValueError("Fetch failed")
                ingest(mailbox.pk, "INBOX", validity, uid, payloads[0])
                SyncCursor.objects.filter(
                    mailbox=mailbox, folder="INBOX", uidvalidity=validity, last_uid__lt=uid
                ).update(last_uid=uid)
            SyncCursor.objects.filter(mailbox=mailbox, folder="INBOX", uidvalidity=validity).update(
                status="synchronized", checked_at=timezone.now()
            )
            return len(identifiers)
    except Exception:
        SyncCursor.objects.update_or_create(
            mailbox=mailbox,
            folder="INBOX",
            defaults={"status": "sync_failed", "checked_at": timezone.now()},
        )
        raise RuntimeError("Mailbox synchronization failed") from None
