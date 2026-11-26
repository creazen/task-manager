from rest_framework.permissions import IsAuthenticated
from rest_framework import generics

from .models import Comment
from .serializers import CommentSerializer


class CommentListCreateView(
    generics.ListCreateAPIView
):

    queryset = (
        Comment.objects
        .select_related("user")
        .order_by("-created_at")
    )

    serializer_class = CommentSerializer

    permission_classes = [
        IsAuthenticated
    ]

    def perform_create(self, serializer):

        serializer.save(
            user=self.request.user
        )

    def get_serializer_context(self):

        context = super().get_serializer_context()

        context["request"] = self.request

        return context