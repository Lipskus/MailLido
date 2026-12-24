from celery import shared_task

from campaigns.models import SendIntent
from mailboxes.models import Mailbox

from .models import Message
from .services import record_outbound
from .sync import synchronize


@shared_task(ignore_result=True, soft_time_limit=240, time_limit=300)
def synchronize_mailbox(mailbox_id):
    return synchronize(mailbox_id)


@shared_task(ignore_result=True)
def schedule_sync():
    from accounts.maintenance import heartbeat

    heartbeat("mailbox-sync")
    for identifier in Mailbox.objects.filter(active=True).values_list("pk", flat=True):
        synchronize_mailbox.delay(str(identifier))


@shared_task(ignore_result=True)
def recover_outbound_history():
    for intent in SendIntent.objects.filter(state="accepted").exclude(
        message_id__in=Message.objects.filter(direction="outbound").values("rfc_id")
    )[:100]:
        record_outbound(intent)
