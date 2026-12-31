import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("directory", "0016_call_outcome"),
        ("accounts", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="AccountPreferences",
            fields=[
                (
                    "membership",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        primary_key=True,
                        serialize=False,
                        to="accounts.membership",
                    ),
                ),
                ("revision", models.PositiveIntegerField(default=1)),
                ("options", models.JSONField(default=dict)),
            ],
        )
    ]
