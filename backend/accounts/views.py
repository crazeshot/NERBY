from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .authentication import enforce_csrf
from .cookies import clear_auth_cookies, set_auth_cookies
from .serializers import (
    LoginSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RegisterSerializer,
    UserProfileSerializer,
)

User = get_user_model()


class CsrfTokenView(APIView):
    """Issue CSRF cookie and token for browser clients using cookie JWT auth."""

    permission_classes = [AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response({'csrfToken': get_token(request)})


class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth_register'

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        response = Response(
            {'user': UserProfileSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )
        set_auth_cookies(
            response,
            access_token=str(refresh.access_token),
            refresh_token=str(refresh),
            remember_me=True,
        )
        get_token(request)
        return response


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth_login'

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data, context={'request': request}
        )
        if not serializer.is_valid():
            detail = serializer.errors.get('detail')
            if detail:
                return Response(
                    {'detail': detail[0] if isinstance(detail, list) else detail},
                    status=status.HTTP_401_UNAUTHORIZED,
                )
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data['user']
        remember_me = serializer.validated_data.get('remember_me', True)
        refresh = RefreshToken.for_user(user)

        response = Response(
            {'user': UserProfileSerializer(user).data},
            status=status.HTTP_200_OK,
        )
        set_auth_cookies(
            response,
            access_token=str(refresh.access_token),
            refresh_token=str(refresh),
            remember_me=remember_me,
        )
        get_token(request)
        return response


class RefreshTokenView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        cookie_token = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH)
        if cookie_token:
            enforce_csrf(request)

        raw_refresh = cookie_token or request.data.get('refresh')
        if not raw_refresh:
            response = Response(
                {'detail': 'Refresh token not provided.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
            clear_auth_cookies(response)
            return response

        try:
            old_refresh = RefreshToken(raw_refresh)
            user_id = old_refresh.get(settings.SIMPLE_JWT['USER_ID_CLAIM'])
            user = User.objects.get(pk=user_id, is_active=True)

            if settings.SIMPLE_JWT.get('BLACKLIST_AFTER_ROTATION'):
                old_refresh.blacklist()

            new_refresh = RefreshToken.for_user(user)
            response = Response(
                {'detail': 'Token refreshed.'},
                status=status.HTTP_200_OK,
            )
            set_auth_cookies(
                response,
                access_token=str(new_refresh.access_token),
                refresh_token=str(new_refresh),
                remember_me=True,
            )
            return response
        except (TokenError, User.DoesNotExist):
            response = Response(
                {'detail': 'Session expired or invalid refresh token.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
            clear_auth_cookies(response)
            return response


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        cookie_token = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH)
        if cookie_token:
            enforce_csrf(request)

        raw_refresh = cookie_token or request.data.get('refresh')
        token_blacklisted = False

        if raw_refresh:
            try:
                token = RefreshToken(raw_refresh)
                token.blacklist()
                token_blacklisted = True
            except TokenError:
                token_blacklisted = False

        response = Response(
            {
                'detail': 'Logged out successfully.',
                'token_blacklisted': token_blacklisted,
            },
            status=status.HTTP_200_OK,
        )
        clear_auth_cookies(response)
        return response


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'user': UserProfileSerializer(request.user).data})

    def patch(self, request):
        serializer = UserProfileSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'user': serializer.data})


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth_password_reset'

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']

        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_url = (
                f"{settings.FRONTEND_URL.rstrip('/')}"
                f"/reset-password?uid={uid}&token={token}"
            )
            send_mail(
                subject='Reset your NEARBY password',
                message=(
                    f'Hello {user.full_name},\n\n'
                    'Use the link below to set a new password for your NEARBY account:\n'
                    f'{reset_url}\n\n'
                    'If you did not request a password reset, you can ignore this email.'
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

        return Response(
            {
                'detail': (
                    'If an account exists for this email address, '
                    'password reset instructions have been sent.'
                )
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        user.set_password(serializer.validated_data['new_password'])
        user.save(update_fields=['password'])
        return Response(
            {'detail': 'Your password has been reset. You can now sign in.'},
            status=status.HTTP_200_OK,
        )
