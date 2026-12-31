import hashlib
import secrets
import uuid
from datetime import timedelta

from django.db import transaction
from django.db.models import Exists
from django.utils import timezone

from accounts.security import cipher

from .client import PublicUnavailable
from .locales import LABELS
from .models import RecipientLink, Suppression, SyncState


def state_locked():
    SyncState.objects.get_or_create(pk=1)
    return SyncState.objects.select_for_update().get(pk=1)


def validate(reply, fields, generation=None):
    if (
        not isinstance(reply, dict)
        or set(reply) != {"protocol", "generation"} | set(fields)
        or type(reply["protocol"]) is not int
        or reply["protocol"] != 1
    ):
        raise PublicUnavailable("Invalid public protocol")
    try:
        parsed = uuid.UUID(reply["generation"])
    except (ValueError, TypeError, AttributeError) as exc:
        raise PublicUnavailable("Invalid generation") from exc
    if generation is not None and parsed != generation:
        raise PublicUnavailable("Generation mismatch; reconciliation required")
    return parsed


def pause():
    SyncState.objects.update_or_create(pk=1, defaults={"paused": True})


def initialize(client):
    """Explicit first initialization only; never auto-adopt a restored generation."""
    reply = client.call("status", {})
    generation = validate(reply, {"sequence"})
    if type(reply["sequence"]) is not int or reply["sequence"] < 0:
        raise PublicUnavailable("Invalid sequence")
    with transaction.atomic():
        state = state_locked()
        if state.generation is not None or RecipientLink.objects.exists() or reply["sequence"]:
            raise PublicUnavailable("Explicit reconciliation required")
        state.generation = generation
        state.paused = False
        state.save()


def create_link(recipient_key, locale="en"):
    if locale not in LABELS:
        raise ValueError("Unsupported locale")
    return RecipientLink.objects.create(
        recipient_key=recipient_key,
        locale=locale,
        token_ciphertext=cipher().encrypt(secrets.token_urlsafe(32).encode()).decode(),
        expires_at=timezone.now() + timedelta(days=365),
    )


def provision(client, link):
    try:
        state = SyncState.objects.get(pk=1, paused=False)
        token = cipher().decrypt(link.token_ciphertext.encode()).decode()
        reply = client.call(
            "provision",
            {
                "generation": str(state.generation),
                "handle": str(link.handle),
                "verifier": hashlib.sha256(token.encode()).hexdigest(),
                "locale": link.locale,
                "expires_at": link.expires_at.isoformat(),
            },
        )
        validate_check(reply, link, state.generation)
        RecipientLink.objects.filter(pk=link.pk).update(provisioned=True)
        return token
    except Exception:
        pause()
        raise PublicUnavailable("Provisioning failed; marketing paused") from None


def validate_check(reply, link, generation):
    validate(reply, {"handle", "opted_out", "expired"}, generation)
    if (
        reply["handle"] != str(link.handle)
        or type(reply["opted_out"]) is not bool
        or type(reply["expired"]) is not bool
    ):
        raise PublicUnavailable("Invalid public preference")
    if reply["opted_out"]:
        Suppression.objects.get_or_create(recipient_key=link.recipient_key)


def reconcile(client):
    _apply_page(client, paused=False)


def retry_paused(client):
    """Retry one page and its acknowledgment without lifting a marketing pause."""
    if not SyncState.objects.filter(pk=1, paused=True, generation__isnull=False).exists():
        raise PublicUnavailable("No initialized paused generation")
    return _apply_page(client, paused=True)


def _apply_page(client, *, paused):
    try:
        with transaction.atomic():
            state = state_locked()
            if state.paused != paused or state.generation is None:
                raise PublicUnavailable("Unexpected synchronization state")
            if paused:
                status = client.call("status", {})
                validate(status, {"sequence"}, state.generation)
                target = status["sequence"]
                if type(target) is not int or target < state.cursor:
                    raise PublicUnavailable("Public sequence regressed")
            reply = client.call(
                "events", {"generation": str(state.generation), "cursor": state.cursor}
            )
            validate(reply, {"cursor", "events"}, state.generation)
            if (
                type(reply["cursor"]) is not int
                or not isinstance(reply["events"], list)
                or len(reply["events"]) > 100
            ):
                raise PublicUnavailable("Invalid event page")
            cursor = state.cursor
            for event in reply["events"]:
                if (
                    not isinstance(event, dict)
                    or set(event) != {"sequence", "handle"}
                    or type(event["sequence"]) is not int
                    or event["sequence"] != cursor + 1
                ):
                    raise PublicUnavailable("Cursor mismatch")
                link = RecipientLink.objects.filter(handle=uuid.UUID(event["handle"])).first()
                if link is None:
                    raise PublicUnavailable("Unknown handle; reconciliation required")
                Suppression.objects.get_or_create(recipient_key=link.recipient_key)
                cursor = event["sequence"]
            if paused and cursor < target and not reply["events"]:
                raise PublicUnavailable("Incomplete public event stream")
            if reply["cursor"] != cursor:
                raise PublicUnavailable("Cursor mismatch")
            state.cursor = cursor
            state.save(update_fields=["cursor"])
            generation = state.generation
        # A failed acknowledgment cannot undo committed negative preference state.
        reply = client.call("ack", {"generation": str(generation), "cursor": cursor})
        validate(reply, {"acknowledged"}, generation)
        if type(reply["acknowledged"]) is not int or reply["acknowledged"] != cursor:
            raise PublicUnavailable("Acknowledgment mismatch")
        if paused:
            # The public journal can advance while we acknowledge the committed page.
            latest = client.call("status", {})
            validate(latest, {"sequence"}, generation)
            sequence = latest["sequence"]
            if type(sequence) is not int or sequence < max(target, cursor):
                raise PublicUnavailable("Public sequence regressed after acknowledgment")
            return cursor == sequence
    except Exception:
        pause()
        raise PublicUnavailable("Reconciliation failed; marketing paused") from None


def marketing_allowed(client, link):
    return marketing_clearance(client, link) is not None


def marketing_clearance(client, link):
    """Return a local query tied to the exact public generation and cursor checked."""
    if Suppression.objects.filter(recipient_key=link.recipient_key).exists():
        return None
    try:
        state = SyncState.objects.get(pk=1, paused=False)
        link.refresh_from_db()
        if not link.provisioned or link.expires_at <= timezone.now():
            return None
        reply = client.call(
            "check", {"generation": str(state.generation), "handle": str(link.handle)}
        )
        validate_check(reply, link, state.generation)
        if reply["opted_out"] or reply["expired"]:
            return None
        # The public check may have overlapped a local pause or revocation.
        active = SyncState.objects.filter(pk=1, paused=False, generation=state.generation)
        blocked = Suppression.objects.filter(recipient_key=link.recipient_key)
        eligible = RecipientLink.objects.filter(
            Exists(active),
            ~Exists(blocked),
            pk=link.pk,
            recipient_key=link.recipient_key,
            provisioned=True,
        )
        if not eligible.filter(expires_at__gt=timezone.now()).exists():
            return None
        # A different handle for this address may already have registered a refusal.
        # Leave pending work queued until the normal sync has consumed the journal.
        latest = client.call("status", {})
        validate(latest, {"sequence"}, state.generation)
        sequence = latest["sequence"]
        if type(sequence) is not int or sequence < state.cursor:
            raise PublicUnavailable("Invalid public sequence before delivery")
        clearance = eligible.filter(Exists(active.filter(cursor=sequence)))
        if clearance.filter(expires_at__gt=timezone.now()).exists():
            return clearance
        return None
    except Exception:
        pause()
        return None
