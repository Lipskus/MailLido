import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier

import pytest
from django.contrib.auth import get_user_model
from django.contrib.sessions.models import Session as StoredSession
from django.core.cache import cache
from django.db import connection, connections
from django.test import Client, override_settings
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied

from accounts.models import (
    AuditEvent,
    Invitation,
    LoginSession,
    Membership,
    Organization,
    OwnershipRequest,
)
from conversations.models import Thread
from directory.exports import advance, schedule
from directory.models import DirectoryExport, MailboxReadKey, OwnershipOffer, Person
from directory.ownership import propose, resolve
from directory.read_keys import issue, read_subject
from directory.views import Conflict
from mailboxes.models import Mailbox, MailboxGrant
from sales.models import Task

pytestmark = pytest.mark.django_db


@pytest.fixture
def members():
    cache.clear()
    org = Organization.objects.create(name="Port")
    result = []
    for name, role in [("adam", "owner"), ("ewa", "member"), ("jan", "member")]:
        user = get_user_model().objects.create_user(username=name, password="test-password-only")
        member = Membership.objects.create(user=user, organization=org, role=role)
        client = Client()
        response = client.post(
            "/api/v1/auth/login/",
            {"username": name, "password": "test-password-only"},
            content_type="application/json",
        )
        assert response.status_code == 200
        result.append((member, client))
    return result


def current(client):
    response = client.get("/api/v1/workspace/")
    assert response.status_code == 200
    return response.wsgi_request


def test_transfer_requires_acceptance_and_ends_both_sessions_without_grants(members):
    (owner, first), (target, second), (_, third) = members
    offer = propose(current(first), target.pk)
    with pytest.raises(Conflict):
        propose(current(first), target.pk)
    with pytest.raises(PermissionDenied):
        resolve(current(third), offer, "accept")
    with pytest.raises(PermissionDenied):
        resolve(current(first), offer, "accept")
    assert Membership.objects.get(role="owner") == owner
    assert target.role == "member"
    resolve(current(second), offer, "accept")
    assert Membership.objects.get(role="owner") == target
    assert Membership.objects.get(role="admin") == owner
    assert not MailboxGrant.objects.exists()
    assert LoginSession.objects.filter(revoked=True).count() == 2
    for client in (first, second):
        assert client.get("/api/v1/workspace/").status_code == 403
    current(third)
    assert AuditEvent.objects.filter(action="ownership.accepted").count() == 1


@pytest.mark.parametrize("action", ["cancel", "decline"])
def test_withdrawal_keeps_owner_and_rejects_replay(members, action):
    (owner, first), (target, second), _ = members
    offer = propose(current(first), target.pk)
    resolve(current(first if action == "cancel" else second), offer, action)
    with pytest.raises(Conflict):
        resolve(current(second), offer, "accept")
    assert Membership.objects.get(role="owner") == owner
    assert propose(current(first), target.pk) != offer


def test_stale_identity_revocation_and_disabled_successor(members):
    (owner, first), (target, second), _ = members
    request = current(first)
    request.session["authenticated_at"] = time.time() - 301
    with pytest.raises(PermissionDenied):
        propose(request, target.pk)
    assert not OwnershipOffer.objects.exists()
    offer = propose(current(first), target.pk)
    pending = current(second)
    LoginSession.objects.filter(user=target.user).update(revoked=True)
    with pytest.raises(PermissionDenied):
        resolve(pending, offer, "accept")
    target.active = False
    target.save(update_fields=["active"])
    with pytest.raises(PermissionDenied):
        resolve(pending, offer, "accept")
    resolve(current(first), offer, "cancel")
    assert Membership.objects.get(role="owner") == owner


