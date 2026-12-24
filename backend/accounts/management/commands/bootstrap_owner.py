import getpass
import warnings

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import (
    password_validators_help_texts,
    validate_password,
)
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import DatabaseError, transaction

from accounts.models import Membership, Organization


class Command(BaseCommand):
    help = "Create the first Owner locally; MFA enrollment is optional in account settings."

    def add_arguments(self, parser):
        parser.add_argument("--username", required=True)
        parser.add_argument("--workspace", default="MailLido")

    def handle(self, *args, **options):
        try:
            self.bootstrap(options)
        except (EOFError, KeyboardInterrupt):
            raise CommandError("Account creation cancelled. No owner was created.") from None
        except ValidationError as error:
            raise CommandError(" ".join(error.messages)) from None
        except DatabaseError:
            raise CommandError(
                "Could not create the owner. Check database readiness, migrations and whether "
                "the account already exists, then retry."
            ) from None
        self.stdout.write("Owner created. You can enable MFA in account security settings.")

    def read_password(self, user):
        self.stdout.write("Password requirements:")
        for message in password_validators_help_texts():
            self.stdout.write(f"- {message}")
        for attempt in range(3):
            try:
                # Never fall back to an echoed password in a non-interactive shell.
                with warnings.catch_warnings():
                    warnings.simplefilter("error", getpass.GetPassWarning)
                    password = getpass.getpass("New owner password: ")
                    confirmation = getpass.getpass("Repeat password: ")
            except getpass.GetPassWarning:
                raise CommandError(
                    "A terminal is required for hidden password entry. "
                    "Run docker compose exec api python manage.py bootstrap_owner "
                    "--username YOUR_USERNAME without -T or input redirection."
                ) from None
            if password != confirmation:
                self.stderr.write("Passwords do not match.")
            else:
                try:
                    validate_password(password, user)
                    return password
                except ValidationError as error:
                    for message in error.messages:
                        self.stderr.write(message)
            if attempt < 2:
                self.stderr.write("Try again; the account has not been created.")
        raise CommandError("Password validation failed after 3 attempts. No owner was created.")

    @transaction.atomic
    def bootstrap(self, options):
        organization, _ = Organization.objects.get_or_create(
            pk=1, defaults={"name": options["workspace"]}
        )
        Organization.objects.select_for_update().get(pk=organization.pk)
        if Membership.objects.exists():
            raise CommandError("Workspace is already initialized")
        user = get_user_model()(username=options["username"])
        user.full_clean(exclude=["password"])
        user.set_password(self.read_password(user))
        user.save()
        Membership.objects.create(user=user, organization=organization, role="owner")
