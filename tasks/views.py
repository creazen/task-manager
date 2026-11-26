from rest_framework import generics, filters, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes

from django.db.models import Count, Q
from django_filters.rest_framework import DjangoFilterBackend

from .models import Task
from .serializers import TaskSerializer
from .filters import TaskFilter

from core.pagination import TaskPagination
from noti.noti_service import create_notification


class TaskListAPIView(generics.ListAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = TaskPagination

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_class = TaskFilter

    search_fields = [
        "title",
        "description",
    ]

    ordering_fields = [
        "created_at",
        "updated_at",
        "due_date",
        "priority",
        "status",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        return Task.objects.filter(owner=self.request.user)


class TaskDetailAPIView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TaskSerializer

    def get_queryset(self):
        return Task.objects.filter(owner=self.request.user)


class TaskCreateAPIView(generics.CreateAPIView):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        task = serializer.save(owner=self.request.user)

        create_notification(
            user=self.request.user,
            title="Task Created",
            message=f"Task '{task.title}' was created successfully.",
            task=task,
            notification_type="task_created",
        )


class TaskUpdateAPIView(generics.UpdateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(owner=self.request.user)

    def perform_update(self, serializer):
        task = serializer.save()

        create_notification(
            user=self.request.user,
            title="Task Updated",
            message=f"Task '{task.title}' was updated successfully.",
            task=task,
            notification_type="task_updated",
        )


class TaskDeleteAPIView(generics.DestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(owner=self.request.user)

    def perform_destroy(self, instance):
        task_title = instance.title

        create_notification(
            user=self.request.user,
            title="Task Deleted",
            message=f"Task '{task_title}' was deleted successfully.",
            task=None,
            notification_type="task_deleted",
        )

        instance.delete()


class TaskStatisticsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tasks = Task.objects.filter(owner=request.user)

        total = tasks.count()
        pending = tasks.filter(status="PENDING").count()
        in_progress = tasks.filter(status="IN_PROGRESS").count()
        completed = tasks.filter(status="COMPLETED").count()

        return Response({
            "total": total,
            "pending": pending,
            "in_progress": in_progress,
            "completed": completed,
        })


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_task_status(request, pk):
    try:
        task = Task.objects.get(
            id=pk,
            owner=request.user,
        )
    except Task.DoesNotExist:
        return Response(
            {"error": "Task not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    new_status = request.data.get("status")
    allowed_status = [
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
    ]

    if new_status not in allowed_status:
        return Response(
            {"error": "Invalid status."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    old_status = task.status

    task.status = new_status
    task.save(update_fields=["status"])

    if old_status != new_status:
        create_notification(
            user=request.user,
            title="Task Status Changed",
            message=(
                f"Task '{task.title}' status changed "
                f"from {old_status} to {new_status}."
            ),
            task=task,
            notification_type="task_status_changed",
        )

    return Response(
        {
            "message": "Status updated successfully.",
            "status": task.status,
        },
        status=status.HTTP_200_OK,
    )