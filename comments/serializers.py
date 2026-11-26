from rest_framework import serializers

from users.models import Profile

from .models import Comment


class CommentSerializer(serializers.ModelSerializer):

    name = serializers.CharField(
        source="user.username",
        read_only=True
    )

    avatar = serializers.SerializerMethodField()

    class Meta:

        model = Comment

        fields = [

            "id",

            "name",

            "avatar",

            "message",

            "created_at",

        ]

        read_only_fields = [

            "id",

            "name",

            "avatar",

            "created_at",

        ]

    def get_avatar(self, obj):

        profile = Profile.objects.filter(
            user=obj.user
        ).first()

        if profile and profile.avatar:

            request = self.context.get("request")

            if request:

                return request.build_absolute_uri(
                    profile.avatar.url
                )

            return profile.avatar.url

        return None



    
    def validate_message(self, value):

        value = value.strip()

        if not value:

            raise serializers.ValidationError(
                "Message cannot be empty."
            )

        return value