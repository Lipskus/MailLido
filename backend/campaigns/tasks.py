from celery import shared_task
from django.db.models import Exists, OuterRef

from .models import Campaign, SendIntent
from .services import deliver


@shared_task(ignore_result=True, soft_time_limit=90, time_limit=120)
def submit_intent(intent_id):
    return deliver(intent_id)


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
    identifiers = list(
        SendIntent.objects.filter(state="queued", campaign__state="running")
        .order_by("created_at")
        .values_list("pk", flat=True)[:100]
    )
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
