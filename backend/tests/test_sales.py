import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier

import pytest
from django.contrib.auth import get_user_model
from django.db import connection
from django.test import Client, override_settings
from django.utils import timezone

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import Contact, RecipientIdentity
from conversations.models import Message, Thread
from directory.models import CallOutcome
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
        "opportunity_id": result.json()["id"],
        "thread_id": str(thread.pk),
        "due_at": timezone.now().isoformat(),
    }
    assert post(client, "/api/v1/tasks/", task_data).status_code == 201
    url = "/api/v1/sales/opportunities/" + result.json()["id"] + "/"
    assert client.get(url).json()["next_tasks"][0]["title"] == "Private task"
    grant.delete()
    hidden = client.get(url).json()
    assert hidden["next_tasks"] == []
    assert "Private task" not in str(hidden)
    payload = client.get("/api/v1/sales/opportunities/").json()
    assert payload["results"][0]["source_thread_id"] is None
    assert "PRIVATE SUBJECT" not in str(payload)
    assert client.get("/api/v1/tasks/").json()["count"] == 0
    assert client.get("/api/v1/today/").json()["due_count"] == 0
    assert "Private task" not in str(client.get("/api/v1/today/").json()["changes"])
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


def test_campaign_reply_assignment_task_and_won_journey(setup):
    """Cross-module contract with a synthetic SMTP acceptance, never external mail."""
    from email.message import EmailMessage
    from unittest.mock import Mock

    from accounts.security import cipher
    from campaigns.models import Campaign, RecipientEvent, SendIntent
    from campaigns.services import deliver, prepare
    from conversations.services import ingest
    from mailboxes.models import ConnectionTest

    client, member, contact, mailbox, _ = setup
    mailbox.email = "seller@example.test"
    mailbox.active = True
    mailbox.configuration_ciphertext = cipher().encrypt(b'{"smtp": {}}').decode()
    mailbox.save()
    MailboxGrant.objects.create(mailbox=mailbox, user=member.user, can_send=True)
    for protocol in ("smtp", "imap"):
        ConnectionTest.objects.create(
            mailbox=mailbox,
            configuration_version=mailbox.configuration_version,
            protocol=protocol,
            status="passed",
            code="authenticated",
            checked_at=timezone.now(),
        )
    campaign = Campaign.objects.create(
        name="Synthetic customer journey",
        mailbox=mailbox,
        created_by=member.user,
        purpose="correspondence",
        language_mode="fixed",
        fixed_language="en",
        variants={"en": {"subject": "Planning", "text": "Can we discuss the project?"}},
        steps=[
            {"delay_days": 2, "variants": {"en": {"subject": "Follow-up", "text": "Any news?"}}}
        ],
        window_start=0,
        window_end=24,
    )
    campaign.audience.add(contact)
    prepare(campaign.pk, member.user)
    campaign.state = "running"
    campaign.save()
    first, followup = list(campaign.sendintent_set.order_by("step"))
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    assert deliver(first.pk, transport=transport) == "accepted"
    first.refresh_from_db()
    assert first.conversation_thread_id
    reply = EmailMessage()
    reply["From"] = contact.identity.email
    reply["To"] = mailbox.email
    reply["Message-ID"] = "<journey-reply@example.test>"
    reply["In-Reply-To"] = first.message_id
    reply["Subject"] = "Re: Planning"
    reply.set_content("Yes, let's agree on the scope.")
    inbound = ingest(mailbox.pk, "INBOX", 1, 1, reply.as_bytes())
    assert inbound.thread_id == first.conversation_thread_id
    assert ingest(mailbox.pk, "INBOX", 2, 20, reply.as_bytes()).pk == inbound.pk
    assert Message.objects.filter(thread=inbound.thread).count() == 2
    assert RecipientEvent.objects.filter(intent=first, kind="replied").count() == 1
    assert SendIntent.objects.get(pk=followup.pk).state == "replied"
    assert deliver(followup.pk, transport=transport) == "not_claimed"
    assert transport.call_count == 1
    rows = client.get(f"/api/v1/campaigns/{campaign.pk}/preview/").json()["messages"]
    assert rows[0]["attempt"]["state"] == "accepted"
    assert rows[0]["thread_id"] == str(inbound.thread_id)
    assert [event["kind"] for event in rows[0]["events"]] == ["replied"]
    assert rows[1]["state"] == "replied" and rows[1]["attempt"] is None
    today = client.get("/api/v1/today/").json()
    assert str(inbound.thread_id) in {item["id"] for item in today["unanswered"]}
    thread_url = f"/api/v1/conversations/{inbound.thread_id}/"
    thread = client.get(thread_url).json()["thread"]
    assigned = client.patch(
        thread_url,
        {"revision": thread["revision"], "assignee_id": member.user_id},
        content_type="application/json",
    )
    assert assigned.status_code == 200
    assert client.get("/api/v1/conversations/?assigned=me").json()["count"] == 1
    conversion = {
        "request_key": str(uuid.uuid4()),
        "title": "Agreed project",
        "source_thread_id": str(inbound.thread_id),
        "value": "250.00",
        "currency": "EUR",
        "follow_up_days": 1,
    }
    result = post(client, "/api/v1/sales/opportunities/", conversion)
    assert result.status_code == 201
    deal = result.json()
    assert deal["contact_id"] == str(contact.pk)
    assert post(client, "/api/v1/sales/opportunities/", conversion).status_code == 200
    assert Opportunity.objects.count() == Task.objects.count() == Contact.objects.count() == 1
    task = Task.objects.get()
    assert task.opportunity_id == uuid.UUID(deal["id"])
    assert (
        client.patch(
            f"/api/v1/tasks/{task.pk}/",
            {"revision": task.revision, "completed": True},
            content_type="application/json",
        ).status_code
        == 200
    )
    won = client.patch(
        f"/api/v1/sales/opportunities/{deal['id']}/",
        {"revision": deal["revision"], "stage": "won"},
        content_type="application/json",
    )
    assert won.status_code == 200
    history = client.get(f"/api/v1/sales/opportunities/{deal['id']}/").json()["history"]
    assert any(item["changes"].get("stage", {}).get("after") == "won" for item in history)
    reports = client.get("/api/v1/reports/").json()
    assert reports["accepted"] == reports["attempts"] == reports["replied_intents"] == 1
    assert reports["delivered"] is None and reports["tracking"] == "disabled"
    assert reports["pipeline"] == [{"currency": "EUR", "stage": "won", "count": 1, "value": 250.0}]
    grant = MailboxGrant.objects.get(mailbox=mailbox, user=member.user)
    grant.delete()
    assert client.get(thread_url).status_code in {403, 404}
    assert client.get("/api/v1/reports/").json()["attempts"] == 0
    assert (
        client.get(f"/api/v1/sales/opportunities/{deal['id']}/").json()["source_thread_id"] is None
    )


