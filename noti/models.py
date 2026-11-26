from django.db import models
from django.conf import settings
from tasks.models import Task


class Notification(models.Model):

    class NotificationType(models.TextChoices):
        TASK_CREATED = "task_created", "Task Created"
        TASK_UPDATED = "task_updated", "Task Updated"
        TASK_DELETED = "task_deleted", "Task Deleted"
        TASK_STATUS_CHANGED = "task_status_changed", "Task Status Changed"
        TASK_REMINDER = "task_reminder", "Task Reminder"
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )

    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="notifications",
    )

    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.TASK_CREATED,
    )

    title = models.CharField(max_length=255)
    message = models.TextField()

    is_read = models.BooleanField(default=False)

    # Used to identify which reminder this notification represents.
    reminder_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "user",
                    "task",
                    "notification_type",
                    "reminder_at",
                ],
                condition=models.Q(
                    notification_type="task_reminder",
                    reminder_at__isnull=False,
                    task__isnull=False,
                ),
                name="unique_task_reminder_notification",
            ),
        ]

    def __str__(self):
        return self.title