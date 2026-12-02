"""
Django settings for NEARBY backend.

Environment-driven configuration supporting PostgreSQL (default) and optional
local SQLite fallback when PostgreSQL is not yet installed.
"""

import os
from datetime import timedelta
from pathlib import Path
from urllib.parse import urlparse

import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / '.env')


def _get_csv_env(name: str, default: list[str]) -> list[str]:
    """Parse a comma-separated environment variable into a stripped list."""
    raw = os.getenv(name, '')
    if not raw.strip():
        return default
    return [item.strip() for item in raw.split(',') if item.strip()]


SECRET_KEY = os.getenv('DJANGO_SECRET_KEY')
if not SECRET_KEY:
    raise ImproperlyConfigured(
        'DJANGO_SECRET_KEY environment variable is required. '
        'Copy backend/.env.example to backend/.env and set DJANGO_SECRET_KEY.'
    )

DEBUG = os.getenv('DEBUG', 'False').lower() in ('true', '1', 'yes')

ALLOWED_HOSTS = _get_csv_env(
    'ALLOWED_HOSTS',
    ['127.0.0.1', 'localhost'] if DEBUG else [],
)
RENDER_EXTERNAL_HOSTNAME = os.getenv('RENDER_EXTERNAL_HOSTNAME', '').strip()
if RENDER_EXTERNAL_HOSTNAME and RENDER_EXTERNAL_HOSTNAME not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append(RENDER_EXTERNAL_HOSTNAME)


# Application definition

DJANGO_APPS = [
    'daphne',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
]

THIRD_PARTY_APPS = [
    'channels',
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
]

# Future domain apps (to be added in subsequent phases):
# 'marketplace', 'rentals', 'services', 'requests', 'messaging', 'payments'
LOCAL_APPS = [
    'core',
    'accounts',
    'seller',
    'orders',
    'chat',
]

INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS

AUTH_USER_MODEL = 'accounts.User'

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'
ASGI_APPLICATION = 'config.asgi.application'

CHANNEL_LAYERS_BACKEND = os.getenv('CHANNEL_LAYERS_BACKEND', 'memory').strip().lower()
if CHANNEL_LAYERS_BACKEND == 'redis' and os.getenv('REDIS_URL'):
    CHANNEL_LAYERS = {
        'default': {
            'BACKEND': 'channels_redis.core.RedisChannelLayer',
            'CONFIG': {'hosts': [os.getenv('REDIS_URL')]},
        }
    }
else:
    # Single-process development fallback when Redis is unavailable locally
    CHANNEL_LAYERS = {
        'default': {
            'BACKEND': 'channels.layers.InMemoryChannelLayer',
        }
    }


# Database — PostgreSQL / Neon DATABASE_URL default; optional DB_ENGINE=sqlite for local dev
DB_ENGINE = os.getenv('DB_ENGINE', 'postgresql').strip().lower()
DATABASE_URL = os.getenv('DATABASE_URL', '').strip()
DB_SSL_REQUIRE = os.getenv(
    'DB_SSL_REQUIRE', 'False' if DEBUG else 'True'
).lower() in ('true', '1', 'yes')

if DB_ENGINE == 'sqlite':
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }
elif DATABASE_URL:
    DATABASES = {
        'default': dj_database_url.parse(
            DATABASE_URL,
            conn_max_age=int(os.getenv('DB_CONN_MAX_AGE', '600')),
            ssl_require=DB_SSL_REQUIRE,
        )
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.getenv('DB_NAME', 'nearby_db'),
            'USER': os.getenv('DB_USER', 'nearby_user'),
            'PASSWORD': os.getenv('DB_PASSWORD', ''),
            'HOST': os.getenv('DB_HOST', '127.0.0.1'),
            'PORT': os.getenv('DB_PORT', '5432'),
            'OPTIONS': {
                'connect_timeout': int(os.getenv('DB_CONNECT_TIMEOUT', '5')),
                'sslmode': os.getenv(
                    'DB_SSL_MODE', 'require' if DB_SSL_REQUIRE else 'prefer'
                ),
            },
        }
    }


# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
        'OPTIONS': {'min_length': 8},
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


FRONTEND_URL = os.getenv(
    'FRONTEND_URL', 'http://localhost:5173' if DEBUG else ''
).strip()

# CORS & CSRF configuration
CORS_ALLOWED_ORIGINS = _get_csv_env(
    'CORS_ALLOWED_ORIGINS',
    ['http://localhost:5173', 'http://127.0.0.1:5173'] if DEBUG else [],
)
CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = _get_csv_env(
    'CSRF_TRUSTED_ORIGINS',
    ['http://localhost:5173', 'http://127.0.0.1:5173'] if DEBUG else [],
)

