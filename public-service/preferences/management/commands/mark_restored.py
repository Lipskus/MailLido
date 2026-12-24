"""A restored public database must never masquerade as the previous event stream."""

import uuid

from django.core.management.base import BaseCommand
from django.db import transaction

from preferences.models import ProtocolState


class Command(BaseCommand):
    help = "Rotate public generation after restoration; private marketing must reconcile manually."

    @transaction.atomic
    def handle(self, *args, **options):
        state, _ = ProtocolState.objects.select_for_update().get_or_create(pk=1)
        state.generation = uuid.uuid4()
        state.save(update_fields=["generation"])
        self.stdout.write("Restored generation changed; private reconciliation will pause.")
