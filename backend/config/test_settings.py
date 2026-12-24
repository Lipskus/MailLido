import os

os.environ["MAILLIDO_ENV"] = "test"
os.environ.setdefault("CORE_SECRET_KEY", "test-only-key-" * 6)
from .settings import *  # noqa: F403,E402

if not os.environ.get("TEST_POSTGRES"):
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
ALLOWED_HOSTS = ["testserver", "localhost", "127.0.0.1"]

# Local-only deterministic key; production settings require external key material.
CORE_ENCRYPTION_KEYS = ["AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="]
