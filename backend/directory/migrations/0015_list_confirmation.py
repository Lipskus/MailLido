from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("directory", "0014_contact_review")]

    operations = [
        migrations.AddField(
            model_name="listsubscription",
            name="confirmation",
            field=models.UUIDField(editable=False, null=True, unique=True),
        )
    ]
