from django.test import SimpleTestCase
from django.urls import reverse


class HealthCheckTests(SimpleTestCase):
    """Verify the /api/health/ endpoint without requiring a live DB."""

    def test_health_endpoint_returns_expected_payload(self):
        response = self.client.get(reverse('core:health-check'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                'status': 'ok',
                'message': 'NEARBY API is running',
                'service': 'nearby-backend',
            },
        )
