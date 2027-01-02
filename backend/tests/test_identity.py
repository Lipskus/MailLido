import time
from datetime import timedelta
from io import StringIO
from unittest.mock import patch

import pyotp
import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import Client
from django.utils import timezone

from accounts.models import (
    AuditEvent,
    Invitation,
    LoginSession,
    Membership,
    MFADevice,
    Organization,
)
from accounts.security import cipher, token_digest

pytestmark = pytest.mark.django_db


@pytest.fixture
def owner():
    cache.clear()
    user = get_user_model().objects.create_user(username="owner", password="test-password-only")
    org = Organization.objects.create(name="Workspace")
    Membership.objects.create(user=user, organization=org, role="owner")
    return user


def post(client, path, data=None):
    token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]
    return client.post(path, data or {}, content_type="application/json", HTTP_X_CSRFTOKEN=token)


def password_login(client, username="owner"):
    return post(
        client, "/api/v1/auth/login/", {"username": username, "password": "test-password-only"}
    )


def enrolled(owner):
    client = Client(enforce_csrf_checks=True)
    assert password_login(client).status_code == 200
    result = post(client, "/api/v1/auth/mfa/enroll/")
    assert result.status_code == 200
    secret = result.json()["secret"]
    token = pyotp.TOTP(secret).now()
    result = post(client, "/api/v1/auth/mfa/verify/", {"token": token})
    assert result.status_code == 200
    return client, token, result.json()["recovery_codes"]


def test_optional_mfa_enrollment_encrypts_secret_and_preserves_workspace_access(owner):
    client = Client(enforce_csrf_checks=True)
    password_login(client)
    assert client.get("/api/v1/session/").json()["mfa_enrolled"] is False
    assert client.get("/api/v1/workspace/").status_code == 200
    payload = post(client, "/api/v1/auth/mfa/enroll/").json()
    device = MFADevice.objects.get(user=owner)
    assert payload["secret"] not in device.secret_ciphertext
    assert cipher().decrypt(device.secret_ciphertext.encode()).decode() == payload["secret"]
    assert (
        post(
            client, "/api/v1/auth/mfa/verify/", {"token": pyotp.TOTP(payload["secret"]).now()}
        ).status_code
        == 200
    )
    assert client.get("/api/v1/workspace/").status_code == 200
    assert post(client, "/api/v1/auth/mfa/enroll/").status_code == 403


def test_code_cannot_be_replayed_and_recovery_is_single_use(owner):
    client, used_token, codes = enrolled(owner)
    assert len(codes) == 8
    second = Client(enforce_csrf_checks=True)
    password_login(second)
    # Reuse the accepted value even if the second login crosses a TOTP interval.
    assert post(second, "/api/v1/auth/mfa/verify/", {"token": used_token}).status_code == 403
    MFADevice.objects.filter(user=owner).update(locked_until=None)
    assert (
        post(second, "/api/v1/auth/mfa/verify/", {"token": codes[0], "recovery": True}).status_code
        == 200
    )
    third = Client(enforce_csrf_checks=True)
    password_login(third)
    assert (
        post(third, "/api/v1/auth/mfa/verify/", {"token": codes[0], "recovery": True}).status_code
        == 403
    )
    assert not any(code in str(list(AuditEvent.objects.values())) for code in codes)


def test_pending_mfa_expires_and_failure_is_throttled(owner):
    client = Client(enforce_csrf_checks=True)
    password_login(client)
    post(client, "/api/v1/auth/mfa/enroll/")
    assert post(client, "/api/v1/auth/mfa/verify/", {"token": "invalid"}).status_code == 403
    assert MFADevice.objects.get(user=owner).locked_until > timezone.now()
    session = client.session
    session["authenticated_at"] = time.time() - 301
    session.save()
    assert post(client, "/api/v1/auth/mfa/enroll/").status_code == 403


