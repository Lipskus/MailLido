from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from rest_framework import serializers


class WorkspaceSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    timezone = serializers.CharField(max_length=64, required=False)
    currency = serializers.ChoiceField(
        choices=[
            "EUR",
            "PLN",
            "USD",
            "GBP",
            "CHF",
            "CZK",
            "SEK",
            "NOK",
            "DKK",
            "CAD",
            "AUD",
            "JPY",
        ],
        required=False,
    )

    def validate_timezone(self, value):
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise serializers.ValidationError("Use a valid IANA timezone") from None
        return value


class SessionSerializer(serializers.Serializer):
    can_export = serializers.BooleanField()
    mfa_enrolled = serializers.BooleanField()
    username = serializers.CharField()
    role = serializers.CharField()
    workspace = serializers.CharField()


class PendingSessionSerializer(serializers.Serializer):
    mfa_required = serializers.BooleanField()
    mfa_enrolled = serializers.BooleanField()