def test_ownership_api_visibility_and_acceptance(members):
    (owner, first), (target, second), (_, third) = members
    path = "/api/v2/ownership/"
    url = path + "resolve/"
    payload = {"successor": target.pk}
    assert first.post(path, payload, content_type="application/json").status_code == 404
    assert second.get(url).status_code == 404
    with override_settings(ROOT_URLCONF="directory.urls"):
        for bad in [{"successor": True}, payload | {"role": "owner"}, {"successor": 2**64}]:
            assert first.post(path, bad, content_type="application/json").status_code == 400
        assert third.post(path, payload, content_type="application/json").status_code == 403
        created = first.post(path, payload, content_type="application/json")
        assert created.status_code == 201
        offer = created.json()
        assert offer == {
            "id": str(OwnershipOffer.objects.get().pk),
            "owner_id": owner.pk,
            "successor_id": target.pk,
        }
        for client in (first, second):
            result = client.get(path)
            assert result.json() == [offer]
            assert result["Cache-Control"] == "no-store"
        assert third.get(path).json() == []
        answer = {"offer": offer["id"], "action": "accept"}
        assert third.post(url, answer, content_type="application/json").status_code == 403
        assert first.post(url, answer, content_type="application/json").status_code == 403
        assert Membership.objects.get(role="owner") == owner
        assert second.post(url, answer, content_type="application/json").status_code == 204
    assert Membership.objects.get(role="owner") == target
    assert not MailboxGrant.objects.exists()
    for client in (first, second):
        assert client.get("/api/v1/workspace/").status_code == 403
    current(third)


@pytest.mark.parametrize("action", ["cancel", "decline"])
def test_ownership_api_closed_offer_cannot_be_accepted(members, action):
    (owner, first), (target, second), _ = members
    identifier = propose(current(first), target.pk)
    with override_settings(ROOT_URLCONF="directory.urls"):
        url = "/api/v2/ownership/resolve/"
        data = {"offer": str(identifier), "action": action}
        actor = first if action == "cancel" else second
        invalid = actor.post(url, data | {"extra": 1}, content_type="application/json")
        assert invalid.status_code == 400
        assert actor.post(url, data, content_type="application/json").status_code == 204
        assert second.get("/api/v2/ownership/").json() == []
        data["action"] = "accept"
        assert second.post(url, data, content_type="application/json").status_code == 409
    assert Membership.objects.get(role="owner") == owner


@pytest.mark.parametrize("action", ["accept", "decline", "cancel"])
def test_only_completed_transfer_invalidates_read_key_and_prepared_exports(members, action):
    (owner, first), (target, second), _ = members
    target.can_export = True
    target.save(update_fields=["can_export"])
    box = Mailbox.objects.create(organization=owner.organization, name="Team")
    MailboxGrant.objects.create(user=owner.user, mailbox=box, can_send=False)
    thread = Thread.objects.create(mailbox=box, subject="Port")
    expiry = timezone.now() + timedelta(hours=1)
    _, secret = issue(owner.user, box.pk, "Report", expiry)
    jobs = []
    for member in (owner, target):
        person = Person.objects.create(owner=member.user, name=member.user.username)
        identifier = schedule(member.user, [person.pk])
        assert advance(member.user, identifier) == "ready"
        jobs.append((member.user, identifier))

    offer = propose(current(first), target.pk)
    assert read_subject(secret, thread.pk) == "Port"
    resolve(current(first if action == "cancel" else second), offer, action)
    if action == "accept":
        with pytest.raises(PermissionDenied):
            read_subject(secret, thread.pk)
        with pytest.raises(PermissionDenied):
            issue(target.user, box.pk, "Report", expiry)
        assert not MailboxGrant.objects.filter(user=target.user).exists()
    else:
        assert read_subject(secret, thread.pk) == "Port"

    for user, identifier in jobs:
        result = advance(user, identifier, download=True)
        job = DirectoryExport.objects.get(pk=identifier)
        if action == "accept":
            assert result is None
            assert job.state == "blocked"
        else:
            assert [row["name"] for row in result] == [user.username]
            assert job.state == "downloaded"
        assert not job.fingerprint and not job.selection
        with pytest.raises(Conflict):
            advance(user, identifier, download=True)