def test_revoke_session_cannot_target_another_user(owner):
    client, _, _ = enrolled(owner)
    record = LoginSession.objects.get(user=owner)
    token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]
    assert (
        client.delete(f"/api/v1/security/sessions/{record.pk}/", HTTP_X_CSRFTOKEN=token).status_code
        == 204
    )
    assert client.get("/api/v1/workspace/").status_code == 403


def test_invitation_replay_and_strong_password(owner):
    client, _, _ = enrolled(owner)
    invitation = post(
        client, "/api/v1/team/invitations/", {"email": "member@example.test", "role": "member"}
    ).json()
    guest = Client(enforce_csrf_checks=True)
    data = {"token": invitation["token"], "username": "new-member", "password": "weak"}
    assert post(guest, "/api/v1/auth/invitations/accept/", data).status_code == 400
    data["password"] = "a-strong-fixture-password-782"
    assert post(guest, "/api/v1/auth/invitations/accept/", data).status_code == 201
    assert (
        post(Client(enforce_csrf_checks=True), "/api/v1/auth/invitations/accept/", data).status_code
        == 400
    )
    assert Invitation.objects.get().token_digest == token_digest(invitation["token"])
    assert guest.get("/api/v1/team/").status_code == 403


def test_expired_invitation_rejected(owner):
    Invitation.objects.create(
        email="nobody@example.test",
        role="member",
        token_digest=token_digest("expired"),
        created_by=owner,
        expires_at=timezone.now() - timedelta(seconds=1),
    )
    client = Client(enforce_csrf_checks=True)
    assert (
        post(
            client,
            "/api/v1/auth/invitations/accept/",
            {
                "token": "expired",
                "username": "new-user",
                "password": "a-long-enough-fixture-password",
            },
        ).status_code
        == 400
    )


def test_cannot_demote_owner_and_member_change_revokes_sessions(owner):
    client, _, _ = enrolled(owner)
    member = get_user_model().objects.create_user(username="member", password="test-password-only")
    target = Membership.objects.create(
        user=member, organization=owner.membership.organization, role="member"
    )
    guest = Client(enforce_csrf_checks=True)
    password_login(guest, "member")
    assert guest.get("/api/v1/workspace/").status_code == 200
    token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]
    assert (
        client.patch(
            f"/api/v1/team/{owner.membership.pk}/",
            {"role": "viewer"},
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        ).status_code
        == 403
    )
    assert (
        client.patch(
            f"/api/v1/team/{target.pk}/",
            {"active": False},
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        ).status_code
        == 200
    )
    assert guest.get("/api/v1/workspace/").status_code == 403


def test_deactivation_removes_mailbox_grants_and_reactivation_does_not_restore(owner):
    from mailboxes.models import Mailbox, MailboxGrant

    client, _, _ = enrolled(owner)
    member = get_user_model().objects.create_user(username="departing")
    membership = Membership.objects.create(
        user=member, organization=owner.membership.organization, role="member", can_export=True
    )
    mailbox = Mailbox.objects.create(organization=owner.membership.organization, name="Private")
    MailboxGrant.objects.create(user=member, mailbox=mailbox, can_send=True)
    token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]
    url = f"/api/v1/team/{membership.pk}/"
    for active in (False, True):
        assert (
            client.patch(
                url, {"active": active}, content_type="application/json", HTTP_X_CSRFTOKEN=token
            ).status_code
            == 200
        )
        assert not MailboxGrant.objects.filter(user=member).exists()
        membership.refresh_from_db()
        assert not membership.can_export
        if not active:
            response = client.patch(
                url, {"can_export": True}, content_type="application/json", HTTP_X_CSRFTOKEN=token
            )
            assert response.status_code == 400


