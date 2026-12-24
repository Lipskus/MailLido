from celery import shared_task


@shared_task
def smoke():
    """Side-effect-free worker connectivity check. Never sends mail."""
    return {"service": "core-worker", "status": "ok"}
