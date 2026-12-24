import hashlib
import hmac
import json
import re
import secrets
import uuid
from datetime import datetime

from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.http import HttpResponse, JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Event, Preference, ProtocolState


def response(data, status=200):
    reply = JsonResponse(data, status=status)
    reply["Cache-Control"] = "no-store"
    reply["Referrer-Policy"] = "no-referrer"
    return reply


def state_locked():
    ProtocolState.objects.get_or_create(pk=1)
    return ProtocolState.objects.select_for_update().get(pk=1)


@csrf_exempt
@require_http_methods(["GET", "POST"])
def unsubscribe(request, handle, token):
    source = request.META.get("REMOTE_ADDR", "")
    key = "recipient-rate:" + hashlib.sha256((settings.SECRET_KEY + source).encode()).hexdigest()
    cache.add(key, 0, timeout=60)
    try:
        if cache.incr(key) > 60:
            return response({"error": "rate_limited"}, 429)
    except ValueError:
        return response({"error": "temporarily_unavailable"}, 503)
    # The unguessable URL is a bearer capability. GET never changes recipient state.
    if len(token) != 43 or not re.fullmatch(r"[A-Za-z0-9_-]+", token):
        return HttpResponse("Link unavailable", status=404)
    verifier = hashlib.sha256(token.encode()).hexdigest()
    with transaction.atomic():
        state = state_locked()
        pref = Preference.objects.filter(handle=handle).first()
        if (
            not pref
            or not hmac.compare_digest(pref.verifier, verifier)
            or pref.expires_at <= timezone.now()
        ):
            return HttpResponse("Link unavailable", status=404)
        if request.method == "POST":
            if dict(request.POST.lists()) not in (
                {"confirm": ["yes"]},
                {"List-Unsubscribe": ["One-Click"]},
            ):
                return response({"error": "invalid_request"}, 400)
            if not pref.opted_out:
                pref.opted_out = True
                pref.save(update_fields=["opted_out"])
                state.sequence += 1
                Event.objects.create(sequence=state.sequence, handle=pref)
                state.save(update_fields=["sequence"])
    return preference_page(pref.locale, pref.opted_out)


def preference_page(locale, saved):
    pl = locale == "pl"
    nonce = secrets.token_urlsafe(24)
    if saved:
        title = "Zapisano rezygnację." if pl else "Your preference has been saved."
        body = "<p>" + ("Możesz zamknąć tę stronę." if pl else "You can close this page.") + "</p>"
    else:
        title = "Zrezygnować z wiadomości?" if pl else "Unsubscribe from messages?"
        label = "Zrezygnuj z wiadomości" if pl else "Unsubscribe from messages"
        note = (
            "Aby zachować ustawienia, zamknij stronę."
            if pl
            else "Close this page to keep your settings."
        )
        body = f'<form method="post"><button name="confirm" value="yes">{label}</button></form><p>{note}</p>'
    lang = "pl" if pl else "en"
    reply = HttpResponse(
        f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
        f'<title>MailLido</title><style nonce="{nonce}">'
        "body{background:#f7f9f8;color:#172822;font:15px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}"
        "main{margin:16px;text-align:center;background:white;padding:30px;border:1px solid #cfdad3;border-radius:10px}"
        "strong{color:#087552;font-size:20px}h1{font-size:22px}p{color:#52665c;margin-bottom:0}"
        "button{cursor:pointer;width:100%;padding:12px;color:white;background:#087552;border:0;border-radius:5px;font:inherit}"
        f"</style><main><strong>MailLido</strong><h1>{title}</h1>{body}</main></html>"
    )
    reply["Cache-Control"] = "no-store"
    reply["Referrer-Policy"] = "no-referrer"
    reply["Content-Security-Policy"] = (
        f"default-src 'none'; style-src 'nonce-{nonce}'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
    )
    return reply


@csrf_exempt
@require_http_methods(["POST"])
def control(request, operation):
    # Only the dedicated mTLS process routes here; recipient.urls has no control routes.
    if not request.is_secure():
        return response({"error": "tls_required"}, 403)
    try:
        if len(request.body) > 16384:
            raise ValueError
        data = json.loads(request.body)
        if not isinstance(data, dict):
            raise ValueError
        if operation in {"track-provision", "track-check"}:
            from .tracking import control as tracking_control

            return tracking_control(operation, data)
        allowed = {
            "status": set(),
            "provision": {"generation", "handle", "verifier", "locale", "expires_at"},
            "check": {"generation", "handle"},
            "events": {"generation", "cursor"},
            "ack": {"generation", "cursor"},
        }
        if operation not in allowed or set(data) != allowed[operation]:
            raise ValueError
        with transaction.atomic():
            state = state_locked()
            base = {"protocol": 1, "generation": str(state.generation)}
            if operation == "status":
                return response({**base, "sequence": state.sequence})
            if data["generation"] != str(state.generation):
                return response({"error": "generation_mismatch"}, 409)
            if operation in {"events", "ack"}:
                cursor = data["cursor"]
                if type(cursor) is not int or cursor < 0 or cursor > state.sequence:
                    return response({"error": "cursor_mismatch"}, 409)
                if operation == "ack":
                    state.acknowledged = max(state.acknowledged, cursor)
                    state.save(update_fields=["acknowledged"])
                    return response({**base, "acknowledged": state.acknowledged})
                events = list(Event.objects.filter(sequence__gt=cursor).order_by("sequence")[:100])
                return response(
                    {
                        **base,
                        "cursor": events[-1].sequence if events else cursor,
                        "events": [
                            {"sequence": e.sequence, "handle": str(e.handle_id)} for e in events
                        ],
                    }
                )
            handle = uuid.UUID(data["handle"])
            pref = Preference.objects.filter(handle=handle).first()
            if operation == "provision":
                if not isinstance(data["verifier"], str) or not re.fullmatch(
                    r"[a-f0-9]{64}", data["verifier"]
                ):
                    raise ValueError
                if data["locale"] not in {"pl", "en"}:
                    raise ValueError
                expires = datetime.fromisoformat(data["expires_at"])
                if timezone.is_naive(expires) or expires <= timezone.now():
                    raise ValueError
                if pref and (
                    pref.verifier != data["verifier"]
                    or pref.locale != data["locale"]
                    or pref.expires_at != expires
                ):
                    return response({"error": "handle_conflict"}, 409)
                if not pref:
                    pref = Preference.objects.create(
                        handle=handle,
                        verifier=data["verifier"],
                        locale=data["locale"],
                        expires_at=expires,
                    )
            if pref is None:
                return response({"error": "unknown_handle"}, 404)
            return response(
                {
                    **base,
                    "handle": str(pref.handle),
                    "opted_out": pref.opted_out,
                    "expired": pref.expires_at <= timezone.now(),
                }
            )
    except (ValueError, TypeError, KeyError, AttributeError):
        return response({"error": "invalid_request"}, 400)
