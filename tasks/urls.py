from django.urls import path

from .views import (
    TaskCreateAPIView,
    TaskDetailAPIView,
    TaskListAPIView,
    TaskUpdateAPIView,
    TaskDeleteAPIView,
    TaskStatisticsAPIView,
    update_task_status
)

urlpatterns = [
    path("", TaskListAPIView.as_view(), name="task-list"),
    path("statistics/",TaskStatisticsAPIView.as_view(),name="task-statistics",),
    path("create/", TaskCreateAPIView.as_view(), name="task-create"),
    path("<int:pk>/", TaskDetailAPIView.as_view(), name="task-detail"),
    path("<int:pk>/update/", TaskUpdateAPIView.as_view(), name="task-update"),
    path("<int:pk>/delete/", TaskDeleteAPIView.as_view(), name="task-delete"),
    path("<int:pk>/status/",update_task_status,name="update-task-status"),
]