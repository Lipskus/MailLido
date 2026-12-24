from rest_framework import serializers


class ConnectionSerializer(serializers.Serializer):
    host = serializers.RegexField(r"^[A-Za-z0-9][A-Za-z0-9.-]{0,252}$")
    port = serializers.IntegerField(min_value=1, max_value=65535)
    tls = serializers.ChoiceField(choices=["implicit", "starttls"])
    username = serializers.CharField(max_length=320, trim_whitespace=False)
    password = serializers.CharField(max_length=4096, trim_whitespace=False, write_only=True)


class ConfigurationSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    email = serializers.EmailField()
    smtp = ConnectionSerializer()
    imap = ConnectionSerializer()

    def to_internal_value(self, data):
        if not isinstance(data, dict) or set(data) != set(self.fields):
            raise serializers.ValidationError("All configuration fields are required")
        return super().to_internal_value(data)


class MailboxSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    email = serializers.EmailField()
    active = serializers.BooleanField()
    signing_expires = serializers.DateTimeField(allow_null=True)
    signing_status = serializers.CharField()
    configuration_version = serializers.IntegerField()
    tests = serializers.ListField(child=serializers.DictField())
    sync = serializers.ListField(child=serializers.DictField())
