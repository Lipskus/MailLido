import uuid
from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.test import Client
from django.utils import timezone

from accounts.models import Membership, Organization
from campaigns.models import Campaign, RecipientEvent, SendAttempt, SendIntent
from contacts.models import Contact, RecipientIdentity
from mailboxes.models import Mailbox, MailboxGrant
from sales import reports

pytestmark = pytest.mark.django_db


def test_reports_scope_duplicate_events_window_and_unknown_delivery(client):
    user = get_user_model().objects.create_user(username="analyst")
    org = Organization.objects.create(name="Reports")
    membership = Membership.objects.create(user=user, organization=org, role="member")
    client.force_login(user)
    contact = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="recipient@example.test")
    )
    for i in range(2):
        mailbox = Mailbox.objects.create(organization=org, name=f"Mailbox {i}")
        campaign = Campaign.objects.create(
            mailbox=mailbox, created_by=user, name="Fixture", purpose="correspondence"
        )
        intent = SendIntent.objects.create(
            campaign=campaign,
            contact=contact,
            recipient=contact.identity.email,
            subject="Fixture",
            text="Fixture",
            language="en",
            message_id=f"<{i}@example.test>",
            state="accepted",
        )
        SendAttempt.objects.create(intent=intent, state="accepted", finished_at=timezone.now())
        for _ in range(2):
            RecipientEvent.objects.create(intent=intent, kind="replied", source_id=uuid.uuid4())
        if i == 0:
            MailboxGrant.objects.create(user=user, mailbox=mailbox)
    payload = client.get("/api/v1/reports/").json()
    assert payload["attempts"] == payload["accepted"] == payload["replied_intents"] == 1
    assert len(payload["campaigns"]) == 1
    visible = payload["campaigns"][0]
    assert visible["intent__campaign_id"] != str(campaign.pk)
    assert visible["attempts"] == visible["accepted"] == 1
    assert visible["replied"] == 1 and visible["bounced"] == 0
    assert len(payload["recent_events"]) == 2
    assert {e["intent__campaign_id"] for e in payload["recent_events"]} == {
        visible["intent__campaign_id"]
    }
    assert len(payload["daily"]) == 30
    assert sum(day["replied"] for day in payload["daily"]) == payload["replied_intents"]
    assert sum(day["attempts"] for day in payload["daily"]) == payload["attempts"]
    hidden = client.get(f"/api/v1/reports/?campaign={campaign.pk}").json()
    assert hidden["attempts"] == 0 and not hidden["recent_events"]
    assert all(day["replied"] == 0 for day in hidden["daily"])
    selected = client.get("/api/v1/reports/", {"campaign": visible["intent__campaign_id"]}).json()
    assert selected["daily"] == payload["daily"]
    assert payload["reply_rate"] == 1
    assert payload["delivered"] is payload["opens"] is payload["clicks"] is None
    assert payload["tracking"] == "disabled"
    assert client.get(f"/api/v1/reports/?mailbox={mailbox.pk}").status_code == 403
    assert client.get("/api/v1/reports/export/").status_code == 403
    membership.can_export = True
    membership.save()
    export = client.get("/api/v1/reports/export/")
    assert export.status_code == 200 and b"not_collected" in export.content
    hidden_export = client.get(f"/api/v1/reports/export/?campaign={campaign.pk}")
    assert b"attempts,0," in hidden_export.content
    yesterday = (timezone.now() - timedelta(days=1)).date().isoformat()
    empty = client.get(f"/api/v1/reports/?start={yesterday}&end={yesterday}").json()
    assert empty["recent_events"] == []
    assert empty["campaigns"] == []
    assert empty["attempts"] == 0 and empty["reply_rate"] is None
    assert client.get("/api/v1/reports/?start=2026-12-24&end=2026-01-01").status_code == 400


@pytest.mark.parametrize("change", ["revoked", "regranted", "export", "version", "disabled"])
def test_report_rechecks_access_in_both_sessions(client, monkeypatch, change):
    user = get_user_model().objects.create_user(username="analyst")
    org = Organization.objects.create(name="Port")
    member = Membership.objects.create(user=user, organization=org, role="member", can_export=True)
    mailbox = Mailbox.objects.create(organization=org, name="Team")
    grant = MailboxGrant.objects.create(user=user, mailbox=mailbox)
    second = Client()
    client.force_login(user)
    second.force_login(user)
    url = "/api/v1/reports/"
    query = {"mailbox": str(mailbox.pk)}
    assert second.get(url, query)["Cache-Control"] == "no-store"
    original = reports.collect_report

    def change_after_read(*args):
        data = original(*args)
        if change == "export":
            Membership.objects.filter(pk=member.pk).update(can_export=False)
        elif change == "disabled":
            get_user_model().objects.filter(pk=user.pk).update(is_active=False)
        elif change == "version":
            Membership.objects.filter(pk=member.pk).update(security_version=2)
        else:
            grant.delete()
            if change == "regranted":
                MailboxGrant.objects.create(user=user, mailbox=mailbox)
        return data

    monkeypatch.setattr(reports, "collect_report", change_after_read)
    endpoint = url + "export/" if change in ("export", "regranted") else url
    denied = client.get(endpoint, query)
    assert denied.status_code == 403
    assert b"recent_events" not in denied.content
    assert "Content-Disposition" not in denied
    monkeypatch.setattr(reports, "collect_report", original)
    if change == "export":
        assert second.get(url, query).status_code == 200
        assert second.get(endpoint, query).status_code == 403
    if change == "disabled":
        assert second.get(url, query).status_code in (401, 403)
    if change == "revoked":
        assert second.get(url, query).status_code == 403
        assert second.get(url).json()["mailboxes"] == []
    if change == "regranted":
        assert second.get(endpoint, query).status_code == 200
