from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import MFADevice
from accounts.security import cipher
from mailboxes.models import Mailbox
from recipient_control.models import RecipientLink


class Command(BaseCommand):
    help = "Re-encrypt stored secrets with the first configured Fernet key; retain old keys until verified."

    @transaction.atomic
    def handle(self, *args, **options):
        count = 0
        for device in MFADevice.objects.select_for_update().iterator():
            device.secret_ciphertext = cipher().rotate(device.secret_ciphertext.encode()).decode()
            device.save(update_fields=["secret_ciphertext"])
            count += 1
        for link in RecipientLink.objects.select_for_update().iterator():
            link.token_ciphertext = cipher().rotate(link.token_ciphertext.encode()).decode()
            link.save(update_fields=["token_ciphertext"])
            count += 1
        for mailbox in (
            Mailbox.objects.exclude(configuration_ciphertext="").select_for_update().iterator()
        ):
            mailbox.configuration_ciphertext = (
                cipher().rotate(mailbox.configuration_ciphertext.encode()).decode()
            )
            mailbox.save(update_fields=["configuration_ciphertext"])
            count += 1
        for mailbox in (
            Mailbox.objects.exclude(signing_ciphertext="").select_for_update().iterator()
        ):
            mailbox.signing_ciphertext = (
                cipher().rotate(mailbox.signing_ciphertext.encode()).decode()
            )
            mailbox.save(update_fields=["signing_ciphertext"])
            count += 1
        self.stdout.write(f"Rotated {count} encrypted secrets")
