"""Read operator-mounted Docker secrets; values never enter diagnostic output."""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured


def load_secret_files():
    for name in ("CORE_SECRET_KEY", "CORE_DB_PASSWORD", "CORE_ENCRYPTION_KEYS"):
        location = os.environ.get(name + "_FILE")
        if not location:
            continue
        if os.environ.get(name):
            raise ImproperlyConfigured(f"Configure only one source for {name}")
        try:
            path = Path(location)
            if path.stat().st_size > 16384:
                raise ValueError
            value = path.read_text().strip()
            if not value:
                raise ValueError
        except (OSError, ValueError):
            raise ImproperlyConfigured(f"Cannot load required secret {name}") from None
        os.environ[name] = value
