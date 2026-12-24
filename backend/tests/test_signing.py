import subprocess
from datetime import timedelta
from email import policy
from email.parser import BytesParser
from unittest.mock import Mock

import pytest
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID
from django.utils import timezone

from mailboxes.signing import protect
from mailboxes.transports import submit

sender = "sender@example.test"


def certificate(expired=False):
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Test Fixture")])
    now = timezone.now()
    cert = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .serial_number(x509.random_serial_number())
        .public_key(key.public_key())
        .not_valid_before(now - timedelta(days=3))
        .not_valid_after(now + timedelta(days=-1 if expired else 7))
        .add_extension(x509.SubjectAlternativeName([x509.RFC822Name(sender)]), False)
        .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.EMAIL_PROTECTION]), False)
        .sign(key, hashes.SHA256())
    )
    return key, cert


def test_smime_recovers_original_multipart_with_openssl_and_invalid_key_fails_closed(
    monkeypatch, tmp_path
):
    key, cert = certificate()
    encrypted = protect(key, cert, [], sender)
    assert "PRIVATE KEY" not in encrypted
    smtp = Mock()
    monkeypatch.setattr("mailboxes.transports.SMTPSSL", smtp)
    smtp.return_value.send_message.return_value = {}

    def send(address, token):
        return submit(
            dict(
                tls="implicit",
                host="unused.example.test",
                port=465,
                username="test",
                password="fixture",
            ),
            address,
            "recipient@example.test",
            "Subject",
            "Zażółć",
            "<fixture@example.test>",
            attachments=[{"data": b"attachment", "name": "test.txt"}],
            signing_ciphertext=token,
        )

    assert send("wrong@example.test", encrypted)["code"] == "signing_unavailable"
    assert send(sender, "broken")["state"] == "failed"
    smtp.assert_not_called()
    assert send(sender, encrypted)["state"] == "accepted"
    message = smtp.return_value.send_message.call_args.args[0]
    assert message["Subject"] == "Subject"
    trusted = tmp_path / "test-ca.pem"
    trusted.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    body = subprocess.run(
        ["openssl", "smime", "-verify", "-CAfile", str(trusted)],
        input=message.as_bytes(policy=policy.SMTP),
        capture_output=True,
        check=True,
    ).stdout
    recovered = BytesParser(policy=policy.default).parsebytes(body)
    assert recovered.get_body().get_content().strip() == "Zażółć"
    assert next(recovered.iter_attachments()).get_payload(decode=True) == b"attachment"
    with pytest.raises(ValueError):
        protect(*certificate(expired=True), [], sender)


@pytest.mark.django_db
def test_operator_enrollment_replacement_failure_and_disable(monkeypatch, tmp_path):
    from cryptography.hazmat.primitives.serialization import pkcs12
    from django.core.management import CommandError, call_command

    from accounts.models import Organization
    from mailboxes.models import Mailbox
    from mailboxes.views import describe

    box = Mailbox.objects.create(
        organization=Organization.objects.create(name="Fixture"), name="Support", email=sender
    )
    key, cert = certificate()
    path = tmp_path / "fixture.p12"
    path.write_bytes(
        pkcs12.serialize_key_and_certificates(
            b"test", key, cert, None, serialization.BestAvailableEncryption(b"fixture")
        )
    )
    monkeypatch.setattr("getpass.getpass", lambda _: "fixture")
    call_command("mailbox_signing", "--mailbox", str(box.pk), "--p12", str(path))
    box.refresh_from_db()
    encrypted = box.signing_ciphertext
    assert encrypted and encrypted not in str(describe(box))
    assert describe(box)["signing_status"] == "configured"
    monkeypatch.setattr("getpass.getpass", lambda _: "wrong")
    with pytest.raises(CommandError):
        call_command("mailbox_signing", "--mailbox", str(box.pk), "--p12", str(path))
    box.refresh_from_db()
    assert box.signing_ciphertext == encrypted
    call_command("mailbox_signing", "--mailbox", str(box.pk), "--disable")
    box.refresh_from_db()
    assert describe(box)["signing_status"] == "disabled"
    assert not box.signing_ciphertext
