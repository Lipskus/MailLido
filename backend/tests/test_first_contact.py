import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier

import pytest
from django.contrib.auth import get_user_model
from django.db import connection, connections
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import AuditEvent, Membership, Organization
from campaigns.models import Campaign, SendAttempt, SendIntent
from campaigns.services import deliver
from contacts.models import Company, Contact, OutboundBlock, RecipientIdentity
from conversations.models import Message, Thread
from directory.acquisition import qualify_candidates, reserve_first_contact, update_contact_window
from directory.inboxes import register_inbox
from directory.models import (
    Affiliation,
    CompanyInbox,
    ContactWindow,
    FirstContact,
    Person,
    PersonAddress,
)
from directory.views import Conflict
from mailboxes.models import Mailbox, MailboxGrant
from recipient_control.models import Suppression
from sales.models import Opportunity, Task


@pytest.fixture
def pair():
    org = Organization.objects.create(name="Port")
    user = get_user_model().objects.create_user(username="op")
    Membership.objects.create(user=user, organization=org, role="member")
    person = Person.objects.create(owner=user, name="Anna")
    intents = []
    for index in range(2):
        address = RecipientIdentity.objects.create(email=f"anna{index}@port.example")
        PersonAddress.objects.create(person=person, identity=address, primary=index == 0)
        box = Mailbox.objects.create(organization=org, name=f"Team {index}")
        MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
        campaign = Campaign.objects.create(
            name=f"Campaign {index}",
            created_by=user,
            mailbox=box,
            state="running",
            purpose="marketing",
        )
        intent = SendIntent.objects.create(
            campaign=campaign,
            recipient=address.email,
            contact=Contact.objects.create(identity=address),
            language="pl",
            message_id=str(uuid.uuid4()),
        )
        intents.append(intent)
    return user, person, intents


@pytest.mark.django_db(transaction=True)
def test_concurrent_person_reservation_then_recheck_after_acceptance(pair):
    if connection.vendor != "postgresql":
        pytest.skip("Concurrent row locks require PostgreSQL")
    user, person, intents = pair
    ready = Barrier(2, timeout=10)

    def start(intent):
        try:
            ready.wait()
            return reserve_first_contact(user, person.pk, intent.pk)
        finally:
            connections.close_all()

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(start, intents))
    assert sorted(results) == ["reserved", "waiting"]
    winner = intents[results.index("reserved")]
    other = intents[results.index("waiting")]
    assert reserve_first_contact(user, person.pk, winner.pk) == "existing"
    assert FirstContact.objects.count() == 1
    assert AuditEvent.objects.filter(action="directory.first_contact_reserved").count() == 1
    winner.state = "accepted"
    winner.save(update_fields=["state"])
    attempt = SendAttempt.objects.create(
        intent=winner, state="accepted", finished_at=timezone.now()
    )
    assert reserve_first_contact(user, person.pk, other.pk) == "review"
    attempt.finished_at -= timedelta(days=14)
    attempt.save(update_fields=["finished_at"])
    assert reserve_first_contact(user, person.pk, other.pk) == "reserved"


@pytest.mark.django_db
def test_customer_opportunity_late_reply_and_stop_across_addresses(pair):
    user, person, (first, second) = pair

    def check():
        return reserve_first_contact(user, person.pk, second.pk)

    deal = Opportunity.objects.create(
        request_key=uuid.uuid4(),
        created_by=user,
        owner=user,
        contact=first.contact,
        title="Port",
        stage="won",
    )
    assert check() == "customer"
    deal.stage = "proposal"
    deal.save()
    assert check() == "review"
    deal.stage = "lost"
    deal.save()
    assert check() == "reserved"
    box = first.campaign.mailbox
    thread = Thread.objects.create(mailbox=box, contact=first.contact)
    MailboxGrant.objects.filter(mailbox=box).delete()
    Message.objects.create(
        thread=thread,
        mailbox=box,
        direction="inbound",
        text="Not visible to the second mailbox",
        received_at=timezone.now(),
    )
    assert check() == "review"
    Suppression.objects.create(recipient_key=first.contact_id)
    assert check() == "blocked"
    MailboxGrant.objects.filter(mailbox=second.campaign.mailbox).delete()
    with pytest.raises(PermissionDenied):
        check()
    assert not SendAttempt.objects.exists()


