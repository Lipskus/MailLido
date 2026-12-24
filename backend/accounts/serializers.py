from rest_framework import serializers


class WorkspaceSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=160)


class SessionSerializer(serializers.Serializer):
    username = serializers.CharField()
    role = serializers.CharField()
    workspace = serializers.CharField()
