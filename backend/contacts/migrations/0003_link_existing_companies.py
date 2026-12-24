from django.db import migrations


def link_companies(apps, schema_editor):
    Contact = apps.get_model("contacts", "Contact")
    Company = apps.get_model("contacts", "Company")
    for contact in Contact.objects.exclude(company="").iterator():
        name = contact.company.strip()
        if not name:
            continue
        company, _ = Company.objects.get_or_create(
            name_key=name.casefold(), defaults={"name": name}
        )
        Contact.objects.filter(pk=contact.pk).update(
            company_record_id=company.pk, company=company.name
        )


class Migration(migrations.Migration):
    dependencies = [("contacts", "0002_company_contact_revision_contact_company_record_and_more")]
    operations = [migrations.RunPython(link_companies, migrations.RunPython.noop)]
