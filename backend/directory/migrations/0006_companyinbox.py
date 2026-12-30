import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("contacts", "0009_segment_manual_segment_members"),
        ("directory", "0005_firstcontact"),
    ]

    operations = [
        migrations.CreateModel(
            name="CompanyInbox",
            fields=[
                (
                    "identity",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.PROTECT,
                        primary_key=True,
                        serialize=False,
                        to="contacts.recipientidentity",
                    ),
                ),
                (
                    "company",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="inboxes",
                        to="contacts.company",
                    ),
                ),
            ],
        ),
    ]
