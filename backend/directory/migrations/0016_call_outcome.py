import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("directory", "0015_list_confirmation"),
        ("sales", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="CallOutcome",
            fields=[
                (
                    "task",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.PROTECT,
                        primary_key=True,
                        serialize=False,
                        to="sales.task",
                    ),
                ),
                ("state", models.CharField(max_length=12)),
                ("note", models.CharField(max_length=500)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
        )
    ]
