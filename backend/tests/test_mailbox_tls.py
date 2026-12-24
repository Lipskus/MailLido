"""Real loopback protocol fixtures; credentials/messages never leave the test process."""

import base64
import socketserver
import ssl
import subprocess
import threading
from unittest.mock import patch

import pytest
from django.test import override_settings

from mailboxes.transports import TransportFailure, check


@pytest.fixture(scope="module")
def tls_material(tmp_path_factory):
    folder = tmp_path_factory.mktemp("mail-tls")
    subprocess.run(
        [
            "openssl",
            "req",
            "-x509",
            "-newkey",
            "rsa:2048",
            "-nodes",
            "-keyout",
            str(folder / "key.pem"),
            "-out",
            str(folder / "cert.pem"),
            "-days",
            "1",
            "-subj",
            "/CN=localhost",
            "-addext",
            "subjectAltName=DNS:localhost",
        ],
        check=True,
        capture_output=True,
    )
    server = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    server.load_cert_chain(folder / "cert.pem", folder / "key.pem")
    trusted = ssl.create_default_context(cafile=str(folder / "cert.pem"))
    return server, trusted


class Fixture(socketserver.BaseRequestHandler):
    def handle(self):
        sock = self.request
        try:
            if self.server.mode == "implicit":
                sock = self.server.tls.wrap_socket(sock, server_side=True)
            stream = sock.makefile("rb")

            def send(line):
                sock.sendall(line.encode() + b"\r\n")

            if self.server.protocol == "smtp":
                send("220 fixture ESMTP")
                while line := stream.readline(8192):
                    parts = line.decode().strip().split(" ")
                    verb = parts[0].upper()
                    if verb == "EHLO":
                        sock.sendall(b"250-fixture\r\n250-STARTTLS\r\n250 AUTH PLAIN\r\n")
                    elif verb == "STARTTLS":
                        send("220 Ready")
                        stream.close()
                        sock = self.server.tls.wrap_socket(sock, server_side=True)
                        stream = sock.makefile("rb")
                    elif verb == "AUTH":
                        valid = base64.b64decode(parts[2]) == b"\0fixture\0correct-password"
                        send("235 Authenticated" if valid else "535 Credentials rejected")
                    elif verb in {"MAIL", "RCPT"}:
                        refused = (
                            verb == "RCPT"
                            and getattr(self.server, "outcome", "") == "reject_rcpt"
                            and b"hidden@example.test" in line
                        )
                        send("550 Denied" if refused else "250 OK")
                    elif verb == "RSET":
                        send("250 Reset")
                    elif verb == "DATA":
                        send("354 Continue")
                        body = []
                        while (line := stream.readline(65536)) != b".\r\n":
                            if not line:
                                return
                            body.append(line)
                        self.server.message = b"".join(body)
                        if self.server.outcome == "disconnect":
                            return
                        send("550 Rejected" if self.server.outcome == "reject" else "250 Accepted")
                    elif verb == "NOOP":
                        send("250 OK")
                    elif verb == "QUIT":
                        send("221 Goodbye")
                        break
                    else:
                        send("500 Unsupported")
            else:
                send("* OK fixture")
                while line := stream.readline(8192):
                    text = line.decode().strip()
                    tag, verb, *rest = text.split(" ")
                    if verb == "CAPABILITY":
                        send("* CAPABILITY IMAP4rev1 STARTTLS")
                        send(tag + " OK capability")
                    elif verb == "STARTTLS":
                        send(tag + " OK Ready")
                        stream.close()
                        sock = self.server.tls.wrap_socket(sock, server_side=True)
                        stream = sock.makefile("rb")
                    elif verb == "LOGIN":
                        send(
                            tag
                            + (
                                " OK logged in"
                                if rest == ["fixture", '"correct-password"']
                                else " NO rejected"
                            )
                        )
                    elif verb == "LOGOUT":
                        send("* BYE")
                        send(tag + " OK logout")
                        break
        except (OSError, ssl.SSLError):
            pass
        finally:
            sock.close()


