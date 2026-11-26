from django.contrib import admin
from .models import Comment


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "message",
        "created_at",
    )

    search_fields = (
        "user__username",
        "message",
    )

    list_filter = (
        "created_at",
    )

    ordering = (
        "-created_at",
    )
    def short_message(self, obj):
        return obj.message[:50]

    short_message.short_description = "Message"