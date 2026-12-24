from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from accounts.models import LoginSession, Membership, MFADevice, Organization, RecoveryCode


class Command(BaseCommand):
    help = "Create a synthetic account only in the local development settings."

    def handle(self, *args, **options):
        if settings.SETTINGS_MODULE != "config.dev_settings":
            raise CommandError("Only available with isolated local development settings")
        user, _ = get_user_model().objects.get_or_create(username="browser-owner")
        user.set_password("browser-test-password-only")
        user.save()
        MFADevice.objects.filter(user=user).delete()
        RecoveryCode.objects.filter(user=user).delete()
        LoginSession.objects.filter(user=user).delete()
        organization, _ = Organization.objects.get_or_create(
            pk=1, defaults={"name": "Test workspace"}
        )
        Membership.objects.update_or_create(
            user=user, defaults={"organization": organization, "role": "owner", "active": True}
        )