@pytest.mark.django_db
def test_shared_address_review_never_masks_stop(pair):
    user, person, (first, second) = pair
    colleague = Person.objects.create(owner=user, name="Jan")
    PersonAddress.objects.create(person=colleague, identity_id=first.contact_id)
    assert reserve_first_contact(user, person.pk, second.pk) == "review"
    Suppression.objects.create(recipient_key=first.contact_id)
    assert reserve_first_contact(user, person.pk, second.pk) == "blocked"
    assert not FirstContact.objects.exists()


@pytest.mark.django_db
def test_unresolved_delivery_cannot_open_another_slot(pair):
    user, person, (first, second) = pair

    def check():
        return reserve_first_contact(user, person.pk, second.pk)

    first.state = "accepted"
    first.save(update_fields=["state"])
    assert check() == "waiting"
    attempt = SendAttempt.objects.create(intent=first, state="unknown")
    first.state = "queued"
    first.save(update_fields=["state"])
    assert check() == "waiting"
    assert reserve_first_contact(user, person.pk, first.pk) == "waiting"
    attempt.state = "accepted"
    attempt.save(update_fields=["state"])
    assert check() == "waiting"
    attempt.finished_at = timezone.now()
    attempt.save(update_fields=["finished_at"])
    assert check() == "review"
    assert not FirstContact.objects.exists()


@pytest.mark.django_db
def test_old_office_link_does_not_suppress_an_employee(pair):
    user, person, (first, second) = pair
    company = Company.objects.create(name="Port", name_key="port")
    Affiliation.objects.create(company=company, person=person)
    address = "biuro@port.example"
    with pytest.raises(PermissionDenied):
        register_inbox(user, company.pk, address)
    Membership.objects.filter(user=user).update(role="admin")
    inbox = register_inbox(user, company.pk, address)
    assert register_inbox(user, company.pk, address.upper()).pk == inbox.pk
    with pytest.raises(Conflict):
        register_inbox(user, company.pk, first.recipient)
    another = Company.objects.create(name="Marina", name_key="marina")
    with pytest.raises(Conflict):
        register_inbox(user, another.pk, address)
    assert CompanyInbox.objects.count() == 1
    assert AuditEvent.objects.filter(action="directory.company_inbox_created").count() == 1
    assert not PersonAddress.objects.filter(identity_id=inbox.pk).exists()
    Suppression.objects.create(recipient_key=inbox.pk)
    assert reserve_first_contact(user, person.pk, second.pk) == "reserved"
    assert Suppression.objects.filter(recipient_key=inbox.pk).exists()
    assert not SendAttempt.objects.exists()


@pytest.mark.django_db
@pytest.mark.parametrize("change", ["stop", "reply", "grant", "customer", "owner"])
def test_worker_rechecks_reserved_first_contact_before_smtp(pair, settings, change):
    settings.CORE_SENDING_ENABLED = True
    user, person, (other, target) = pair
    assert reserve_first_contact(user, person.pk, target.pk) == "reserved"
    if change == "stop":
        Suppression.objects.create(recipient_key=other.contact_id)
    elif change == "reply":
        box = other.campaign.mailbox
        thread = Thread.objects.create(mailbox=box, contact=other.contact)
        Message.objects.create(
            thread=thread,
            mailbox=box,
            direction="inbound",
            text="Proszę o telefon",
            received_at=timezone.now(),
        )
        MailboxGrant.objects.filter(mailbox=box).delete()
    elif change == "grant":
        MailboxGrant.objects.filter(mailbox=target.campaign.mailbox).update(can_send=False)
    elif change == "customer":
        Opportunity.objects.create(
            request_key=uuid.uuid4(),
            created_by=user,
            owner=user,
            contact=other.contact,
            title="Port",
            stage="won",
        )
    else:
        person.owner = get_user_model().objects.create_user(username="next")
        person.save(update_fields=["owner"])

    assert deliver(target.pk) == "acquisition_blocked"
    target.refresh_from_db()
    assert target.state == "blocked"
    assert deliver(target.pk) == "not_claimed"
    assert not SendAttempt.objects.exists()
    assert AuditEvent.objects.filter(action="directory.first_contact_blocked").count() == 1


