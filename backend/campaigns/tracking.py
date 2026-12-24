"""Private mapping and standard AES-GCM capsules, never sent to public storage."""

import base64
import hashlib
import re
import secrets
from datetime import timedelta
from html import escape, unescape
from urllib.parse import urlsplit

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from django.conf import settings
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import TrackingLink


def attach(intent, edge):
    origin = settings.PUBLIC_RECIPIENT_ORIGIN.rstrip("/")
    parsed = urlsplit(origin)
    if (
        parsed.scheme != "https"
        or not parsed.hostname
        or parsed.username
        or parsed.password
        or parsed.query
        or parsed.fragment
        or parsed.path
    ):
        raise ValidationError("Tracking requires an HTTPS public origin")
    expires = timezone.now() + timedelta(days=90)

    def link(kind, destination=""):
        fragment = ""
        if destination:
            key, nonce = AESGCM.generate_key(bit_length=256), secrets.token_bytes(12)
            fragment = (
                base64.urlsafe_b64encode(
                    key + nonce + AESGCM(key).encrypt(nonce, destination.encode(), None)
                )
                .decode()
                .rstrip("=")
            )
        item = TrackingLink.objects.create(intent=intent, kind=kind, expires_at=expires)
        token = secrets.token_urlsafe(32)
        result = edge.call(
            "track-provision",
            {
                "handle": str(item.pk),
                "verifier": hashlib.sha256(token.encode()).hexdigest(),
                "kind": kind,
                "capsule_digest": hashlib.sha256(fragment.encode()).hexdigest() if fragment else "",
                "expires_at": expires.isoformat(),
            },
        )
        if result.get("handle") != str(item.pk) or result.get("ready") is not True:
            raise ValidationError("Public tracking endpoint unavailable")
        return f"{origin}/t/{kind}/{item.pk}/{token}/" + ("#" + fragment if fragment else "")

    # At most 19 unique HTTPS destinations, leaving one capability for the pixel.
    found = set(re.findall(r'https://[^\s<>"\']+', intent.text + "\n" + intent.html))
    urls = []
    for raw in sorted(found):
        raw = raw.rstrip(".,;)")
        destination = unescape(raw)
        parsed = urlsplit(destination)
        if destination == intent.unsubscribe_url:
            continue
        if len(destination) > 2048 or not parsed.hostname or parsed.username or parsed.password:
            raise ValidationError("Invalid tracking destination")
        urls.append((raw, destination))
    destinations = {destination for _, destination in urls}
    if len(destinations) > 19:
        raise ValidationError("At most 19 tracked HTTPS links per message")
    tracked_urls = {destination: link("click", destination) for destination in sorted(destinations)}
    replacements = {raw: tracked_urls[dest] for raw, dest in urls}
    if replacements:
        pattern = re.compile(
            "|".join(re.escape(raw) for raw in sorted(replacements, key=len, reverse=True))
        )
        intent.text = pattern.sub(lambda match: replacements[match.group()], intent.text)
        intent.html = pattern.sub(
            lambda match: escape(replacements[match.group()], quote=True), intent.html
        )
    pixel = link("open")
    if not intent.html:
        intent.html = "<p>" + escape(intent.text).replace("\n", "<br>") + "</p>"
    intent.html += f'<img src="{escape(pixel, quote=True)}" width="1" height="1" alt="">'
    intent.save(update_fields=["text", "html"])


def refresh(items, edge):
    items = list(items)
    if not items:
        return True
    result = edge.call("track-check", {"handles": [str(i.pk) for i in items]})
    rows = result.get("results", [])
    if len(rows) != len(items) or {r.get("handle") for r in rows} != {str(i.pk) for i in items}:
        raise ValidationError("Invalid tracking status")
    indexed = {r["handle"]: r for r in rows}
    available = True
    for item in items:
        row = indexed[str(item.pk)]
        item.available = row.get("available") is True
        available &= item.available
        if row.get("observed_at") and not item.observed_at:
            from datetime import datetime

            observed = datetime.fromisoformat(row["observed_at"])
            if timezone.is_naive(observed) or observed > timezone.now() + timedelta(minutes=5):
                raise ValidationError("Invalid tracking timestamp")
            item.observed_at = observed
        item.checked_at = timezone.now()
        item.save(update_fields=["available", "checked_at", "observed_at"])
    return available
