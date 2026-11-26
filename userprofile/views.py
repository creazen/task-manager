from django.shortcuts import render
from rest_framework.response import Response
from rest_framework import generics,status
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser,FormParser


from users.models import Profile

from .serializers import ProfileSerializer,ChangePasswordSerializer

class ProfileView(generics.RetrieveAPIView):
    serializer_class = ProfileSerializer

    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user.profile
    

class UpdateProfileView(generics.UpdateAPIView):

    parser_classes = [MultiPartParser,FormParser]

    serializer_class = ProfileSerializer

    permission_classes = [IsAuthenticated]

    def get_object(self):
        
        return self.request.user.profile

    def update(self,request,*args,**kwargs):
        kwargs["partial"]=True
        return super().update(request,*args,**kwargs)
    
class ChangePasswordView(generics.GenericAPIView):

    serializer_class = ChangePasswordSerializer

    permission_classes = [IsAuthenticated]

    def put(self, request):

        serializer = self.get_serializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        user = request.user

        if not user.check_password(
            serializer.validated_data["old_password"]
        ):

            return Response(
                {
                    "old_password": [
                        "Old password is incorrect."
                    ]
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(
            serializer.validated_data["new_password"]
        )

        user.save()

        return Response(
            {
                "message": "Password changed successfully."
            },
            status=status.HTTP_200_OK,
        )