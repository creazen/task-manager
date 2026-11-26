from rest_framework import serializers
from django.utils import timezone

from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = "__all__"
        read_only_fields = ("owner",)

    def validate_title(self, value):
            value = value.strip()

            if len(value) < 3:
                raise serializers.ValidationError(
                    "Title must be at least 3 characters."
                )

            return value
        

    def validate_description(self, value):
            value = value.strip()

            if not value:
                raise serializers.ValidationError(
                    "Description cannot be empty."
                )

            return value


    
    def validate(self, attrs):
                due_date = attrs.get("due_date")

                if due_date is None:
                    raise serializers.ValidationError(
                        {
                            "due_date": "Due date is required."
                        }
                    )
                return attrs