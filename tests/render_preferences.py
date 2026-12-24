"""Build synthetic, token-free public responses for Chromium, not an operator command."""

import json
import os
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "public-service"))
os.environ["DJANGO_SETTINGS_MODULE"] = "recipient.test_settings"

import django

django.setup()

from preferences.pages import COPY, preference_page

out = root / "next/web/evidence/public"
out.mkdir(exist_ok=True, parents=True)
for locale in COPY:
    for state, response in {
        "invalid": preference_page(locale, False, invalid=True),
        "unavailable": preference_page(locale, False, unavailable=True),
        "confirm": preference_page(locale, False),
        "saved": preference_page(locale, True),
        "already": preference_page(locale, True, True),
    }.items():
        (out / f"{locale}-{state}.json").write_text(
            json.dumps(
                {
                    "body": response.content.decode(),
                    "headers": dict(response.headers),
                    "status": response.status_code,
                }
            )
        )
