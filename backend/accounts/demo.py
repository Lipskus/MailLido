"""Explicit, inert sample data for an empty development installation."""

import uuid
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from campaigns.models import Campaign, DeliveryControl
from contacts.models import Company, Contact, CustomField, OutboundBlock, RecipientIdentity
from conversations.models import Message, Thread
from mailboxes.access import grant_access
from mailboxes.models import Mailbox
from sales.models import Opportunity, Task

from .models import DemoDataset, Organization
from .permissions import membership_for
from .security import audit, cipher, require_recent


def available():
    return settings.ENVIRONMENT == "development" and not settings.CORE_SENDING_ENABLED


def populated():
    return any(
        model.objects.exists()
        for model in (Contact, Company, CustomField, Mailbox, Campaign, Opportunity, Task)
    )


class DemoStatus(serializers.Serializer):
    active = serializers.BooleanField()
    available = serializers.BooleanField()
    empty = serializers.BooleanField()


class DemoInput(serializers.Serializer):
    confirm = serializers.BooleanField()


def status():
    return {
        "active": DemoDataset.objects.exists(),
        "available": available(),
        "empty": not populated(),
    }


@transaction.atomic
def seed(user):
    member = membership_for(user)
    if member.role != "owner" or not available():
        raise PermissionDenied("Demo requires an owner, development mode and disabled sending")
    Organization.objects.select_for_update().get(pk=member.organization_id)
    if DemoDataset.objects.exists():
        return
    if populated():
        raise ValidationError("Demo can only be added to an empty workspace")
    now = timezone.now()
    box = Mailbox.objects.create(
        organization=member.organization,
        name="Demo · MailLido",
        email="hello@maillido.example.test",
        active=False,
        configuration_ciphertext=cipher().encrypt(b'{"smtp": {}, "imap": {}}').decode(),
    )
    grant_access(user, box, user, can_send=True)
    companies = [
        Company.objects.create(
            name=f"Demo · {name}",
            name_key=f"demo-{i}",
            website=f"https://company-{i}.example.test",
            industry="Demo",
            notes="Synthetic demonstration data.",
        )
        for i, name in enumerate(
            ["Northline", "Baltic Labs", "Helio Studio", "Vertex", "CloudFrame"]
        )
    ]
    names = [
        "Anna Nowak",
        "Michael Weber",
        "Sophie Keller",
        "Luca Rossi",
        "Emma Martin",
        "Jan Kowalski",
        "Marie Laurent",
        "Alex Morgan",
        "Deniz Kaya",
        "Eva Novak",
        "Paul Meyer",
        "Olivia Brown",
    ]
    subjects = [
        "Współpraca w regionie DACH",
        "Oferta dla zespołu",
        "Kolejne kroki po prezentacji",
        "Integracja i terminy",
        "Pytania dotyczące wdrożenia",
        "Podsumowanie spotkania",
    ]
    CustomField.objects.create(key="sector", label="Branża", kind="text")
    CustomField.objects.create(key="team_size", label="Wielkość firmy", kind="number")
    contacts = []
    for i, name in enumerate(names):
        identity = RecipientIdentity.objects.create(email=f"contact-{i + 1}@maillido.example.test")
        company = companies[i % len(companies)]
        contact = Contact.objects.create(
            identity=identity,
            name=name,
            custom={
                "sector": ["IT", "Handel", "Usługi"][i % 3],
                **({"team_size": (i + 1) * 15} if i % 2 == 0 else {}),
            },
            company=company.name,
            company_record=company,
            language=["pl", "en", "de"][i % 3],
            tags=["Demo", ["Partnerzy", "Klienci", "Nowe kontakty"][i % 3]],
        )
        contacts.append(contact)
        OutboundBlock.objects.create(
            identity=identity, note="Demo recipient — no real delivery", updated_by=user
        )
        if i < 6:
            thread = Thread.objects.create(
                mailbox=box, subject=f"Demo · {subjects[i]}", contact=contact, assignee=user
            )
            Message.objects.create(
                thread=thread,
                mailbox=box,
                direction="inbound",
                sender=identity.email,
                recipients=[box.email],
                to_recipients=[box.email],
                raw_digest=f"demo-message-{i}",
                text=f"Dzień dobry,\n\ndziękujemy za prezentację. Chcielibyśmy omówić kolejne kroki i ustalić dogodny termin spotkania.\n\nPozdrawiam,\n{name}\n\n[Wiadomość demonstracyjna — nie została pobrana z prawdziwej skrzynki.]",
                received_at=now - timedelta(minutes=i * 37),
            )
        if i < 8:
            deal = Opportunity.objects.create(
                request_key=uuid.uuid4(),
                request_digest="demo",
                created_by=user,
                contact=contact,
                owner=user,
                title=f"Demo · {company.name.removeprefix('Demo · ')} — wdrożenie {i + 1}",
                stage=["new", "qualified", "proposal", "negotiation", "won", "lost"][i % 6],
                value=1200 + i * 750,
                currency="EUR",
                expected_close=(now + timedelta(days=7 + i)).date(),
            )
            Task.objects.create(
                request_key=uuid.uuid4(),
                request_digest="demo",
                created_by=user,
                owner=user,
                contact=contact,
                opportunity=deal,
                title=f"Demo · {['Przygotuj ofertę', 'Zaplanuj spotkanie', 'Uzupełnij kontakt'][i % 3]} — {name}",
                due_at=now + timedelta(hours=i * 3 - 3),
                duration_minutes=30 if i == 1 else 0,
                location="Demo, sala A; Szczecin" if i == 1 else "",
            )
    for i, name in enumerate(["Partnerzy DACH", "Nowe kontakty PL", "Spotkania EN"]):
        campaign = Campaign.objects.create(
            name=f"Demo · {name}",
            mailbox=box,
            created_by=user,
            purpose="correspondence",
            state="draft",
            variants={
                code: {
                    "subject": "Demo · Zaproszenie do rozmowy",
                    "text": "Przykładowa treść wiadomości. Ten szkic nie jest wysyłany.",
                }
                for code in ["pl", "en", "de"]
            },
        )
        campaign.audience.set(contacts[i * 4 : (i + 1) * 4])
    DeliveryControl.objects.update_or_create(pk=1, defaults={"paused": True})
    DemoDataset.objects.create(created_by=user)
    audit(user, "demo.created")


@extend_schema(methods=["GET"], responses=DemoStatus)
@extend_schema(methods=["POST"], request=DemoInput, responses=DemoStatus)
@api_view(["GET", "POST"])
def dataset(request):
    membership_for(request.user)
    if request.method == "POST":
        require_recent(request)
        serializer = DemoInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not serializer.validated_data["confirm"]:
            raise ValidationError("Explicit confirmation required")
        seed(request.user)
    return Response(status())
