from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import AuditEvent, Membership, Organization
from conversations.models import Thread
from directory.models import MailboxReadKey
from directory.read_keys import issue, read_subject, revoke
from mailboxes.models import Mailbox, MailboxGrant

pytestmark = pytest.mark.django_db


@pytest.fixture
def owner():
    organization = Organization.objects.create(name="Port")
    user = get_user_model().objects.create_user(username="read-key-owner")
    member = Membership.objects.create(user=user, organization=organization, role="admin")
    box = Mailbox.objects.create(organization=organization, name="Team")
    MailboxGrant.objects.create(user=user, mailbox=box, can_send=False)
    thread = Thread.objects.create(mailbox=box, subject="Private thread")
    return member, thread


def test_key_rotation_and_scope_cannot_expand_with_owner_access(owner):
    member, thread = owner
    user = member.user
    expiry = timezone.now() + timedelta(days=1)
    other = Mailbox.objects.create(organization=member.organization, name="Private")
    hidden = Thread.objects.create(mailbox=other, subject="Other subject")
    with pytest.raises(PermissionDenied):
        issue(user, other.pk, "Private", expiry)
    with pytest.raises(ValidationError):
        issue(user, thread.mailbox_id, "Expired", timezone.now())
    old, secret = issue(user, thread.mailbox_id, "Reports", expiry)
    MailboxGrant.objects.create(user=user, mailbox=other, can_send=True)
    with pytest.raises(PermissionDenied):
        read_subject(secret, hidden.pk)
    assert MailboxReadKey.objects.get(pk=old).last_used_at is None
    assert read_subject(secret, thread.pk) == thread.subject
    new, replacement = issue(user, thread.mailbox_id, "Replacement", expiry)
    assert read_subject(replacement, thread.pk) == thread.subject
    assert revoke(user, old)
    assert not revoke(user, old)
    with pytest.raises(PermissionDenied):
        read_subject(secret, thread.pk)
    assert read_subject(replacement, thread.pk) == thread.subject
    assert MailboxReadKey.objects.get(pk=new).last_used_at
    assert AuditEvent.objects.filter(action="directory.read_key_revoked").count() == 1
    assert AuditEvent.objects.filter(action="directory.read_key_used").count() == 3
    for value in (secret, replacement):
        assert value not in str(list(AuditEvent.objects.values()))
        assert value not in str(list(MailboxReadKey.objects.values()))


@pytest.mark.parametrize("change", ["grant", "role", "version", "inactive", "disabled", "expiry"])
def test_open_integration_rechecks_every_read(owner, change):
    member, thread = owner
    user = member.user
    expiry = timezone.now() + timedelta(minutes=10)
    identifier, secret = issue(user, thread.mailbox_id, "Reports", expiry)
    assert read_subject(secret, thread.pk) == thread.subject
    if change == "grant":
        MailboxGrant.objects.filter(user=user, mailbox=thread.mailbox).delete()
        MailboxGrant.objects.create(user=user, mailbox=thread.mailbox, can_send=True)
    elif change == "role":
        Membership.objects.filter(pk=member.pk).update(role="member")
    elif change == "version":
        Membership.objects.filter(pk=member.pk).update(security_version=2)
    elif change == "inactive":
        Membership.objects.filter(pk=member.pk).update(active=False)
    elif change == "disabled":
        get_user_model().objects.filter(pk=user.pk).update(is_active=False)
    else:
        MailboxReadKey.objects.filter(pk=identifier).update(expires_at=timezone.now())
    with pytest.raises(PermissionDenied):
        read_subject(secret, thread.pk)
    assert AuditEvent.objects.filter(action="directory.read_key_used").count() == 1


def test_key_management_rejects_stale_active_user(owner):
    member, thread = owner
    user = member.user
    expiry = timezone.now() + timedelta(days=1)
    identifier, _ = issue(user, thread.mailbox_id, "Current", expiry)
    get_user_model().objects.filter(pk=user.pk).update(is_active=False)
    assert user.is_active
    with pytest.raises(PermissionDenied):
        issue(user, thread.mailbox_id, "New", expiry)
    with pytest.raises(PermissionDenied):
        revoke(user, identifier)
    assert MailboxReadKey.objects.get().revoked_at is None


def test_expiration_during_read_prevents_use_and_disclosure(owner, monkeypatch):
    member, thread = owner
    start = timezone.now()
    expiry = start + timedelta(minutes=1)
    identifier, secret = issue(member.user, thread.mailbox_id, "Short", expiry)
    instants = iter([start, expiry])
    monkeypatch.setattr(timezone, "now", lambda: next(instants, expiry))
    with pytest.raises(PermissionDenied):
        read_subject(secret, thread.pk)
    assert MailboxReadKey.objects.get(pk=identifier).last_used_at is None
    assert not AuditEvent.objects.filter(action="directory.read_key_used").exists()


def test_audit_failure_rolls_back_issuance_usage_and_revocation(owner, monkeypatch):
    member, thread = owner
    expiry = timezone.now() + timedelta(days=1)
    identifier, secret = issue(member.user, thread.mailbox_id, "Current", expiry)

    def unavailable(*args):
        raise RuntimeError("Audit unavailable")

    monkeypatch.setattr("directory.read_keys.audit", unavailable)
    with pytest.raises(RuntimeError, match="Audit unavailable"):
        issue(member.user, thread.mailbox_id, "New", expiry)
    with pytest.raises(RuntimeError, match="Audit unavailable"):
        read_subject(secret, thread.pk)
    with pytest.raises(RuntimeError, match="Audit unavailable"):
        revoke(member.user, identifier)
    key = MailboxReadKey.objects.get()
    assert key.pk == identifier
    assert key.last_used_at is None
    assert key.revoked_at is None