@pytest.mark.parametrize("role", ["owner", "admin", "member", "viewer"])
def test_mfa_is_optional_for_every_role_but_enforced_once_confirmed(owner, role):
    Membership.objects.filter(user=owner).update(role=role)
    client = Client(enforce_csrf_checks=True)
    assert password_login(client).status_code == 200
    assert client.get("/api/v1/workspace/").status_code == 200
    assert (
        post(
            client, "/api/v1/auth/reauthenticate/", {"password": "test-password-only", "token": ""}
        ).status_code
        == 200
    )
    payload = post(client, "/api/v1/auth/mfa/enroll/").json()
    # Merely starting enrollment does not activate it or lock out another session.
    other = Client(enforce_csrf_checks=True)
    password_login(other)
    assert other.get("/api/v1/workspace/").status_code == 200
    result = post(
        client, "/api/v1/auth/mfa/verify/", {"token": pyotp.TOTP(payload["secret"]).now()}
    )
    assert result.status_code == 200
    assert other.get("/api/v1/workspace/").status_code == 403
    assert other.get("/api/v1/session/").json() == {"mfa_required": True, "mfa_enrolled": True}
    assert (
        post(other, "/api/v1/auth/reauthenticate/", {"password": "test-password-only"}).status_code
        == 403
    )
    assert (
        post(
            other,
            "/api/v1/auth/mfa/verify/",
            {"token": result.json()["recovery_codes"][0], "recovery": True},
        ).status_code
        == 200
    )
    assert other.get("/api/v1/workspace/").status_code == 200
    assert (
        post(
            client, "/api/v1/auth/reauthenticate/", {"password": "test-password-only", "token": ""}
        ).status_code
        == 403
    )


def test_ownership_transfer_does_not_force_optional_mfa(owner):
    client = Client(enforce_csrf_checks=True)
    password_login(client)
    target = get_user_model().objects.create_user(
        username="next-owner", password="test-password-only"
    )
    member = Membership.objects.create(
        user=target, organization=owner.membership.organization, role="member"
    )
    other = Client(enforce_csrf_checks=True)
    password_login(other, "next-owner")
    path = "/api/v1/team/transfer/"
    response = post(client, path, {"member_id": member.pk})
    assert response.status_code == 202
    member.refresh_from_db()
    assert member.role == "member"
    assert Membership.objects.get(user=owner).role == "owner"
    assert other.get(path).json() == client.get(path).json() == [response.json()]
    decision = {"offer": response.json()["id"], "action": "accept"}
    assert post(client, path + "resolve/", decision).status_code == 403
    assert post(other, path + "resolve/", decision).status_code == 204
    member.refresh_from_db()
    assert member.role == "owner"
    assert client.get("/api/v1/session/").status_code == 403
    assert other.get("/api/v1/workspace/").status_code == 403
    password_login(other, "next-owner")
    assert other.get("/api/v1/workspace/").status_code == 200
    assert not MFADevice.objects.filter(user=target).exists()


def test_expired_reauthentication_has_distinct_error_and_preserves_session(owner):
    client = Client()
    assert password_login(client).status_code == 200
    session = client.session
    session["authenticated_at"] = time.time() - 301
    session.save()
    response = client.get("/api/v1/team/invitations/")
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "recent_authentication_required"
    assert client.get("/api/v1/session/").status_code == 200
    assert (
        post(
            client,
            "/api/v1/auth/reauthenticate/",
            {
                "password": "test-password-only",
                "token": "",
            },
        ).status_code
        == 200
    )
    assert client.get("/api/v1/team/invitations/").status_code == 200


