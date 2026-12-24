from celery.contrib.testing.worker import start_worker

from accounts.tasks import smoke
from config.celery import app


def test_real_worker_executes_smoke_with_in_memory_transport():
    app.conf.update(broker_url="memory://", result_backend="cache+memory://")
    with start_worker(app, perform_ping_check=False, pool="solo"):
        result = smoke.apply_async(ignore_result=False)
        assert result.get(timeout=10) == {"service": "core-worker", "status": "ok"}
