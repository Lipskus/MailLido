import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("maildesk", "0001_initial")]
    operations = [
        migrations.CreateModel(
            name="Edition",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("series", models.UUIDField(db_index=True)),
                ("number", models.PositiveIntegerField()),
                ("kind", models.CharField(max_length=12)),
                ("name", models.CharField(max_length=200)),
                ("language", models.CharField(max_length=8)),
                ("shared", models.BooleanField(default=False)),
                ("withdrawn", models.BooleanField(default=False)),
                ("subject", models.CharField(max_length=200, blank=True)),
                ("text", models.TextField(blank=True)),
                ("size", models.PositiveIntegerField(default=0)),
                ("payload", models.BinaryField(null=True)),
                ("created", models.DateTimeField(auto_now_add=True)),
                (
                    "organization",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, to="accounts.organization"
                    ),
                ),
                (
                    "author",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to=settings.AUTH_USER_MODEL
                    ),
                ),
            ],
            options={
                "constraints": [
                    models.UniqueConstraint(
                        fields=["series", "number"], name="maildesk_edition_number"
                    )
                ]
            },
        ),
        migrations.CreateModel(
            name="Enclosure",
            fields=[
                (
                    "attachment",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        primary_key=True,
                        serialize=False,
                        to="conversations.attachment",
                    ),
                ),
                (
                    "edition",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to="maildesk.edition"
                    ),
                ),
            ],
        ),
    ]
