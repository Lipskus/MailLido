"""SMTP/IMAP interoperability with verified TLS and resolved-address pinning."""

import imaplib
import ipaddress
import smtplib
import socket
import ssl
import time

from django.conf import settings


class TransportFailure(Exception):
    def __init__(self, code):
        self.code = code
        super().__init__(code)


def connection(host, port, timeout=5):
    permitted = host in getattr(settings, "MAILBOX_PRIVATE_HOST_ALLOWLIST", [])
    addresses = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    if not addresses or (
        not permitted and any(not ipaddress.ip_address(a[4][0]).is_global for a in addresses)
    ):
        raise TransportFailure("host_not_allowed")
    deadline = time.monotonic() + timeout
    last_error = None
    for family, kind, proto, _, address in addresses:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TimeoutError
        sock = socket.socket(family, kind, proto)
        sock.settimeout(remaining)
        try:
            sock.connect(address)
            return sock
        except OSError as exc:
            last_error = exc
            sock.close()
    raise last_error or OSError("No reachable address")


class SMTP(smtplib.SMTP):
    def _get_socket(self, host, port, timeout):
        return connection(host, port, timeout)


class SMTPSSL(smtplib.SMTP_SSL):
    def _get_socket(self, host, port, timeout):
        sock = connection(host, port, timeout)
        try:
            return self.context.wrap_socket(sock, server_hostname=host)
        except Exception:
            sock.close()
            raise


class BoundedLiteral:
    def read(self, size):
        if size > 10 * 1024 * 1024:
            raise TransportFailure("message_too_large")
        return super().read(size)


class IMAP(BoundedLiteral, imaplib.IMAP4):
    def _create_socket(self, timeout):
        return connection(self.host, self.port, timeout)


class IMAPSSL(BoundedLiteral, imaplib.IMAP4_SSL):
    def _create_socket(self, timeout):
        sock = connection(self.host, self.port, timeout)
        try:
            return self.ssl_context.wrap_socket(sock, server_hostname=self.host)
        except Exception:
            sock.close()
            raise


def check(protocol, config):
    context = ssl.create_default_context()
    try:
        if protocol == "smtp":
            cls = SMTPSSL if config["tls"] == "implicit" else SMTP
            kwargs = {"context": context} if config["tls"] == "implicit" else {}
            with cls(config["host"], config["port"], timeout=5, **kwargs) as client:
                client.ehlo()
                if config["tls"] == "starttls":
                    client.starttls(context=context)
                    client.ehlo()
                client.login(config["username"], config["password"])
                code, _ = client.noop()
                if code != 250:
                    raise TransportFailure("protocol_error")
        elif protocol == "imap":
            cls = IMAPSSL if config["tls"] == "implicit" else IMAP
            kwargs = {"ssl_context": context} if config["tls"] == "implicit" else {}
            client = cls(config["host"], config["port"], timeout=5, **kwargs)
            try:
                if config["tls"] == "starttls":
                    client.starttls(ssl_context=context)
                status, _ = client.login(config["username"], config["password"])
                if status != "OK":
                    raise TransportFailure("authentication_failed")
            finally:
                try:
                    client.logout()
                except (OSError, imaplib.IMAP4.error):
                    try:
                        client.shutdown()
                    except OSError:
                        pass
        else:
            raise ValueError("Unsupported protocol")
    except TransportFailure:
        raise
    except ssl.SSLError:
        raise TransportFailure("certificate_or_tls_failed") from None
    except (TimeoutError, socket.timeout):
        raise TransportFailure("timeout") from None
    except smtplib.SMTPAuthenticationError:
        raise TransportFailure("authentication_failed") from None
    except imaplib.IMAP4.error:
        raise TransportFailure("imap_authentication_or_protocol_failed") from None
    except (smtplib.SMTPException, OSError):
        raise TransportFailure("connection_or_protocol_failed") from None
    return {"status": "passed", "code": "authenticated"}


def submit(
    config,
    sender,
    recipient,
    subject,
    text,
    message_id,
    unsubscribe_url="",
    html="",
    in_reply_to="",
    sender_name="",
):
    """One SMTP attempt. Accepted is not delivered; uncertain outcomes are terminal."""
    from email.message import EmailMessage

    message = EmailMessage()
    from email.utils import formataddr

    message["From"] = formataddr((sender_name, sender)) if sender_name else sender
    message["To"] = recipient
    message["Subject"] = subject
    message["Message-ID"] = message_id
    if in_reply_to and "\r" not in in_reply_to and "\n" not in in_reply_to:
        message["In-Reply-To"] = in_reply_to
        message["References"] = in_reply_to
    from email.utils import formatdate

    message["Date"] = formatdate(localtime=False)
    if unsubscribe_url:
        message["List-Unsubscribe"] = "<" + unsubscribe_url + ">"
        message["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"
    message.set_content(text)
    if html:
        message.add_alternative(html, subtype="html")
    client = None
    submitting = False
    try:
        context = ssl.create_default_context()
        cls = SMTPSSL if config["tls"] == "implicit" else SMTP
        kwargs = {"context": context} if config["tls"] == "implicit" else {}
        client = cls(config["host"], config["port"], timeout=5, **kwargs)
        client.ehlo()
        if config["tls"] == "starttls":
            client.starttls(context=context)
            client.ehlo()
        client.login(config["username"], config["password"])
        submitting = True
        refused = client.send_message(message)
        return {
            "state": "rejected" if refused else "accepted",
            "code": "recipient_rejected" if refused else "smtp_accepted",
        }
    except smtplib.SMTPRecipientsRefused as error:
        temporary = bool(error.recipients) and all(
            400 <= result[0] < 500 for result in error.recipients.values()
        )
        return {
            "state": "rejected",
            "code": "smtp_temporary_rejection" if temporary else "smtp_permanent_rejection",
        }
    except smtplib.SMTPResponseException as error:
        return {
            "state": "rejected",
            "code": "smtp_temporary_rejection"
            if 400 <= error.smtp_code < 500
            else "smtp_permanent_rejection",
        }
    except Exception:
        return {
            "state": "unknown" if submitting else "failed",
            "code": "submission_uncertain" if submitting else "connection_or_authentication_failed",
        }
    finally:
        if client is not None:
            try:
                client.quit()
            except Exception:
                client.close()
