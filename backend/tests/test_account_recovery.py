from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import Client

from accounts.models import LoginSession, Membership, Organization
from accounts.recovery import deliver


@pytest.mark.django_db
def test_recovery_is_neutral_single_use_and_revokes_sessions(settings):
    cache.clear()
    client = Client(enforce_csrf_checks=True)
    url = "/api/v1/auth/recovery/"
    email = "member@example.org"
    user = get_user_model().objects.create_user(username="one", password="previous", email=email)
    member = Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Test")
    )
    record = LoginSession.objects.create(session_key="test-key", user=user)
    assert client.post(url, {"email": email}, content_type="application/json").status_code == 403
    csrf = client.get("/api/v1/auth/csrf/").json()["csrfToken"]

    def post(data, suffix=""):
        return client.post(
            url + suffix, data, content_type="application/json", HTTP_X_CSRFTOKEN=csrf
        )

    settings.RESET_ORIGIN = ""
    assert post({"email": email}).json() == {"status": "operator"}
    settings.RESET_ORIGIN = "https://crm.example.org"
    settings.RESET_SMTP_HOST = "mail.example.org"
    settings.RESET_FROM = "support@example.org"
    with (
        patch("accounts.recovery.recovery_mail.delay", side_effect=deliver),
        patch("accounts.recovery.get_connection") as smtp,
    ):
        unknown = post({"email": "missing@example.org"})
        smtp.assert_not_called()
        known = post({"email": email})
        assert unknown.status_code == known.status_code == 202
        assert known.json() == unknown.json()
        msg = smtp.return_value.send_messages.call_args.args[0][0]
        assert msg.to == [email]
        assert settings.RESET_ORIGIN + "/crm/#reset/" in msg.body
        uid, token = msg.body.split("#reset/")[1].splitlines()[0].split("/")
    data = {"uid": uid, "token": token, "password": "tiny", "repeat": "tiny"}
    assert post(data, "confirm/").status_code == 422
    data.update(password="Zebra-35!Winter-Green", repeat="Zebra-35!Winter-Green")
    assert post(data, "confirm/").status_code == 200
    assert post(data, "confirm/").status_code == 400
    user.refresh_from_db()
    member.refresh_from_db()
    record.refresh_from_db()
    assert user.check_password(data["password"])
    assert record.revoked and member.security_version == 2
    cache.clear()
