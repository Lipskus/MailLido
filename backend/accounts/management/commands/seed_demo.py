from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from rest_framework.exceptions import APIException

from accounts.demo import seed


class Command(BaseCommand):
    help = "Add inert demo records to an empty development installation with sending disabled."

    def add_arguments(self, parser):
        parser.add_argument("--owner", required=True)
        parser.add_argument("--confirm", action="store_true")

    def handle(self, *args, **options):
        if not options["confirm"]:
            raise CommandError("Use --confirm to add synthetic records")
        try:
            user = get_user_model().objects.get(username=options["owner"], is_active=True)
            seed(user)
        except get_user_model().DoesNotExist:
            raise CommandError("Owner not found") from None
        except APIException as exc:
            raise CommandError(str(exc.detail)) from None
        self.stdout.write(self.style.SUCCESS("Demo data ready. Sending remains disabled."))
