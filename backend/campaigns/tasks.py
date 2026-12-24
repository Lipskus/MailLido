from datetime import timedelta
from datetime import timezone as utc_zone
from zoneinfo import ZoneInfo

from celery import shared_task
from django.db.models import Exists, F, OuterRef, Q, Sum, Window
from django.db.models.functions import Coalesce, RowNumber
from django.utils import timezone

from .models import Campaign, SendIntent
from .services import deliver


@shared_task(ignore_result=True, soft_time_limit=90, time_limit=120)
def submit_intent(intent_id):
    return deliver(intent_id)


def ready_batch(limit=100):
    """Select due work by mailbox; deliver() still rechecks all rules under lock."""
    from .models import SendAttempt

    now = timezone.now()
    midnight = now.astimezone(utc_zone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    if limit <= 0:
        return []
    usage = (
        SendAttempt.objects.filter(
            started_at__gte=midnight, intent__campaign__mailbox_id=OuterRef("campaign__mailbox_id")
        )
        .values("intent__campaign__mailbox_id")
        .annotate(total=Sum("intent__recipient_count"))
        .values("total")
    )
    pending = SendIntent.objects.filter(
        state="queued",
        campaign__state="running",
        campaign__mailbox__active=True,
        mailbox_configuration_version=F("campaign__mailbox__configuration_version"),
    )
    windows = Q(pk__in=[])
    for zone in pending.order_by().values_list("campaign__timezone", flat=True).distinct():
        hour = now.astimezone(ZoneInfo(zone)).hour
        windows |= Q(
            campaign__timezone=zone, campaign__window_start__lte=hour, campaign__window_end__gt=hour
        )
    # Compare UTC instants rather than multiplying database-specific intervals.
    due = Q(predecessor=None)
    for days in (
        pending.filter(predecessor__isnull=False)
        .order_by()
        .values_list("delay_days", flat=True)
        .distinct()
    ):
        due |= Q(
            predecessor__state="accepted",
            delay_days=days,
            predecessor__sendattempt__finished_at__lte=now - timedelta(days=days),
        )
    eligible = (
        pending.filter(windows)
        .filter(due)
        .alias(projected=Coalesce(usage, 0) + F("recipient_count"))
        .filter(
            projected__lte=F("campaign__daily_limit"),
            campaign__mailbox__daily_limit__gte=F("projected"),
        )
    )
    # A rotating start prevents busy mailboxes from monopolizing a full batch.
    boxes = list(
        eligible.order_by("campaign__mailbox_id")
        .values_list("campaign__mailbox_id", flat=True)
        .distinct()
    )
    if not boxes:
        return []
    if len(boxes) > limit:
        offset = int(now.timestamp() // 60) % len(boxes)
        boxes = (boxes[offset:] + boxes[:offset])[:limit]
    ranked = eligible.filter(campaign__mailbox_id__in=boxes).annotate(
        position=Window(
            expression=RowNumber(),
            partition_by=[F("campaign__mailbox_id")],
            order_by=["created_at", "pk"],
        )
    )
    return list(
        ranked.order_by("position", "created_at", "pk").values_list("pk", flat=True)[:limit]
    )


@shared_task(ignore_result=True)
def dispatch():
    from accounts.maintenance import heartbeat

    heartbeat("dispatch")
    Campaign.objects.filter(state="running").annotate(
        pending=Exists(
            SendIntent.objects.filter(
                campaign_id=OuterRef("pk"), state__in=["queued", "submitting"]
            )
        )
    ).filter(pending=False).update(state="completed")
    identifiers = ready_batch()
    for identifier in identifiers:
        submit_intent.delay(str(identifier))
    return len(identifiers)


@shared_task(ignore_result=True)
def recover_interrupted():
    """Record uncertainty after a worker loss; never enqueue another SMTP attempt."""
    from datetime import timedelta

    from django.db import transaction
    from django.utils import timezone

    from .models import SendAttempt

    candidates = list(
        SendAttempt.objects.filter(
            state="submitting", started_at__lt=timezone.now() - timedelta(minutes=5)
        ).values("pk", "intent__campaign_id")[:100]
    )
    recovered = 0
    for candidate in candidates:
        with transaction.atomic():
            campaign = Campaign.objects.select_for_update().get(pk=candidate["intent__campaign_id"])
            attempt = SendAttempt.objects.select_for_update().get(pk=candidate["pk"])
            if attempt.state != "submitting":
                continue
            attempt.state = "unknown"
            attempt.code = "worker_interrupted"
            attempt.finished_at = timezone.now()
            attempt.save()
            intent = SendIntent.objects.select_for_update().get(pk=attempt.intent_id)
            intent.state = "unknown"
            intent.save(update_fields=["state"])
            campaign.sendintent_set.filter(contact_id=intent.contact_id, state="queued").update(
                state="blocked"
            )
            recovered += 1
    return recovered


@shared_task(ignore_result=True)
def synchronize_tracking():
    from django.db.models import F
    from django.utils import timezone

    from accounts.maintenance import heartbeat

    from .models import TrackingLink
    from .services import public_client
    from .tracking import refresh

    heartbeat("tracking-sync")
    batch = list(
        TrackingLink.objects.filter(expires_at__gt=timezone.now()).order_by(
            F("checked_at").asc(nulls_first=True), "pk"
        )[:200]
    )
    if not batch:
        return 0
    edge = public_client()
    for index in range(0, len(batch), 20):
        refresh(batch[index : index + 20], edge)
    return len(batch)