def test_empty_install_correct_password_once_then_skip_mfa_and_mailbox():
    cache.clear()
    out, err = StringIO(), StringIO()
    options = {"username": "owner", "workspace": "Port", "stdout": out, "stderr": err}
    password = "test-password-only"
    prompts = ["Ab1!", "Ab1!", password, password]
    with patch("getpass.getpass", side_effect=prompts) as prompt:
        call_command("bootstrap_owner", **options)
        assert prompt.call_count == 4
        with pytest.raises(CommandError, match="already initialized"):
            call_command("bootstrap_owner", **options)
        assert prompt.call_count == 4
    assert "Try again" in err.getvalue()
    for secret in ("Ab1!", password, "Traceback"):
        assert secret not in out.getvalue() + err.getvalue()
    assert get_user_model().objects.count() == 1
    assert Membership.objects.get().role == "owner"
    client = Client(enforce_csrf_checks=True)
    assert password_login(client).status_code == 200
    session = client.get("/api/v1/session/").json()
    assert session["workspace"] == "Port" and not session["mfa_enrolled"]
    for _ in range(2):
        checklist = client.get("/api/v1/system/setup/").json()
        assert checklist["visible_mailboxes"] == checklist["verified_mailboxes"] == 0
        assert not checklist["mfa_confirmed"]
        assert not checklist["has_contacts"] and not checklist["has_campaigns"]
        assert not checklist["recipient_initialized"] and checklist["recipient_paused"]
        assert client.get("/api/v1/contacts/").json()["count"] == 0


def test_cancel_initial_setup_after_invalid_password_leaves_no_workspace():
    prompts = ["Ab1!", "Ab1!", EOFError()]
    with patch("getpass.getpass", side_effect=prompts):
        with pytest.raises(CommandError, match="cancelled"):
            call_command("bootstrap_owner", username="owner", stdout=StringIO(), stderr=StringIO())
    assert not get_user_model().objects.exists()
    assert not Membership.objects.exists()
    assert not Organization.objects.exists()


def test_reissue_invalidates_only_matching_invite_and_cannot_duplicate_account(owner):
    client, _, _ = enrolled(owner)
    path = "/api/v1/team/invitations/"
    accept = "/api/v1/auth/invitations/accept/"
    data = {"email": "Sales@example.test", "role": "member"}
    first = post(client, path, data).json()
    data["email"] = data["email"].lower()
    assert post(client, path, {**data, "role": "admin"}).status_code == 400
    assert not Invitation.objects.get().revoked
    second = post(client, path, data).json()
    assert Invitation.objects.get(token_digest=token_digest(first["token"])).revoked
    assert Invitation.objects.filter(revoked=False).count() == 1
    assert AuditEvent.objects.filter(action="invitation.replaced").count() == 1
    guest = Client(enforce_csrf_checks=True)
    signup = {"username": "sales", "password": "a-strong-fixture-password-782"}
    assert post(guest, accept, {**signup, "token": first["token"]}).status_code == 400
    assert post(guest, accept, {**signup, "token": second["token"]}).status_code == 201
    assert post(client, path, data).status_code == 400
    assert get_user_model().objects.filter(email__iexact=data["email"]).count() == 1


def test_failed_reissue_preserves_old_invitation_and_audit(owner):
    client, _, _ = enrolled(owner)
    path = "/api/v1/team/invitations/"
    data = {"email": "team@example.test", "role": "viewer"}
    assert post(client, path, data).status_code == 201
    with patch("accounts.identity_views.audit", side_effect=[None, RuntimeError("offline")]):
        with pytest.raises(RuntimeError, match="offline"):
            post(client, path, data)
    assert not Invitation.objects.get().revoked
    assert AuditEvent.objects.filter(action="invitation.created").count() == 1


def test_revocation_during_password_setup_prevents_invitation_acceptance(owner):
    client, _, _ = enrolled(owner)
    path = "/api/v1/team/invitations/"
    data = {"email": "sales@example.test", "role": "member"}
    token = post(client, path, data).json()["token"]
    guest = Client(enforce_csrf_checks=True)
    signup = {"username": "sales", "password": "a-strong-fixture-password-782", "token": token}
    user_model = get_user_model()
    original = user_model.set_password

    def revoke(user, password):
        original(user, password)
        Invitation.objects.update(revoked=True)

    with patch.object(user_model, "set_password", revoke):
        assert post(guest, "/api/v1/auth/invitations/accept/", signup).status_code == 400
    assert not user_model.objects.filter(username="sales").exists()
    assert Invitation.objects.get().accepted_at is None


