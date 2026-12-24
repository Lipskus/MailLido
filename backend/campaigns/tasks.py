from celery import shared_task
from django.db.models import Exists, OuterRef

from .models import Campaign, SendIntent
from .services import deliver


@shared_task(ignore_result=True)
def submit_intent(intent_id):
    return deliver(intent_id)


@shared_task(ignore_result=True)
def dispatch():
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
