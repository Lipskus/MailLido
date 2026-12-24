from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import MFADevice
from accounts.security import cipher


class Command(BaseCommand):
    help = "Re-encrypt MFA secrets with the first configured Fernet key; retain old keys until verified."

    @transaction.atomic
    def handle(self, *args, **options):
        count = 0
        for device in MFADevice.objects.select_for_update().iterator():
            device.secret_ciphertext = cipher().rotate(device.secret_ciphertext.encode()).decode()
            device.save(update_fields=["secret_ciphertext"])
            count += 1
        self.stdout.write(f"Rotated {count} encrypted secrets")
