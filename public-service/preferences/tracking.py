"""Opaque capabilities only. Destination ciphertext/key stays in the URL fragment."""

import base64
import hashlib
import hmac
import json
import re
import secrets
import uuid
from datetime import datetime

from django.http import HttpResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import TrackingCapability
from .views import response

# Fixed script: destinations are authenticated by their provisioned capsule digest
# before WebCrypto decryption. Neither fragment nor plaintext is posted to this service.
SCRIPT = """(async()=>{try{
const capsule=location.hash.slice(1);if(capsule.length>8192)throw Error();
const bytes=Uint8Array.from(atob(capsule.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(capsule))),b=>b.toString(16).padStart(2,'0')).join('');
const key=await crypto.subtle.importKey('raw',bytes.slice(0,32),'AES-GCM',false,['decrypt']);
const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(32,44)},key,bytes.slice(44));
const url=new URL(new TextDecoder().decode(clear));
if(url.protocol!=='https:'||url.username||url.password)throw Error();
const r=await fetch(location.pathname,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({digest})});
if(!r.ok)throw Error();location.replace(url.href);
}catch{document.getElementById('status').textContent='Link unavailable / Link niedostępny';}})();"""


def control(operation, data):
    if operation == "track-provision":
        if set(data) != {"handle", "verifier", "kind", "capsule_digest", "expires_at"}:
            raise ValueError
        handle = uuid.UUID(data["handle"])
        if not re.fullmatch(r"[a-f0-9]{64}", data["verifier"]):
            raise ValueError
        if data["kind"] not in {"open", "click"}:
            raise ValueError
        if (data["kind"] == "open" and data["capsule_digest"] != "") or (
            data["kind"] == "click" and not re.fullmatch(r"[a-f0-9]{64}", data["capsule_digest"])
        ):
            raise ValueError
        expires = datetime.fromisoformat(data["expires_at"])
        if timezone.is_naive(expires) or expires <= timezone.now():
            raise ValueError
        fields = {k: data[k] for k in ("verifier", "kind", "capsule_digest")}
        fields["expires_at"] = expires
        item, _ = TrackingCapability.objects.get_or_create(handle=handle, defaults=fields)
        if any(getattr(item, k) != v for k, v in fields.items()):
            return response({"error": "handle_conflict"}, 409)
        return response({"handle": str(item.handle), "ready": True})
    if (
        operation != "track-check"
        or set(data) != {"handles"}
        or not isinstance(data["handles"], list)
        or len(data["handles"]) > 20
    ):
        raise ValueError
    handles = [uuid.UUID(h) for h in data["handles"]]
    items = {i.handle: i for i in TrackingCapability.objects.filter(handle__in=handles)}
    return response(
        {
            "results": [
                {
                    "handle": str(h),
                    "available": h in items and items[h].expires_at > timezone.now(),
                    "observed_at": items[h].observed_at.isoformat()
                    if h in items and items[h].observed_at
                    else None,
                }
                for h in handles
            ]
        }
    )


@csrf_exempt
@require_http_methods(["GET", "POST"])
def visit(request, kind, handle, token):
    if kind not in {"open", "click"} or not re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
        return response({"error": "unavailable"}, 404)
    item = TrackingCapability.objects.filter(
        handle=handle, kind=kind, expires_at__gt=timezone.now()
    ).first()
    if not item or not hmac.compare_digest(
        item.verifier, hashlib.sha256(token.encode()).hexdigest()
    ):
        return response({"error": "unavailable"}, 404)
    if kind == "click" and request.method == "GET":
        nonce = secrets.token_urlsafe(24)
        reply = HttpResponse(
            f'<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><p id="status">Opening link / Otwieranie linku…</p><noscript>JavaScript is required / Wymagany JavaScript.</noscript><script nonce="{nonce}">{SCRIPT}</script>'
        )
        reply["Content-Security-Policy"] = (
            f"default-src 'none'; script-src 'nonce-{nonce}'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"
        )
    else:
        if kind == "click":
            try:
                payload = json.loads(request.body)
                if (
                    set(payload) != {"digest"}
                    or not isinstance(payload["digest"], str)
                    or not hmac.compare_digest(payload["digest"], item.capsule_digest)
                ):
                    raise ValueError
            except (ValueError, TypeError):
                return response({"error": "invalid_capsule"}, 400)
        elif request.method != "GET":
            return response({"error": "method_not_allowed"}, 405)
        TrackingCapability.objects.filter(pk=handle, observed_at__isnull=True).update(
            observed_at=timezone.now()
        )
        reply = (
            response({"recorded": True})
            if kind == "click"
            else HttpResponse(
                base64.b64decode("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"),
                content_type="image/gif",
            )
        )
    reply["Cache-Control"] = "no-store, private, max-age=0"
    reply["Referrer-Policy"] = "no-referrer"
    reply["X-Content-Type-Options"] = "nosniff"
    return reply
