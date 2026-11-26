from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):

    task_id = serializers.IntegerField(
        source="task.id",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = Notification

        fields = [
            "id",
            "title",
            "message",
            "notification_type",
            "is_read",
            "created_at",
            "task_id",
            "reminder_at",
        ]

        read_only_fields = fields