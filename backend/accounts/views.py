# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Register, verify email, resend link, login, logout and current user.

from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.db import transaction
from django.utils import timezone
from django.utils.cache import add_never_cache_headers
from django.utils.http import urlsafe_base64_decode
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .emails import send_verification_email
from .serializers import (
    LoginSerializer,
    RegisterSerializer,
    ResendVerificationSerializer,
    UserSerializer,
)


class LoginThrottle(AnonRateThrottle):
    scope = "login"


class VerificationMailThrottle(AnonRateThrottle):
    scope = "verification_mail"


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    with transaction.atomic():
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
@authentication_classes([])
@permission_classes([AllowAny])
def verify_email(request, uid, token):
    try:
        pk = int(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=pk, is_staff=False, is_superuser=False)
    except (User.DoesNotExist, ValueError):
        user = None

    # check the token first, so opening the same link twice still says verified
    # (React opens it twice in development)
    if user is not None and default_token_generator.check_token(user, token):
        if not user.is_active:
            User.objects.filter(
                pk=user.pk, is_active=False, is_staff=False, is_superuser=False, last_login__isnull=True,
            ).update(is_active=True)
            user.refresh_from_db()
        if user.is_active:
            return Response({"message": "Email verified, you can log in now."})
    if user is not None and user.is_active:
        return Response({"message": "Already verified, you can log in."})
    return Response({"detail": "This link is invalid or expired."}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([VerificationMailThrottle])
def resend_verification(request):
    serializer = ResendVerificationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    email = serializer.validated_data["email"]
    user = User.objects.filter(
        email__iexact=email, is_active=False, is_staff=False, is_superuser=False, last_login__isnull=True,
    ).first()
    if user:
        try:
            send_verification_email(user)
        except OSError:
            pass  # same reply either way

    # same reply either way, so nobody can check which emails are registered
    return Response({"message": "If that email has an unverified account, we sent a new link."})


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    username = serializer.validated_data["username"]
    password = serializer.validated_data["password"]
    user = User.objects.filter(username=username).first()

    if user is None:
        User().set_password(password)  # keep the password hashing cost similar
    if user is None or not user.check_password(password):
        return Response({"detail": "Invalid username or password."}, status=status.HTTP_400_BAD_REQUEST)
    if not user.is_active:
        return Response({"detail": "Please verify your email first."}, status=status.HTTP_403_FORBIDDEN)

    with transaction.atomic():
        token, _ = Token.objects.get_or_create(user=user)
        User.objects.filter(pk=user.pk).update(last_login=timezone.now())
    response = Response({"token": token.key, "user": UserSerializer(user).data})
    add_never_cache_headers(response)
    return response


@api_view(["POST"])
def logout(request):
    # deleting the token means it can't be used again
    request.auth.delete()
    return Response({"message": "Logged out."})


@api_view(["GET"])
def me(request):
    return Response(UserSerializer(request.user).data)
