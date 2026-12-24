import pytest
from django.contrib.auth import get_user_model
from django.test import Client
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.demo import seed
from accounts.models import DemoDataset, Membership, Organization
from campaigns.models import Campaign, DeliveryControl, SendIntent
from contacts.models import Contact, OutboundBlock, RecipientIdentity
from conversations.models import Message
from mailboxes.models import Mailbox, MailboxGrant
from sales.models import Task

pytestmark = pytest.mark.django_db


@pytest.fixture
def owner(settings):
    settings.ENVIRONMENT = "development"
    settings.CORE_SENDING_ENABLED = False
    user = get_user_model().objects.create_user(
        username="demo-owner", password="test-password-only"
    )
    org = Organization.objects.create(name="Test")
    Membership.objects.create(user=user, organization=org, role="owner")
    return user


def test_demo_is_explicit_idempotent_and_never_queues(owner):
    seed(owner)
    seed(owner)
    assert DemoDataset.objects.count() == 1
    assert Contact.objects.count() == 12
    assert Message.objects.count() == 6
    assert Campaign.objects.count() == 3
    assert not Mailbox.objects.filter(active=True).exists()
    assert not Campaign.objects.exclude(state="draft").exists()
    assert not SendIntent.objects.exists()
    assert OutboundBlock.objects.filter(active=True).count() == 12
    assert DeliveryControl.objects.get(pk=1).paused
    assert all(
        e.endswith(".example.test")
        for e in RecipientIdentity.objects.values_list("email", flat=True)
    )


@pytest.mark.parametrize("guard", ["production", "sending", "member"])
def test_demo_refuses_unsafe_context(owner, settings, guard):
    if guard == "production":
        settings.ENVIRONMENT = "production"
    if guard == "sending":
        settings.CORE_SENDING_ENABLED = True
    if guard == "member":
        Membership.objects.filter(user=owner).update(role="member")
    with pytest.raises(PermissionDenied):
        seed(owner)
    assert not Contact.objects.exists()


def test_demo_never_overwrites_existing_data(owner):
    identity = RecipientIdentity.objects.create(email="existing@example.test")
    Contact.objects.create(identity=identity, name="Keep this")
    with pytest.raises(ValidationError):
        seed(owner)
    assert Contact.objects.get().name == "Keep this"
    assert not DemoDataset.objects.exists()


def test_demo_api_requires_confirmation_and_recent_auth(owner):
    client = Client()
    client.force_login(owner)
    assert (
        client.post(
            "/api/v1/system/demo/", {"confirm": True}, content_type="application/json"
        ).status_code
        == 403
    )
    assert not DemoDataset.objects.exists()


def test_campaign_status_and_contact_exclusions_use_server_filtering(owner, client):
    seed(owner)
    client.force_login(owner)
    campaign = Campaign.objects.first()
    campaign.state = "paused"
    campaign.save(update_fields=["state"])
    paused = client.get("/api/v1/campaigns/?state=paused").json()
    assert paused["count"] == 1
    assert paused["results"][0]["id"] == str(campaign.id)
    assert client.get("/api/v1/campaigns/?state=draft").json()["count"] == 2
    identity = RecipientIdentity.objects.create(email="not-blocked@example.test")
    Contact.objects.create(identity=identity, name="Visible only in all contacts")
    excluded = client.get("/api/v1/contacts/?excluded=1").json()
    assert excluded["count"] == 12
    assert all(c["outbound_blocked"] for c in excluded["results"])


def test_dashboard_is_scoped_and_shows_real_drafts(owner, client):
    seed(owner)
    client.force_login(owner)
    data = client.get("/api/v1/today/").json()
    assert data["running_count"] == 0
    assert len(data["campaign_rows"]) == 3
    assert data["unanswered"][0]["contact__name"] == "Anna Nowak"
    assert len(data["unanswered"][0]["preview"]) <= 125
    assert len(data["recent"]) == 5
    Mailbox.objects.get().mailboxgrant_set.all().delete()
    hidden = client.get("/api/v1/today/").json()
    for key in ("unanswered", "campaign_rows", "recent"):
        assert hidden[key] == []


def test_worklists_filter_before_paging(owner, client):
    from accounts.models import AuditEvent
    from sales.models import Task

    seed(owner)
    client.force_login(owner)
    log = "/api/v1/security/audit/"
    AuditEvent.objects.bulk_create([AuditEvent(action="other") for _ in range(101)])
    assert not any(e["action"] == "demo.created" for e in client.get(log).json())
    assert client.get(log, {"q": "demo.created"}).json()[0]["action"] == "demo.created"
    assert client.get(log, {"offset": -1}).status_code == 400
    tasks = "/api/v1/tasks/"
    first = Task.objects.order_by("due_at").first()
    assert client.get(tasks, {"before": first.due_at.isoformat()}).json()["count"] == 0
    assert (
        client.get(tasks, {"owner": owner.pk, "after": first.due_at.isoformat()}).json()["count"]
        == 8
    )
    assert client.get(tasks, {"owner": "abc"}).status_code == 400
    Membership.objects.filter(user=owner).update(role="member")
    assert client.get(log, {"q": "demo"}).status_code == 403


def test_dashboard_separates_recipients_from_message_progress(owner, client):
    seed(owner)
    client.force_login(owner)
    campaign = Campaign.objects.first()
    campaign.state = "running"
    campaign.save(update_fields=["state"])
    for step, state in enumerate(["accepted", "queued"]):
        SendIntent.objects.create(
            campaign=campaign, contact=campaign.audience.first(), step=step, state=state
        )
    row = client.get("/api/v1/today/").json()["campaign_rows"][0]
    assert row["next_window"]
    assert (row["audience_size"], row["accepted_count"], row["intent_count"]) == (4, 1, 2)


def test_company_detail_excludes_closed_deals_and_completed_tasks(owner, client):
    seed(owner)
    client.force_login(owner)
    task = Task.objects.select_related("contact", "opportunity").first()
    deal = task.opportunity
    deal.stage = "proposal"
    deal.save()
    path = f"/api/v1/companies/{task.contact.company_record_id}/"
    data = client.get(path).json()
    assert str(deal.pk) in [v["id"] for v in data["deals"]]
    assert str(task.pk) in [v["id"] for v in data["tasks"]]
    deal.stage = "lost"
    deal.save()
    task.completed_at = task.due_at
    task.save()
    data = client.get(path).json()
    assert str(deal.pk) not in [v["id"] for v in data["deals"]]
    assert str(task.pk) not in [v["id"] for v in data["tasks"]]


def test_team_summary_counts_only_assigned_mailboxes(owner, client):
    seed(owner)
    Mailbox.objects.create(organization=Organization.objects.get(), name="Unassigned")
    client.force_login(owner)
    row = client.get("/api/v1/team/").json()[0]
    assert row["mailbox_count"] == 1
    assert row["last_login"]
    mailbox = MailboxGrant.objects.get(user=owner).mailbox
    drafts = client.get(f"/api/v1/mailboxes/{mailbox.pk}/settings/").json()["draft_usage"]
    assert len(drafts) == 3
    assert all("pl" in draft["languages"] for draft in drafts)