@pytest.mark.parametrize("protocol", ["smtp", "imap"])
@pytest.mark.parametrize("mode", ["implicit", "starttls"])
def test_verified_tls_authentication_and_bad_credentials(tls_material, protocol, mode):
    server_context, trusted = tls_material
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), Fixture) as server:
        server.protocol = protocol
        server.mode = mode
        server.tls = server_context
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        config = {
            "host": "localhost",
            "port": server.server_address[1],
            "tls": mode,
            "username": "fixture",
            "password": "correct-password",
        }
        try:
            with (
                override_settings(MAILBOX_PRIVATE_HOST_ALLOWLIST=["localhost"]),
                patch("mailboxes.transports.ssl.create_default_context", return_value=trusted),
            ):
                assert check(protocol, config)["status"] == "passed"
                with pytest.raises(TransportFailure):
                    check(protocol, {**config, "password": "wrong-password"})
            with override_settings(MAILBOX_PRIVATE_HOST_ALLOWLIST=["localhost"]):
                with pytest.raises(TransportFailure, match="certificate_or_tls_failed"):
                    check(protocol, config)
        finally:
            server.shutdown()
            thread.join(timeout=3)


@pytest.mark.parametrize(
    "outcome,expected", [("accept", "accepted"), ("reject", "rejected"), ("disconnect", "unknown")]
)
def test_smtp_submission_outcomes_and_unsubscribe_headers(tls_material, outcome, expected):
    from mailboxes.transports import submit

    server_context, trusted = tls_material
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), Fixture) as server:
        server.protocol = "smtp"
        server.mode = "implicit"
        server.tls = server_context
        server.outcome = outcome
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        config = {
            "host": "localhost",
            "port": server.server_address[1],
            "tls": "implicit",
            "username": "fixture",
            "password": "correct-password",
        }
        try:
            with (
                override_settings(MAILBOX_PRIVATE_HOST_ALLOWLIST=["localhost"]),
                patch("mailboxes.transports.ssl.create_default_context", return_value=trusted),
            ):
                result = submit(
                    config,
                    "sender@example.test",
                    "recipient@example.test",
                    "Fixture",
                    "Plain message",
                    "<fixture@example.test>",
                    unsubscribe_url="https://links.example.test/u/fixture",
                    sender_name="MailLido team",
                )
            assert result["state"] == expected
            assert b"List-Unsubscribe-Post: List-Unsubscribe=One-Click" in server.message
            assert b"Date:" in server.message
            assert b"From: MailLido team <sender@example.test>" in server.message
        finally:
            server.shutdown()
            thread.join(timeout=3)


@pytest.mark.parametrize(
    "outcome,expected",
    [
        ("accept", "accepted"),
        ("reject", "rejected"),
        ("disconnect", "unknown"),
        ("reject_rcpt", "rejected"),
    ],
)
def test_group_submission_real_tls_and_no_data_on_recipient_rejection(
    tls_material, outcome, expected
):
    from mailboxes.transports import submit

    server_context, trusted = tls_material
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), Fixture) as server:
        server.protocol, server.mode, server.outcome = "smtp", "implicit", outcome
        server.tls = server_context
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        config = {
            "host": "localhost",
            "port": server.server_address[1],
            "tls": "implicit",
            "username": "fixture",
            "password": "correct-password",
        }
        try:
            with (
                override_settings(MAILBOX_PRIVATE_HOST_ALLOWLIST=["localhost"]),
                patch("mailboxes.transports.ssl.create_default_context", return_value=trusted),
            ):
                result = submit(
                    config,
                    "sender@example.test",
                    "recipient@example.test",
                    "Group",
                    "Zażółć gęślą",
                    "<group@example.test>",
                    cc=["copy@example.test"],
                    bcc=["hidden@example.test"],
                    attachments=[{"name": "attachment.txt", "data": b"private fixture bytes"}],
                )
            assert result["state"] == expected
            if outcome == "reject_rcpt":
                assert not hasattr(server, "message")
            else:
                assert b"Cc: copy@example.test" in server.message
                assert b"hidden@example.test" not in server.message
                assert b"List-Unsubscribe" not in server.message
                from email import policy
                from email.parser import BytesParser

                parsed = BytesParser(policy=policy.default).parsebytes(server.message)
                files = list(parsed.iter_attachments())
                assert len(files) == 1
                assert files[0].get_filename() == "attachment.txt"
                assert files[0].get_payload(decode=True) == b"private fixture bytes"
        finally:
            server.shutdown()
            thread.join(timeout=3)