@pytest.mark.parametrize(
    "change",
    [
        {"workspace": "   "},
        {"workspace": "a" * 161},
        {"timezone": "Moon/Port"},
        {"language": "unknown"},
        {"email": "not-an-address"},
        {"email": ""},
    ],
)
def test_invalid_owner_identity_is_rejected_before_password_entry(change):
    options = {"email": "owner@port.example", **change}
    with patch("getpass.getpass") as prompt, pytest.raises(CommandError):
        call_command("bootstrap_owner", **options)
    prompt.assert_not_called()
    assert not get_user_model().objects.exists()
    assert not Organization.objects.exists()


def test_owner_email_login_with_localized_workspace_is_one_time():
    cache.clear()
    password = "test-password-only"
    options = {
        "email": "owner@port.example",
        "workspace": "Port",
        "timezone": "Asia/Nicosia",
        "language": "de",
    }
    with patch("getpass.getpass", return_value=password) as prompt:
        call_command("bootstrap_owner", **options)
        with pytest.raises(CommandError, match="already initialized"):
            call_command("bootstrap_owner", username="other")
    assert prompt.call_count == 2
    account = get_user_model().objects.get()
    assert account.email == account.username == options["email"]
    org = Organization.objects.get()
    assert (org.name, org.timezone, org.language) == ("Port", "Asia/Nicosia", "de")
    client = Client(enforce_csrf_checks=True)
    response = password_login(client, account.email)
    assert response.status_code == 200
    assert client.get("/api/v1/session/").json()["workspace"] == "Port"


@pytest.mark.parametrize("operation", ["member", "transfer", "invite"])
@pytest.mark.parametrize("change", ["revoked", "version", "inactive", "disabled", "expired"])
def test_admin_mutation_rechecks_authority_after_initial_authorization(owner, operation, change):
    from django.contrib.sessions.models import Session

    from accounts.security import require_recent

    client = Client(enforce_csrf_checks=True)
    assert password_login(client).status_code == 200
    token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]
    target = Membership.objects.create(
        user=get_user_model().objects.create_user(username="next-member"),
        organization=owner.membership.organization,
        role="member",
    )
    session_key = client.session.session_key
    events = AuditEvent.objects.count()
    applied = False

    def change_after_check(request):
        nonlocal applied
        require_recent(request)
        if applied:
            return
        applied = True
        if change == "revoked":
            LoginSession.objects.filter(session_key=session_key).update(revoked=True)
        elif change == "version":
            Membership.objects.filter(user=owner).update(security_version=2)
        elif change == "inactive":
            Membership.objects.filter(user=owner).update(active=False)
        elif change == "disabled":
            get_user_model().objects.filter(pk=owner.pk).update(is_active=False)
        else:
            Session.objects.filter(session_key=session_key).update(expire_date=timezone.now())

    with patch("accounts.identity_views.require_recent", side_effect=change_after_check):
        options = {"content_type": "application/json", "HTTP_X_CSRFTOKEN": token}
        if operation == "member":
            response = client.patch(f"/api/v1/team/{target.pk}/", {"active": False}, **options)
        elif operation == "transfer":
            response = client.post("/api/v1/team/transfer/", {"member_id": target.pk}, **options)
        else:
            response = client.post(
                "/api/v1/team/invitations/",
                {"email": "new@example.test", "role": "member"},
                **options,
            )
    assert applied and response.status_code == 403
    target.refresh_from_db()
    assert target.active and target.role == "member" and target.security_version == 1
    assert Membership.objects.get(user=owner).role == "owner"
    assert not Invitation.objects.exists()
    assert AuditEvent.objects.count() == events