@pytest.mark.django_db
def test_admin_changes_window_after_reservation_and_worker_rechecks(pair, settings):
    settings.CORE_SENDING_ENABLED = True
    user, person, (other, target) = pair
    other.state = "accepted"
    other.save(update_fields=["state"])
    SendAttempt.objects.create(
        intent=other, state="accepted", finished_at=timezone.now() - timedelta(days=16)
    )
    assert reserve_first_contact(user, person.pk, target.pk) == "reserved"
    with pytest.raises(PermissionDenied):
        update_contact_window(user, days=21, revision=1)
    Membership.objects.filter(user=user).update(role="admin")
    for value in (0, True, 1.5, 32768):
        with pytest.raises(ValidationError):
            update_contact_window(user, days=value, revision=1)
    assert not ContactWindow.objects.exists()
    assert update_contact_window(user, days=21, revision=1).revision == 2
    with pytest.raises(Conflict):
        update_contact_window(user, days=7, revision=1)
    assert ContactWindow.objects.get().days == 21
    assert AuditEvent.objects.get(action="directory.contact_window").target_id == "1:14:21:2"
    assert deliver(target.pk) == "acquisition_blocked"
    assert not SendAttempt.objects.filter(intent=target).exists()


@pytest.mark.django_db
def test_private_meeting_on_another_address_requires_review_without_revealing_it(pair):
    user, person, (other, target) = pair
    box = other.campaign.mailbox
    thread = Thread.objects.create(mailbox=box, contact=other.contact)
    MailboxGrant.objects.filter(mailbox=box).delete()
    meeting = Task.objects.create(
        request_key=uuid.uuid4(),
        created_by=user,
        owner=user,
        thread=thread,
        due_at=timezone.now() + timedelta(days=2),
        duration_minutes=45,
        title="Private appointment",
    )
    assert reserve_first_contact(user, person.pk, target.pk) == "review"
    meeting.completed_at = timezone.now()
    meeting.save(update_fields=["completed_at"])
    assert reserve_first_contact(user, person.pk, target.pk) == "review"
    meeting.completed_at -= timedelta(days=15)
    meeting.save(update_fields=["completed_at"])
    assert reserve_first_contact(user, person.pk, target.pk) == "reserved"
    assert not SendAttempt.objects.exists()


@pytest.mark.django_db
@pytest.mark.urls("directory.urls")
def test_window_api_rejects_stale_browser_and_revoked_admin(pair, client):
    user, _, _ = pair
    client.force_login(user)
    url = "/api/v2/contact-window/"
    payload = {"days": 28, "revision": 1}

    def save(body):
        return client.put(url, body, content_type="application/json")

    assert client.get(url).status_code == 403
    assert save(payload).status_code == 403
    membership = Membership.objects.filter(user=user)
    membership.update(role="admin")
    assert client.get(url).json() == {"days": 14, "revision": 1}
    for invalid in [True, "14", 1.5, 0, 32768]:
        assert save(payload | {"days": invalid}).status_code == 400
    assert save(payload | {"organization_id": 2}).status_code == 400
    assert save({"days": 30}).status_code == 400
    assert not ContactWindow.objects.exists()
    assert save(payload).json() == {"days": 28, "revision": 2}
    assert save(payload | {"days": 7}).status_code == 409
    current = client.get(url).json()
    assert current == {"days": 28, "revision": 2}
    assert save(current).json() == current
    membership.update(role="member")
    assert save(current | {"days": 1}).status_code == 403
    assert client.get(url).status_code == 403
    assert ContactWindow.objects.get().days == 28
    assert AuditEvent.objects.filter(action="directory.contact_window").count() == 1


