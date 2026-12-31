import hashlib
import secrets
import uuid
from datetime import timedelta

import pytest
from django.core.cache import cache
from django.test import override_settings
from django.utils import timezone

from preferences.models import Event, Preference, ProtocolState

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def clear_rate_limits():
    cache.clear()


def control(client, operation, data, secure=True):
    with override_settings(ROOT_URLCONF="recipient.control_urls"):
        return client.post(
            f"/control/v1/{operation}/", data, content_type="application/json", secure=secure
        )


def registration(client, locale="en"):
    generation = control(client, "status", {}).json()["generation"]
    token = secrets.token_urlsafe(32)
    handle = str(uuid.uuid4())
    data = {
        "generation": generation,
        "handle": handle,
        "verifier": hashlib.sha256(token.encode()).hexdigest(),
        "locale": locale,
        "expires_at": (timezone.now() + timedelta(days=1)).isoformat(),
    }
    assert control(client, "provision", data).status_code == 200
    return data, f"/u/{handle}/{token}/"


def test_control_absent_from_recipient_listener_and_rejects_plaintext(client):
    assert (
        client.post(
            "/control/v1/status/", {}, secure=True, HTTP_SSL_CLIENT_VERIFY="SUCCESS"
        ).status_code
        == 404
    )
    assert control(client, "status", {}, secure=False).status_code == 403


def test_durable_confirmation_idempotence_and_no_private_fields(client):
    data, url = registration(client)
    response = client.get(url)
    assert response.status_code == 200
    assert response["Cache-Control"] == "no-store"
    assert b"<form" in response.content and data["handle"].encode() not in response.content
    assert b"<script" not in response.content
    assert not Preference.objects.get().opted_out
    assert client.post(url, {"confirm": "yes"}).status_code == 200
    assert client.post(url, {"List-Unsubscribe": "One-Click"}).status_code == 200
    assert b"<form" not in client.get(url).content
    assert Preference.objects.get().opted_out
    assert Event.objects.count() == 1
    assert control(client, "provision", data).json()["opted_out"] is True
    page = control(client, "events", {"generation": data["generation"], "cursor": 0}).json()
    assert page["events"] == [{"sequence": 1, "handle": data["handle"]}]
    assert (
        control(client, "ack", {"generation": data["generation"], "cursor": 1}).status_code == 200
    )
    assert Event.objects.count() == 1  # ACK never erases opt-out evidence.
    assert {f.name for f in Preference._meta.fields} == {
        "handle",
        "verifier",
        "locale",
        "expires_at",
        "opted_out",
    }
    assert {f.name for f in Event._meta.fields} == {"sequence", "handle", "created_at"}


def test_unknown_fields_conflicting_handles_and_generation_rejected(client):
    data, url = registration(client)
    assert (
        control(client, "provision", {**data, "email": "private@example.test"}).status_code == 400
    )
    assert control(client, "provision", {**data, "verifier": "0" * 64}).status_code == 409
    assert (
        control(
            client, "check", {"generation": str(uuid.uuid4()), "handle": data["handle"]}
        ).status_code
        == 409
    )
    assert (
        control(client, "events", {"generation": data["generation"], "cursor": 1}).status_code
        == 409
    )
    assert client.post(url, {"confirm": "yes", "email": "private@example.test"}).status_code == 400
    assert not Preference.objects.get().opted_out


def test_expired_unknown_and_invalid_links_never_report_success(client):
    data, url = registration(client)
    Preference.objects.update(expires_at=timezone.now() - timedelta(seconds=1))
    assert client.post(url, {"confirm": "yes"}).status_code == 404
    assert client.get(f"/u/{uuid.uuid4()}/{secrets.token_urlsafe(32)}/").status_code == 404
    assert client.get(f"/u/{uuid.uuid4()}/bad/").status_code == 404
    assert Event.objects.count() == 0


