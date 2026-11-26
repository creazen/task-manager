
from django.contrib import admin
from django.urls import include, path

from django.conf import settings
from django.conf.urls.static import static

from django.contrib.auth import views as auth_views

from core import views as error_views

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [
    # =========================
    # Admin
    # =========================

    path(
        "admin/",
        admin.site.urls,
    ),

    # =========================
    # Authentication API
    # =========================

    path(
        "api/token/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),

    path(
        "api/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),

    # =========================
    # Users API
    # =========================

    path(
        "api/users/",
        include("users.urls"),
    ),

    # =========================
    # Tasks API
    # =========================

    path(
        "api/tasks/",
        include("tasks.urls"),
    ),

    # =========================
    # Profile API
    # =========================

    path(
        "api/profile/",
        include("userprofile.urls"),
    ),

    # =========================
    # Comments API
    # =========================

    path(
        "api/comments/",
        include("comments.urls"),
    ),

    # =========================
    # Notifications API
    # =========================

    path(
        "api/notifications/",
        include("noti.urls"),
    ),

    # =========================
    # Password Reset Confirmation
    # =========================

    path(
        "reset/<uidb64>/<token>/",
        auth_views.PasswordResetConfirmView.as_view(
            template_name="auth/reset_password.html",
        ),
        name="password_reset_confirm",
    ),

    path(
        "reset/done/",
        auth_views.PasswordResetCompleteView.as_view(
            template_name="auth/reset_done.html",
        ),
        name="password_reset_complete",
    ),
]


# =========================
# Error Handlers
# =========================

handler400 = error_views.error_400
handler403 = error_views.error_403
handler404 = error_views.error_404
handler500 = error_views.error_500


# =========================
# Media
# =========================

urlpatterns += static(
    settings.MEDIA_URL,
    document_root=settings.MEDIA_ROOT,
)
