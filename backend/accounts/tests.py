from urllib.parse import parse_qs, urlparse

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core import mail
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()

UNTHROTTLED_RATES = {
    'anon': '1000/minute',
    'user': '1000/minute',
    'auth_login': '1000/minute',
    'auth_register': '1000/minute',
    'auth_password_reset': '1000/minute',
}


@override_settings(
    REST_FRAMEWORK={
        **settings.REST_FRAMEWORK,
        'DEFAULT_THROTTLE_RATES': UNTHROTTLED_RATES,
    },
    EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
)
class AuthenticationFlowTests(APITestCase):
    def setUp(self):
        self.register_url = reverse('accounts:register')
        self.login_url = reverse('accounts:login')
        self.refresh_url = reverse('accounts:refresh')
        self.logout_url = reverse('accounts:logout')
        self.me_url = reverse('accounts:me')
        self.reset_url = reverse('accounts:password-reset')
        self.reset_confirm_url = reverse('accounts:password-reset-confirm')

        self.user_payload = {
            'full_name': 'Aarav Sharma',
            'email': 'aarav@example.com',
            'phone_number': '+91 9876543210',
            'password': 'StrongPassword!2026',
            'confirm_password': 'StrongPassword!2026',
        }

    def test_registration_success_and_password_hashing(self):
        res = self.client.post(self.register_url, self.user_payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['user']['email'], 'aarav@example.com')
        self.assertEqual(res.data['user']['full_name'], 'Aarav Sharma')
        self.assertNotIn('password', res.data['user'])
        self.assertIn(settings.AUTH_COOKIE_ACCESS, res.cookies)
        self.assertIn(settings.AUTH_COOKIE_REFRESH, res.cookies)

        user = User.objects.get(email='aarav@example.com')
        self.assertNotEqual(user.password, self.user_payload['password'])
        self.assertTrue(user.check_password(self.user_payload['password']))

    def test_registration_rejects_duplicate_invalid_and_mismatched(self):
        self.client.post(self.register_url, self.user_payload, format='json')

        dup = self.client.post(
            self.register_url,
            {**self.user_payload, 'email': 'AARAV@example.com'},
            format='json',
        )
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        bad_email = self.client.post(
            self.register_url,
            {**self.user_payload, 'email': 'not-an-email'},
            format='json',
        )
        self.assertEqual(bad_email.status_code, status.HTTP_400_BAD_REQUEST)

        mismatch = self.client.post(
            self.register_url,
            {
                **self.user_payload,
                'email': 'other@example.com',
                'confirm_password': 'DifferentPassword!2026',
            },
            format='json',
        )
        self.assertEqual(mismatch.status_code, status.HTTP_400_BAD_REQUEST)

        missing = self.client.post(self.register_url, {}, format='json')
        self.assertEqual(missing.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_invalid_and_valid_credentials(self):
        self.client.post(self.register_url, self.user_payload, format='json')
        self.client.cookies.clear()

        empty = self.client.post(self.login_url, {}, format='json')
        self.assertEqual(empty.status_code, status.HTTP_400_BAD_REQUEST)

        bad_pw = self.client.post(
            self.login_url,
            {'email': 'aarav@example.com', 'password': 'WrongPassword123!'},
            format='json',
        )
        self.assertEqual(bad_pw.status_code, status.HTTP_401_UNAUTHORIZED)

        ok = self.client.post(
            self.login_url,
            {
                'email': 'aarav@example.com',
                'password': self.user_payload['password'],
                'remember_me': True,
            },
            format='json',
        )
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.assertEqual(ok.data['user']['email'], 'aarav@example.com')
        self.assertIn(settings.AUTH_COOKIE_ACCESS, ok.cookies)
        self.assertIn(settings.AUTH_COOKIE_REFRESH, ok.cookies)

    def test_protected_me_profile_update_and_permission_protection(self):
        unauth = self.client.get(self.me_url)
        self.assertEqual(unauth.status_code, status.HTTP_401_UNAUTHORIZED)

        unauth_patch = self.client.patch(
            self.me_url, {'full_name': 'Hacker'}, format='json'
        )
        self.assertEqual(unauth_patch.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.post(self.register_url, self.user_payload, format='json')
        csrf_res = self.client.get(reverse('accounts:csrf'))
        csrf_token = csrf_res.data['csrfToken']

        me_res = self.client.get(self.me_url)
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['user']['full_name'], 'Aarav Sharma')

        patch_res = self.client.patch(
            self.me_url,
            {
                'full_name': 'Aarav K. Sharma',
                'phone_number': '+91 9999988888',
                'is_staff': True,
                'is_superuser': True,
                'email': 'hacked@example.com',
            },
            format='json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['user']['full_name'], 'Aarav K. Sharma')
        self.assertEqual(patch_res.data['user']['phone_number'], '+91 9999988888')
        self.assertEqual(patch_res.data['user']['email'], 'aarav@example.com')

        user = User.objects.get(email='aarav@example.com')
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_refresh_rotation_logout_blacklist_and_relogin(self):
        reg = self.client.post(self.register_url, self.user_payload, format='json')
        first_refresh = reg.cookies[settings.AUTH_COOKIE_REFRESH].value
        csrf_token = self.client.get(reverse('accounts:csrf')).data['csrfToken']

        refreshed = self.client.post(
            self.refresh_url, {}, format='json', HTTP_X_CSRFTOKEN=csrf_token
        )
        self.assertEqual(refreshed.status_code, status.HTTP_200_OK)
        rotated_refresh = refreshed.cookies[settings.AUTH_COOKIE_REFRESH].value
        self.assertNotEqual(first_refresh, rotated_refresh)

        # Old blacklisted refresh token must be rejected
        self.client.cookies[settings.AUTH_COOKIE_REFRESH] = first_refresh
        replay = self.client.post(
            self.refresh_url, {}, format='json', HTTP_X_CSRFTOKEN=csrf_token
        )
        self.assertEqual(replay.status_code, status.HTTP_401_UNAUTHORIZED)

        # Restore rotated refresh token and log out
        self.client.cookies[settings.AUTH_COOKIE_REFRESH] = rotated_refresh
        logout_res = self.client.post(
            self.logout_url, {}, format='json', HTTP_X_CSRFTOKEN=csrf_token
        )
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)
        self.assertTrue(logout_res.data['token_blacklisted'])

        # Logged out client cannot access /me/
        self.client.cookies.clear()
        self.assertEqual(
            self.client.get(self.me_url).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

        # Re-login succeeds
        relogin = self.client.post(
            self.login_url,
            {
                'email': 'aarav@example.com',
                'password': self.user_payload['password'],
            },
            format='json',
        )
        self.assertEqual(relogin.status_code, status.HTTP_200_OK)

    def test_password_reset_neutral_response_and_token_confirm(self):
        self.client.post(self.register_url, self.user_payload, format='json')
        self.client.cookies.clear()

        unknown_res = self.client.post(
            self.reset_url, {'email': 'nobody@example.com'}, format='json'
        )
        self.assertEqual(unknown_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 0)

        known_res = self.client.post(
            self.reset_url, {'email': 'aarav@example.com'}, format='json'
        )
        self.assertEqual(known_res.status_code, status.HTTP_200_OK)
        self.assertEqual(unknown_res.data['detail'], known_res.data['detail'])
        self.assertEqual(len(mail.outbox), 1)

        # Extract uid & token from reset email link
        body = mail.outbox[0].body
        reset_link = [line for line in body.splitlines() if '/reset-password?' in line][0]
        parsed = parse_qs(urlparse(reset_link).query)
        uid = parsed['uid'][0]
        token = parsed['token'][0]

        # Invalid token fails cleanly
        bad_confirm = self.client.post(
            self.reset_confirm_url,
            {
                'uid': uid,
                'token': 'invalid-token',
                'new_password': 'NewStrongPassword!2026',
                'confirm_password': 'NewStrongPassword!2026',
            },
            format='json',
        )
        self.assertEqual(bad_confirm.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid token succeeds and updates password
        ok_confirm = self.client.post(
            self.reset_confirm_url,
            {
                'uid': uid,
                'token': token,
                'new_password': 'NewStrongPassword!2026',
                'confirm_password': 'NewStrongPassword!2026',
            },
            format='json',
        )
        self.assertEqual(ok_confirm.status_code, status.HTTP_200_OK)

        # Login with new password works; old password fails
        old_login = self.client.post(
            self.login_url,
            {'email': 'aarav@example.com', 'password': self.user_payload['password']},
            format='json',
        )
        self.assertEqual(old_login.status_code, status.HTTP_401_UNAUTHORIZED)

        new_login = self.client.post(
            self.login_url,
            {'email': 'aarav@example.com', 'password': 'NewStrongPassword!2026'},
            format='json',
        )
        self.assertEqual(new_login.status_code, status.HTTP_200_OK)

    @override_settings(
        CORS_ALLOWED_ORIGINS=['https://nerby-theta.vercel.app'],
        CSRF_TRUSTED_ORIGINS=['https://nerby-theta.vercel.app'],
        AUTH_COOKIE_SECURE=True,
        AUTH_COOKIE_SAMESITE='None',
        CSRF_COOKIE_SECURE=True,
        CSRF_COOKIE_SAMESITE='None',
        SESSION_COOKIE_SECURE=True,
        SESSION_COOKIE_SAMESITE='None',
    )
    def test_cross_origin_vercel_cors_csrf_and_cookie_attributes(self):
        origin = 'https://nerby-theta.vercel.app'
        csrf_res = self.client.get(
            reverse('accounts:csrf'),
            HTTP_ORIGIN=origin,
        )
        self.assertEqual(csrf_res.status_code, status.HTTP_200_OK)
        self.assertEqual(csrf_res.headers.get('Access-Control-Allow-Origin'), origin)
        self.assertEqual(
            csrf_res.headers.get('Access-Control-Allow-Credentials'), 'true'
        )
        csrf_token = csrf_res.data['csrfToken']
        self.assertEqual(csrf_res.cookies['csrftoken']['samesite'], 'None')
        self.assertTrue(csrf_res.cookies['csrftoken']['secure'])

        reg_res = self.client.post(
            self.register_url,
            self.user_payload,
            format='json',
            HTTP_ORIGIN=origin,
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            reg_res.cookies[settings.AUTH_COOKIE_ACCESS]['samesite'], 'None'
        )
        self.assertTrue(reg_res.cookies[settings.AUTH_COOKIE_ACCESS]['secure'])
        self.assertTrue(reg_res.cookies[settings.AUTH_COOKIE_ACCESS]['httponly'])

        me_res = self.client.get(self.me_url, HTTP_ORIGIN=origin)
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['user']['email'], 'aarav@example.com')

        new_csrf = self.client.get(
            reverse('accounts:csrf'), HTTP_ORIGIN=origin
        ).data['csrfToken']
        logout_res = self.client.post(
            self.logout_url,
            {},
            format='json',
            HTTP_ORIGIN=origin,
            HTTP_X_CSRFTOKEN=new_csrf,
        )
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)
        self.assertEqual(
            logout_res.cookies[settings.AUTH_COOKIE_ACCESS]['samesite'], 'None'
        )

