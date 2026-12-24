import getpass

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import Membership, Organization


class Command(BaseCommand):
    help = "Create the first Owner locally; mandatory MFA enrollment follows at first login."

    def add_arguments(self, parser):
        parser.add_argument("--username", required=True)
        parser.add_argument("--workspace", default="MailLido")

    @transaction.atomic
    def handle(self, *args, **options):
        organization, _ = Organization.objects.get_or_create(
            pk=1, defaults={"name": options["workspace"]}
        )
        Organization.objects.select_for_update().get(pk=organization.pk)
        if Membership.objects.exists():
            raise CommandError("Workspace is already initialized")
        user = get_user_model()(username=options["username"])
        user.full_clean(exclude=["password"])
        password = getpass.getpass("New owner password: ")
        if password != getpass.getpass("Repeat password: "):
            raise CommandError("Passwords do not match")
        validate_password(password, user)
        user.set_password(password)
        user.save()
        Membership.objects.create(user=user, organization=organization, role="owner")
        self.stdout.write("Owner created. Enroll MFA on first login.")
