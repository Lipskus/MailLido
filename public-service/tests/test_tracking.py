import hashlib
import secrets
import uuid
from datetime import timedelta

import pytest
from django.test import override_settings
from django.utils import timezone

from preferences.models import TrackingCapability

pytestmark = pytest.mark.django_db


def provision(client, kind, digest=""):
    token = secrets.token_urlsafe(32)
    handle = uuid.uuid4()
    data = {
        "handle": str(handle),
        "verifier": hashlib.sha256(token.encode()).hexdigest(),
        "kind": kind,
        "capsule_digest": digest,
        "expires_at": (timezone.now() + timedelta(days=1)).isoformat(),
    }
    with override_settings(ROOT_URLCONF="recipient.control_urls"):
        r = client.post(
            "/control/v1/track-provision/", data, content_type="application/json", secure=True
        )
        assert r.status_code == 200
        assert (
            client.post(
                "/control/v1/track-provision/", data, content_type="application/json", secure=True
            ).status_code
            == 200
        )
    return f"/t/{kind}/{handle}/{token}/", handle


def test_tracking_is_opaque_idempotent_and_requires_valid_capsule(client):
    url, handle = provision(client, "click", "a" * 64)
    assert client.get(url).status_code == 200
    assert TrackingCapability.objects.get(pk=handle).observed_at is None
    assert (
        client.post(url, {"digest": "b" * 64}, content_type="application/json").status_code == 400
    )
    assert (
        client.post(url, {"digest": "a" * 64}, content_type="application/json").status_code == 200
    )
    observed = TrackingCapability.objects.get(pk=handle).observed_at
    assert (
        client.post(url, {"digest": "a" * 64}, content_type="application/json").status_code == 200
    )
    assert TrackingCapability.objects.get(pk=handle).observed_at == observed
    with override_settings(ROOT_URLCONF="recipient.control_urls"):
        r = client.post(
            "/control/v1/track-check/",
            {"handles": [str(handle)]},
            content_type="application/json",
            secure=True,
        )
        assert r.json()["results"][0]["observed_at"]
    assert {f.name for f in TrackingCapability._meta.fields} == {
        "handle",
        "verifier",
        "kind",
        "capsule_digest",
        "expires_at",
        "observed_at",
    }
    assert (
        client.post(
            "/control/v1/track-check/", {}, content_type="application/json", secure=True
        ).status_code
        == 404
    )
    TrackingCapability.objects.filter(pk=handle).update(
        expires_at=timezone.now() - timedelta(seconds=1)
    )
    assert client.get(url).status_code == 404


def test_pixel_is_uncacheable_and_invalid_capability_never_records(client):
    url, handle = provision(client, "open")
    assert client.get(url.replace(url.split("/")[-2], "x" * 43)).status_code == 404
    assert TrackingCapability.objects.get(pk=handle).observed_at is None
    r = client.get(url)
    assert r.status_code == 200 and r["Content-Type"] == "image/gif"
    assert "no-store" in r["Cache-Control"] and r["Referrer-Policy"] == "no-referrer"
    assert TrackingCapability.objects.get(pk=handle).observed_at
    assert client.post(url, {}, content_type="application/json").status_code == 405
