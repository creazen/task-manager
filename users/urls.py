from django.urls import path

from . import views
urlpatterns = [
    path("register/", views.RegisterAPIView.as_view(), name="register"),

    path("settings/",views.UserSettingsAPIView.as_view(),name="user-settings"),

    path("change-password/",views.ChangePasswordAPIView.as_view(),name="change-password"),

    path("forgot-password/",views.ForgotPasswordAPIView.as_view(),name="forgot-password-api"),

    

]