@pytest.mark.django_db(transaction=True)
@pytest.mark.parametrize("race", ["propose", "resolve"])
def test_concurrent_ownership_requests_leave_one_decision(members, race):
    if connection.vendor != "postgresql":
        pytest.skip("Concurrent row locks require PostgreSQL")
    (owner, first), (target, second), (other, third) = members
    path = "/api/v2/ownership/"
    if race == "propose":
        parallel = Client()
        parallel.cookies.update(first.cookies)
        calls = [(first, {"successor": target.pk}), (parallel, {"successor": other.pk})]
    else:
        offer = str(propose(current(first), target.pk))
        path += "resolve/"
        calls = [
            (first, {"offer": offer, "action": "cancel"}),
            (second, {"offer": offer, "action": "accept"}),
        ]
    ready = Barrier(2, timeout=10)

    def send(call):
        client, data = call
        try:
            ready.wait()
            return client.post(path, data, content_type="application/json").status_code
        finally:
            connections.close_all()

    with override_settings(ROOT_URLCONF="directory.urls"), ThreadPoolExecutor(2) as pool:
        results = list(pool.map(send, calls))
    saved = OwnershipOffer.objects.get()
    assert AuditEvent.objects.filter(action="ownership.proposed").count() == 1
    if race == "propose":
        assert sorted(results) == [201, 409]
        assert saved.state == "pending"
        assert saved.successor_id == calls[results.index(201)][1]["successor"]
    else:
        assert results in ([204, 409], [403, 204], [409, 204])
        assert saved.state == ("cancelled" if results[0] == 204 else "accepted")
        decisions = AuditEvent.objects.filter(
            action__in=["ownership.cancelled", "ownership.accepted"]
        )
        assert decisions.get().action == "ownership." + saved.state
    accepted = saved.state == "accepted"
    assert Membership.objects.get(role="owner") == (target if accepted else owner)
    assert LoginSession.objects.filter(revoked=True).count() == (2 if accepted else 0)
    assert not MailboxGrant.objects.exists()
    current(third)


@pytest.mark.parametrize("action", ["accept", "cancel", "decline"])
def test_failed_audit_rolls_back_decision_and_sessions(members, monkeypatch, action):
    (owner, first), (target, second), (_, third) = members
    offer = propose(current(first), target.pk)
    sessions = LoginSession.objects.order_by("pk").values_list("pk", "revoked")
    before = list(sessions)
    actor = first if action == "cancel" else second

    def unavailable(*args):
        raise RuntimeError("audit unavailable")

    with monkeypatch.context() as patch:
        patch.setattr("directory.ownership.audit", unavailable)
        with pytest.raises(RuntimeError, match="audit unavailable"):
            resolve(current(actor), offer, action)

    assert OwnershipOffer.objects.get(pk=offer).state == "pending"
    assert list(sessions.all()) == before
    for member in (owner, target):
        stored = Membership.objects.get(pk=member.pk)
        assert stored.role == member.role
        assert stored.security_version == member.security_version
    for client in (first, second, third):
        current(client)
    events = AuditEvent.objects.filter(target_id=str(offer)).order_by("pk")
    assert list(events.values_list("action", flat=True)) == ["ownership.proposed"]

    resolve(current(actor), offer, action)
    state = {"accept": "accepted", "cancel": "cancelled", "decline": "declined"}[action]
    assert OwnershipOffer.objects.get(pk=offer).state == state
    assert events.filter(action="ownership." + state).count() == 1
    assert Membership.objects.get(role="owner") == (target if action == "accept" else owner)
    assert LoginSession.objects.filter(revoked=True).count() == (2 if action == "accept" else 0)
    current(third)


def test_reactivation_does_not_restore_prior_authority(members):
    (owner, first), (target, second), _ = members
    target.role = "admin"
    target.can_export = True
    target.save(update_fields=["role", "can_export"])
    box = Mailbox.objects.create(organization=owner.organization, name="Team")
    MailboxGrant.objects.create(user=target.user, mailbox=box)
    thread = Thread.objects.create(mailbox=box, subject="Port")
    _, key = issue(target.user, box.pk, "Report", timezone.now() + timedelta(hours=1))
    person = Person.objects.create(owner=target.user, name="Port")
    job = schedule(target.user, [person.pk])
    assert advance(target.user, job) == "ready"
    offer = propose(current(first), target.pk)
    assert read_subject(key, thread.pk) == "Port"
    url = f"/api/v1/team/{target.pk}/"
    for active in (False, True):
        response = first.patch(url, {"active": active}, content_type="application/json")
        assert response.status_code == 200
        target.refresh_from_db()
        assert target.active is active and not target.can_export
        assert not LoginSession.objects.filter(user=target.user, revoked=False).exists()
        assert not MailboxGrant.objects.filter(user=target.user).exists()
        assert Person.objects.get(pk=person.pk).owner_id == target.user_id

    MailboxGrant.objects.create(user=target.user, mailbox=box)
    with pytest.raises(PermissionDenied):
        read_subject(key, thread.pk)
    revoked_job = DirectoryExport.objects.get(pk=job)
    assert revoked_job.state == "blocked" and revoked_job.selection == {}
    assert revoked_job.fingerprint == ""
    assert MailboxReadKey.objects.get(membership=target).revoked_at is not None
    with pytest.raises(Conflict):
        advance(target.user, job, download=True)
    login = second.post(
        "/api/v1/auth/login/",
        {"username": target.user.username, "password": "test-password-only"},
        content_type="application/json",
    )
    assert login.status_code == 200
    with pytest.raises(Conflict):
        resolve(current(second), offer, "accept")
    resolve(current(first), offer, "cancel")
    assert Membership.objects.get(role="owner") == owner


