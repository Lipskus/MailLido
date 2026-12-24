from celery import shared_task


@shared_task(ignore_result=True)
def task_reminders():
    from accounts.maintenance import heartbeat

    from .reminders import materialize

    heartbeat("task_reminders")
    return materialize()
