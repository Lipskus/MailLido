"""Synthetic browser fixture using the exact public redirect script."""
import base64
import hashlib
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "public-service"))
os.environ["DJANGO_SETTINGS_MODULE"] = "recipient.test_settings"
import django

django.setup()
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from preferences.tracking import SCRIPT

key = AESGCM.generate_key(bit_length=256)
nonce = os.urandom(12)
destination = "https://destination.example.test/landing?test=private-fixture"
capsule = base64.urlsafe_b64encode(key + nonce + AESGCM(key).encrypt(nonce, destination.encode(), None)).decode().rstrip("=")
print(json.dumps({"capsule": capsule, "digest": hashlib.sha256(capsule.encode()).hexdigest(), "destination": destination, "html": '<!doctype html><p id="status">Opening</p><script>' + SCRIPT + '</script>'}))
