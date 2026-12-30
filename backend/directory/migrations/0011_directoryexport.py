import uuid

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0001_initial"),
        ("directory", "0010_ownershipoffer"),
    ]

    operations = [
        migrations.CreateModel(
            name="DirectoryExport",
            fields=[
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4, editable=False, primary_key=True, serialize=False
                    ),
                ),
                ("security_version", models.PositiveIntegerField()),
                ("selection", models.JSONField()),
                ("fingerprint", models.CharField(blank=True, max_length=64)),
                ("state", models.CharField(default="scheduled", max_length=16)),
                ("expires_at", models.DateTimeField()),
                (
                    "membership",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, to="accounts.membership"
                    ),
                ),
            ],
        ),
    ]
