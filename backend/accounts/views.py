# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Register, verify email, resend link, login, logout and current user.
# Errors use the "detail" key, same as DRF's own error responses.

from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .emails import send_verification_email
from .serializers import (
    LoginSerializer,
    RegisterSerializer,
    ResendVerificationSerializer,
    UserSerializer,
)


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()

    try:
        send_verification_email(user)
    except OSError:
        # the email failed but the account is still created
        return Response(
            {"message": "Account created, but we couldn't send the email. Use Resend."},
            status=status.HTTP_201_CREATED,
        )
    return Response(
        {"message": "Account created. Check your email to verify your account."},
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def verify_email(request, uid, token):
    try:
        user = User.objects.get(pk=urlsafe_base64_decode(uid).decode())
    except (User.DoesNotExist, ValueError):
        user = None

    if user is None:
        return Response({"detail": "This link is invalid or expired."}, status=status.HTTP_400_BAD_REQUEST)
    if user.is_active:
        return Response({"message": "Already verified, you can log in."})
    if not default_token_generator.check_token(user, token):
        return Response({"detail": "This link is invalid or expired."}, status=status.HTTP_400_BAD_REQUEST)

    user.is_active = True
    user.save()
    return Response({"message": "Email verified, you can log in now."})


@api_view(["POST"])
@permission_classes([AllowAny])
def resend_verification(request):
    serializer = ResendVerificationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data["email"]
    user = User.objects.filter(email__iexact=email, is_active=False).first()
    if user:
        try:
            send_verification_email(user)
        except OSError:
            pass  # the reply below is the same anyway

    # same reply every time, so this can't be used to find out who has an account
    return Response({"message": "If that email has an unverified account, we sent a new link."})


@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    username = serializer.validated_data["username"]
    password = serializer.validated_data["password"]
    user = User.objects.filter(username=username).first()

    if user is None or not user.check_password(password):
        return Response({"detail": "Invalid username or password."}, status=status.HTTP_400_BAD_REQUEST)
    if not user.is_active:
        return Response({"detail": "Please verify your email first."}, status=status.HTTP_403_FORBIDDEN)

    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": UserSerializer(user).data})


@api_view(["POST"])
def logout(request):
    # deleting the token means it can't be used again
    request.user.auth_token.delete()
    return Response({"message": "Logged out."})


@api_view(["GET"])
def me(request):
    return Response(UserSerializer(request.user).data)
