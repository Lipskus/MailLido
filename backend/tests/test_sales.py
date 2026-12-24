import uuid
from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from accounts.models import Membership, Organization
from contacts.models import Contact, RecipientIdentity
from conversations.models import Thread
from mailboxes.models import Mailbox, MailboxGrant
from sales.models import Activity, Opportunity, Task

pytestmark = pytest.mark.django_db


@pytest.fixture
def setup(client):
    user = get_user_model().objects.create_user(username="seller")
    org = Organization.objects.create(name="Sales")
    member = Membership.objects.create(user=user, organization=org, role="member")
    contact = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="buyer@example.test"), name="Buyer"
    )
    mailbox = Mailbox.objects.create(organization=org, name="Restricted")
    thread = Thread.objects.create(mailbox=mailbox, contact=contact, subject="PRIVATE SUBJECT")
    client.force_login(user)
    return client, member, contact, mailbox, thread


def post(client, url, data):
    return client.post(url, data, content_type="application/json")


def test_opportunity_idempotence_history_conflicts_and_outcome(setup):
    client, member, contact, mailbox, thread = setup
    data = {
        "request_key": str(uuid.uuid4()),
        "title": "Agreement",
        "contact_id": str(contact.pk),
        "value": "125.50",
        "currency": "EUR",
        "follow_up_days": 2,
    }
    first = post(client, "/api/v1/sales/opportunities/", data)
    assert first.status_code == 201
    assert post(client, "/api/v1/sales/opportunities/", data).status_code == 200
    assert Opportunity.objects.count() == Task.objects.count() == 1
    assert (
        post(client, "/api/v1/sales/opportunities/", {**data, "title": "Changed"}).status_code
        == 400
    )
    url = f"/api/v1/sales/opportunities/{first.json()['id']}/"
    assert (
        client.patch(
            url, {"revision": 1, "stage": "lost"}, content_type="application/json"
        ).status_code
        == 400
    )
    assert (
        client.patch(
            url, {"revision": 1, "stage": "won"}, content_type="application/json"
        ).status_code
        == 200
    )
    assert (
        client.patch(
            url, {"revision": 1, "stage": "new"}, content_type="application/json"
        ).status_code
        == 409
    )
    assert Activity.objects.filter(action="rule.follow_up_created").count() == 1
    assert client.get(url).json()["history"][0]["changes"]["stage"]["after"] == "won"
    member.role = "viewer"
    member.save()
    assert (
        client.patch(
            url, {"revision": 2, "stage": "new"}, content_type="application/json"
        ).status_code
        == 403
    )
    assert client.get(url).status_code == 200


def test_source_thread_and_tasks_never_bypass_mailbox_scope(setup):
    client, member, contact, mailbox, thread = setup
    data = {
        "request_key": str(uuid.uuid4()),
        "title": "Shared opportunity",
        "source_thread_id": str(thread.pk),
    }
    assert post(client, "/api/v1/sales/opportunities/", data).status_code == 403
    grant = MailboxGrant.objects.create(mailbox=mailbox, user=member.user, can_send=True)
    result = post(client, "/api/v1/sales/opportunities/", data)
    assert result.status_code == 201
    assert result.json()["contact_id"] == str(contact.pk)
    task_data = {
        "request_key": str(uuid.uuid4()),
        "title": "Private task",
        "thread_id": str(thread.pk),
        "due_at": timezone.now().isoformat(),
    }
    assert post(client, "/api/v1/tasks/", task_data).status_code == 201
    grant.delete()
    payload = client.get("/api/v1/sales/opportunities/").json()
    assert payload["results"][0]["source_thread_id"] is None
    assert "PRIVATE SUBJECT" not in str(payload)
    assert client.get("/api/v1/tasks/").json()["count"] == 0
    assert client.get("/api/v1/today/").json()["due_count"] == 0
    task = Task.objects.get()
    assert (
        client.patch(
            f"/api/v1/tasks/{task.pk}/",
            {"revision": 1, "completed": True},
            content_type="application/json",
        ).status_code
        == 404
    )


def test_task_assignment_completion_today_and_conflict(setup):
    client, member, contact, mailbox, thread = setup
    other = get_user_model().objects.create_user(username="observer")
    Membership.objects.create(organization=member.organization, user=other, role="viewer")
    data = {
        "request_key": str(uuid.uuid4()),
        "title": "Call buyer",
        "due_at": (timezone.now() - timedelta(days=1)).isoformat(),
    }
    assert post(client, "/api/v1/tasks/", {**data, "owner_id": other.pk}).status_code == 400
    result = post(client, "/api/v1/tasks/", data)
    assert result.status_code == 201
    assert post(client, "/api/v1/tasks/", data).status_code == 200
    assert client.get("/api/v1/today/").json()["due_count"] == 1
    url = f"/api/v1/tasks/{result.json()['id']}/"
    assert (
        client.patch(
            url, {"revision": 1, "completed": True}, content_type="application/json"
        ).status_code
        == 200
    )
    assert client.get("/api/v1/today/").json()["due_count"] == 0
    assert (
        client.patch(
            url, {"revision": 1, "completed": False}, content_type="application/json"
        ).status_code
        == 409
    )


def test_thread_task_owner_needs_send_access(setup):
    client, member, contact, mailbox, thread = setup
    MailboxGrant.objects.create(mailbox=mailbox, user=member.user, can_send=True)
    colleague = get_user_model().objects.create_user(username="ungranted-colleague")
    Membership.objects.create(user=colleague, organization=member.organization, role="member")
    data = {
        "request_key": str(uuid.uuid4()),
        "title": "Private reply",
        "thread_id": str(thread.pk),
        "owner_id": colleague.pk,
        "due_at": timezone.now().isoformat(),
    }
    assert post(client, "/api/v1/tasks/", data).status_code == 403
    assert Task.objects.count() == 0
    MailboxGrant.objects.create(mailbox=mailbox, user=colleague, can_send=True)
    assert post(client, "/api/v1/tasks/", data).status_code == 201
