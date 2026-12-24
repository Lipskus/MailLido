"""Stop unclaimed messages for any envelope recipient, including Cc/Bcc."""

from django.db import connection
from django.db.models import Q

from .models import SendIntent


def stop_queued(recipient_keys, state):
    """Called in the same transaction as the contact restriction change.

    Never mutate a submission already claimed by a worker. Restoring a contact or
    clearing a block does not requeue these terminal intents.
    """
    if state not in {"cancelled", "blocked"}:
        raise ValueError("Invalid terminal recipient restriction state")
    keys = {str(key) for key in recipient_keys}
    if not keys:
        return 0
    pending = SendIntent.objects.filter(state="queued")
    matching = Q(contact_id__in=keys)
    if connection.vendor == "postgresql":
        for key in sorted(keys):
            matching |= Q(additional_recipient_keys__contains=[key])
        return pending.filter(matching).update(state=state)
    # SQLite development/tests lack JSON containment. Page by immutable UUID so
    # updates cannot shift the next page, and memory is bounded independently of
    # the queue size. Production uses the single PostgreSQL update above.
    changed = pending.filter(matching).update(state=state)
    groups = pending.filter(recipient_count__gt=1).order_by("pk")
    last = None
    while True:
        page = list(
            (groups.filter(pk__gt=last) if last else groups).values_list(
                "pk", "additional_recipient_keys"
            )[:500]
        )
        if not page:
            return changed
        ids = [pk for pk, extra in page if keys.intersection(extra)]
        changed += pending.filter(pk__in=ids).update(state=state)
        last = page[-1][0]
