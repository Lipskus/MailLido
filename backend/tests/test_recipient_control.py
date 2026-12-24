import uuid

import pytest

from recipient_control.client import PublicUnavailable
from recipient_control.models import RecipientLink, Suppression, SyncState
from recipient_control.services import (
    create_link,
    initialize,
    marketing_allowed,
    provision,
    reconcile,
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