@pytest.mark.django_db
def test_directory_contact_window_is_not_a_production_route(pair, client):
    user, _, _ = pair
    Membership.objects.filter(user=user).update(role="admin")
    client.force_login(user)
    assert client.get("/api/v2/contact-window/").status_code == 404


@pytest.mark.django_db
@pytest.mark.parametrize(
    "change", ["revision", "body", "owner", "reply", "stop", "second", "won", "meeting"]
)
def test_one_opportunity_decision_never_overrides_new_events(pair, settings, change):
    settings.CORE_SENDING_ENABLED = True
    user, person, (other, target) = pair
    deal = Opportunity.objects.create(
        request_key=uuid.uuid4(),
        created_by=user,
        owner=user,
        contact=other.contact,
        title="Port",
        stage="proposal",
    )

    def decide(**changes):
        decision = {"opportunity": deal.pk, "revision": 1, "reason": "Follow up on the offer"}
        return reserve_first_contact(user, person.pk, target.pk, decision=decision | changes)

    assert reserve_first_contact(user, person.pk, target.pk) == "review"
    with pytest.raises(ValidationError):
        decide(reason="  ")
    assert decide(revision=2) == "review"
    assert decide(opportunity=uuid.uuid4()) == "review"
    assert not FirstContact.objects.exists()
    assert decide() == "reserved"
    assert reserve_first_contact(user, person.pk, target.pk) == "existing"
    assert decide(reason="Replacement") == "review"
    assert FirstContact.objects.get().decision["reason"] == "Follow up on the offer"
    event = AuditEvent.objects.get(action="directory.opportunity_exception")
    assert event.target_id == str(target.pk)
    if change == "revision":
        Opportunity.objects.update(revision=2)
    elif change == "body":
        SendIntent.objects.filter(pk=target.pk).update(text="Another message")
    elif change == "owner":
        Opportunity.objects.update(owner=get_user_model().objects.create_user(username="next"))
    elif change == "reply":
        box = other.campaign.mailbox
        thread = Thread.objects.create(mailbox=box, contact=other.contact)
        Message.objects.create(
            thread=thread, mailbox=box, direction="inbound", text="Yes", received_at=timezone.now()
        )
    elif change == "stop":
        Suppression.objects.create(recipient_key=other.contact_id)
    elif change == "won":
        Opportunity.objects.update(stage="won")
    elif change == "meeting":
        Task.objects.create(
            request_key=uuid.uuid4(),
            created_by=user,
            owner=user,
            contact=other.contact,
            due_at=timezone.now() + timedelta(days=1),
            duration_minutes=30,
            title="Appointment",
        )
    else:
        Opportunity.objects.create(
            request_key=uuid.uuid4(), created_by=user, owner=user, contact=target.contact
        )

    assert deliver(target.pk) == "acquisition_blocked"
    assert deliver(target.pk) == "not_claimed"
    assert not SendAttempt.objects.exists()


