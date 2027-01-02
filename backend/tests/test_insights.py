import uuid

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from accounts.models import Membership, Organization
from campaigns.models import Campaign, RecipientEvent, SendAttempt, SendIntent
from contacts.models import Contact, RecipientIdentity
from mailboxes.models import Mailbox, MailboxGrant
from sales.models import Activity, Opportunity, Task

pytestmark = pytest.mark.django_db
URL = "/api/v1/insights/"


@pytest.fixture
def setup(client):
    user = get_user_model().objects.create_user(username="manager")
    m = Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Pilot"), role="admin"
    )
    c = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="pilot@example.test"), name="Pilot"
    )
    client.force_login(user)
    return m, c


def test_rules_manual_scanning_and_revalidation(client, setup):
    m, c = setup

    def send(action, **data):
        return client.post(URL, {"action": action, **data}, content_type="application/json")

    def create():
        d = Opportunity.objects.create(
            request_key=uuid.uuid4(),
            created_by=m.user,
            owner=m.user,
            contact=c,
            title="Port",
            value=10,
        )
        Activity.objects.create(
            action="opportunity.created", opportunity=d, changes={"stage": "new"}
        )
        return d

    original = create()
    rule = send("save", title="New", stage="new", task="Call", delay=1, limit=5).json()
    assert not client.get(URL).json()["rules"][0]["enabled"]
    n = Activity.objects.count()
    assert send("test", deal=str(original.pk), **rule).json()["state"] == "ready"
    assert Activity.objects.count() == n and not Task.objects.exists()
    enabled = send("toggle", **rule).json()
    assert send("scan").json()["count"] == 0
    d = create()
    assert send("scan").json()["count"] == 1
    assert send("scan").json()["count"] == 0
    decision = client.get(URL).json()["decisions"][0]["id"]
    assert send("approve", decision=decision).json()["state"] == "approved"
    assert send("reject", decision=decision, reason="X").status_code == 409
    assert Task.objects.get().opportunity == d
    assert send("test", deal=str(d.pk), **enabled).json()["state"] == "duplicate"
    create()
    send("scan")
    latest = client.get(URL).json()["decisions"][0]["id"]
    assert send("reject", decision=latest).status_code == 400
    assert send("toggle", **enabled).status_code == 200
    assert send("approve", decision=latest).status_code == 409
    assert Task.objects.count() == 1
    m.role = "viewer"
    m.save()
    assert send("scan").status_code == 403
    assert client.get(URL, {"view": "sales", "csv": 1}).status_code == 403


def test_reply_cohort_and_scope(client, setup):
    m, c = setup
    mailbox = Mailbox.objects.create(organization=m.organization, name="A")
    grant = MailboxGrant.objects.create(user=m.user, mailbox=mailbox)
    campaign = Campaign.objects.create(
        mailbox=mailbox, created_by=m.user, name="A", purpose="correspondence"
    )
    for step in (0, 1):
        intent = SendIntent.objects.create(
            campaign=campaign,
            contact=c,
            recipient=c.identity.email,
            subject="Test",
            text="Test",
            step=step,
            language="pl",
            message_id=f"<{step}@example.test>",
            state="accepted",
        )
        SendAttempt.objects.create(intent=intent, state="accepted")
        for _ in range(2):
            RecipientEvent.objects.create(intent=intent, kind="replied", source_id=uuid.uuid4())
    today = timezone.now().date().isoformat()
    query = {"view": "campaign", "start": today, "end": today}
    r = client.get(URL, query).json()
    assert r["accepted"] == 2 and r["people"] == r["replies"] == 1
    assert r["open"] is None and r["click"] is None
    assert client.get(URL, query | {"step": 2}).json()["accepted"] == 1
    assert client.get(URL, query | {"view": "operations"}).json()["daily"][0]["attempts"] == 2
    ops = query | {"view": "operations", "author": m.user.pk}
    assert client.get(URL, ops).json()["accepted"] == 2
    assert client.get(URL, ops).json()["partial"]
    assert client.get(URL, ops | {"author": m.user.pk + 1}).json()["attempts"] == 0
    grant.delete()
    assert not client.get(URL, query).json()["campaigns"]
    assert client.get(URL, query | {"mailbox": str(mailbox.pk)}).status_code == 403
