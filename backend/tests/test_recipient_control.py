import time
import uuid

import pytest
from django.contrib.auth import get_user_model

from accounts.models import AuditEvent, Membership, Organization

from recipient_control.client import PublicUnavailable
from recipient_control.models import RecipientLink, Suppression, SyncState
from recipient_control.services import (
    create_link,
    initialize,
    marketing_allowed,
    provision,
    reconcile,
    retry_paused,
)

pytestmark = pytest.mark.django_db


class Edge:
    def __init__(self):
        self.generation = str(uuid.uuid4())
        self.events = []
        self.opted_out = False
        self.fail_ack = False
        self.available = True

    def call(self, operation, data):
        if not self.available or (operation == "ack" and self.fail_ack):
            raise PublicUnavailable("fixture outage")
        base = {"protocol": 1, "generation": self.generation}
        if operation == "status":
            return {**base, "sequence": len(self.events)}
        if operation in {"check", "provision"}:
            return {**base, "handle": data["handle"], "opted_out": self.opted_out, "expired": False}
        if operation == "events":
            events = [e for e in self.events if e["sequence"] > data["cursor"]]
            return {
                **base,
                "events": events,
                "cursor": events[-1]["sequence"] if events else data["cursor"],
            }
        return {**base, "acknowledged": data["cursor"]}


def setup_link():
    edge = Edge()
    initialize(edge)
    link = create_link(uuid.uuid4())
    token = provision(edge, link)
    assert token not in link.token_ciphertext
    return edge, link


def test_live_public_check_and_sticky_private_suppression():
    edge, link = setup_link()
    assert marketing_allowed(edge, link)
    edge.opted_out = True
    assert not marketing_allowed(edge, link)
    edge.opted_out = False
    assert not marketing_allowed(edge, link)
    assert Suppression.objects.get().recipient_key == link.recipient_key


def test_outage_and_restore_generation_fail_closed():
    edge, link = setup_link()
    edge.generation = str(uuid.uuid4())
    assert not marketing_allowed(edge, link)
    assert SyncState.objects.get().paused
    edge.available = False
    assert not marketing_allowed(edge, link)
    with pytest.raises(PublicUnavailable):
        initialize(edge)


def test_ack_failure_keeps_suppression_and_cursor_committed():
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    edge.fail_ack = True
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    assert Suppression.objects.filter(recipient_key=link.recipient_key).exists()
    assert SyncState.objects.get().cursor == 1
    assert SyncState.objects.get().paused


def test_event_replay_idempotent_and_unknown_handle_pauses_atomically():
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    reconcile(edge)
    reconcile(edge)
    assert Suppression.objects.count() == 1
    edge.events.append({"sequence": 2, "handle": str(uuid.uuid4())})
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    assert RecipientLink.objects.count() == 1
    assert SyncState.objects.get().cursor == 1
    assert SyncState.objects.get().paused


@pytest.mark.parametrize("bad", [True, -1, 2, "1"])
def test_bad_cursor_page_is_rejected(bad):
    edge, link = setup_link()
    normal_call = edge.call
    edge.call = lambda operation, data: (
        {
            "protocol": 1,
            "generation": edge.generation,
            "cursor": bad,
            "events": [{"sequence": bad, "handle": str(link.handle)}],
        }
        if operation == "events"
        else normal_call(operation, data)
    )
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    assert not Suppression.objects.exists()
    assert SyncState.objects.get().paused


def test_recover_ack_with_new_opt_out_without_resuming():
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    edge.fail_ack = True
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    edge.fail_ack = False
    second = create_link(uuid.uuid4())
    edge.events.append({"sequence": 2, "handle": str(second.handle)})
    assert retry_paused(edge)
    assert retry_paused(edge)
    assert Suppression.objects.count() == 2
    assert SyncState.objects.get().cursor == 2
    assert SyncState.objects.get().paused
    edge.events.pop()
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert SyncState.objects.get().cursor == 2


def test_paused_retry_refuses_unknown_generation_or_handle():
    edge, link = setup_link()
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert not SyncState.objects.get().paused
    SyncState.objects.update(paused=True)
    previous = edge.generation
    edge.generation = str(uuid.uuid4())
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    edge.generation = previous
    edge.events = [
        {"sequence": 1, "handle": str(link.handle)},
        {"sequence": 2, "handle": str(uuid.uuid4())},
    ]
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert not Suppression.objects.exists()
    assert SyncState.objects.get().cursor == 0
    assert SyncState.objects.get().paused


def test_paused_retry_requires_recent_admin_and_keeps_audit(client, monkeypatch):
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    monkeypatch.setattr("recipient_control.views.configured", lambda: True)
    monkeypatch.setattr("campaigns.services.public_client", lambda: edge)
    user = get_user_model().objects.create_user(username="retry-member")
    member = Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Workspace"), role="member"
    )
    client.force_login(user)
    path = "/api/v1/recipient-service/retry-paused/"
    assert client.post(path).status_code == 403
    member.role = "admin"
    member.save()
    assert client.post(path).status_code == 403
    session = client.session
    session["authenticated_at"] = time.time()
    session.save()
    assert client.post(path).status_code == 409
    SyncState.objects.update(paused=True)
    edge.fail_ack = True
    assert client.post(path).status_code == 503
    edge.fail_ack = False
    assert client.post(path).json() == {"status": "caught_up_paused", "ready": False}
    assert AuditEvent.objects.filter(action="recipient_control.retry_failed").count() == 1
    assert AuditEvent.objects.filter(action="recipient_control.caught_up_paused").count() == 1
    assert SyncState.objects.get().paused
    assert Suppression.objects.count() == 1


def test_paused_retry_explicit_pages_and_no_progress():
    edge, link = setup_link()
    SyncState.objects.update(paused=True)
    edge.events = [{"sequence": i, "handle": str(link.handle)} for i in range(1, 102)]
    original = edge.call
    page_size = 0

    def page(operation, data):
        result = original(operation, data)
        if operation == "events":
            events = result["events"][:page_size]
            result["events"] = events
            result["cursor"] = events[-1]["sequence"] if events else data["cursor"]
        return result

    edge.call = page
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert SyncState.objects.get().cursor == 0
    page_size = 100
    assert retry_paused(edge) is False
    assert SyncState.objects.get().cursor == 100
    assert retry_paused(edge) is True
    assert SyncState.objects.get().cursor == 101
    assert SyncState.objects.get().paused
    assert Suppression.objects.count() == 1
