from rest_framework import serializers


class WorkspaceSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=160)


class SessionSerializer(serializers.Serializer):
    can_export = serializers.BooleanField()
    mfa_enrolled = serializers.BooleanField()
    username = serializers.CharField()
    role = serializers.CharField()
    workspace = serializers.CharField()


class PendingSessionSerializer(serializers.Serializer):
    mfa_required = serializers.BooleanField()
    mfa_enrolled = serializers.BooleanField()
