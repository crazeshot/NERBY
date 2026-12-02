from http.cookies import SimpleCookie
from channels.db import database_sync_to_async
from django.conf import settings
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.authentication import JWTAuthentication


@database_sync_to_async
def _authenticate_jwt(raw_token: str):
    if not raw_token:
        return AnonymousUser()
    jwt_auth = JWTAuthentication()
    try:
        validated_token = jwt_auth.get_validated_token(raw_token)
        return jwt_auth.get_user(validated_token)
    except Exception:
        return AnonymousUser()


def _extract_token_from_headers(scope) -> str:
    headers = dict(scope.get('headers', []))

    auth_header = headers.get(b'authorization', b'').decode('latin1')
    if auth_header.lower().startswith('bearer '):
        return auth_header[7:].strip()

    cookie_header = headers.get(b'cookie', b'').decode('latin1')
    if cookie_header:
        cookie = SimpleCookie()
        try:
            cookie.load(cookie_header)
            morsel = cookie.get(settings.AUTH_COOKIE_ACCESS)
            if morsel:
                return morsel.value
        except Exception:
            return ''
    return ''


class CookieJWTAuthMiddleware:
    """
    ASGI middleware authenticating WebSocket connections from NEARBY's HttpOnly
    access cookie (or Bearer Authorization header).
    """

    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        raw_token = _extract_token_from_headers(scope)
        scope['user'] = await _authenticate_jwt(raw_token)
        return await self.inner(scope, receive, send)
