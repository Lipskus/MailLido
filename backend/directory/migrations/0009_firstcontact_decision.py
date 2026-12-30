from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("directory", "0008_mailboxreadkey"),
    ]

    operations = [
        migrations.AddField(
            model_name="firstcontact",
            name="decision",
            field=models.JSONField(default=dict, editable=False),
        ),
    ]
