"""Read-only review. Does not create delivery intents, tracking links or public events."""

from datetime import datetime, timedelta
from datetime import timezone as utc
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

from django.conf import settings
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from contacts.models import Contact, OutboundBlock
from mailboxes.access import require_mailbox
from recipient_control.models import Suppression, SyncState

from .models import Campaign, DeliveryControl, SenderSignature
from .serializers import CampaignInput
from .services import content


def windows(zone, start, end, now):
    # Resolve local clock boundaries through UTC. Round trips exclude nonexistent
    # hours; the first valid occurrence opens a repeated hour.
    tz = ZoneInfo(zone)
    day = now.astimezone(tz).date()
    result = []
    for i in range(6):
        local = datetime.combine(day + timedelta(days=i), datetime.min.time())
        for hour in range(start, end):
            candidate = (local + timedelta(hours=hour)).replace(tzinfo=tz)
            instant = candidate.astimezone(utc.utc)
            if instant.astimezone(tz).replace(tzinfo=None) != candidate.replace(tzinfo=None):
                continue
            if instant >= now:
                result.append(candidate.isoformat())
            elif i == 0 and start <= now.astimezone(tz).hour < end:
                result.append(now.astimezone(tz).isoformat(timespec="minutes"))
            break
        if len(result) == 3:
            break
    return result


class ReviewOutput(serializers.Serializer):
    blockers = serializers.ListField(child=serializers.CharField())
    windows = serializers.ListField(child=serializers.CharField())
    excluded = serializers.IntegerField()
    eligible = serializers.IntegerField()
    sample = serializers.DictField(allow_null=True)


@extend_schema(request=CampaignInput, responses=ReviewOutput)
@api_view(["POST"])
def review(request):
    serializer = CampaignInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    d = dict(serializer.validated_data)
    box = require_mailbox(request.user, d.pop("mailbox_id"), write=True)
    ids = d.pop("contact_ids")
    draft = Campaign(mailbox=box, **d)
    now = timezone.now()
    blockers = []
    if box.signing_status == "invalid":
        blockers.append("signing")
    checks = box.connectiontest_set.filter(
        status="passed",
        configuration_version=box.configuration_version,
        checked_at__gte=now - timedelta(hours=24),
    )
    if not box.active or set(checks.values_list("protocol", flat=True)) != {"smtp", "imap"}:
        blockers.append("mailbox")
    if (
        not settings.CORE_SENDING_ENABLED
        or DeliveryControl.objects.filter(pk=1, paused=True).exists()
    ):
        blockers.append("paused")
    excluded = set(
        OutboundBlock.objects.filter(identity_id__in=ids, active=True).values_list(
            "identity_id", flat=True
        )
    )
    if draft.purpose == "marketing":
        excluded.update(
            Suppression.objects.filter(recipient_key__in=ids).values_list(
                "recipient_key", flat=True
            )
        )
        origin = urlsplit(settings.PUBLIC_RECIPIENT_ORIGIN)
        if not (
            origin.scheme == "https"
            and origin.hostname
            and not (origin.username or origin.password or origin.query or origin.fragment)
            and origin.path in {"", "/"}
            and SyncState.objects.filter(pk=1, paused=False, generation__isnull=False).exists()
        ):
            blockers.append("public")
    people = {
        p.pk: p
        for p in Contact.objects.select_related("identity").filter(pk__in=ids, state="active")
    }
    if len(people) != len(ids):
        blockers.append("inactive")
    signatures = {s.language: s for s in SenderSignature.objects.filter(mailbox=draft.mailbox)}
    sample = None
    invalid = set()
    for identifier in ids:
        person = people.get(identifier)
        if not person:
            continue
        try:
            first = content(draft, person, signatures=signatures)
            if sample is None:
                sample = {
                    "email": person.identity.email,
                    "subject": first["subject"],
                    "text": first["text"],
                    "language": first["language"],
                }
            for step in draft.steps:
                content(draft, person, step["variants"], signatures=signatures)
        except ValidationError:
            invalid.add(identifier)
    if invalid:
        blockers.append("variants")
    eligible = len(set(people) - excluded - invalid)
    if not eligible:
        blockers.append("audience")
    return Response(
        {
            "blockers": blockers,
            "eligible": eligible,
            "excluded": len(excluded),
            "sample": sample,
            "windows": windows(draft.timezone, draft.window_start, draft.window_end, now),
        }
    )


def earliest_slot(campaign, now):
    """Read-only lower bound. Network gates and competing claims are checked at submission."""
    from django.db.models import Exists, OuterRef
    from rest_framework.exceptions import PermissionDenied

    from .services import mailbox_usage

    if (
        not settings.CORE_SENDING_ENABLED
        or campaign.state != "running"
        or not campaign.mailbox.active
        or DeliveryControl.objects.filter(pk=1, paused=True).exists()
    ):
        return None
    try:
        require_mailbox(campaign.created_by, campaign.mailbox_id, write=True)
    except PermissionDenied:
        return None
    cap = min(campaign.daily_limit, campaign.mailbox.daily_limit)
    used = mailbox_usage(campaign.mailbox, now)
    candidates = (
        campaign.sendintent_set.filter(
            state="queued",
            contact__state="active",
            recipient_count__lte=cap,
            mailbox_configuration_version=campaign.mailbox.configuration_version,
        )
        .exclude(sender="")
        .filter(
            ~Exists(OutboundBlock.objects.filter(identity_id=OuterRef("contact_id"), active=True))
        )
    )
    if campaign.purpose == "marketing":
        candidates = candidates.filter(recipient_link__isnull=False).filter(
            ~Exists(Suppression.objects.filter(recipient_key=OuterRef("contact_id")))
        )
    earliest = None
    reset = now.astimezone(utc.utc).replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(
        days=1
    )
    for count, previous, state, finished, delay in candidates.values_list(
        "recipient_count",
        "predecessor_id",
        "predecessor__state",
        "predecessor__sendattempt__finished_at",
        "delay_days",
    ).iterator():
        due = now if used + count <= cap else reset
        if previous:
            if state != "accepted" or not finished:
                continue
            due = max(due, finished + timedelta(days=delay))
        if earliest is None or due < earliest:
            earliest = due
        if earliest == now:
            break
    if earliest is None:
        return None
    local = earliest.astimezone(ZoneInfo(campaign.timezone))
    if campaign.window_start <= local.hour < campaign.window_end:
        return local.isoformat()
    slots = windows(campaign.timezone, campaign.window_start, campaign.window_end, earliest)
    return slots[0] if slots else None
