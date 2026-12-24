import uuid
from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from accounts.models import Membership, Organization
from conversations.models import Thread
from mailboxes.models import Mailbox, MailboxGrant
from sales.models import Task, TaskReminder
from sales.reminders import materialize

pytestmark = pytest.mark.django_db


def test_reminders_scope_replay_snooze_ack_reassignment_and_reschedule(client):
    user = get_user_model().objects.create_user(username="reminder-owner")
    other = get_user_model().objects.create_user(username="reminder-other")
    org = Organization.objects.create(name="Reminders")
    for u in [user, other]:
        Membership.objects.create(user=u, organization=org, role="member")
    box = Mailbox.objects.create(organization=org, name="Restricted")
    grant = MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    thread = Thread.objects.create(mailbox=box)
    task = Task.objects.create(
        request_key=uuid.uuid4(),
        request_digest="test",
        created_by=user,
        owner=user,
        title="Due private task",
        thread=thread,
        due_at=timezone.now() - timedelta(minutes=1),
    )
    assert materialize() == 1
    assert materialize() == 0
    client.force_login(user)
    result = client.get("/api/v1/reminders/").json()
    assert result["count"] == 1 and result["results"][0]["title"] == task.title
    url = f"/api/v1/reminders/{result['results'][0]['id']}/"
    assert (
        client.post(url, {"snooze_minutes": 60}, content_type="application/json").status_code == 204
    )
    assert client.get("/api/v1/reminders/").json()["count"] == 0
    TaskReminder.objects.update(snoozed_until=timezone.now() - timedelta(seconds=1))
    assert client.get("/api/v1/reminders/").json()["count"] == 1
    client.force_login(other)
    assert client.get("/api/v1/reminders/").json()["count"] == 0
    assert client.post(url, {}, content_type="application/json").status_code == 404
    client.force_login(user)
    grant.delete()
    assert client.get("/api/v1/reminders/").json()["count"] == 0
    MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    assert client.post(url, {}, content_type="application/json").status_code == 204
    assert materialize() == 0
    task.due_at -= timedelta(hours=1)
    task.save()
    assert materialize() == 1
    assert client.get("/api/v1/reminders/").json()["count"] == 1
    task.completed_at = timezone.now()
    task.save()
    assert client.get("/api/v1/reminders/").json()["count"] == 0
    task.completed_at = None
    task.owner = other
    task.thread = None
    task.save()
    assert materialize() == 1
    client.force_login(other)
    assert client.get("/api/v1/reminders/").json()["count"] == 1