def test_cursor_order_and_ack_replay(client):
    first, url1 = registration(client)
    second, url2 = registration(client)
    client.post(url2, {"confirm": "yes"})
    client.post(url1, {"confirm": "yes"})
    page = control(client, "events", {"generation": first["generation"], "cursor": 0}).json()
    assert [e["handle"] for e in page["events"]] == [second["handle"], first["handle"]]
    for cursor in (2, 1, 2):
        assert (
            control(
                client, "ack", {"generation": first["generation"], "cursor": cursor}
            ).status_code
            == 200
        )
    assert ProtocolState.objects.get().acknowledged == 2


@pytest.mark.parametrize("locale", "pl en de ru tr lt lv it fr es uk nl cs sk pt".split())
def test_localized_pages_do_not_embed_capabilities(client, locale):
    from preferences.pages import COPY

    data, url = registration(client, locale)
    prompt = client.get(url)
    saved = client.post(url, {"confirm": "yes"})
    repeat = client.post(url, {"List-Unsubscribe": "One-Click"})
    assert Event.objects.count() == 1
    for response, index in [(prompt, 0), (saved, 2), (repeat, 3)]:
        html = response.content.decode()
        assert response.status_code == 200
        assert f'lang="{locale}"' in html and COPY[locale][index] in html
        assert data["handle"] not in html and url.split("/")[-2] not in html
        assert "<script" not in html and "https://" not in html
        assert ("<form" in html) == (index == 0)
        assert response["Referrer-Policy"] == "no-referrer"
        assert "default-src 'none'" in response["Content-Security-Policy"]


def test_storage_failure_rolls_back_and_retry_only_reads(client, monkeypatch):
    from django.db import OperationalError

    data, url = registration(client, "pl")

    def fail(**kwargs):
        raise OperationalError("private diagnostic")

    with monkeypatch.context() as patch:
        patch.setattr(Event.objects, "create", fail)
        reply = client.post(url, {"confirm": "yes"}, HTTP_ACCEPT_LANGUAGE="pl-PL,en;q=0.8")
    assert reply.status_code == 503
    html = reply.content.decode()
    assert "Spróbuj ponownie" in html and '<form method="get">' in html
    assert data["handle"] not in html and "private diagnostic" not in html
    assert url.split("/")[-2] not in html and reply["Cache-Control"] == "no-store"
    assert not Preference.objects.get().opted_out
    assert ProtocolState.objects.get().sequence == 0
    assert client.get(url).status_code == 200
    assert not Event.objects.exists()
    assert client.post(url, {"confirm": "yes"}).status_code == 200
    assert Event.objects.count() == 1


def test_invalid_link_language_depends_only_on_browser(client):
    data, url = registration(client, "de")
    for path in [url.replace(url.split("/")[-2], "x" * 43), f"/u/{uuid.uuid4()}/bad/"]:
        reply = client.get(path, HTTP_ACCEPT_LANGUAGE="pl-PL")
        assert reply.status_code == 404
        assert "Nieprawidłowy link" in reply.content.decode()
        assert b"<form" not in reply.content and data["handle"].encode() not in reply.content


@pytest.mark.parametrize("locale", "pl en de ru tr lt lv it fr es uk nl cs sk pt".split())
def test_reader_language_and_cancel_do_not_change_preference(client, locale):
    from preferences.pages import COPY, LANGUAGES

    data, url = registration(client, "pl")
    page = client.get(url, {"lang": locale}).content.decode()
    assert COPY[locale][0] in page and LANGUAGES[locale][1] in page
    assert data["handle"] not in page and url.split("/")[-2] not in page
    cancelled = client.get(url, {"lang": locale, "cancel": "1"}).content.decode()
    assert LANGUAGES[locale][2] in cancelled and "<form" not in cancelled
    pref = Preference.objects.get()
    assert not pref.opted_out and pref.locale == "pl" and not Event.objects.exists()
    assert COPY["pl"][0] in client.get(url + "?lang=de&lang=en").content.decode()
    saved = client.post(url + "?lang=" + locale, {"confirm": "yes"})
    assert COPY[locale][2] in saved.content.decode()
    assert COPY[locale][3] in client.get(url, {"lang": locale, "cancel": "1"}).content.decode()
    assert Event.objects.count() == 1
