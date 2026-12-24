import time
import uuid
from unittest.mock import Mock

import pytest
from django.contrib.auth import get_user_model

from accounts.models import AuditEvent, Membership, Organization

pytestmark = pytest.mark.django_db


@pytest.fixture
def panel(client, settings, monkeypatch):
    user = get_user_model().objects.create_user(username="certificate-operator")
    member = Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Workspace"), role="owner"
    )
    client.force_login(user)
    session = client.session
    session["mfa_verified_at"] = time.time()
    session["authenticated_at"] = time.time()
    session.save()
    for key in ["ORIGIN", "CA", "CERT", "KEY"]:
        setattr(settings, "CERTIFICATE_AGENT_" + key, "configured")
    call = Mock()
    monkeypatch.setattr("accounts.certificates.call", call)
    return client, member, call


def test_certificate_operations_require_admin_recent_auth_and_hide_secrets(panel):
    client, member, call = panel
    call.return_value = {"configured": True}
    token = "private_cloudflare_token_0123456789"
    url = "/api/v1/certificates/credential/"
    result = client.post(url, {"target": "core", "token": token}, content_type="application/json")
    assert result.status_code == 204
    assert token not in str(list(AuditEvent.objects.values()))
    call.assert_called_once_with("credential", {"target": "core", "token": token})
    call.reset_mock()
    session = client.session
    session["authenticated_at"] = time.time() - 600
    session.save()
    assert (
        client.post(
            url, {"target": "core", "token": token}, content_type="application/json"
        ).status_code
        == 403
    )
    call.assert_not_called()
    member.role = "member"
    member.save()
    assert client.get("/api/v1/certificates/").status_code == 403
    call.assert_not_called()


def test_certificate_status_allowlists_metadata_and_error_response(panel):
    client, member, call = panel
    call.return_value = {
        "cleanup_pending": False,
        "targets": [
            {
                "id": "core",
                "hostname": "crm.example.test",
                "method": "custom",
                "zone": "core",
                "status": "installed",
                "credential_configured": False,
                "staging": True,
                "private_key": "DO-NOT-RETURN",
                "credential_file": "/secret",
            }
        ],
        "jobs": [],
    }
    result = client.get("/api/v1/certificates/")
    assert result.status_code == 200 and result.json()["available"] is True
    assert (
        "DO-NOT-RETURN" not in result.content.decode() and "/secret" not in result.content.decode()
    )
    call.side_effect = ValueError("DO-NOT-RETURN")
    result = client.get("/api/v1/certificates/")
    assert result.status_code == 503 and result.json()["available"] is False
    assert "DO-NOT-RETURN" not in result.content.decode()
    result = client.post(
        "/api/v1/certificates/jobs/",
        {
            "request_key": str(uuid.uuid4()),
            "target": "core",
            "action": "install",
            "certificate": "test certificate",
            "key": "DO-NOT-RETURN",
        },
        content_type="application/json",
    )
    assert result.status_code == 503 and "DO-NOT-RETURN" not in result.content.decode()
