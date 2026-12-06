# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Checks the data sent by the register, login and resend forms.

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError as PasswordError
from django.contrib.auth.password_validation import validate_password
from orders.models import Order, shop_of
from rest_framework import serializers


class RegisterSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(write_only=True, max_length=150)
    password = serializers.CharField(write_only=True, max_length=4096, trim_whitespace=False)
    confirm_password = serializers.CharField(write_only=True, max_length=4096, trim_whitespace=False)

    class Meta:
        model = User
        fields = ["full_name", "username", "email", "password", "confirm_password"]
        extra_kwargs = {
            "email": {"required": True, "allow_blank": False},
            "username": {"validators": []},  # validate_username below gives a clearer message
        }

    def validate_username(self, value):
        # students sign up with their 9 digit FCCU roll number, it is also their username
        if not (value.isascii() and value.isdigit() and len(value) == 9):
            raise serializers.ValidationError("Enter your 9 digit roll number.")
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("An account with this roll number already exists.")
        return value

    def validate_full_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Enter your full name.")
        return value.strip()

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, data):
        if data["password"] != data["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        # Django's default checks: not too short, not too common, not only numbers, not like the roll number
        user = User(username=data["username"], email=data["email"])
        try:
            validate_password(data["password"], user)
        except PasswordError as error:
            raise serializers.ValidationError({"password": list(error.messages)})
        return data

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        # "Ali Raza Khan" is saved as first name "Ali" and last name "Raza Khan"
        first_name, _, last_name = validated_data.pop("full_name").partition(" ")
        # the account stays inactive until the email link is clicked
        return User.objects.create_user(**validated_data, first_name=first_name, last_name=last_name, is_active=False)


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(max_length=4096, trim_whitespace=False)


class ResendVerificationSerializer(serializers.Serializer):
    email = serializers.EmailField()


class UserSerializer(serializers.ModelSerializer):
    # is_staff tells React if this user is a shop or a student, is_superuser if it is the admin
    shop_name = serializers.SerializerMethodField()
    full_name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "full_name", "email", "is_staff", "is_superuser", "shop_name"]

    def get_shop_name(self, user):
        shop = shop_of(user)
        return dict(Order.SHOP_CHOICES)[shop] if shop else ""