def test_departure_inventory_requires_admin_and_excludes_completed_work(members):
    (owner, first), (target, second), (_, third) = members
    person = Person.objects.create(owner=target.user, name="Private name")
    Person.objects.create(owner=target.user, name="Old name", merged_into=person)
    for done in (True, False):
        Task.objects.create(
            created_by=owner.user,
            owner=target.user,
            request_key=uuid.uuid4(),
            request_digest="sample",
            title="Confidential task",
            due_at=timezone.now(),
            completed_at=timezone.now() if done else None,
        )
    propose(current(first), target.pk)
    url = f"/api/v2/team/{target.pk}/departure/"
    with override_settings(ROOT_URLCONF="directory.urls"):
        assert second.get(url).status_code == third.get(url).status_code == 403
        assert first.get(f"/api/v2/team/{owner.pk}/departure/").status_code == 403
        response = first.get(url)
        assert response.status_code == 200 and "no-store" in response["Cache-Control"]
        assert response.json() == {
            "people": 1,
            "open_tasks": 1,
            "open_opportunities": 0,
            "sessions": 1,
            "mailboxes": 0,
            "read_keys": 0,
            "exports": 0,
            "pending_ownership": True,
            "security_version": target.security_version,
        }
    current(second)
    assert Task.objects.filter(created_by=owner.user, owner=target.user).count() == 2


def test_departure_audit_error_rolls_back_key_export_and_account(members, monkeypatch):
    (owner, first), (target, second), _ = members
    target.role = "admin"
    target.can_export = True
    target.save(update_fields=["role", "can_export"])
    box = Mailbox.objects.create(organization=owner.organization, name="Team")
    MailboxGrant.objects.create(user=target.user, mailbox=box)
    identifier, _ = issue(target.user, box.pk, "Reports", timezone.now() + timedelta(hours=1))
    person = Person.objects.create(owner=target.user, name="Private")
    job = schedule(target.user, [person.pk])

    def fail(*args):
        raise RuntimeError("unavailable audit")

    monkeypatch.setattr("directory.exports.audit", fail)
    with pytest.raises(RuntimeError, match="unavailable audit"):
        first.patch(
            f"/api/v1/team/{target.pk}/", {"active": False}, content_type="application/json"
        )
    target.refresh_from_db()
    assert target.active and target.can_export
    assert MailboxReadKey.objects.get(pk=identifier).revoked_at is None
    assert DirectoryExport.objects.get(pk=job).state == "scheduled"
    assert MailboxGrant.objects.filter(user=target.user, mailbox=box).exists()
    current(second)


def test_subject_api_separates_browser_session_from_mailbox_key(members):
    (owner, first), (_, second), _ = members
    box = Mailbox.objects.create(organization=owner.organization, name="Team")
    other = Mailbox.objects.create(organization=owner.organization, name="Other")
    for mailbox in (box, other):
        MailboxGrant.objects.create(user=owner.user, mailbox=mailbox, can_send=False)
    thread = Thread.objects.create(mailbox=box, subject="Private title")
    hidden = Thread.objects.create(mailbox=other, subject="Hidden title")
    path = "/api/v2/read-keys/"
    lookup = f"/api/v2/integration/threads/{thread.pk}/subject/"
    restricted = f"/api/v2/integration/threads/{hidden.pk}/subject/"
    data = {
        "mailbox": str(box.pk),
        "label": "Daily status",
        "expires_at": (timezone.now() + timedelta(days=1)).isoformat(),
    }
    app = Client()
    assert first.get(lookup).status_code == 404
    assert first.post(path, data, content_type="application/json").status_code == 404
    with override_settings(ROOT_URLCONF="directory.urls"):
        assert second.post(path, data, content_type="application/json").status_code == 403
        extra = data | {"send": True}
        assert first.post(path, extra, content_type="application/json").status_code == 400
        created = first.post(path, data, content_type="application/json")
        assert created.status_code == 201 and created["Cache-Control"] == "no-store"
        assert set(created.json()) == {"id", "secret"}
        secret = created.json()["secret"]
        headers = {"HTTP_AUTHORIZATION": "Bearer " + secret}
        assert first.get(lookup).status_code == 403
        assert app.get(lookup + "?extra=1", **headers).status_code == 403
        assert app.get(restricted, **headers).status_code == 403
        assert app.post(path, data, content_type="application/json", **headers).status_code == 403
        result = app.get(lookup, **headers)
        assert result.json() == {"subject": thread.subject}
        assert result["Cache-Control"] == "no-store"
        revoke = path + created.json()["id"] + "/revoke/"
        assert second.post(revoke).status_code == 403
        assert first.post(revoke).status_code == 204
        assert first.post(revoke).status_code == 204
        assert app.get(lookup, **headers).status_code == 403
        assert first.get(lookup, **headers).status_code == 403
    assert AuditEvent.objects.filter(action="directory.read_key_used").count() == 1
    assert AuditEvent.objects.filter(action="directory.read_key_revoked").count() == 1
    assert secret not in str(list(AuditEvent.objects.values()))
    assert secret not in str(list(MailboxReadKey.objects.values()))


