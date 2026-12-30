from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("directory", "0003_audience_and_attributes"),
    ]

    operations = [
        migrations.AddField(
            model_name="person",
            name="phone",
            field=models.CharField(blank=True, max_length=40),
        ),
    ]
