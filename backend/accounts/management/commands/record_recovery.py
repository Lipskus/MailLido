"""Record completed core operations without accepting user-supplied metadata."""

from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import ServiceHeartbeat


class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument("operation", choices=["backup", "restore", "offsite"])

    def handle(self, *args, **options):
        ServiceHeartbeat.objects.update_or_create(
            component="recovery-" + options["operation"], defaults={"checked_at": timezone.now()}
        )