@pytest.mark.parametrize("recipient", [1, 2])
def test_pending_offer_prevents_legacy_transfer_to_any_successor(members, recipient):
    (owner, first), (target, second), _ = members
    offer = propose(current(first), target.pk)
    response = first.post(
        "/api/v1/team/transfer/",
        {"member_id": members[recipient][0].pk},
        content_type="application/json",
    )
    assert response.status_code == 403
    owner.refresh_from_db()
    assert owner.role == "owner"
    assert OwnershipOffer.objects.get(pk=offer).state == "pending"
    assert not AuditEvent.objects.filter(action="ownership.transferred").exists()
    resolve(current(second), offer, "accept")
    target.refresh_from_db()
    assert target.role == "owner"


@pytest.mark.parametrize("action", ["propose", "accept", "cancel", "decline"])
@pytest.mark.parametrize("deleted", [False, True])
def test_session_ends_between_initial_check_and_ownership_write(members, action, deleted):
    (owner, first), (target, second), _ = members
    offer = None if action == "propose" else propose(current(first), target.pk)
    request = current(first if action in ("propose", "cancel") else second)
    stored = StoredSession.objects.filter(session_key=request.session.session_key)
    if deleted:
        stored.delete()
    else:
        stored.update(expire_date=timezone.now() - timedelta(seconds=1))
    events = AuditEvent.objects.count()
    with pytest.raises(PermissionDenied):
        if offer is None:
            propose(request, target.pk)
        else:
            resolve(request, offer, action)
    assert AuditEvent.objects.count() == events
    assert OwnershipOffer.objects.filter(state="pending").count() == int(offer is not None)
    owner.refresh_from_db()
    target.refresh_from_db()
    assert (owner.role, target.role) == ("owner", "member")


@pytest.mark.parametrize("action", ["decline", "cancel"])
def test_v1_offer_is_private_and_serialized_with_directory(members, action):
    (owner, first), (target, second), (third, outsider) = members
    path = "/api/v1/team/transfer/"
    options = {"content_type": "application/json"}
    response = first.post(path, {"member_id": target.pk}, **options)
    assert response.status_code == 202
    assert first.post(path, {"member_id": third.pk}, **options).status_code == 409
    with pytest.raises(Conflict):
        propose(current(first), target.pk)
    assert outsider.get(path).json() == []
    data = {"action": action, "offer": response.json()["id"]}
    url = path + "resolve/"
    assert outsider.post(url, data, **options).status_code == 403
    actor, wrong = (first, second) if action == "cancel" else (second, first)
    assert wrong.post(url, data, **options).status_code == 403
    assert actor.post(url, data, **options).status_code == 204
    assert actor.post(url, data, **options).status_code == 409
    assert first.get(path).json() == second.get(path).json() == []
    owner.refresh_from_db()
    target.refresh_from_db()
    assert (owner.role, target.role) == ("owner", "member")
    assert propose(current(first), target.pk)


