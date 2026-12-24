from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from accounts.models import LoginSession, Membership, MFADevice, Organization, RecoveryCode


class Command(BaseCommand):
    help = "Create a synthetic account only in the local development settings."

    def add_arguments(self, parser):
        parser.add_argument("--empty", action="store_true")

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

        if options["empty"]:
            return

        from accounts.security import cipher
        from contacts.models import Contact, RecipientIdentity
        from conversations.models import ComposerDraft, RemoteMessage, Thread, Tombstone
        from conversations.services import ingest
        from mailboxes.access import grant_access
        from mailboxes.models import Mailbox
        from sales.models import Activity, Task

        mailbox, _ = Mailbox.objects.update_or_create(
            pk="00000000-0000-4000-8000-000000000001",
            defaults={
                "organization": organization,
                "name": "Browser inbox fixture",
                "email": "browser-inbox@example.test",
                "active": False,
                "configuration_ciphertext": cipher().encrypt(b'{"smtp": {}, "imap": {}}').decode(),
            },
        )
        grant_access(user, mailbox, user, can_send=True)
        ComposerDraft.objects.filter(author=user, mailbox=mailbox).delete()
        Activity.objects.filter(task__thread__mailbox=mailbox).delete()
        Task.objects.filter(thread__mailbox=mailbox).delete()
        Thread.objects.filter(mailbox=mailbox).delete()
        RemoteMessage.objects.filter(mailbox=mailbox).delete()
        Tombstone.objects.filter(mailbox=mailbox).delete()
        identity, _ = RecipientIdentity.objects.get_or_create(email="fixture@example.test")
        Contact.objects.get_or_create(identity=identity, defaults={"name": "Browser inbox contact"})
        ingest(
            mailbox.pk,
            "INBOX",
            1,
            1,
            b"From: fixture@example.test\r\nTo: browser-inbox@example.test, team-reply@example.test\r\nCc: copied@example.test\r\nSubject: Browser inbox fixture message\r\nMessage-ID: <browser-fixture@example.test>\r\n\r\nSynthetic browser message.\r\n",
        )
