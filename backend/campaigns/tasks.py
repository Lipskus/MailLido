from celery import shared_task

from .models import SendIntent
from .services import deliver


@shared_task(ignore_result=True)
def submit_intent(intent_id):
    return deliver(intent_id)


@shared_task(ignore_result=True)
def dispatch():
    identifiers = list(
        SendIntent.objects.filter(state="queued", campaign__state="running")
        .order_by("created_at")
        .values_list("pk", flat=True)[:100]
    )
    for identifier in identifiers:
        submit_intent.delay(str(identifier))
    return len(identifiers)
