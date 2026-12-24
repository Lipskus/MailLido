import uuid
from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model

from accounts.models import Membership, Organization
from contacts.models import Contact, ImportSession, RecipientIdentity
from contacts.services import save_contact
from recipient_control.models import Suppression

pytestmark = pytest.mark.django_db


def prepare(client, count=205):
    org = Organization.objects.create(name="Import workspace")
    author = get_user_model().objects.create_user(username="importer")
    Membership.objects.create(user=author, organization=org, role="member")
    client.force_login(author)
    payload = {
        "csv": "email,name\n" + "\n".join(f"row{n}@example.test,Row {n}" for n in range(count)),
        "request_key": str(uuid.uuid4()),
    }
    response = client.post("/api/v1/contact-imports/", payload, content_type="application/json")
    assert response.status_code == 201
    return author, payload, response.json()


def change(client, item, cursor, action="advance"):
    return client.post(
        f"/api/v1/contact-imports/{item['id']}/",
        {"cursor": cursor, "action": action},
        content_type="application/json",
    )


def test_chunk_resume_replay_cancel_and_scope(client):
    author, payload, item = prepare(client)
    assert Contact.objects.count() == 0
    assert (
        client.post("/api/v1/contact-imports/", payload, content_type="application/json").json()[
            "id"
        ]
        == item["id"]
    )
    assert change(client, item, 0).json()["cursor"] == 100
    assert change(client, item, 0).json()["cursor"] == 100
    assert Contact.objects.count() == 100
    assert change(client, item, 101).status_code == 409
    other = get_user_model().objects.create_user(username="other")
    Membership.objects.create(
        user=other, organization=author.membership.organization, role="member"
    )
    client.force_login(other)
    assert client.get("/api/v1/contact-imports/").json() == []
    assert change(client, item, 100).status_code == 404
    client.force_login(author)
    assert client.get("/api/v1/contact-imports/").json()[0]["cursor"] == 100
    assert change(client, item, 100, "cancel").json()["state"] == "cancelled"
    assert change(client, item, 100).json()["cursor"] == 100
    assert Contact.objects.count() == 100
    assert ImportSession.objects.get().rows == []


def test_atomic_chunk_failure_completion_and_suppression(client):
    _, _, item = prepare(client, 105)
    identity = RecipientIdentity.objects.create(email="row0@example.test")
    Suppression.objects.create(recipient_key=identity.pk, source="public_opt_out")
    calls = 0

    def fail(row, policy):
        nonlocal calls
        calls += 1
        if calls == 3:
            raise RuntimeError("simulated worker interruption")
        return save_contact(row, policy)

    with (
        patch("contacts.import_sessions.save_contact", side_effect=fail),
        pytest.raises(RuntimeError),
    ):
        change(client, item, 0)
    assert Contact.objects.count() == 0 and ImportSession.objects.get().cursor == 0
    assert change(client, item, 0).json()["cursor"] == 100
    final = change(client, item, 100).json()
    assert final["state"] == "completed" and final["result"]["created"] == 105
    assert change(client, item, 100).json() == final
    assert Contact.objects.count() == 105 and ImportSession.objects.get().rows == []
    assert Suppression.objects.filter(recipient_key=identity.pk).exists()


def test_invalid_rows_and_viewer_never_stage(client):
    author, payload, _ = prepare(client, 1)
    payload.update(csv="email\nnot-an-email", request_key=str(uuid.uuid4()))
    assert (
        client.post(
            "/api/v1/contact-imports/", payload, content_type="application/json"
        ).status_code
        == 400
    )
    Membership.objects.filter(user=author).update(role="viewer")
    assert client.get("/api/v1/contact-imports/").status_code == 403
    assert ImportSession.objects.count() == 1 and Contact.objects.count() == 0
