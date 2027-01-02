import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

from .secrets import load_secret_files

load_secret_files()

BASE_DIR = Path(__file__).resolve().parent.parent
ENVIRONMENT = os.environ.get("MAILLIDO_ENV", "production")
if ENVIRONMENT not in {"development", "production", "test"}:
    raise ImproperlyConfigured("Invalid MAILLIDO_ENV")
DEBUG = False
SECRET_KEY = os.environ.get("CORE_SECRET_KEY", "")
if len(SECRET_KEY) < 50:
    raise ImproperlyConfigured("CORE_SECRET_KEY must contain at least 50 characters")
ALLOWED_HOSTS = os.environ.get("CORE_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "rest_framework",
    "drf_spectacular",
    "accounts",
    "appearance",
    "integrations",
    "mailboxes",
    "recipient_control",
    "contacts",
    *(["directory"] if ENVIRONMENT == "test" else []),
    "campaigns",
    "conversations",
    "maildesk",
    "sales",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "accounts.middleware.RequestLogMiddleware",
    "accounts.security.SessionBoundaryMiddleware",
]
ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("CORE_DB_NAME", "maillido_core"),
        "USER": os.environ.get("CORE_DB_USER", "maillido_core"),
        "PASSWORD": os.environ.get("CORE_DB_PASSWORD", ""),
        "HOST": os.environ.get("CORE_DB_HOST", "database"),
        "PORT": os.environ.get("CORE_DB_PORT", "5432"),
        "CONN_MAX_AGE": 60,
    }
}
if ENVIRONMENT == "production" and not DATABASES["default"]["PASSWORD"]:
    raise ImproperlyConfigured("CORE_DB_PASSWORD is required")
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": os.environ.get("CORE_REDIS_URL", "redis://broker:6379/1"),
    }
}
SESSION_COOKIE_NAME = "maillido_session"
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_SECURE = ENVIRONMENT == "production"
CSRF_COOKIE_SECURE = ENVIRONMENT == "production"
CSRF_COOKIE_HTTPONLY = True
CSRF_TRUSTED_ORIGINS = list(filter(None, os.environ.get("CORE_CSRF_ORIGINS", "").split(",")))
SECURE_SSL_REDIRECT = ENVIRONMENT == "production"
SECURE_HSTS_SECONDS = 3600 if ENVIRONMENT == "production" else 0
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "no-referrer"
X_FRAME_OPTIONS = "DENY"
# Enable only behind an ingress that strips and overwrites this header.
if os.environ.get("CORE_TRUST_PROXY") == "1":
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        "OPTIONS": {"min_length": 12},
    },
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.SessionAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["accounts.permissions.WorkspaceAccess"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "accounts.api.exception_handler",
}
SPECTACULAR_SETTINGS = {
    "TITLE": "MailLido private API",
    "VERSION": "0.1.0",
    "PREPROCESSING_HOOKS": ["accounts.schema.preprocess"],
    "POSTPROCESSING_HOOKS": [
        "drf_spectacular.hooks.postprocess_schema_enums",
        "accounts.schema.auth_contract",
    ],
}
LANGUAGE_CODE = "pl"
TIME_ZONE = "UTC"
USE_TZ = True
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
EMAIL_BACKEND = "django.core.mail.backends.dummy.EmailBackend"
# No SMTP implementation is enabled in the foundation.
CELERY_BROKER_URL = os.environ.get("CORE_REDIS_URL", "redis://broker:6379/0")
CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TASK_SERIALIZER = "json"
CELERY_RESULT_SERIALIZER = "json"
CELERY_TASK_IGNORE_RESULT = True
CELERY_BROKER_CONNECTION_RETRY_ON_STARTUP = True
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "null": {"class": "logging.NullHandler"},
        "safe": {"class": "logging.StreamHandler"},
    },
    "loggers": {
        "maillido.requests": {"handlers": ["safe"], "level": "INFO", "propagate": False},
        "django.request": {"handlers": ["null"], "propagate": False},
        "django.server": {"handlers": ["null"], "propagate": False},
        "django.security": {"handlers": ["null"], "propagate": False},
    },
}

CORE_ENCRYPTION_KEYS = list(filter(None, os.environ.get("CORE_ENCRYPTION_KEYS", "").split(",")))
if ENVIRONMENT == "production" and not CORE_ENCRYPTION_KEYS:
    raise ImproperlyConfigured("CORE_ENCRYPTION_KEYS is required independently of the database")
SESSION_COOKIE_AGE = 8 * 60 * 60
DATA_UPLOAD_MAX_MEMORY_SIZE = 8 * 1024 * 1024

