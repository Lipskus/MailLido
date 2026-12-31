import uuid

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("accounts", "0007_organization_language")]

    operations = [
        migrations.CreateModel(
            name="OwnershipRequest",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True)),
                ("owner_version", models.PositiveIntegerField()),
                ("successor_version", models.PositiveIntegerField()),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("state", models.CharField(default="pending", max_length=16)),
                *[
                    (
                        name,
                        models.ForeignKey(
                            on_delete=django.db.models.deletion.PROTECT,
                            related_name="+",
                            to="accounts.membership",
                        ),
                    )
                    for name in ("owner", "successor")
                ],
            ],
            options={
                "constraints": [
                    models.UniqueConstraint(
                        fields=["owner"],
                        condition=models.Q(state="pending"),
                        name="one_pending_handover",
                    )
                ]
            },
        )
    ]
