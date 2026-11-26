from django.contrib.auth.models import User
from django.contrib.auth import get_user_model
from rest_framework import serializers
from .email_service import send_welcome_email


User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = (
            "username",
            "email",
            "password",
        )

    def create(self, validated_data):
        user= User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
        )

        send_welcome_email(user)
        return user
    

from .models import UserSettings

class UserSettingsSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source="user.username"
    )

    email = serializers.EmailField(
        source="user.email"
    )

    class Meta:

        model = UserSettings

        fields = [

            "username",

            "email",

            "dark_mode",

            "theme",

            "in_app_notifications",

            "browser_notifications",

            "email_notifications",

        ]

    def update(self, instance, validated_data):

        user_data = validated_data.pop(
            "user",
            {}
        )

        instance.dark_mode = validated_data.get(
            "dark_mode",
            instance.dark_mode
        )

        instance.theme = validated_data.get(
            "theme",
            instance.theme
        )

        instance.in_app_notifications = validated_data.get(
            "in_app_notifications",
            instance.in_app_notifications
        )

        instance.browser_notifications = validated_data.get(
            "browser_notifications",
            instance.browser_notifications
        )

        instance.email_notifications = validated_data.get(
            "email_notifications",
            instance.email_notifications
        )

        instance.save()

        user = instance.user

        user.username = user_data.get(
            "username",
            user.username
        )

        user.email = user_data.get(
            "email",
            user.email
        )

        user.save()

        return instance