def test_audit_filters_intersect_before_paging_and_preserve_time_offsets(owner):
    client = Client()
    assert password_login(client).status_code == 200
    other = get_user_model().objects.create_user(username="other", password="test-password-only")
    Membership.objects.create(user=other, organization=owner.membership.organization, role="member")
    url = "/api/v1/security/audit/"
    query = {
        "since": "2026-03-29T00:00:00+01:00",
        "until": "2026-03-30T00:00:00+02:00",
        "action": "membership.changed",
        "target": "41",
        "actor": "owner",
        "q": "changed",
    }

    def event(when, actor=owner, action="membership.changed", target="41"):
        record = AuditEvent.objects.create(actor=actor, action=action, target_id=target)
        AuditEvent.objects.filter(pk=record.pk).update(created_at=when)
        return record.pk

    event("2026-03-28T22:59:59Z")
    first = event("2026-03-28T23:00:00Z")
    last = event("2026-03-29T21:59:59Z")
    event("2026-03-29T22:00:00Z")
    event(query["since"], actor=other)
    event(query["since"], action="workspace.changed")
    event(query["since"], target="411")
    assert [r["id"] for r in client.get(url, query).json()] == [last, first]
    assert [r["id"] for r in client.get(url, {**query, "offset": 1}).json()] == [first]
    assert client.get(url, {**query, "q": "missing"}).json() == []
    guest = Client()
    assert password_login(guest, "other").status_code == 200
    assert guest.get(url, query).status_code == 403


@pytest.mark.parametrize(
    "filters",
    [
        {"since": "2026-10-25T02:30:00"},
        {"until": "invalid"},
        {"until": "2026-02-31T12:00:00Z"},
        {"since": "2026-11-02T00:00:00Z", "until": "2026-11-01T00:00:00Z"},
        {"action": "x" * 81},
        {"target": "x" * 81},
        {"actor": "x" * 151},
    ],
)
def test_audit_invalid_filters_do_not_return_unfiltered_rows(owner, filters):
    client = Client()
    assert password_login(client).status_code == 200
    assert client.get("/api/v1/security/audit/", filters).status_code == 400


def test_invited_user_can_return_with_email_and_keeps_the_same_account(owner):
    admin = Client(enforce_csrf_checks=True)
    assert password_login(admin).status_code == 200
    invitation = post(
        admin, "/api/v1/team/invitations/", {"email": "Sales@port.example", "role": "member"}
    ).json()
    data = {
        "token": invitation["token"],
        "username": "sales-desk",
        "password": "a-strong-fixture-password-782",
    }
    accepted = Client(enforce_csrf_checks=True)
    assert post(accepted, "/api/v1/auth/invitations/accept/", data).status_code == 201
    for login in ("sales-desk", "sales@PORT.example", " Sales@port.example "):
        client = Client(enforce_csrf_checks=True)
        credentials = {"username": login, "password": data["password"]}
        assert post(client, "/api/v1/auth/login/", credentials).status_code == 200
        assert client.get("/api/v1/session/").json()["username"] == "sales-desk"


def test_ambiguous_email_never_selects_an_account(owner):
    owner.email = "admin@port.example"
    owner.save()
    other = get_user_model().objects.create_user(
        username="admin@port.example", password="test-password-only"
    )
    Membership.objects.create(user=other, organization=owner.membership.organization, role="member")
    client = Client()
    denied = password_login(client, other.username)
    assert denied.status_code == 401
    assert denied.json() == password_login(client, "unknown@port.example").json()
    assert not LoginSession.objects.exists()
    assert password_login(client).status_code == 200


def test_invitation_cannot_take_an_existing_email_as_a_username(owner):
    owner.email = "admin@port.example"
    owner.save()
    admin = Client()
    assert password_login(admin).status_code == 200
    invitation = post(
        admin, "/api/v1/team/invitations/", {"email": "new@port.example", "role": "member"}
    ).json()
    data = {
        "token": invitation["token"],
        "username": "Admin@port.example",
        "password": "a-strong-fixture-password-782",
    }
    client = Client()
    path = "/api/v1/auth/invitations/accept/"
    assert post(client, path, data).status_code == 400
    assert Invitation.objects.get().accepted_at is None
    assert post(client, path, {**data, "username": "new"}).status_code == 201