@pytest.mark.django_db
@pytest.mark.urls("directory.urls")
def test_opportunity_api_checks_the_actual_owner_mailbox_and_current_revision(pair, client):
    user, person, (other, target) = pair
    client.force_login(user)
    path = f"/api/v2/people/{person.pk}/decision/"
    box = other.campaign.mailbox
    thread = Thread.objects.create(mailbox=box, contact=other.contact)
    deal = Opportunity.objects.create(
        request_key=uuid.uuid4(),
        created_by=user,
        owner=user,
        contact=other.contact,
        source_thread=thread,
        title="Private proposal",
        stage="proposal",
    )
    payload = {
        "intent": str(target.pk),
        "opportunity": str(deal.pk),
        "reason": "Kontynuacja rozmowy o ofercie",
        "revision": 1,
    }

    def submit(**changes):
        return client.post(path, payload | changes, content_type="application/json")

    for bad in [{"reason": " "}, {"revision": True}, {"reason": 123}, {"bypass": True}]:
        assert submit(**bad).status_code == 400
    assert submit(revision=2).status_code == 409
    grant = MailboxGrant.objects.filter(user=user, mailbox=target.campaign.mailbox)
    grant.update(can_send=False)
    assert submit().status_code == 403
    grant.update(can_send=True)
    MailboxGrant.objects.filter(user=user, mailbox=box).delete()
    denied = submit()
    assert denied.status_code == 403
    assert b"Private proposal" not in denied.content
    assert not FirstContact.objects.exists()
    MailboxGrant.objects.create(user=user, mailbox=box, can_send=False)
    assert submit().status_code == 204
    assert submit().status_code == 409
    assert FirstContact.objects.get().decision["reason"] == payload["reason"]
    assert not SendAttempt.objects.exists()


@pytest.mark.django_db
def test_directory_opportunity_decision_not_in_production(pair, client):
    user, person, _ = pair
    client.force_login(user)
    path = f"/api/v2/people/{person.pk}/decision/"
    assert client.post(path, {}, content_type="application/json").status_code == 404


@pytest.mark.django_db
@pytest.mark.urls("directory.urls")
@pytest.mark.parametrize("public", [False, True])
def test_repeat_import_preserves_stop_on_secondary_address(pair, client, public):
    user, original, intents = pair
    client.force_login(user)
    target, stopped = [intent.contact.identity for intent in intents]
    row = {
        "key": str(uuid.uuid4()),
        "name": original.name,
        "addresses": [target.email, stopped.email.upper()],
    }
    base = "/api/v2/people/"

    def upload():
        response = client.post(base + "import/", {"rows": [row]}, content_type="application/json")
        assert response.status_code == 200
        outcome = response.json()[0]
        assert outcome["status"] == "saved"
        return outcome["result"]["id"]

    first = upload()
    assert reserve_first_contact(user, first, intents[0].pk) == "review"
    if public:
        Suppression.objects.create(recipient_key=stopped.pk)
    else:
        OutboundBlock.objects.create(identity=stopped, updated_by=user, note="Requested")
    assert upload() == first
    row["key"] = str(uuid.uuid4())
    second = upload()
    assert upload() == second != first
    assert RecipientIdentity.objects.count() == 2
    assert AuditEvent.objects.filter(action="directory.import").count() == 2
    records = client.get(base, {"q": stopped.email}).json()
    assert records["total"] == 3
    for person in records["items"]:
        address = next(a for a in person["addresses"] if a["email"] == stopped.email)
        assert address["opted_out"] is public
        assert address["blocked"] is not public
        assert reserve_first_contact(user, person["id"], intents[0].pk) == "blocked"
    assert not FirstContact.objects.exists()
    assert not SendAttempt.objects.exists()