def test_v1_changed_owner_cannot_accept_stale_offer(members):
    (owner, first), (target, second), _ = members
    path = "/api/v1/team/transfer/"
    options = {"content_type": "application/json"}
    response = first.post(path, {"member_id": target.pk}, **options)
    assert response.status_code == 202
    owner.security_version += 1
    owner.save(update_fields=["security_version"])
    data = {"action": "accept", "offer": response.json()["id"]}
    assert second.post(path + "resolve/", data, **options).status_code == 409
    assert second.get(path).json() == [response.json()]
    target.refresh_from_db()
    assert target.role == "member"


@pytest.mark.django_db(transaction=True)
@pytest.mark.parametrize("race", ["mixed", "resolve"])
def test_v1_ownership_serializes_with_pilot_and_competing_decisions(members, race):
    if connection.vendor != "postgresql":
        pytest.skip("Concurrent row locks require PostgreSQL")
    (owner, first), (target, second), (other, third) = members
    path = "/api/v1/team/transfer/"
    options = {"content_type": "application/json"}
    ready = Barrier(2, timeout=10)
    if race == "mixed":
        parallel = Client()
        parallel.cookies.update(first.cookies)
        request = current(parallel)

        def competing_request():
            try:
                propose(request, other.pk)
            except Conflict:
                return 409
            return 201

        def owner_request():
            return first.post(path, {"member_id": target.pk}, **options).status_code

    else:
        response = first.post(path, {"member_id": target.pk}, **options)
        assert response.status_code == 202
        offer = response.json()["id"]
        url = path + "resolve/"

        def competing_request():
            return second.post(url, {"offer": offer, "action": "accept"}, **options).status_code

        def owner_request():
            return first.post(url, {"offer": offer, "action": "cancel"}, **options).status_code

    def send(call):
        try:
            ready.wait()
            return call()
        finally:
            connections.close_all()

    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(send, [owner_request, competing_request]))
    assert AuditEvent.objects.filter(action="ownership.proposed").count() == 1
    assert OwnershipOffer.objects.count() + OwnershipRequest.objects.count() == 1
    if race == "mixed":
        assert results in ([202, 409], [403, 201])
        model = OwnershipRequest if results[0] == 202 else OwnershipOffer
        expected = target if model is OwnershipRequest else other
        assert model.objects.get(state="pending").successor == expected
        accepted = False
    else:
        assert results in ([204, 409], [403, 204], [409, 204])
        accepted = results[1] == 204
        state = "accepted" if accepted else "cancelled"
        assert OwnershipRequest.objects.get().state == state
        decisions = AuditEvent.objects.filter(
            action__in=["ownership.cancelled", "ownership.accepted"]
        )
        assert decisions.get().action == "ownership." + state
    assert Membership.objects.get(role="owner") == (target if accepted else owner)
    assert LoginSession.objects.filter(revoked=True).count() == (2 if accepted else 0)
    current(third)


def test_v1_ownership_audit_failure_allows_safe_retry(members, monkeypatch):
    (owner, first), (target, second), _ = members
    path = "/api/v1/team/transfer/"
    options = {"content_type": "application/json"}
    response = first.post(path, {"member_id": target.pk}, **options)
    assert response.status_code == 202
    data = {"offer": response.json()["id"], "action": "accept"}

    def unavailable(*args):
        raise RuntimeError("audit unavailable")

    with monkeypatch.context() as patch:
        patch.setattr("accounts.identity_views.audit", unavailable)
        with pytest.raises(RuntimeError, match="audit unavailable"):
            second.post(path + "resolve/", data, **options)
    assert OwnershipRequest.objects.get().state == "pending"
    assert Membership.objects.get(role="owner") == owner
    assert not LoginSession.objects.filter(revoked=True).exists()
    assert first.get(path).json() == second.get(path).json() == [response.json()]
    assert second.post(path + "resolve/", data, **options).status_code == 204
    assert Membership.objects.get(role="owner") == target
    assert AuditEvent.objects.filter(action="ownership.accepted").count() == 1


def handover_invite(owner, role="admin", **extra):
    return Invitation.objects.create(
        email=f"{uuid.uuid4()}@port.example",
        role=role,
        token_digest=uuid.uuid4().hex,
        created_by=owner.user,
        expires_at=timezone.now() + timedelta(days=1),
        **extra,
    )