def test_email_login_preserves_mfa_prompt_and_does_not_log_the_alias(owner):
    owner.email = "secure@port.example"
    owner.save()
    enrolled(owner)
    client = Client()
    assert password_login(client, "SECURE@PORT.EXAMPLE").status_code == 200
    assert client.get("/api/v1/session/").json() == {"mfa_required": True, "mfa_enrolled": True}
    assert not AuditEvent.objects.filter(target_id__icontains=owner.email).exists()


PASSWORD_URL = "/api/v1/auth/password/"


def password_form(value="new-test-credential-only-5879!"):
    return {"current": "test-password-only", "replacement": value, "repeat": value}


def test_change_password_revokes_both_sessions_and_preserves_mfa(owner):
    first, _, _ = enrolled(owner)
    second = Client(enforce_csrf_checks=True)
    assert password_login(second).status_code == 200
    assert post(second, PASSWORD_URL, password_form()).status_code == 403
    denied = first.post(PASSWORD_URL, password_form(), content_type="application/json")
    assert denied.status_code == 403
    assert post(first, PASSWORD_URL, password_form()).status_code == 204
    assert not LoginSession.objects.filter(user=owner, revoked=False).exists()
    assert first.get("/api/v1/session/").status_code == 403
    assert second.get("/api/v1/session/").status_code == 403
    assert password_login(first).status_code == 401
    fresh = {"username": "owner", "password": password_form()["replacement"]}
    assert post(first, "/api/v1/auth/login/", fresh).status_code == 200
    assert first.get("/api/v1/session/").json()["mfa_required"]
    entry = AuditEvent.objects.get(action="password.changed")
    assert entry.actor == owner and entry.target_id == str(owner.membership.pk)


@pytest.mark.parametrize(
    "change",
    [
        {"current": "wrong"},
        {"repeat": "different"},
        {"replacement": "weak", "repeat": "weak"},
        {"replacement": "test-password-only", "repeat": "test-password-only"},
    ],
)
def test_invalid_password_change_preserves_account_and_session(owner, change):
    client = Client()
    assert password_login(client).status_code == 200
    response = post(client, PASSWORD_URL, {**password_form(), **change})
    assert response.status_code == 400
    assert client.get("/api/v1/workspace/").status_code == 200
    assert not AuditEvent.objects.filter(action="password.changed").exists()
    owner.refresh_from_db()
    assert owner.check_password("test-password-only")


def test_password_change_fails_closed_on_audit_error_and_throttles(owner):
    client = Client()
    assert password_login(client).status_code == 200
    with patch("accounts.identity_views.audit", side_effect=RuntimeError("audit unavailable")):
        with pytest.raises(RuntimeError, match="audit unavailable"):
            post(client, PASSWORD_URL, password_form())
    owner.refresh_from_db()
    assert owner.check_password("test-password-only")
    assert client.get("/api/v1/workspace/").status_code == 200
    for _ in range(4):
        assert post(client, PASSWORD_URL, password_form("weak")).status_code == 400
    assert post(client, PASSWORD_URL, password_form()).status_code == 429


@pytest.mark.parametrize("username", ["owner", "unknown"])
def test_login_rate_limit_returns_same_safe_retry_delay(owner, username):
    client = Client()
    with patch("accounts.views.cache.incr", return_value=16):
        response = password_login(client, username)
    assert response.status_code == 429
    assert response["Retry-After"] == "300"
    assert response.json() == {"error": {"code": "rate_limited"}}
    assert not LoginSession.objects.exists()


