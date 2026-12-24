import os

from django.core.exceptions import ImproperlyConfigured

from .secrets import load_secret_files

load_secret_files()

DEBUG = False
SECRET_KEY = os.environ.get("PUBLIC_SECRET_KEY", "")
if len(SECRET_KEY) < 50:
    raise ImproperlyConfigured("PUBLIC_SECRET_KEY must contain at least 50 characters")
ALLOWED_HOSTS = os.environ.get("PUBLIC_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
INSTALLED_APPS = ["preferences"]
MIDDLEWARE = ["django.middleware.security.SecurityMiddleware"]
ROOT_URLCONF = "recipient.urls"
WSGI_APPLICATION = "recipient.wsgi.application"
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("PUBLIC_DB_NAME", "maillido_public"),
        "USER": os.environ.get("PUBLIC_DB_USER", "maillido_public"),
        "PASSWORD": os.environ.get("PUBLIC_DB_PASSWORD", ""),
        "HOST": os.environ.get("PUBLIC_DB_HOST", "database"),
        "PORT": os.environ.get("PUBLIC_DB_PORT", "5432"),
    }
}
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "no-referrer"
USE_TZ = True
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"null": {"class": "logging.NullHandler"}},
    "loggers": {
        name: {"handlers": ["null"], "propagate": False}
        for name in ("django.request", "django.server", "django.security")
    },
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
DATA_UPLOAD_MAX_MEMORY_SIZE = 16384
