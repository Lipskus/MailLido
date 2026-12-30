"""Short-lived search references in the authenticated CRM session."""

import time
import uuid

from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.response import Response

from accounts.permissions import membership_for

from .serializers import LANGUAGES, ContactOutput
from .services import describe
from .views import filtered


class ContactSearchInput(serializers.Serializer):
    phrase = serializers.CharField(required=False, max_length=254)
    reference = serializers.UUIDField(required=False)
    company = serializers.UUIDField(required=False)
    language = serializers.ChoiceField(choices=LANGUAGES, allow_blank=True, default="")
    offset = serializers.IntegerField(min_value=0, max_value=2**31 - 1, default=0)


class ContactSearchPage(serializers.Serializer):
    reference = serializers.UUIDField()
    phrase = serializers.CharField()
    results = ContactOutput(many=True)
    count = serializers.IntegerField()


@extend_schema(request=ContactSearchInput, responses=ContactSearchPage)
@api_view(["POST"])
def search(request):
    member = membership_for(request.user)
    form = ContactSearchInput(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    if request.query_params or set(request.data) - set(form.fields):
        raise ValidationError("Unexpected filter")
    if ("phrase" in data) == ("reference" in data):
        raise ValidationError("Choose a phrase or a reference")
    now = int(time.time())
    scope = [member.pk, member.role, member.security_version]
    recent = {
        key: item
        for key, item in request.session.get("contact_queries", {}).items()
        if item["expires"] > now and item["scope"] == scope
    }
    company = str(data.get("company", ""))
    if "reference" in data:
        key = str(data["reference"])
        if key not in recent or recent[key].get("company", "") != company:
            raise NotFound()
        phrase = recent[key]["phrase"]
    else:
        key = str(uuid.uuid4())
        phrase = data["phrase"]
        if not isinstance(request.data["phrase"], str):
            raise ValidationError("Expected text")
        recent[key] = {
            "phrase": phrase,
            "scope": scope,
            "expires": now + 900,
            "company": company,
        }
        request.session["contact_queries"] = dict(list(recent.items())[-8:])
    offset = data["offset"]
    query = filtered(request, phrase=phrase)
    if company:
        query = query.filter(company_record_id=company)
    if data["language"]:
        query = query.filter(language=data["language"])
    response = Response(
        {
            "reference": key,
            "phrase": phrase,
            "count": query.count(),
            "results": [describe(contact) for contact in query[offset : offset + 100]],
        }
    )
    response["Cache-Control"] = "private, no-store"
    return response
