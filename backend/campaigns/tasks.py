from collections import defaultdict
from datetime import timedelta
from datetime import timezone as utc_zone
from zoneinfo import ZoneInfo

from celery import shared_task
from django.db.models import Exists, OuterRef, Sum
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
    usage = dict(
        SendAttempt.objects.filter(started_at__gte=midnight)
        .values_list("intent__campaign__mailbox_id")
        .annotate(total=Sum("intent__recipient_count"))
    )
    rows = (
        SendIntent.objects.filter(
            state="queued", campaign__state="running", campaign__mailbox__active=True
        )
        .order_by("created_at", "pk")
        .values_list(
            "pk",
            "campaign__mailbox_id",
            "campaign__timezone",
            "campaign__window_start",
            "campaign__window_end",
            "campaign__daily_limit",
            "campaign__mailbox__daily_limit",
            "recipient_count",
            "predecessor_id",
            "predecessor__state",
            "predecessor__sendattempt__finished_at",
            "delay_days",
            "mailbox_configuration_version",
            "campaign__mailbox__configuration_version",
        )
    )
    queues = defaultdict(list)
    for (
        pk,
        box,
        tz,
        start,
        end,
        cap,
        boxcap,
        count,
        previous,
        state,
        finished,
        days,
        revision,
        current,
    ) in rows.iterator(chunk_size=500):
        if revision != current or usage.get(box, 0) + count > min(cap, boxcap):
            continue
        if previous and (
            state != "accepted" or not finished or finished + timedelta(days=days) > now
        ):
            continue
        if not start <= now.astimezone(ZoneInfo(tz)).hour < end:
            continue
        if len(queues[box]) < limit:
            queues[box].append(pk)
        if len(queues) >= limit:
            break
    result = []
    for index in range(limit):
        for queue in queues.values():
            if index < len(queue):
                result.append(queue[index])
                if len(result) == limit:
                    return result
    return result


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