def test_task_owner_edit_rechecks_grants_and_inactive_members(setup):
    client, member, _, mailbox, thread = setup
    MailboxGrant.objects.create(mailbox=mailbox, user=member.user, can_send=True)
    other = get_user_model().objects.create_user(username="new-task-owner")
    target = Membership.objects.create(user=other, organization=member.organization, role="member")
    data = {
        "request_key": str(uuid.uuid4()),
        "title": "Assign safely",
        "thread_id": str(thread.pk),
        "due_at": timezone.now().isoformat(),
    }
    result = post(client, "/api/v1/tasks/", data).json()
    url = f"/api/v1/tasks/{result['id']}/"
    change = {"revision": 1, "owner_id": other.pk}
    assert client.patch(url, change, content_type="application/json").status_code == 403
    grant = MailboxGrant.objects.create(user=other, mailbox=mailbox, can_send=True)
    target.active = False
    target.save()
    assert client.patch(url, change, content_type="application/json").status_code == 400
    target.active = True
    target.save()
    assert client.patch(url, change, content_type="application/json").status_code == 200
    assert Activity.objects.filter(task_id=result["id"], action="task.updated").count() == 1
    grant.delete()
    client.force_login(other)
    assert (
        client.patch(
            url, {"revision": 2, "completed": True}, content_type="application/json"
        ).status_code
        == 404
    )


