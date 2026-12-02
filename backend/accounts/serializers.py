import re

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from rest_framework import serializers

User = get_user_model()

PHONE_PATTERN = re.compile(r'^[0-9+\-\s()]{7,20}$')


def _validate_phone_value(value: str) -> str:
    cleaned = (value or '').strip()
    if not cleaned:
        return ''
    if not PHONE_PATTERN.match(cleaned):
        raise serializers.ValidationError(
            'Enter a valid phone number (7–20 digits or standard symbols).'
        )
    return cleaned


class UserProfileSerializer(serializers.ModelSerializer):
    """Safe user profile representation and restricted profile update serializer."""

    class Meta:
        model = User
        fields = ['id', 'full_name', 'email', 'phone_number', 'date_joined']
        read_only_fields = ['id', 'email', 'date_joined']

    def validate_full_name(self, value: str) -> str:
        cleaned = (value or '').strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError(
                'Full name must be at least 2 characters.'
            )
        return cleaned

    def validate_phone_number(self, value: str) -> str:
        return _validate_phone_value(value)


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=255)
    phone_number = serializers.CharField(
        max_length=20, required=False, allow_blank=True, default=''
    )
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    def validate_full_name(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError(
                'Full name must be at least 2 characters.'
            )
        return cleaned

    def validate_email(self, value: str) -> str:
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError(
                'An account with this email address already exists.'
            )
        return normalized

    def validate_phone_number(self, value: str) -> str:
        return _validate_phone_value(value)

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError(
                {'confirm_password': 'Passwords do not match.'}
            )

        candidate_user = User(
            email=attrs['email'],
            full_name=attrs['full_name'],
        )
        validate_password(attrs['password'], user=candidate_user)
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        return User.objects.create_user(
            email=validated_data['email'],
            full_name=validated_data['full_name'],
            phone_number=validated_data.get('phone_number', ''),
            password=validated_data['password'],
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    remember_me = serializers.BooleanField(required=False, default=True)

    def validate(self, attrs):
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password', '')
        request = self.context.get('request')

        user = authenticate(request=request, username=email, password=password)
        if not user:
            raise serializers.ValidationError(
                {'detail': 'Invalid email or password.'}
            )
        if not user.is_active:
            raise serializers.ValidationError(
                {'detail': 'This account is inactive.'}
            )

        attrs['user'] = user
        return attrs


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value: str) -> str:
        return value.strip().lower()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError(
                {'confirm_password': 'Passwords do not match.'}
            )

        try:
            user_id = force_str(urlsafe_base64_decode(attrs['uid']))
            user = User.objects.get(pk=user_id, is_active=True)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            raise serializers.ValidationError(
                {'token': 'This password reset link is invalid or has expired.'}
            )

        if not default_token_generator.check_token(user, attrs['token']):
            raise serializers.ValidationError(
                {'token': 'This password reset link is invalid or has expired.'}
            )

        validate_password(attrs['new_password'], user=user)
        attrs['user'] = user
        return attrs
