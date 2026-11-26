from django.urls import path

from .views import (
    NotificationsListAPIView,
    NotificationReadAPIView,
)


urlpatterns = [

    path(
        "",
        NotificationsListAPIView.as_view(),
        name="notifications-list"
    ),

    path(
        "<int:pk>/read/",
        NotificationReadAPIView.as_view(),
        name="notification-read"
    ),

    

]