"""
Modular configuration layer for planned external service integrations.
Reads environment variables only; does not initialize SDKs or make network calls
until each integration is explicitly implemented and configured with credentials.
"""

import os


def get_integrations_status() -> dict:
    """Return configured provider names and readiness flags (without exposing secrets)."""
    storage_provider = os.getenv('STORAGE_PROVIDER', 'local').strip().lower()
    email_provider = os.getenv('EMAIL_PROVIDER', 'console').strip().lower()
    sms_provider = os.getenv('SMS_PROVIDER', 'none').strip().lower()
    payment_provider = os.getenv('PAYMENT_PROVIDER', 'none').strip().lower()
    push_provider = os.getenv('PUSH_PROVIDER', 'none').strip().lower()
    analytics_provider = os.getenv('ANALYTICS_PROVIDER', 'none').strip().lower()

    return {
        'storage': {
            'provider': storage_provider,
            'configured': storage_provider == 'local'
            or bool(os.getenv('CLOUDINARY_URL') or os.getenv('AWS_STORAGE_BUCKET_NAME')),
        },
        'email': {
            'provider': email_provider,
            'configured': email_provider == 'console'
            or bool(os.getenv('RESEND_API_KEY') or os.getenv('EMAIL_HOST')),
        },
        'sms': {
            'provider': sms_provider,
            'configured': bool(
                os.getenv('MSG91_AUTH_KEY') or os.getenv('TWOFACTOR_API_KEY')
            ),
        },
        'payments': {
            'provider': payment_provider,
            'configured': bool(
                os.getenv('RAZORPAY_KEY_ID') and os.getenv('RAZORPAY_KEY_SECRET')
            ),
        },
        'push': {
            'provider': push_provider,
            'configured': bool(os.getenv('FCM_PROJECT_ID')),
        },
        'analytics': {
            'provider': analytics_provider,
            'configured': bool(os.getenv('POSTHOG_API_KEY')),
        },
    }