def test_meeting_duration_and_location_are_thread_scoped(setup):
    client, member, contact, mailbox, thread = setup
    grant = MailboxGrant.objects.create(mailbox=mailbox, user=member.user, can_send=True)
    data = {
        "request_key": str(uuid.uuid4()),
        "title": "Demo",
        "duration_minutes": 45,
        "location": "Room 4",
        "due_at": timezone.now().isoformat(),
        "thread_id": str(thread.pk),
    }
    result = post(client, "/api/v1/tasks/", data)
    assert result.status_code == 201 and result.json()["duration_minutes"] == 45
    original = client.get("/api/v1/tasks/").json()["results"][0]
    assert original["location"] == "Room 4" and "mine" not in original
    plan = client.get("/api/v1/tasks/?plan=1").json()["results"][0]
    assert plan["mine"] and not plan["delegated"]
    assert plan["client"] == contact.name and plan["owner_name"] == member.user.username
    assert "PRIVATE SUBJECT" not in str(plan)
    assert (
        client.patch(
            "/api/v1/tasks/" + result.json()["id"] + "/",
            {"revision": 1, "duration_minutes": -1},
            content_type="application/json",
        ).status_code
        == 400
    )
    grant.delete()
    assert client.get("/api/v1/tasks/?plan=1").json()["count"] == 0
    assert client.get("/api/v1/tasks/").json()["count"] == 0


def test_contact_call_completion_does_not_close_new_mail_or_grant_read_access(setup):
    adam, member, contact, mailbox, thread = setup
    MailboxGrant.objects.create(user=member.user, mailbox=mailbox, can_send=True)
    colleague = get_user_model().objects.create_user(username="caller")
    Membership.objects.create(user=colleague, organization=member.organization, role="member")
    ewa = Client()
    ewa.force_login(colleague)
    tasks = "/api/v1/tasks/"
    payload = {
        "owner_id": colleague.pk,
        "request_key": str(uuid.uuid4()),
        "title": "Call buyer",
        "contact_id": str(contact.pk),
        "due_at": timezone.now().isoformat(),
    }
    call = post(adam, tasks, payload).json()
    assert call["thread_id"] is None
    assert post(adam, tasks, payload).json()["id"] == call["id"]
    private = payload | {
        "owner_id": member.user_id,
        "thread_id": str(thread.pk),
        "title": "Private follow-up",
        "request_key": str(uuid.uuid4()),
    }
    assert post(adam, tasks, private).status_code == 201
    assert ewa.get(tasks).json()["results"] == [call]
    assert ewa.get(f"/api/v1/contacts/{contact.pk}/history/").json()["conversations"] == []
    path = f"/api/v1/conversations/{thread.pk}/"
    assert ewa.get(path).status_code == 403
    Message.objects.create(
        thread=thread,
        mailbox=mailbox,
        direction="inbound",
        text="New question",
        received_at=timezone.now(),
    )
    url = f"{tasks}{call['id']}/"
    done = {"revision": call["revision"], "completed": True}
    assert ewa.patch(url, done, content_type="application/json").status_code == 200
    assert ewa.patch(url, done, content_type="application/json").status_code == 409
    assert Activity.objects.filter(task_id=call["id"], action="task.updated").count() == 1
    result = adam.get(tasks, {"completed": "all", "owner": colleague.pk}).json()
    assert result["count"] == 1 and result["results"][0]["completed_at"]
    assert ewa.get(tasks).json()["count"] == 0
    assert ewa.get(path).status_code == 403
    detail = adam.get(path).json()
    assert detail["thread"]["unread"] and detail["thread"]["state"] == "active"
    assert detail["messages"][0]["text"] == "New question"


@pytest.mark.parametrize("cancel", [True, False])
def test_private_call_result_or_cancellation_is_final_and_never_resolves_new_mail(
    setup, cancel, monkeypatch
):
    adam, member, contact, mailbox, thread = setup
    MailboxGrant.objects.create(user=member.user, mailbox=mailbox, can_send=True)
    clients = []
    for name in ("caller", "other"):
        colleague = get_user_model().objects.create_user(username=name)
        Membership.objects.create(user=colleague, organization=member.organization, role="member")
        client = Client()
        client.force_login(colleague)
        clients.append((colleague, client))
    (caller, ewa), (_, other) = clients
    data = {
        "owner_id": caller.pk,
        "request_key": str(uuid.uuid4()),
        "title": "Call",
        "contact_id": str(contact.pk),
        "due_at": timezone.now().isoformat(),
    }
    call = post(adam, "/api/v1/tasks/", data).json()
    url = f"/api/v2/calls/{call['id']}/outcome/"
    actor, peer = (adam, ewa) if cancel else (ewa, adam)
    state = "cancelled" if cancel else "completed"
    decision = {"state": state, "revision": call["revision"], "note": "Private result"}
    Message.objects.create(
        thread=thread,
        mailbox=mailbox,
        direction="inbound",
        text="New question",
        received_at=timezone.now(),
    )
    with override_settings(ROOT_URLCONF="directory.urls"):
        assert ewa.get(url).json()["state"] == "pending"
        assert post(peer, url, decision).status_code == 403
        assert post(actor, url, decision | {"note": " "}).status_code == 400
        assert post(actor, url, decision | {"revision": call["revision"] + 1}).status_code == 409
        assert post(other, url, decision).status_code == 403
        assert post(actor, url, decision | {"revision": True}).status_code == 400
        assert post(actor, url, decision | {"note": "x" * 501}).status_code == 400

        def unavailable(*args):
            raise RuntimeError("no audit")

        with monkeypatch.context() as patch:
            patch.setattr("directory.calls.audit", unavailable)
            with pytest.raises(RuntimeError, match="no audit"):
                post(actor, url, decision)
        assert not CallOutcome.objects.exists()
        assert adam.get(url).json() == {
            "revision": call["revision"],
            "state": "pending",
            "note": "",
        }
        assert post(actor, url, decision).status_code == 200
        opposite = "completed" if cancel else "cancelled"
        assert post(peer, url, decision | {"state": opposite}).status_code == 409
        assert post(actor, url, decision).status_code == 409
        assert other.get(url).status_code == 403
        result = adam.get(url)
        assert result.json() == decision | {"revision": call["revision"] + 1}
        assert "no-store" in result["Cache-Control"]
        assert b"PRIVATE SUBJECT" not in result.content
    assert CallOutcome.objects.count() == 1
    actor_id = member.user_id if cancel else caller.pk
    events = AuditEvent.objects.filter(action="directory.call_" + state, actor_id=actor_id)
    assert events.count() == 1
    assert ewa.get(f"/api/v1/conversations/{thread.pk}/").status_code == 403
    thread.refresh_from_db()
    assert thread.unread and thread.state == "active"
    reopen = {"revision": result.json()["revision"], "completed": False}
    path = f"/api/v1/tasks/{call['id']}/"
    assert ewa.patch(path, reopen, content_type="application/json").status_code == 409
    assert "Private result" not in other.get("/api/v1/tasks/?completed=all").content.decode()