@pytest.mark.parametrize("api", ["v1", "v2"])
def test_acceptance_retires_only_unresolved_owner_grants_permanently(members, api):
    (owner, first), (target, second), _ = members
    pending = handover_invite(owner)
    ordinary = handover_invite(owner, "member")
    accepted = handover_invite(owner, accepted_at=timezone.now())
    revoked = handover_invite(owner, revoked=True)
    if api == "v1":
        path = "/api/v1/team/transfer/"
        options = {"content_type": "application/json"}
        response = first.post(path, {"member_id": target.pk}, **options)
        assert response.status_code == 202
        data = {"offer": response.json()["id"], "action": "accept"}
        assert second.post(path + "resolve/", data, **options).status_code == 204
    else:
        offer = propose(current(first), target.pk)
        resolve(current(second), offer, "accept")
    for member, client in [(target, second), (owner, first)]:
        client.logout()
        response = client.post(
            "/api/v1/auth/login/",
            {"username": member.user.username, "password": "test-password-only"},
            content_type="application/json",
        )
        assert response.status_code == 200
    back = propose(current(second), owner.pk)
    resolve(current(first), back, "accept")
    assert Membership.objects.get(role="owner") == owner
    assert set(Invitation.objects.filter(revoked=True)) == {pending, revoked}
    assert set(Invitation.objects.filter(revoked=False)) == {accepted, ordinary}
    event = AuditEvent.objects.get(action="invitation.revoked")
    assert event.target_id == str(pending.pk) and event.actor == target.user


@pytest.mark.parametrize("action", ["cancel", "decline"])
def test_refused_handover_preserves_pending_admin_invitation(members, action):
    (owner, first), (target, second), _ = members
    pending = handover_invite(owner)
    offer = propose(current(first), target.pk)
    resolve(current(first if action == "cancel" else second), offer, action)
    pending.refresh_from_db()
    assert not pending.revoked
    assert not AuditEvent.objects.filter(action="invitation.revoked").exists()


def test_invitation_audit_failure_rolls_back_ownership_and_sessions(members, monkeypatch):
    (owner, first), (target, second), _ = members
    pending = handover_invite(owner)
    offer = propose(current(first), target.pk)

    def unavailable(*args):
        raise RuntimeError("invitation audit unavailable")

    with monkeypatch.context() as patch:
        patch.setattr("accounts.handover.audit", unavailable)
        with pytest.raises(RuntimeError, match="invitation audit unavailable"):
            resolve(current(second), offer, "accept")
    pending.refresh_from_db()
    assert not pending.revoked
    assert Membership.objects.get(role="owner") == owner
    assert not LoginSession.objects.filter(revoked=True).exists()
    resolve(current(second), offer, "accept")
    pending.refresh_from_db()
    assert pending.revoked


@pytest.mark.parametrize("role", ["admin", "member", "viewer"])
def test_handover_during_invitation_signup(members, monkeypatch, role):
    (owner, first), (target, second), _ = members
    path = "/api/v1/team/invitations/"
    options = {"content_type": "application/json"}
    invitation = first.post(path, {"email": "new@port.example", "role": role}, **options)
    assert invitation.status_code == 201
    offer = propose(current(first), target.pk)
    user_model = get_user_model()
    original = user_model.set_password

    def handover_before_write(user, password):
        original(user, password)
        resolve(current(second), offer, "accept")

    accept = "/api/v1/auth/invitations/accept/"
    data = {
        "token": invitation.json()["token"],
        "username": "newperson",
        "password": "signup-only-random-712!port",
    }
    with monkeypatch.context() as patch:
        patch.setattr(user_model, "set_password", handover_before_write)
        response = Client().post(accept, data, **options)
    assert Membership.objects.get(role="owner") == target
    record = Invitation.objects.get(created_by=owner.user)
    if role == "admin":
        assert response.status_code == 400
        assert record.revoked and record.accepted_at is None
        assert not user_model.objects.filter(username="newperson").exists()
        assert not AuditEvent.objects.filter(action="invitation.accepted").exists()
    else:
        assert response.status_code == 201
        assert not record.revoked and record.accepted_at
        assert Membership.objects.get(user__username="newperson").role == role
        assert AuditEvent.objects.filter(action="invitation.accepted").count() == 1
    assert Client().post(accept, data, **options).status_code == 400


def test_repeated_invitation_withdrawal_logs_one_change(members):
    (owner, first), _, _ = members
    invitation = handover_invite(owner)
    path = f"/api/v1/team/invitations/{invitation.pk}/"
    for _ in range(2):
        assert first.delete(path).status_code == 204
    assert AuditEvent.objects.filter(action="invitation.revoked").count() == 1
