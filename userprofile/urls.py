from django.urls import path
from .views import ProfileView,UpdateProfileView,ChangePasswordView

urlpatterns = [
    path("",ProfileView.as_view(),name="profile"),
    path("update/",UpdateProfileView.as_view(),name="update-profile"),
    path("change-password/",ChangePasswordView.as_view(),name="change-password"),
]