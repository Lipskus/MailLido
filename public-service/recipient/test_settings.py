import os

os.environ.setdefault("PUBLIC_SECRET_KEY", "public-test-only-" * 5)
from .settings import *  # noqa: F403,E402

if not os.environ.get("TEST_POSTGRES"):
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
ALLOWED_HOSTS = ["testserver", "localhost", "127.0.0.1"]
