import math

from rest_framework import serializers

from .models import CustomField

LANGUAGES = [
    "pl",
    "en",
    "de",
    "tr",
    "ru",
    "lt",
    "lv",
    "it",
    "fr",
    "es",
    "uk",
    "nl",
    "cs",
    "sk",
    "pt",
]


class ContactInput(serializers.Serializer):
    email = serializers.EmailField()
    name = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")
    company = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")
    language = serializers.ChoiceField(choices=LANGUAGES, default="en")
    tags = serializers.ListField(
        child=serializers.CharField(max_length=40), max_length=30, default=list
    )
    custom = serializers.DictField(default=dict)
    state = serializers.ChoiceField(choices=["active", "archived", "trash"], default="active")

    def validate_email(self, value):
        return value.strip().casefold()

    def validate_custom(self, value):
        if len(value) > 50:
            raise serializers.ValidationError("Too many fields")
        definitions = {field.key: field for field in CustomField.objects.all()}
        for key, item in value.items():
            definition = definitions.get(key)
            kind = definition.kind if definition else None
            valid = (
                (kind == "text" and isinstance(item, str) and len(item) <= 2000)
                or (
                    kind == "number"
                    and type(item) in {int, float}
                    and abs(item) <= 1e15
                    and math.isfinite(item)
                )
                or (kind == "choice" and isinstance(item, str) and item in definition.options)
                or (kind == "boolean" and type(item) is bool)
            )
            if not valid:
                raise serializers.ValidationError("Unknown field or incompatible value")
        return value


class ContactEdit(ContactInput):
    revision = serializers.IntegerField(min_value=1, required=False)


class Restriction(serializers.Serializer):
    scope = serializers.CharField()
    source = serializers.CharField()
    at = serializers.DateTimeField()


class ContactOutput(serializers.Serializer):
    restrictions = Restriction(many=True, required=False)
    id = serializers.UUIDField()
    email = serializers.EmailField()
    name = serializers.CharField()
    company = serializers.CharField()
    language = serializers.CharField()
    tags = serializers.ListField(child=serializers.CharField())
    custom = serializers.DictField()
    state = serializers.CharField()
    suppressed = serializers.BooleanField()
    outbound_blocked = serializers.BooleanField()
    company_id = serializers.UUIDField(allow_null=True)
    revision = serializers.IntegerField()


class ImportInput(serializers.Serializer):
    csv = serializers.CharField(max_length=500000, trim_whitespace=False)
    mapping = serializers.DictField(
        child=serializers.CharField(max_length=160), required=False, default=dict
    )
    duplicate_policy = serializers.ChoiceField(choices=["skip", "update", "merge"], default="skip")
    request_key = serializers.UUIDField(required=False)


class CustomFieldInput(serializers.Serializer):
    usage_count = serializers.IntegerField(read_only=True, required=False)
    key = serializers.SlugField(max_length=40)
    label = serializers.CharField(max_length=80)
    kind = serializers.ChoiceField(choices=["text", "number", "boolean", "choice"])
    revision = serializers.IntegerField(min_value=1, required=False)
    options = serializers.ListField(
        child=serializers.CharField(max_length=80), max_length=50, default=list
    )

    def validate(self, attrs):
        options = attrs["options"]
        if bool(options) != (attrs["kind"] == "choice") or len(
            set(v.casefold() for v in options)
        ) != len(options):
            raise serializers.ValidationError("Provide unique choices for choice fields only")
        return attrs
