from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from campaigns.link_scope import link_inventory, recipient_origin


class Command(BaseCommand):
    help = "Check retained recipient links before changing the public origin. Read only."

    def add_arguments(self, parser):
        parser.add_argument("--origin", default=settings.PUBLIC_RECIPIENT_ORIGIN)

    def handle(self, *args, **options):
        origin = recipient_origin(options["origin"])
        if not origin:
            raise CommandError("Expected a public HTTPS origin without a path")
        result = link_inventory(origin)
        self.stdout.write(f"active={result['active']} require_review={result['require_review']}")
        if result["require_review"]:
            until = result["retain_until"].isoformat()
            raise CommandError(f"Retain old link handling until at least {until}")