if FRONTEND_URL:
    _parsed_frontend = urlparse(FRONTEND_URL)
    if _parsed_frontend.scheme and _parsed_frontend.netloc:
        _frontend_origin = f'{_parsed_frontend.scheme}://{_parsed_frontend.netloc}'
        if _frontend_origin not in CORS_ALLOWED_ORIGINS:
            CORS_ALLOWED_ORIGINS.append(_frontend_origin)
        if _frontend_origin not in CSRF_TRUSTED_ORIGINS:
            CSRF_TRUSTED_ORIGINS.append(_frontend_origin)

# Cross-origin cookie support for separate frontend/backend hosting (e.g. Render Static Site + Web Service)
CROSS_ORIGIN_COOKIES = os.getenv(
    'CROSS_ORIGIN_COOKIES', 'False' if DEBUG else 'True'
).lower() in ('true', '1', 'yes')
AUTH_COOKIE_ACCESS = 'nearby_access'
AUTH_COOKIE_REFRESH = 'nearby_refresh'
AUTH_COOKIE_SECURE = os.getenv(
    'AUTH_COOKIE_SECURE', 'False' if DEBUG else 'True'
).lower() in ('true', '1', 'yes')
AUTH_COOKIE_SAMESITE = os.getenv(
    'AUTH_COOKIE_SAMESITE',
    'None' if (not DEBUG and CROSS_ORIGIN_COOKIES) else 'Lax',
)
AUTH_COOKIE_DOMAIN = os.getenv('AUTH_COOKIE_DOMAIN', '').strip() or None

CSRF_COOKIE_SAMESITE = os.getenv('CSRF_COOKIE_SAMESITE', AUTH_COOKIE_SAMESITE)
SESSION_COOKIE_SAMESITE = os.getenv('SESSION_COOKIE_SAMESITE', AUTH_COOKIE_SAMESITE)
CSRF_COOKIE_SECURE = AUTH_COOKIE_SECURE
SESSION_COOKIE_SECURE = AUTH_COOKIE_SECURE

WS_ALLOWED_ORIGINS = list(
    dict.fromkeys(
        [
            *CORS_ALLOWED_ORIGINS,
            *CSRF_TRUSTED_ORIGINS,
            *[f'https://{h}' for h in ALLOWED_HOSTS if h and h != '*'],
            *(
                [
                    'http://localhost:5173',
                    'http://127.0.0.1:5173',
                    'http://localhost:8000',
                    'http://127.0.0.1:8000',
                ]
                if DEBUG
                else []
            ),
        ]
    )
)

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
    USE_X_FORWARDED_HOST = True
    SECURE_SSL_REDIRECT = os.getenv('SECURE_SSL_REDIRECT', 'True').lower() in (
        'true',
        '1',
        'yes',
    )
    SECURE_REDIRECT_EXEMPT = [r'^api/health/$']
    SECURE_HSTS_SECONDS = int(os.getenv('SECURE_HSTS_SECONDS', '31536000'))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_CONTENT_TYPE_NOSNIFF = True


# Django REST Framework & SimpleJWT
REST_FRAMEWORK = {
    'DEFAULT_RENDERER_CLASSES': (
        ['rest_framework.renderers.JSONRenderer', 'rest_framework.renderers.BrowsableAPIRenderer']
        if DEBUG
        else ['rest_framework.renderers.JSONRenderer']
    ),
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'accounts.authentication.CookieJWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '120/minute',
        'user': '300/minute',
        'auth_login': '10/minute',
        'auth_register': '20/hour',
        'auth_password_reset': '10/hour',
        'chat_send': '30/minute',
    },
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=15),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}


# Email configuration
EMAIL_BACKEND = os.getenv(
    'EMAIL_BACKEND', 'django.core.mail.backends.console.EmailBackend'
)
DEFAULT_FROM_EMAIL = os.getenv('DEFAULT_FROM_EMAIL', 'noreply@nearby.local')


# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True


# Static & Media files (WhiteNoise for production static asset serving via ASGI)
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STORAGES = {
    'default': {
        'BACKEND': 'django.core.files.storage.FileSystemStorage',
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedStaticFilesStorage',
    },
}
MEDIA_URL = '/media/'
MEDIA_ROOT = Path(os.getenv('MEDIA_ROOT', str(BASE_DIR / 'media')))
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
