import io
from datetime import timedelta
from unittest.mock import Mock, patch

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from accounts.models import Membership, Organization
from campaigns.models import Campaign, SendIntent, TrackingLink
from contacts.models import Contact, RecipientIdentity
from mailboxes.models import Mailbox, MailboxGrant
from recipient_control.client import PublicUnavailable
from recipient_control.probe import probe

pytestmark = pytest.mark.django_db


def test_public_probe_rejects_redirects_html_oversize_and_tls_errors():
    for payload, status in [
        (b'{"status":"ok"}', 200),
        (b"<html>Access login</html>", 200),
        (b"x" * 1025, 200),
        (b'{"status":"ok"}', 302),
    ]:
        response = Mock(status=status)
        response.read = io.BytesIO(payload).read
        response.__enter__ = Mock(return_value=response)
        response.__exit__ = Mock(return_value=False)
        with patch("recipient_control.probe.build_opener") as opener:
            opener.return_value.open.return_value = response
            if payload == b'{"status":"ok"}' and status == 200:
                probe("https://links.example.test")
                request = opener.return_value.open.call_args.args[0]
                assert request.full_url.endswith("/health/ready/")
                assert request.data is None
            else:
                with pytest.raises(PublicUnavailable):
                    probe("https://links.example.test")
    with pytest.raises(PublicUnavailable):
        probe("http://links.example.test")
    with patch("recipient_control.probe.build_opener") as opener:
        opener.return_value.open.side_effect = OSError("untrusted certificate")
        with pytest.raises(PublicUnavailable):
            probe("https://links.example.test")


def test_readiness_distinguishes_tracking_scope_from_public_https(client, settings):
    org = Organization.objects.create(name="Public readiness")
    user = get_user_model().objects.create_user(username="admin")
    member = Membership.objects.create(user=user, organization=org, role="admin")
    client.force_login(user)
    session = client.session
    session["mfa_verified_at"] = timezone.now().timestamp()
    session.save()
    mailbox = Mailbox.objects.create(organization=org, name="Tracked")
    campaign = Campaign.objects.create(
        mailbox=mailbox, created_by=user, purpose="marketing", tracking_enabled=True
    )
    contact = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="fixture@example.test")
    )
    intent = SendIntent.objects.create(
        campaign=campaign, contact=contact, recipient=contact.identity.email
    )
    link = TrackingLink.objects.create(
        intent=intent, kind="open", expires_at=timezone.now() + timedelta(days=1)
    )
    url = "/api/v1/recipient-service/"
    assert client.get(url).json()["tracking_enabled"] is False
    MailboxGrant.objects.create(user=user, mailbox=mailbox, can_send=True)
    assert client.get(url).json()["tracking_health"] == "stale_or_unavailable"
    link.checked_at = timezone.now()
    link.save()
    assert client.get(url).json()["tracking_health"] == "current"
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://links.example.test"
    with patch("recipient_control.probe.probe") as check:
        assert client.post(url + "public-test/").json()["ready"] is True
        check.assert_called_once_with(settings.PUBLIC_RECIPIENT_ORIGIN)
    member.role = "member"
    member.save()
    with patch("recipient_control.probe.probe") as check:
        assert client.post(url + "public-test/").status_code == 403
        check.assert_not_called()
