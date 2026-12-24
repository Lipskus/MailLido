from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from rest_framework import serializers

from contacts.serializers import LANGUAGES

from .html import clean


class CampaignInput(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    mailbox_id = serializers.UUIDField()
    purpose = serializers.ChoiceField(choices=["marketing", "correspondence"])
    tracking_enabled = serializers.BooleanField(default=False)
    language_mode = serializers.ChoiceField(choices=["fixed", "contact"], default="contact")
    fixed_language = serializers.ChoiceField(choices=LANGUAGES, default="en")
    fallback_language = serializers.ChoiceField(choices=["", *LANGUAGES], default="")
    variants = serializers.DictField()
    steps = serializers.ListField(child=serializers.DictField(), max_length=5, default=list)
    contact_ids = serializers.ListField(child=serializers.UUIDField(), min_length=1, max_length=200)
    timezone = serializers.CharField(max_length=64, default="Europe/Warsaw")
    window_start = serializers.IntegerField(min_value=0, max_value=23, default=9)
    window_end = serializers.IntegerField(min_value=1, max_value=24, default=17)
    daily_limit = serializers.IntegerField(min_value=1, max_value=500, default=20)

    def validate_timezone(self, value):
        try:
            ZoneInfo(value)
        except (ValueError, ZoneInfoNotFoundError):
            raise serializers.ValidationError("Unknown timezone") from None
        return value

    def validate_variants(self, value):
        if not value or len(value) > len(LANGUAGES):
            raise serializers.ValidationError("At least one language variant is required")
        for language, content in value.items():
            if (
                language not in LANGUAGES
                or not isinstance(content, dict)
                or not {"subject", "text"} <= set(content) <= {"subject", "text", "html"}
            ):
                raise serializers.ValidationError("Each language requires subject and text")
            if (
                not isinstance(content["subject"], str)
                or not 1 <= len(content["subject"]) <= 200
                or "\r" in content["subject"]
                or "\n" in content["subject"]
            ):
                raise serializers.ValidationError("Invalid subject")
            if not isinstance(content["text"], str) or not 1 <= len(content["text"]) <= 50000:
                raise serializers.ValidationError("Invalid message text")
            if "html" in content:
                if not isinstance(content["html"], str) or len(content["html"]) > 100000:
                    raise serializers.ValidationError("Invalid HTML content")
                content["html"] = clean(content["html"])
        return value

    def validate_steps(self, value):
        for step in value:
            if (
                set(step) != {"delay_days", "variants"}
                or type(step["delay_days"]) is not int
                or not 1 <= step["delay_days"] <= 30
            ):
                raise serializers.ValidationError(
                    "Each follow-up requires 1–30 days and language variants"
                )
            step["variants"] = self.validate_variants(step["variants"])
        return value

    def validate(self, data):
        if data.get("tracking_enabled") and data["purpose"] != "marketing":
            raise serializers.ValidationError(
                "Tracking is only available for explicit marketing campaigns"
            )
        if data["window_start"] >= data["window_end"]:
            raise serializers.ValidationError("Sending window must end after it starts")
        if len(set(data["contact_ids"])) != len(data["contact_ids"]):
            raise serializers.ValidationError("Audience contains duplicates")
        return data


class CampaignOutput(serializers.Serializer):
    mailbox_name = serializers.CharField()
    languages = serializers.ListField(child=serializers.CharField())
    creator = serializers.CharField()
    id = serializers.UUIDField()
    name = serializers.CharField()
    purpose = serializers.CharField()
    state = serializers.CharField()
    audience_count = serializers.IntegerField()
    statuses = serializers.DictField()


class CampaignPage(serializers.Serializer):
    count = serializers.IntegerField()
    results = CampaignOutput(many=True)
