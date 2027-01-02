from datetime import timedelta

from django.db.models import Exists, OuterRef, Q, Subquery
from django.db.models.functions import Substr
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from contacts.models import Company, Contact
from conversations.models import Attachment, Message
from sales.models import Opportunity

from .models import Binding, Flag


def latest():
    return Message.objects.filter(thread_id=OuterRef("pk")).order_by("-received_at", "-id")


def listing(request, threads, start, describe):
    params = request.query_params
    mode = params.get("desk")
    if mode not in {"active", "archived", "trash", "unlinked"}:
        raise ValidationError("Invalid folder")
    active = threads.filter(state="active")
    unlinked = active.filter(contact_id=None, binding__isnull=True)
    inbox = active.count()
    missing = unlinked.count()
    threads = unlinked if mode == "unlinked" else threads.filter(state=mode)
    days = params.get("days")
    if days in {"7", "30"}:
        threads = threads.filter(updated_at__gte=timezone.now() - timedelta(days=int(days)))
    if params.get("starred") == "1":
        threads = threads.filter(flag__user=request.user, flag__starred=True)
    if params.get("files") == "1":
        attached = Attachment.objects.filter(message__thread_id=OuterRef("pk"))
        threads = threads.filter(Exists(attached))
    messages = latest()
    threads = threads.annotate(
        last_id=Subquery(messages.values("id")[:1]),
        last_sender=Subquery(messages.values("sender")[:1]),
        last_text=Subquery(messages.annotate(brief=Substr("text", 1, 150)).values("brief")[:1]),
        last_time=Subquery(messages.values("received_at")[:1]),
    )
    if params.get("unread") == "1":
        read = Flag.objects.filter(
            thread_id=OuterRef("pk"), user=request.user, read_message=OuterRef("last_id")
        )
        threads = threads.exclude(Exists(read))
    rows = list(
        threads.select_related("contact", "binding__company", "binding__deal").order_by(
            "-updated_at", "-id"
        )[start : start + 12]
    )
    flags = {f.thread_id: f for f in Flag.objects.filter(user=request.user, thread__in=rows)}
    results = []
    for row in rows:
        binding = getattr(row, "binding", None)
        flag = flags.get(row.id)
        summary = {
            "name": row.contact.name if row.contact else "",
            "company": row.contact.company if row.contact else "",
            "sender": row.last_sender or "",
            "text": row.last_text or "",
            "time": row.last_time,
            "read": bool(flag and row.last_id and flag.read_message == row.last_id),
            "starred": bool(flag and flag.starred),
        }
        if binding and binding.company_id:
            summary.update(company=binding.company.name, company_id=binding.company_id)
        if binding and binding.deal_id:
            summary.update(deal=binding.deal.title, deal_id=binding.deal_id)
        results.append({**describe(row), "summary": summary})
    return Response(
        {
            "count": threads.count(),
            "active_count": inbox,
            "unlinked_count": missing,
            "results": results,
        }
    )


def search(threads, query):
    return threads.filter(
        Q(subject__icontains=query)
        | Q(contact__name__icontains=query)
        | Q(contact__company__icontains=query)
        | Exists(Message.objects.filter(thread_id=OuterRef("pk"), sender__icontains=query))
    )


def update(request, thread, data):
    """Called under a thread lock after revision and mailbox checks."""
    if set(data) & {"personal_read", "starred"}:
        if set(data) - {"personal_read", "starred"}:
            raise ValidationError("Personal flags must be changed separately")
        flag, _ = Flag.objects.get_or_create(user=request.user, thread=thread)
        if "personal_read" in data:
            message = thread.message_set.order_by("-received_at", "-id").first()
            flag.read_message = message.pk if data["personal_read"] and message else None
        if "starred" in data:
            flag.starred = data["starred"]
        flag.save()
        return True
    targets = {"person_id", "company_id", "deal_id"} & set(data)
    if not targets:
        return False
    if len(data) != 1 or thread.state != "active":
        raise ValidationError("Choose one target for an active conversation")
    if thread.contact_id or Binding.objects.filter(thread=thread).exists():
        raise ValidationError("Conversation already linked")
    key = targets.pop()
    identifier = data.pop(key)
    if key == "person_id":
        thread.contact = get_object_or_404(Contact, pk=identifier, state="active")
    elif key == "company_id":
        company = get_object_or_404(Company, pk=identifier)
        Binding.objects.create(thread=thread, company=company)
    else:
        deal = get_object_or_404(Opportunity, pk=identifier)
        Binding.objects.create(thread=thread, deal=deal)
    return False