@pytest.mark.django_db
@pytest.mark.parametrize(
    "change", ["grant", "security", "mailbox", "message", "address", "person", "legacy"]
)
def test_first_contact_without_opportunity_is_bound_to_the_reviewed_state(pair, settings, change):
    settings.CORE_SENDING_ENABLED = True
    user, person, (other, target) = pair
    mailbox = target.campaign.mailbox
    assert reserve_first_contact(user, person.pk, target.pk) == "reserved"
    assert reserve_first_contact(user, person.pk, target.pk) == "existing"
    hold = FirstContact.objects.get(intent=target)
    assert len(hold.snapshot) == 64
    assert hold.decision == {}
    if change == "grant":
        MailboxGrant.objects.filter(user=user, mailbox=mailbox).delete()
        MailboxGrant.objects.create(user=user, mailbox=mailbox, can_send=True)
    elif change == "security":
        Membership.objects.filter(user=user).update(security_version=2)
    elif change == "mailbox":
        Mailbox.objects.filter(pk=mailbox.pk).update(configuration_version=2)
    elif change == "message":
        SendIntent.objects.filter(pk=target.pk).update(text="A different offer")
    elif change == "address":
        PersonAddress.objects.filter(person=person, identity_id=other.contact_id).delete()
    elif change == "person":
        Person.objects.filter(pk=person.pk).update(revision=2)
    else:
        FirstContact.objects.filter(pk=hold.pk).update(snapshot="")
    assert reserve_first_contact(user, person.pk, target.pk) == "review"
    assert deliver(target.pk) == "acquisition_blocked"
    target.refresh_from_db()
    assert target.state == "blocked"
    assert deliver(target.pk) == "not_claimed"
    assert not SendAttempt.objects.exists()
    assert AuditEvent.objects.filter(action="directory.first_contact_blocked").count() == 1


@pytest.mark.django_db(transaction=True)
def test_candidate_qualification_across_mailboxes_never_queues_the_waiter(pair, settings):
    settings.CORE_SENDING_ENABLED = True
    user, person, intents = pair
    SendIntent.objects.update(state="candidate")
    ready = Barrier(2, timeout=10)

    def start(intent):
        try:
            ready.wait()
            return qualify_candidates(user, intent.campaign_id, [intent.pk])[intent.pk]
        finally:
            connections.close_all()

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(start, intents))
    assert sorted(results) == ["reserved", "waiting"]
    winner = intents[results.index("reserved")]
    waiter = intents[results.index("waiting")]
    assert FirstContact.objects.get().person == person
    assert SendIntent.objects.get(state="queued") == winner
    assert deliver(waiter.pk) == "not_claimed"
    assert not SendAttempt.objects.exists()
    SendIntent.objects.filter(pk=winner.pk).update(state="accepted")
    SendAttempt.objects.create(intent=winner, state="accepted", finished_at=timezone.now())
    assert qualify_candidates(user, waiter.campaign_id, [waiter.pk]) == {waiter.pk: "review"}
    assert SendIntent.objects.get(pk=waiter.pk).state == "candidate"


@pytest.mark.django_db
def test_qualification_requires_current_deal_decision_then_rechecks_stop(pair, settings):
    user, person, (other, target) = pair
    settings.CORE_SENDING_ENABLED = True
    SendIntent.objects.update(state="candidate")
    deal = Opportunity.objects.create(
        request_key=uuid.uuid4(),
        created_by=user,
        owner=user,
        contact=other.contact,
        title="Port",
        stage="proposal",
    )
    assert qualify_candidates(user, target.campaign_id, [target.pk]) == {target.pk: "review"}
    assert deliver(target.pk) == "not_claimed"
    decision = {"opportunity": deal.pk, "revision": 1, "reason": "Follow up"}
    assert reserve_first_contact(user, person.pk, target.pk, decision=decision) == "reserved"
    assert SendIntent.objects.get(pk=target.pk).state == "queued"
    Suppression.objects.create(recipient_key=other.contact_id)
    assert deliver(target.pk) == "acquisition_blocked"
    assert not SendAttempt.objects.exists()


@pytest.mark.django_db
def test_candidate_batch_is_scoped_and_never_queues_unmatched_addresses(pair):
    user, _, (other, target) = pair
    SendIntent.objects.update(state="candidate")
    with pytest.raises(Conflict):
        qualify_candidates(user, target.campaign_id, [target.pk, other.pk])
    with pytest.raises(ValidationError):
        qualify_candidates(user, target.campaign_id, [target.pk, target.pk])
    PersonAddress.objects.filter(identity_id=target.contact_id).delete()
    assert qualify_candidates(user, target.campaign_id, [target.pk]) == {target.pk: "review"}
    assert not FirstContact.objects.exists()
    assert SendIntent.objects.filter(state="candidate").count() == 2
