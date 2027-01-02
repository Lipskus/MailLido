import json
from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model

from accounts.models import Membership, Organization
from integrations.models import Connection

pytestmark = pytest.mark.django_db
URL = "/api/v1/integrations/"


@pytest.fixture
def member(client):
    user = get_user_model().objects.create_user(username="admin")
    m = Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Pilot"), role="admin"
    )
    client.force_login(user)
    return m


def command(client, kind, action, item=None, **data):
    if item:
        data.update(id=item["id"], revision=item["revision"])
    return client.post(
        URL, {"kind": kind, "action": action, **data}, content_type="application/json"
    )


def test_summary(client, member):
    def read(token):
        return client.get("/api/v1/summary/", HTTP_AUTHORIZATION="Bearer " + token)

    assert command(client, "keys", "create", name="A", days=5).status_code == 400
    result = command(client, "keys", "create", name="A", days=5, scopes=["contacts"]).json()
    item = result["item"]
    key = result["secret"]
    assert key not in client.get(URL, {"kind": "keys"}).content.decode()
    assert read(key).json() == {"contacts": 0}
    next_key = command(client, "keys", "rotate", item, days=3, scopes=["deals"]).json()["secret"]
    assert read(next_key).json() == {"deals": 0}
    assert read(key).status_code == 200
    assert command(client, "keys", "rotate", item, days=3, scopes=["deals"]).status_code == 409
    item = next(
        i for i in client.get(URL, {"kind": "keys"}).json()["items"] if i["id"] == item["id"]
    )
    assert command(client, "keys", "revoke", item).status_code == 200
    assert read(key).status_code == 401
    assert read(next_key).status_code == 200
    member.role = "viewer"
    member.save()
    assert read(next_key).status_code == 401
    assert client.get(URL, {"kind": "keys"}).status_code == 403


def test_hooks(client, member, monkeypatch):
    monkeypatch.setenv("MAILLIDO_WEBHOOKS", json.dumps({"crm": "https://example.test/secret-path"}))
    h = command(client, "hooks", "create", name="CRM", target="crm", event="deals").json()["item"]
    assert command(client, "hooks", "enable", h).status_code == 400
    with patch("integrations.views.post", side_effect=[503, 204, 204]) as post:
        h = command(client, "hooks", "test", h).json()["item"]
        assert h["state"] == "new"
        assert post.call_args.args[1]["test"]
        h = command(client, "hooks", "test", h).json()["item"]
        h = command(client, "hooks", "enable", h).json()["item"]
        assert command(client, "hooks", "send", h).status_code == 200
        assert post.call_args.args[1]["count"] == 0
        assert command(client, "hooks", "send", h).status_code == 409
    listing = client.get(URL, {"kind": "hooks"})
    assert b"secret-path" not in listing.content
    assert len(listing.json()["items"][0]["history"]) == 3
    monkeypatch.delenv("MAILLIDO_WEBHOOKS")
    assert client.get(URL, {"kind": "hooks"}).json()["items"][0]["state"] == "new"


def test_calendar(client, member):
    slots = [["2027-01-03T10:00:00Z", "2027-01-03T11:00:00Z"]]
    result = command(client, "calendars", "create", name="Team", slots=slots * 2, summary="private")
    assert len(result.json()["item"]["slots"]) == 1
    assert "private" not in str(Connection.objects.get().config)
    item = result.json()["item"]
    assert command(client, "calendars", "replace", item, slots=[slots[0][::-1]]).status_code == 400
    user = get_user_model().objects.create_user(username="other")
    Membership.objects.create(user=user, organization=member.organization, role="admin")
    client.force_login(user)
    assert not client.get(URL, {"kind": "calendars"}).json()["items"]
    assert command(client, "calendars", "remove", item).status_code == 404
