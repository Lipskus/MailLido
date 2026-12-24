from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import Membership, Organization


class Command(BaseCommand):
    help = "Assign an existing active user as first workspace owner; no password arguments."

    def add_arguments(self, parser):
        parser.add_argument("username")
        parser.add_argument("--name", default="MailLido")

    @transaction.atomic
    def handle(self, *args, **options):
        try:
            user = get_user_model().objects.get(username=options["username"], is_active=True)
        except get_user_model().DoesNotExist as exc:
            raise CommandError("Create an active user first") from exc
        organization, _ = Organization.objects.get_or_create(
            pk=1, defaults={"name": options["name"]}
        )
        Organization.objects.select_for_update().get(pk=organization.pk)
        if Membership.objects.exists():
            raise CommandError("Workspace already initialized; no ownership changes performed")
        Membership.objects.create(user=user, organization=organization, role=Membership.Role.OWNER)
        self.stdout.write(self.style.SUCCESS("Workspace initialized"))
