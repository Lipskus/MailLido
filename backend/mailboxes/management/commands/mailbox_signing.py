"""Local operator only. No HTTP endpoint for keys or passphrases."""

import getpass
import warnings
from pathlib import Path

from cryptography.hazmat.primitives.serialization.pkcs12 import load_key_and_certificates
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.security import audit
from mailboxes.models import Mailbox
from mailboxes.signing import protect


class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument("--mailbox", required=True)
        group = parser.add_mutually_exclusive_group(required=True)
        group.add_argument("--p12", type=Path)
        group.add_argument("--disable", action="store_true")

    def handle(self, *args, **opts):
        path = opts["p12"]
        bundle = None
        if path:
            try:
                if path.is_symlink() or not path.is_file() or path.stat().st_size > 1048576:
                    raise ValueError
                with warnings.catch_warnings():
                    warnings.simplefilter("error", getpass.GetPassWarning)
                    password = getpass.getpass("PKCS#12 password: ")
                if not password:
                    raise ValueError
                bundle = load_key_and_certificates(path.read_bytes(), password.encode())
            except Exception:
                raise CommandError(
                    "Cannot read protected PKCS#12 file. Use a terminal and check the path and password."
                ) from None
        with transaction.atomic():
            mailbox = Mailbox.objects.select_for_update().get(pk=opts["mailbox"])
            if bundle:
                key, cert, chain = bundle
                try:
                    mailbox.signing_ciphertext = protect(key, cert, chain, mailbox.email)
                except Exception:
                    raise CommandError(
                        "Check sender address, validity, usage and key type."
                    ) from None
                mailbox.signing_expires = cert.not_valid_after_utc
                mailbox.signing_address = mailbox.email
            else:
                mailbox.signing_ciphertext = ""
                mailbox.signing_expires = None
                mailbox.signing_address = ""
            mailbox.save(update_fields=["signing_ciphertext", "signing_expires", "signing_address"])
            audit(
                None,
                "mailbox.signing_enabled" if bundle else "mailbox.signing_disabled",
                mailbox.pk,
            )
        self.stdout.write("Mailbox signing configuration saved.")
