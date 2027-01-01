from rest_framework import status
from rest_framework.generics import CreateAPIView
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenViewBase

from .resumes import resume_response
from .serializers import AccountSerializer, LoginSerializer, ResumeSerializer, UserSerializer


class LoginView(TokenViewBase):
    serializer_class = LoginSerializer


class RegisterView(CreateAPIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    serializer_class = AccountSerializer


class CurrentUserView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def put(self, request):
        serializer = AccountSerializer(request.user, data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(UserSerializer(serializer.save()).data)


class ResumeView(APIView):
    parser_classes = [MultiPartParser]

    def get(self, request):
        return resume_response(request.user.userprofile.resume.name)

    def put(self, request):
        serializer = ResumeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # The previous file is kept because earlier applications still point to it.
        profile = request.user.userprofile
        profile.resume = serializer.validated_data["resume"]
        profile.save()
        return Response(status=status.HTTP_204_NO_CONTENT)