@pytest.mark.parametrize("opportunity", [True, False])
@pytest.mark.parametrize("operation", ["create", "retry", "edit"])
@pytest.mark.parametrize("change", ["read_only", "inactive", "version", "disabled"])
def test_sales_write_rechecks_requester_after_validation(
    setup, monkeypatch, opportunity, operation, change
):
    from sales import views

    client, member, contact, _, _ = setup
    path = "/api/v1/sales/opportunities/" if opportunity else "/api/v1/tasks/"
    payload = {
        "request_key": str(uuid.uuid4()),
        "title": "Call",
        "contact_id": str(contact.pk),
    }
    if opportunity:
        payload["follow_up_days"] = 2
    else:
        payload["due_at"] = timezone.now().isoformat()
    if operation != "create":
        first = post(client, path, payload)
        assert first.status_code == 201
        key = first.json()["id"]

    def records():
        return (
            list(Opportunity.objects.values_list("pk", "title", "revision")),
            list(Task.objects.values_list("pk", "title", "revision")),
            Activity.objects.count(),
            AuditEvent.objects.filter(action__startswith="task.").count(),
            AuditEvent.objects.filter(action__startswith="opportunity.").count(),
        )

    original = views.writable
    before = records()

    def change_after_check(user):
        checked = original(user)
        row = Membership.objects.filter(pk=member.pk)
        if change == "read_only":
            row.update(role="viewer")
        elif change == "inactive":
            row.update(active=False)
        elif change == "version":
            row.update(security_version=checked.security_version + 1)
        else:
            get_user_model().objects.filter(pk=user.pk).update(is_active=False)
        return checked

    monkeypatch.setattr(views, "writable", change_after_check)
    if operation == "edit":
        response = client.patch(
            f"{path}{key}/",
            {"revision": 1, "title": "Changed"},
            content_type="application/json",
        )
    else:
        response = post(client, path, payload)
    assert response.status_code == 403
    assert b"Call" not in response.content
    assert records() == before


def test_delegated_call_edit_and_handoff_between_independent_accounts(setup):
    author, member, contact, _, thread = setup
    accounts = []
    for name in ("first-assignee", "next-assignee"):
        user = get_user_model().objects.create_user(username=name)
        Membership.objects.create(user=user, organization=member.organization, role="member")
        session = Client()
        session.force_login(user)
        accounts.append((user.pk, session))
    (first_id, first), (next_id, successor) = accounts
    now = timezone.now()
    payload = {
        "request_key": str(uuid.uuid4()),
        "title": "Call the buyer",
        "contact_id": str(contact.pk),
        "owner_id": first_id,
        "due_at": now.isoformat(),
    }
    created = post(author, "/api/v1/tasks/", payload)
    assert created.status_code == 201
    key = created.json()["id"]
    path = f"/api/v1/tasks/{key}/"
    result = f"/api/v2/calls/{key}/outcome/"
    assert first.get("/api/v1/today/").json()["due_count"] == 1
    edit = {
        "revision": 1,
        "title": payload["title"],
        "owner_id": first_id,
        "duration_minutes": 0,
        "location": "",
        "due_at": (now + timedelta(hours=2)).isoformat(),
    }

    def patch(session, data):
        return session.patch(path, data, content_type="application/json")

    assert patch(first, edit | {"owner_id": next_id}).status_code == 403
    assert patch(successor, edit).status_code == 403
    saved = patch(first, edit)
    assert saved.status_code == 200
    assert saved.json()["owner_id"] == first_id
    assert saved.json()["revision"] == 2
    change = {"revision": 1, "owner_id": next_id}
    assert patch(author, change).status_code == 409
    assert patch(author, change | {"revision": 2}).status_code == 200
    assert first.get("/api/v1/today/").json()["due_count"] == 0
    assert successor.get("/api/v1/today/").json()["due_count"] == 1
    assert patch(first, edit | {"revision": 3}).status_code == 403
    assert successor.get(f"/api/v1/conversations/{thread.pk}/").status_code == 403
    decision = {"state": "completed", "revision": 3, "note": "Spoke to buyer"}
    with override_settings(ROOT_URLCONF="directory.urls"):
        assert first.get(result).status_code == 403
        assert post(first, result, decision).status_code == 403
        assert post(successor, result, decision).status_code == 200
        assert post(successor, result, decision).status_code == 409
        assert author.get(result).json() == decision | {"revision": 4}
        assert first.get(result).status_code == 403
    assert successor.get("/api/v1/today/").json()["due_count"] == 0
    assert Activity.objects.filter(task_id=key, action="task.updated").count() == 2
    assert CallOutcome.objects.filter(task_id=key).count() == 1