CELERY_RESULT_BACKEND = os.environ.get("CORE_RESULT_BACKEND")

LOGGING["formatters"] = {"safe_event": {"()": "accounts.logging.SafeEventFormatter"}}
LOGGING["handlers"]["runtime"] = {"class": "logging.StreamHandler", "formatter": "safe_event"}
for logger_name in ("django.request", "django.security", "celery", "kombu"):
    LOGGING["loggers"][logger_name] = {
        "handlers": ["runtime"],
        "level": "WARNING",
        "propagate": False,
    }

CSRF_FAILURE_VIEW = "accounts.views.csrf_failure"
LOGGING["root"] = {"handlers": ["runtime"], "level": "WARNING"}
CELERY_WORKER_HIJACK_ROOT_LOGGER = False

MAILBOX_PRIVATE_HOST_ALLOWLIST = list(
    filter(None, os.environ.get("MAILBOX_PRIVATE_HOST_ALLOWLIST", "").split(","))
)

PUBLIC_CONTROL_ORIGIN = os.environ.get("PUBLIC_CONTROL_ORIGIN", "")
PUBLIC_CONTROL_CA = os.environ.get("PUBLIC_CONTROL_CA", "")
PUBLIC_CONTROL_CLIENT_CERT = os.environ.get("PUBLIC_CONTROL_CLIENT_CERT", "")
PUBLIC_CONTROL_CLIENT_KEY = os.environ.get("PUBLIC_CONTROL_CLIENT_KEY", "")
PUBLIC_RECIPIENT_ORIGIN = os.environ.get("PUBLIC_RECIPIENT_ORIGIN", "")

CELERY_BEAT_SCHEDULE = {"dispatch-mail": {"task": "campaigns.tasks.dispatch", "schedule": 60.0}}

SPECTACULAR_SETTINGS["ENUM_NAME_OVERRIDES"] = {"LanguageEnum": "contacts.serializers.LANGUAGES"}

CELERY_BEAT_SCHEDULE["reconcile-recipient-preferences"] = {
    "task": "recipient_control.tasks.synchronize",
    "schedule": 60.0,
}

MEDIA_ROOT = os.environ.get("CORE_ATTACHMENT_ROOT", str(BASE_DIR / "private-attachments"))

CELERY_BEAT_SCHEDULE["sync-mailboxes"] = {
    "task": "conversations.tasks.schedule_sync",
    "schedule": 120.0,
}
CELERY_BEAT_SCHEDULE["recover-outbound-history"] = {
    "task": "conversations.tasks.recover_outbound_history",
    "schedule": 60.0,
}

CORE_SENDING_ENABLED = (
    os.environ.get("CORE_SENDING_ENABLED", "0" if ENVIRONMENT == "production" else "1") == "1"
)

CORE_VERSION = os.environ.get("CORE_VERSION", "development")
CELERY_BEAT_SCHEDULE["recover-interrupted-submissions"] = {
    "task": "campaigns.tasks.recover_interrupted",
    "schedule": 60.0,
}

CERTIFICATE_AGENT_ORIGIN = os.environ.get("CERTIFICATE_AGENT_ORIGIN", "")
CERTIFICATE_AGENT_CA = os.environ.get("CERTIFICATE_AGENT_CA", "")
CERTIFICATE_AGENT_CERT = os.environ.get("CERTIFICATE_AGENT_CERT", "")
CERTIFICATE_AGENT_KEY = os.environ.get("CERTIFICATE_AGENT_KEY", "")

CORE_TEST_RECIPIENTS = [
    value.strip().casefold()
    for value in os.environ.get("CORE_TEST_RECIPIENTS", "").split(",")
    if value.strip()
]

CELERY_BEAT_SCHEDULE["task-reminders"] = {"task": "sales.tasks.task_reminders", "schedule": 60.0}

CELERY_BEAT_SCHEDULE["tracking-sync"] = {
    "task": "campaigns.tasks.synchronize_tracking",
    "schedule": 30.0,
}

# The reset URL is never inferred from an incoming Host header.
PASSWORD_RESET_TIMEOUT = 1800
RESET_ORIGIN = os.environ.get("CORE_RESET_ORIGIN", "").rstrip("/")
RESET_SMTP_HOST = os.environ.get("CORE_RESET_SMTP_HOST", "")
RESET_FROM = os.environ.get("CORE_RESET_FROM", "")
RESET_SMTP_USER = os.environ.get("CORE_RESET_SMTP_USER", "")
RESET_SMTP_PASSWORD = os.environ.get("CORE_RESET_SMTP_PASSWORD", "")
