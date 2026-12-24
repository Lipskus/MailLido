import pytest
from django.contrib.auth import get_user_model
from rest_framework.exceptions import PermissionDenied

from accounts.models import AuditEvent, Membership, Organization
from mailboxes.access import grant_access, require_mailbox, visible_mailboxes
from mailboxes.models import Mailbox

pytestmark = pytest.mark.django_db


def test_owner_has_no_implicit_mailbox_access_and_grant_is_audited():
    org = Organization.objects.create(name="Workspace")
    owner = get_user_model().objects.create_user(username="owner")
    viewer = get_user_model().objects.create_user(username="viewer")
    Membership.objects.create(user=owner, organization=org, role="owner")
    Membership.objects.create(user=viewer, organization=org, role="viewer")
    mailbox = Mailbox.objects.create(organization=org, name="Private mailbox")
    assert not visible_mailboxes(owner).exists()
    with pytest.raises(PermissionDenied):
        require_mailbox(owner, mailbox.pk)
    grant_access(owner, mailbox, viewer, can_send=True)
    assert require_mailbox(viewer, mailbox.pk) == mailbox
    with pytest.raises(PermissionDenied):
        require_mailbox(viewer, mailbox.pk, write=True)
    with pytest.raises(PermissionDenied):
        grant_access(viewer, mailbox, viewer)
    grant_access(owner, mailbox, owner, can_send=True)
    assert require_mailbox(owner, mailbox.pk, write=True) == mailbox
    assert AuditEvent.objects.filter(action="mailbox.access_granted").count() == 2
    Membership.objects.filter(user=viewer).update(active=False)
    with pytest.raises(PermissionDenied):
        require_mailbox(viewer, mailbox.pk)
