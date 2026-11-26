from django.shortcuts import render
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth.forms import PasswordResetForm

from rest_framework import status
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import UserSettings
from .serializers import (
    RegisterSerializer,
    UserSettingsSerializer,
    
)




# =============================================
# Register
# =============================================

class RegisterAPIView(generics.CreateAPIView):

    serializer_class = RegisterSerializer


# =============================================
# User Settings
# =============================================



class UserSettingsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        settings, created = UserSettings.objects.get_or_create(
            user=request.user
        )

        serializer = UserSettingsSerializer(settings)

        return Response(serializer.data)

    def put(self, request):
        print(request.data)

        settings, created = UserSettings.objects.get_or_create(
            user=request.user
        )

        serializer = UserSettingsSerializer(
            request.user.settings,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        print(serializer.validated_data)


        serializer.save()

        return Response(serializer.data)


# =============================================
# Change Password
# =============================================

class ChangePasswordAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def put(self, request):
        current_password = request.data.get("current_password")
        new_password = request.data.get("new_password")

        if not current_password or not new_password:
            return Response(
                {
                    "error": "Current password and new password are required."
                },
                status=400
            )

        user = request.user

        if not user.check_password(current_password):
            return Response(
                {
                    "error": "Current password is incorrect."
                },
                status=400
            )

        # Prevent reusing the current password
        if user.check_password(new_password):
            return Response(
                {
                    "error": "Your new password must be different from your current password."
                },
                status=400
            )

        try:
            validate_password(new_password, user)
        except ValidationError as error:
            return Response(
                {
                    "error": error.messages
                },
                status=400
            )

        user.set_password(new_password)
        user.save()

        return Response(
            {
                "message": "Password changed successfully."
            }
        )

    


class ForgotPasswordAPIView(APIView):

    authentication_classes = []
    permission_classes = []

    def post(self, request):

        email = request.data.get("email")

        if not email:

            return Response(
                {
                    "message": "Email is required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        form = PasswordResetForm(
            {
                "email": email
            }
        )

        if form.is_valid():

            form.save(
                request=request,
                use_https=False,
                from_email=None,
                email_template_name="emails/password_reset_email.txt",
                html_email_template_name="emails/password_reset_email.html",
                subject_template_name="emails/password_reset_subject.txt",
            )

        return Response(
            {
                "message": "If an account with this email exists, a reset link has been sent."
            },
            status=status.HTTP_200_OK,
        )

