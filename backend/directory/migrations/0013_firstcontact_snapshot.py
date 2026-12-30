from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("directory", "0012_affiliationchange")]

    operations = [
        migrations.AddField(
            model_name="firstcontact",
            name="snapshot",
            field=models.CharField(blank=True, editable=False, max_length=64),
        )
    ]
