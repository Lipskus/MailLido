import json
import logging
import sys

import pytest
from cryptography.fernet import Fernet
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import override_settings

from accounts.logging import SafeEventFormatter
from accounts.models import AuditEvent, LoginSession, Membership, MFADevice, Organization
from accounts.security import cipher


@pytest.mark.django_db
def test_key_rotation_and_operator_recovery():
    user = get_user_model().objects.create_user(username="recovery-user")
    Membership.objects.create(
        user=user, role="owner", organization=Organization.objects.create(name="Workspace")
    )
    from mailboxes.models import Mailbox

    old_key = Fernet.generate_key().decode()
    new_key = Fernet.generate_key().decode()
    with override_settings(CORE_ENCRYPTION_KEYS=[old_key]):
        box = Mailbox.objects.create(
            name="Fixture",
            organization=Organization.objects.get(),
            signing_ciphertext=cipher().encrypt(b"test-signer").decode(),
        )
        device = MFADevice.objects.create(
            user=user,
            secret_ciphertext=cipher().encrypt(b"test-fixture-secret").decode(),
            confirmed=True,
        )
    with override_settings(CORE_ENCRYPTION_KEYS=[new_key, old_key]):
        call_command("rotate_encrypted_secrets")
    device.refresh_from_db()
    with override_settings(CORE_ENCRYPTION_KEYS=[new_key]):
        box.refresh_from_db()
        assert cipher().decrypt(box.signing_ciphertext.encode()) == b"test-signer"
        assert cipher().decrypt(device.secret_ciphertext.encode()) == b"test-fixture-secret"
    LoginSession.objects.create(user=user, session_key="fixture-session")
    call_command("reset_mfa", "recovery-user", confirm_username="recovery-user")
    assert not MFADevice.objects.filter(user=user).exists()
    assert LoginSession.objects.get(user=user).revoked
    assert AuditEvent.objects.filter(action="mfa.operator_reset").exists()


def test_runtime_logs_discard_message_arguments_and_exception_text():
    try:
        raise ValueError("private-secret")
    except ValueError:
        record = logging.LogRecord(
            "celery.task",
            logging.ERROR,
            "private-path",
            1,
            "token=%s",
            ("private-token",),
            sys.exc_info(),
        )
    result = SafeEventFormatter().format(record)
    assert "private" not in result
    assert json.loads(result)["exception_type"] == "ValueError"