def test_revoke_other_sessions_is_atomic_and_restricted_to_self(owner):
    clients = [Client(enforce_csrf_checks=True) for _ in range(4)]
    other = get_user_model().objects.create_user(
        username="elsewhere", password="test-password-only"
    )
    Membership.objects.create(user=other, organization=owner.membership.organization, role="member")
    for client in clients[:3]:
        assert password_login(client).status_code == 200
    assert password_login(clients[3], "elsewhere").status_code == 200
    first = clients[0]
    endpoint = "/api/v1/security/other-sessions/"
    assert first.delete(endpoint).status_code == 403
    token = first.get("/api/v1/auth/csrf/").json()["csrfToken"]
    headers = {"HTTP_X_CSRFTOKEN": token}
    foreign = LoginSession.objects.get(user=other)
    assert first.delete(f"/api/v1/security/sessions/{foreign.pk}/", **headers).status_code == 403
    with patch("accounts.identity_views.audit", side_effect=[None, RuntimeError("offline")]):
        with pytest.raises(RuntimeError):
            first.delete(endpoint, **headers)
    assert not LoginSession.objects.filter(revoked=True).exists()
    for _ in range(2):
        assert first.delete(endpoint, **headers).status_code == 204
    assert AuditEvent.objects.filter(action="session.revoked", actor=owner).count() == 2
    assert [c.get("/api/v1/session/").status_code for c in clients] == [200, 403, 403, 200]


def test_revoke_others_requires_fresh_login_and_preserves_sessions_on_refusal(owner):
    first, second = Client(), Client()
    assert password_login(first).status_code == 200
    assert password_login(second).status_code == 200
    session = first.session
    session["authenticated_at"] = time.time() - 301
    session.save()
    endpoint = "/api/v1/security/other-sessions/"
    response = first.delete(endpoint)
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "recent_authentication_required"
    assert first.get("/api/v1/session/").status_code == 200
    assert second.get("/api/v1/session/").status_code == 200
    assert not AuditEvent.objects.filter(action="session.revoked").exists()
    data = {"password": "test-password-only"}
    assert post(first, "/api/v1/auth/reauthenticate/", data).status_code == 200
    assert second.get("/api/v1/session/").status_code == 200
    assert first.delete(endpoint).status_code == 204
    assert second.get("/api/v1/session/").status_code == 403


def test_team_control_scope_and_atomic_changes(owner):
    from mailboxes.models import Mailbox, MailboxGrant

    client, _, _ = enrolled(owner)
    organization = owner.membership.organization
    user = get_user_model().objects.create_user(username="reader", password="test-password-only")
    target = Membership.objects.create(user=user, organization=organization, role="viewer")
    a, b, hidden = [
        Mailbox.objects.create(organization=organization, name=n) for n in ("A", "B", "Hidden")
    ]
    for box in (a, b):
        MailboxGrant.objects.create(user=owner, mailbox=box, can_send=True)
    url = "/api/v1/team-control/"
    params = {"member_id": target.pk}
    detail = client.get(url, params).json()
    assert [r["email"] for r in detail["boxes"]] == ["A", "B"]
    guest = Client()
    password_login(guest, "reader")
    for path in (url, "/api/v1/team/", "/api/v1/security/audit/"):
        assert guest.get(path, params).status_code == 403
    first = {"mailbox": str(a.pk), "previous": "none", "access": "read"}
    data = {
        **params,
        "version": detail["version"],
        "changes": [first, {**first, "mailbox": str(hidden.pk)}],
    }
    assert post(client, url, data).status_code == 403
    data["changes"][1].update(mailbox=str(b.pk), access="send")
    assert post(client, url, data).status_code == 400
    assert not MailboxGrant.objects.filter(user=user).exists()
    data["changes"][1]["access"] = "read"
    assert post(client, url, data).status_code == 200
    assert post(client, url, data).status_code == 409
    assert MailboxGrant.objects.filter(user=user, can_send=False).count() == 2
    token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]
    assert (
        client.patch(
            f"/api/v1/team/{target.pk}/",
            {"version": 99, "role": "member"},
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        ).status_code
        == 409
    )
    target.refresh_from_db()
    assert target.role == "viewer"
