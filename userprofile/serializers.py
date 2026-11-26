from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password

from users.models import Profile

class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.EmailField(source ="user.username",read_only = True)

    email = serializers.EmailField (source = "user.email",read_only=True)

    date_joined = serializers.DateTimeField(source = "user.date_joined",read_only = True)

    class Meta:
        model = Profile
        fields = [
            "username",
            "email",
            "bio",
            "avatar",
            "cover",
            "date_joined"
        ]
        read_only_fields = [
            "username",
            "email",
            "date_joined"
        ]

class ChangePasswordSerializer(serializers.Serializer):

    old_password = serializers.CharField(write_only = True)

    new_password = serializers.CharField(write_only = True,validators = [validate_password])

    confirm_password = serializers.CharField(write_only = True)


    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:

            raise serializers.ValidationError({"confirm_password":"password do not match"})
        return attrs