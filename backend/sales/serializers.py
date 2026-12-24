from rest_framework import serializers


class OpportunityOutput(serializers.Serializer):
    id = serializers.UUIDField()
    title = serializers.CharField()
    contact_id = serializers.UUIDField()
    owner_id = serializers.IntegerField()
    source_thread_id = serializers.UUIDField(allow_null=True)
    stage = serializers.CharField()
    value = serializers.DecimalField(max_digits=14, decimal_places=2)
    currency = serializers.CharField()
    expected_close = serializers.DateField(allow_null=True)
    lost_reason = serializers.CharField()
    revision = serializers.IntegerField()
    contact_name = serializers.CharField(required=False)
    owner_name = serializers.CharField(required=False)
    company = serializers.CharField(required=False)
    created_at = serializers.DateTimeField(required=False)
    next_tasks = serializers.ListField(child=serializers.DictField(), required=False)
    history = serializers.ListField(child=serializers.DictField(), required=False)


class OpportunityPage(serializers.Serializer):
    count = serializers.IntegerField()
    results = OpportunityOutput(many=True)


class TaskOutput(serializers.Serializer):
    id = serializers.UUIDField()
    title = serializers.CharField()
    owner_id = serializers.IntegerField()
    contact_id = serializers.UUIDField(allow_null=True)
    opportunity_id = serializers.UUIDField(allow_null=True)
    thread_id = serializers.UUIDField(allow_null=True)
    due_at = serializers.DateTimeField()
    duration_minutes = serializers.IntegerField()
    location = serializers.CharField(allow_blank=True)
    completed_at = serializers.DateTimeField(allow_null=True)
    revision = serializers.IntegerField()


class TaskPage(serializers.Serializer):
    count = serializers.IntegerField()
    results = TaskOutput(many=True)


class Assignee(serializers.Serializer):
    user_id = serializers.IntegerField()
    user__username = serializers.CharField()


class Assignees(serializers.Serializer):
    results = Assignee(many=True)


class TodayOutput(serializers.Serializer):
    changes = serializers.ListField(child=serializers.DictField())
    due_count = serializers.IntegerField()
    tasks = TaskOutput(many=True)
    running_count = serializers.IntegerField()
    recent = serializers.ListField(child=serializers.DictField())
    campaign_rows = serializers.ListField(child=serializers.DictField())
    unanswered_count = serializers.IntegerField()
    unanswered = serializers.ListField(child=serializers.DictField())
    mailbox_attention_count = serializers.IntegerField()
    send_attention_count = serializers.IntegerField()
    window = serializers.CharField()


class ReportDay(serializers.Serializer):
    day = serializers.DateField()
    attempts = serializers.IntegerField()
    accepted = serializers.IntegerField()
    replied = serializers.IntegerField()


class ReportOutput(serializers.Serializer):
    daily = ReportDay(many=True)
    start = serializers.DateField()
    end = serializers.DateField()
    timezone = serializers.CharField()
    cohort = serializers.CharField()
    attempts = serializers.IntegerField()
    accepted = serializers.IntegerField()
    rejected = serializers.IntegerField()
    failed = serializers.IntegerField()
    unknown = serializers.IntegerField()
    submitting = serializers.IntegerField()
    replied_intents = serializers.IntegerField()
    bounced_intents = serializers.IntegerField()
    reply_rate = serializers.FloatField(allow_null=True)
    reply_denominator = serializers.CharField()
    currently_unsubscribed_contacts = serializers.IntegerField()
    unsubscribe_window = serializers.CharField()
    delivered = serializers.IntegerField(allow_null=True)
    delivery_evidence = serializers.CharField()
    tracking = serializers.CharField()
    tracking_health = serializers.CharField()
    tracked_intents = serializers.IntegerField()
    opens = serializers.IntegerField(allow_null=True)
    clicks = serializers.IntegerField(allow_null=True)
    recent_events = serializers.ListField(child=serializers.DictField())
    campaigns = serializers.ListField(child=serializers.DictField())
    mailboxes = serializers.ListField(child=serializers.DictField())
    pipeline_scope = serializers.CharField()
    pipeline = serializers.ListField(child=serializers.DictField())
