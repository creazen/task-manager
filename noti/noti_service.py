from .models import Notification


def create_notification(
    user,
    title,
    message,
    task=None,
    notification_type=Notification.NotificationType.TASK_CREATED,
    reminder_at=None,
):
    return Notification.objects.create(
        user=user,
        task=task,
        title=title,
        message=message,
        notification_type=notification_type,
        reminder_at=reminder_at,
    )