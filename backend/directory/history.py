"""Private history for changes inside the caller's directory transaction."""

from django.http import Http404

from .models import AffiliationChange


def affiliations_of(person):
    return [
        {"company": str(row.company_id), "role": row.role, "primary": row.primary}
        for row in person.affiliations.order_by("company_id")
    ]


def record_affiliations(actor, person, operation, before):
    after = affiliations_of(person)
    if before != after:
        AffiliationChange.objects.create(
            actor=actor,
            person=person,
            revision=person.revision,
            operation=operation,
            before=before,
            after=after,
        )


def affiliation_history(user, identifier):
    from .views import scope

    person = scope(user).filter(pk=identifier).first()
    if not person:
        raise Http404
    return list(
        AffiliationChange.objects.filter(person=person)
        .order_by("revision")
        .values("revision", "operation", "before", "after", "created_at")
    )
