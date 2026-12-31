"""Fresh CI-only CRM, with the real terminal prompts and no seeded accounts."""

import os
import pty
import select
import sys
import tempfile
from pathlib import Path
from wsgiref.simple_server import make_server

if os.environ.get("CI") != "true" or os.environ.get("TEST_POSTGRES"):
    raise RuntimeError("Only isolated SQLite CI is supported")

root = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(root / "backend"))
os.environ["DJANGO_SETTINGS_MODULE"] = "config.test_settings"

import django
from django.conf import settings


def bootstrap():
    from django.core.management import call_command
    from django.db import connections

    connections.close_all()
    password = os.environ["PILOT_PASSWORD"].encode()
    pid, terminal = pty.fork()
    if pid == 0:
        try:
            call_command(
                "bootstrap_owner",
                email="owner@port.example",
                workspace="Port",
                timezone="Asia/Nicosia",
                language="de",
            )
            sys.stdout.flush()
        except Exception:
            os._exit(1)
        os._exit(0)
    transcript = bytearray()

    def await_text(marker):
        offset = len(transcript)
        while marker not in transcript[offset:]:
            if not select.select([terminal], [], [], 10)[0]:
                raise RuntimeError("Owner prompt timed out")
            chunk = os.read(terminal, 2048)
            if not chunk:
                raise RuntimeError("Owner prompt closed")
            transcript.extend(chunk)

    try:
        # The second password is sent only after the actual retry prompt.
        for value in (b"Ab1!", password):
            await_text(b"New owner password: ")
            os.write(terminal, value + b"\n")
            await_text(b"Repeat password: ")
            os.write(terminal, value + b"\n")
        await_text(b"Owner created.")
    finally:
        if b"Owner created." not in transcript:
            os.close(terminal)
        _, status = os.waitpid(pid, 0)
        if b"Owner created." in transcript:
            os.close(terminal)
    if status or b"Try again" not in transcript or b"Traceback" in transcript:
        raise RuntimeError("Wrong result during first owner setup")
    if password in transcript or b"Ab1!" in transcript:
        raise RuntimeError("Terminal echoed a password")


with tempfile.TemporaryDirectory() as folder:
    settings.DATABASES["default"] = {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": folder + "/empty.sqlite3",
    }
    settings.ROOT_URLCONF = __name__
    django.setup()
    from django.contrib.auth import get_user_model
    from django.core.management import call_command
    from django.core.wsgi import get_wsgi_application
    from django.urls import include, path
    from django.views.static import serve

    from accounts.models import Membership, Organization

    public = root / "frontend/public/crm"
    urlpatterns = [
        path("crm/", serve, {"document_root": public, "path": "index.html"}),
        path("crm/<str:path>", serve, {"document_root": public}),
        path("", include("config.urls")),
    ]
    call_command("migrate", verbosity=0, interactive=False)
    if Membership.objects.exists() or get_user_model().objects.exists():
        raise RuntimeError("Unexpected pre-existing account")
    bootstrap()
    if (
        get_user_model().objects.count() != 1
        or Membership.objects.get().role != "owner"
        or Organization.objects.get().name != "Port"
        or Organization.objects.get().timezone != "Asia/Nicosia"
        or Organization.objects.get().language != "de"
        or get_user_model().objects.get().email != "owner@port.example"
    ):
        raise RuntimeError("Expected one owner in a fresh installation")
    with make_server("127.0.0.1", 0, get_wsgi_application()) as server:
        print("PILOT_URL=http://127.0.0.1:" + str(server.server_port), flush=True)
        server.serve_forever()
