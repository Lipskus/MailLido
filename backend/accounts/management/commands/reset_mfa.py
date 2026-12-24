from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import AuditEvent, LoginSession, Membership, MFADevice, RecoveryCode


class Command(BaseCommand):
    help = "Operator recovery: reset MFA and revoke sessions; optional enrollment can be restarted in account settings."

    def add_arguments(self, parser):
        parser.add_argument("username")
        parser.add_argument("--confirm-username", required=True)

    @transaction.atomic
    def handle(self, *args, **options):
        if options["username"] != options["confirm_username"]:
            raise CommandError("Confirmation does not match")
        user = get_user_model().objects.filter(username=options["username"]).first()
        if not user:
            raise CommandError("User not found")
        member = Membership.objects.select_for_update().get(user=user)
        member.security_version += 1
        member.save(update_fields=["security_version"])
        MFADevice.objects.filter(user=user).delete()
        RecoveryCode.objects.filter(user=user).delete()
        LoginSession.objects.filter(user=user).update(revoked=True)
        AuditEvent.objects.create(action="mfa.operator_reset", target_id=str(user.pk))
        self.stdout.write(
            "MFA reset; sessions revoked; optional enrollment is available in account settings"
        )
