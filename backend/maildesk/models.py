from django.conf import settings
from django.db import models


class Binding(models.Model):
    """Company/deal context never changes the recipient of a reply."""

    thread = models.OneToOneField(
        "conversations.Thread", on_delete=models.CASCADE, primary_key=True
    )
    company = models.ForeignKey("contacts.Company", null=True, on_delete=models.CASCADE)
    deal = models.ForeignKey("sales.Opportunity", null=True, on_delete=models.CASCADE)


class Flag(models.Model):
    thread = models.ForeignKey("conversations.Thread", on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    starred = models.BooleanField(default=False)
    read_message = models.UUIDField(null=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["thread", "user"], name="maildesk_thread_user")
        ]
