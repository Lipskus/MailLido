from celery import shared_task

from .models import SyncState
from .services import reconcile


@shared_task(ignore_result=True)
def synchronize():
    if not SyncState.objects.filter(pk=1, paused=False, generation__isnull=False).exists():
        return "paused"
    from campaigns.services import public_client

    reconcile(public_client())
    return "synchronized"
