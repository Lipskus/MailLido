"""Check issued unsubscribe links locally, without probing URLs or logging capabilities."""

from urllib.parse import urlsplit

from cryptography.fernet import InvalidToken
from django.utils import timezone

from accounts.security import cipher

from .models import SendIntent


def recipient_origin(value):
    if not value or any(char.isspace() or char in "?#\\@" for char in value):
        return None
    try:
        parsed = urlsplit(value)
        if (
            parsed.scheme != "https"
            or not parsed.hostname
            or parsed.path not in {"", "/"}
            or parsed.port == 0
            or parsed.netloc.endswith(":")
        ):
            return None
    except ValueError:
        return None
    return value.rstrip("/")


def matches_recipient_link(intent, origin):
    base = recipient_origin(origin)
    link = intent.recipient_link
    if not base or not link or link.recipient_key != intent.contact_id:
        return False
    try:
        token = cipher().decrypt(link.token_ciphertext.encode()).decode("ascii")
    except (InvalidToken, UnicodeError):
        return False
    return intent.unsubscribe_url == f"{base}/u/{link.handle}/{token}/"


def link_inventory(origin):
    """Count each live handle once even when multiple follow-ups share it."""
    rows = (
        SendIntent.objects.filter(
            recipient_link__provisioned=True, recipient_link__expires_at__gt=timezone.now()
        )
        .select_related("recipient_link")
        .only("recipient_link", "contact_id", "unsubscribe_url")
        .order_by("recipient_link_id")
    )
    count = different = 0
    latest = previous = None
    mismatch = False
    for intent in rows.iterator(chunk_size=500):
        if previous != intent.recipient_link_id:
            count += 1
            previous = intent.recipient_link_id
            mismatch = False
        if not mismatch and not matches_recipient_link(intent, origin):
            mismatch = True
            different += 1
            until = intent.recipient_link.expires_at
            if latest is None or until > latest:
                latest = until
    return {"active": count, "require_review": different, "retain_until": latest}
