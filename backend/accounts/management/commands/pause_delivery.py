from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import AuditEvent
from campaigns.models import Campaign, DeliveryControl


class Command(BaseCommand):
    help = "Persistently pause all submission and running campaigns before recovery/maintenance."

    @transaction.atomic
    def handle(self, *args, **options):
        DeliveryControl.objects.update_or_create(pk=1, defaults={"paused": True})
        count = Campaign.objects.filter(state="running").update(state="paused")
        AuditEvent.objects.create(action="delivery.operator_paused")
        self.stdout.write(
            f"Delivery paused; {count} campaigns paused. Drain workers before backup."
        )