@pytest.mark.django_db(transaction=True)
def test_delegated_call_completion_and_cancellation_have_one_winner(setup):
    if connection.vendor != "postgresql":
        pytest.skip("Concurrent decisions require PostgreSQL row locks")
    author, member, contact, _, _ = setup
    caller = get_user_model().objects.create_user(username="caller")
    Membership.objects.create(user=caller, organization=member.organization, role="member")
    assignee = Client()
    assignee.force_login(caller)
    task = post(
        author,
        "/api/v1/tasks/",
        {
            "request_key": str(uuid.uuid4()),
            "title": "Call",
            "contact_id": str(contact.pk),
            "owner_id": caller.pk,
            "due_at": timezone.now().isoformat(),
        },
    ).json()
    path = f"/api/v2/calls/{task['id']}/outcome/"
    start = Barrier(2, timeout=10)

    def decide(session, state):
        try:
            start.wait()
            body = {"revision": task["revision"], "state": state, "note": state}
            return post(session, path, body).status_code
        finally:
            connection.close()

    with override_settings(ROOT_URLCONF="directory.urls"):
        with ThreadPoolExecutor(max_workers=2) as pool:
            cancel = pool.submit(decide, author, "cancelled")
            finish = pool.submit(decide, assignee, "completed")
            statuses = [cancel.result(), finish.result()]
        assert sorted(statuses) == [200, 409]
        winner = "cancelled" if statuses[0] == 200 else "completed"
        expected = {"revision": task["revision"] + 1, "state": winner, "note": winner}
        assert author.get(path).json() == assignee.get(path).json() == expected
    assert CallOutcome.objects.filter(task_id=task["id"]).count() == 1
    actions = ["directory.call_completed", "directory.call_cancelled"]
    assert AuditEvent.objects.filter(action__in=actions).count() == 1


def test_board_limits_private_task_and_thread_visibility(setup):
    client, member, contact, mailbox, thread = setup
    deal = Opportunity.objects.create(
        request_key=uuid.uuid4(),
        created_by=member.user,
        contact=contact,
        owner=member.user,
        title="Porty",
        source_thread=thread,
        value="249.99",
        currency="PLN",
    )
    for i, source in enumerate([thread, None, None]):
        Task.objects.create(
            request_key=uuid.uuid4(),
            created_by=member.user,
            owner=member.user,
            contact=contact,
            opportunity=deal,
            thread=source,
            title=f"Call {i}",
            due_at=timezone.now() + timedelta(days=i),
        )
    url = "/api/v1/sales/opportunities/?board=1"
    result = client.get(url).json()
    assert result["count"] == 1
    row = result["results"][0]
    assert row["contact_name"] == "Buyer" and row["owner_name"] == "seller"
    assert row["source_thread_id"] is None
    assert [t["title"] for t in row["next_tasks"]] == ["Call 1"]
    assert client.get(url + "&offset=1").json() == {"count": 1, "results": []}
    MailboxGrant.objects.create(user=member.user, mailbox=mailbox, can_send=False)
    row = client.get(url).json()["results"][0]
    assert row["source_thread_id"] == str(thread.pk)
    assert row["next_tasks"][0]["title"] == "Call 0"
