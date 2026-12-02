from django.conf import settings


def set_auth_cookies(response, access_token: str, refresh_token: str, remember_me: bool = True):
    """Attach short-lived access and refresh JWTs as HttpOnly cookies."""
    secure = not settings.DEBUG
    samesite = settings.AUTH_COOKIE_SAMESITE

    access_max_age = int(settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds())
    refresh_max_age = (
        int(settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'].total_seconds())
        if remember_me
        else None
    )

    response.set_cookie(
        key=settings.AUTH_COOKIE_ACCESS,
        value=str(access_token),
        max_age=access_max_age,
        httponly=True,
        secure=secure,
        samesite=samesite,
        path='/',
    )
    response.set_cookie(
        key=settings.AUTH_COOKIE_REFRESH,
        value=str(refresh_token),
        max_age=refresh_max_age,
        httponly=True,
        secure=secure,
        samesite=samesite,
        path='/',
    )


def clear_auth_cookies(response):
    """Clear authentication cookies from the browser."""
    response.delete_cookie(
        key=settings.AUTH_COOKIE_ACCESS,
        path='/',
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )
    response.delete_cookie(
        key=settings.AUTH_COOKIE_REFRESH,
        path='/',
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )
