"""Opaque S/MIME signatures. A configured signer must never fall back to plaintext."""

from email import policy
from email.message import EmailMessage

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, rsa
from cryptography.hazmat.primitives.serialization import pkcs7
from django.utils import timezone

from accounts.security import cipher


def validate(key, cert, sender):
    if not isinstance(key, (rsa.RSAPrivateKey, ec.EllipticCurvePrivateKey)):
        raise ValueError
    if key.key_size < (2048 if isinstance(key, rsa.RSAPrivateKey) else 256):
        raise ValueError
    if (
        key.public_key() != cert.public_key()
        or not cert.not_valid_before_utc <= timezone.now() < cert.not_valid_after_utc
    ):
        raise ValueError
    names = cert.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
    if sender.casefold() not in {n.casefold() for n in names.get_values_for_type(x509.RFC822Name)}:
        raise ValueError
    if (
        x509.oid.ExtendedKeyUsageOID.EMAIL_PROTECTION
        not in cert.extensions.get_extension_for_class(x509.ExtendedKeyUsage).value
    ):
        raise ValueError
    try:
        if not cert.extensions.get_extension_for_class(x509.KeyUsage).value.digital_signature:
            raise ValueError
    except x509.ExtensionNotFound:
        pass
    try:
        if cert.extensions.get_extension_for_class(x509.BasicConstraints).value.ca:
            raise ValueError
    except x509.ExtensionNotFound:
        pass


def protect(key, cert, chain, sender):
    validate(key, cert, sender)
    payload = key.private_bytes(
        serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
    )
    payload += b"".join(c.public_bytes(serialization.Encoding.PEM) for c in [cert, *chain])
    return cipher().encrypt(payload).decode()


def sign(message, sender, encrypted):
    payload = cipher().decrypt(encrypted.encode())
    boundary = payload.index(b"-----BEGIN CERTIFICATE-----")
    key = serialization.load_pem_private_key(payload[:boundary], password=None)
    cert, *chain = x509.load_pem_x509_certificates(payload[boundary:])
    validate(key, cert, sender)
    signed = EmailMessage(policy=policy.SMTP)
    for header in list(message.keys()):
        if not header.lower().startswith("content-") and header.lower() != "mime-version":
            signed[header] = message[header]
            del message[header]
    body = message.as_bytes(policy=policy.SMTP.clone(cte_type="7bit"))
    builder = pkcs7.PKCS7SignatureBuilder().set_data(body).add_signer(cert, key, hashes.SHA256())
    for intermediate in chain:
        builder = builder.add_certificate(intermediate)
    content = builder.sign(serialization.Encoding.DER, [pkcs7.PKCS7Options.Binary])
    signed.set_content(
        content,
        maintype="application",
        subtype="pkcs7-mime",
        cte="base64",
        disposition="attachment",
        filename="smime.p7m",
    )
    signed.set_param("smime-type", "signed-data")
    signed.set_param("name", "smime.p7m")
    return signed
