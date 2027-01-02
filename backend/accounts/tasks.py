from celery import shared_task


@shared_task
def smoke():
    """Side-effect-free worker connectivity check. Never sends mail."""
    return {"service": "core-worker", "status": "ok"}


@shared_task(ignore_result=True)
def recovery_mail(ticket):
    from .recovery import deliver

    deliver(ticket)
