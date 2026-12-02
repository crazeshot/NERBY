import io
import shutil
import tempfile

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Listing, SellerProfile

User = get_user_model()

UNTHROTTLED_RATES = {
    'anon': '1000/minute',
    'user': '1000/minute',
    'auth_login': '1000/minute',
    'auth_register': '1000/minute',
    'auth_password_reset': '1000/minute',
}


def _make_test_image(name='sample.png', fmt='PNG'):
    buffer = io.BytesIO()
    img = Image.new('RGB', (40, 40), color=(197, 164, 109))
    img.save(buffer, format=fmt)
    buffer.seek(0)
    return SimpleUploadedFile(name, buffer.read(), content_type='image/png')


class SellerPortalAPITests(APITestCase):
    def setUp(self):
        self.temp_media = tempfile.mkdtemp()
        self.seller_a = User.objects.create_user(
            email='sellera@example.com',
            full_name='Seller Alpha',
            password='StrongPassword!2026',
        )
        self.seller_b = User.objects.create_user(
            email='sellerb@example.com',
            full_name='Seller Beta',
            password='StrongPassword!2026',
        )

    def tearDown(self):
        shutil.rmtree(self.temp_media, ignore_errors=True)

    def test_unauthenticated_seller_endpoints_are_rejected(self):
        self.assertEqual(
            self.client.get(reverse('seller:profile')).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            self.client.post(reverse('seller:onboarding'), {}, format='json').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            self.client.get(reverse('seller:dashboard')).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            self.client.post(reverse('seller:listings'), {}, format='json').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_onboarding_multiple_capabilities_and_validation(self):
        self.client.force_authenticate(user=self.seller_a)

        # Reject missing capabilities
        bad = self.client.post(
            reverse('seller:onboarding'),
            {
                'display_name': 'Alpha Studio',
                'location': 'Model Town',
                'can_sell_products': False,
                'can_rent_items': False,
                'can_offer_services': False,
            },
            format='json',
        )
        self.assertEqual(bad.status_code, status.HTTP_400_BAD_REQUEST)

        # Enable multiple capabilities
        ok = self.client.post(
            reverse('seller:onboarding'),
            {
                'display_name': 'Alpha Local Goods',
                'description': 'Tools, furniture, and repair services.',
                'phone_number': '+91 9876543210',
                'location': 'Model Town, Panipat',
                'can_sell_products': True,
                'can_rent_items': True,
                'can_offer_services': False,
            },
            format='json',
        )
        self.assertEqual(ok.status_code, status.HTTP_201_CREATED)
        self.assertTrue(ok.data['onboarded'])
        self.assertTrue(ok.data['profile']['can_sell_products'])
        self.assertTrue(ok.data['profile']['can_rent_items'])
        self.assertFalse(ok.data['profile']['can_offer_services'])

    def test_create_sale_rental_service_draft_publish_and_public_visibility(self):
        self.client.force_authenticate(user=self.seller_a)
        SellerProfile.objects.create(
            user=self.seller_a,
            display_name='Alpha Goods',
            location='Central Area',
            can_sell_products=True,
            can_rent_items=True,
            can_offer_services=True,
        )

        # 1. Draft sale listing
        draft_res = self.client.post(
            reverse('seller:listings'),
            {
                'listing_type': 'sale',
                'title': 'Draft Wooden Desk',
                'status': 'draft',
            },
            format='json',
        )
        self.assertEqual(draft_res.status_code, status.HTTP_201_CREATED)
        draft_id = draft_res.data['id']

        # 2. Publish invalid sale (missing condition/price) fails
        bad_pub = self.client.post(
            reverse('seller:listings'),
            {
                'listing_type': 'sale',
                'title': 'Incomplete Chair',
                'category': 'Furniture',
                'description': 'Clean wooden chair for study use.',
                'location': 'Central Area',
                'status': 'active',
            },
            format='json',
        )
        self.assertEqual(bad_pub.status_code, status.HTTP_400_BAD_REQUEST)

        # 3. Publish valid sale listing (attempting to spoof owner should be ignored)
        sale_res = self.client.post(
            reverse('seller:listings'),
            {
                'owner': self.seller_b.id,
                'listing_type': 'sale',
                'title': 'Oak Study Desk',
                'category': 'Furniture',
                'description': 'Solid oak desk in clean working condition.',
                'price': '3200.00',
                'condition': 'Good',
                'location': 'Central Area',
                'status': 'active',
            },
            format='json',
        )
        self.assertEqual(sale_res.status_code, status.HTTP_201_CREATED)
        sale_id = sale_res.data['id']
        self.assertEqual(Listing.objects.get(pk=sale_id).owner_id, self.seller_a.id)

        # 4. Publish valid rental listing
        rental_res = self.client.post(
            reverse('seller:listings'),
            {
                'listing_type': 'rental',
                'title': 'DSLR Camera Kit',
                'category': 'Electronics',
                'description': '24MP DSLR with 50mm lens and spare battery.',
                'price': '750.00',
                'price_unit': 'day',
                'deposit': '2000.00',
                'availability': 'Available',
                'rental_terms': 'Return undamaged with charger.',
                'location': 'Central Area',
                'status': 'active',
            },
            format='json',
        )
        self.assertEqual(rental_res.status_code, status.HTTP_201_CREATED)

        # 5. Publish quotation-based service listing (no fixed price forced!)
        service_res = self.client.post(
            reverse('seller:listings'),
            {
                'listing_type': 'service',
                'title': 'Custom Carpentry Repairs',
                'category': 'Carpentry',
                'description': 'Door hinge alignment, shelving, and wardrobe repair.',
                'pricing_type': 'quotation',
                'availability': 'Mon–Sat, 9 AM – 6 PM',
                'location': 'Central Area',
                'status': 'active',
            },
            format='json',
        )
        self.assertEqual(service_res.status_code, status.HTTP_201_CREATED)
        self.assertIsNone(service_res.data['price'])

        # 6. Public endpoint exposes ONLY active listings (3 active, excludes draft_id)
        self.client.force_authenticate(user=None)
        pub_res = self.client.get(reverse('seller:public-listings'))
        self.assertEqual(pub_res.status_code, status.HTTP_200_OK)
        pub_ids = [item['id'] for item in pub_res.data['results']]
        self.assertEqual(len(pub_ids), 3)
        self.assertNotIn(draft_id, pub_ids)

        # 7. Seller A pauses, resumes, archives, and deletes
        self.client.force_authenticate(user=self.seller_a)
        pause_res = self.client.post(reverse('seller:listing-pause', args=[sale_id]))
        self.assertEqual(pause_res.status_code, status.HTTP_200_OK)
        self.assertEqual(pause_res.data['status'], 'paused')

        # Paused listing is hidden from public feed
        self.client.force_authenticate(user=None)
        pub_after_pause = self.client.get(reverse('seller:public-listings'))
        self.assertNotIn(sale_id, [i['id'] for i in pub_after_pause.data['results']])

        self.client.force_authenticate(user=self.seller_a)
        resume_res = self.client.post(reverse('seller:listing-resume', args=[sale_id]))
        self.assertEqual(resume_res.status_code, status.HTTP_200_OK)
        self.assertEqual(resume_res.data['status'], 'active')

        archive_res = self.client.post(reverse('seller:listing-archive', args=[sale_id]))
        self.assertEqual(archive_res.status_code, status.HTTP_200_OK)
        self.assertEqual(archive_res.data['status'], 'archived')

        del_res = self.client.delete(reverse('seller:listing-detail', args=[draft_id]))
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)

    def test_ownership_enforcement_prevents_cross_seller_edit_or_delete(self):
        listing = Listing.objects.create(
            owner=self.seller_a,
            listing_type='sale',
            title='Seller A Item',
            category='Furniture',
            description='Owned exclusively by Seller A.',
            price='1500.00',
            condition='Good',
            location='North Area',
            status='active',
        )

        self.client.force_authenticate(user=self.seller_b)
        self.assertEqual(
            self.client.get(reverse('seller:listing-detail', args=[listing.id])).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.patch(
                reverse('seller:listing-detail', args=[listing.id]),
                {'title': 'Hijacked'},
                format='json',
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.post(reverse('seller:listing-pause', args=[listing.id])).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.delete(reverse('seller:listing-detail', args=[listing.id])).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertTrue(Listing.objects.filter(pk=listing.id).exists())

    def test_image_upload_validation_rejects_fake_extension_and_accepts_valid_png(self):
        with override_settings(MEDIA_ROOT=self.temp_media):
            self.client.force_authenticate(user=self.seller_a)
            listing = Listing.objects.create(
                owner=self.seller_a,
                listing_type='sale',
                title='Camera Tripod',
                category='Electronics',
                description='Aluminum tripod in good shape.',
                price='1200.00',
                condition='Good',
                location='East Area',
                status='active',
            )

            # Reject spoofed .png file containing plain text
            fake_img = SimpleUploadedFile(
                'evil.png', b'not-really-an-image', content_type='image/png'
            )
            bad_res = self.client.post(
                reverse('seller:listing-images', args=[listing.id]),
                {'uploaded_images': fake_img},
                format='multipart',
            )
            self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

            # Accept genuine PNG image
            valid_img = _make_test_image('tripod.png')
            ok_res = self.client.post(
                reverse('seller:listing-images', args=[listing.id]),
                {'uploaded_images': valid_img},
                format='multipart',
            )
            self.assertEqual(ok_res.status_code, status.HTTP_201_CREATED)
            self.assertEqual(len(ok_res.data), 1)
            self.assertEqual(listing.images.count(), 1)


class NearbyDiscoveryAndLocationPrivacyTests(APITestCase):
    def setUp(self):
        self.seller = User.objects.create_user(
            email='geoseller@example.com',
            full_name='Geo Seller',
            password='StrongPassword!2026',
        )
        SellerProfile.objects.create(
            user=self.seller,
            display_name='Panipat Studio',
            phone_number='+91 9876543210',
            location='Model Town, Panipat',
            locality='Model Town',
            city='Panipat',
            state='Haryana',
            can_sell_products=True,
            can_rent_items=True,
            can_offer_services=True,
        )

        # Listing 1: Center point (Panipat Model Town ~29.3909, 76.9635)
        self.near_listing = Listing.objects.create(
            owner=self.seller,
            listing_type='sale',
            title='Oak Desk Near Center',
            category='Furniture',
            description='Solid oak desk kept indoors.',
            price='4000.00',
            condition='Good',
            address='House 42, Street 7 (Private)',
            locality='Model Town',
            city='Panipat',
            state='Haryana',
            postal_code='132103',
            latitude='29.390900',
            longitude='76.963500',
            location='Model Town, Panipat',
            status='active',
        )

        # Listing 2: ~4.2 km away from center
        self.mid_listing = Listing.objects.create(
            owner=self.seller,
            listing_type='rental',
            title='Power Drill 4km Away',
            category='Tools & Equipment',
            description='Cordless drill kit ready for weekend projects.',
            price='350.00',
            price_unit='day',
            availability='Available',
            locality='Sector 12',
            city='Panipat',
            state='Haryana',
            latitude='29.425000',
            longitude='76.982000',
            location='Sector 12, Panipat',
            status='active',
        )

        # Listing 3: ~18 km away
        self.far_listing = Listing.objects.create(
            owner=self.seller,
            listing_type='service',
            title='Electrical Service 18km Away',
            category='Electrician',
            description='Switchboard diagnostics and wiring service.',
            pricing_type='starting',
            price='400.00',
            service_radius_km=25,
            locality='Samalkha',
            city='Panipat',
            state='Haryana',
            latitude='29.235000',
            longitude='77.015000',
            location='Samalkha, Panipat',
            status='active',
        )

    def test_coordinate_validation_rejects_invalid_and_unpaired_coords(self):
        self.client.force_authenticate(user=self.seller)
        bad_lat = self.client.post(
            reverse('seller:listings'),
            {
                'listing_type': 'sale',
                'title': 'Invalid Lat',
                'category': 'Furniture',
                'description': 'Testing invalid latitude bounds.',
                'price': '1000',
                'condition': 'Good',
                'location': 'Panipat',
                'latitude': '95.0',
                'longitude': '76.9',
                'status': 'active',
            },
            format='json',
        )
        self.assertEqual(bad_lat.status_code, status.HTTP_400_BAD_REQUEST)

        unpaired = self.client.post(
            reverse('seller:listings'),
            {
                'listing_type': 'sale',
                'title': 'Unpaired Coords',
                'category': 'Furniture',
                'description': 'Testing unpaired coordinates.',
                'price': '1000',
                'condition': 'Good',
                'location': 'Panipat',
                'latitude': '29.39',
                'status': 'active',
            },
            format='json',
        )
        self.assertEqual(unpaired.status_code, status.HTTP_400_BAD_REQUEST)

    def test_nearby_radius_filtering_distance_sorting_and_invalid_params(self):
        url = reverse('seller:public-listings')

        # 3 km radius -> only near_listing
        r3 = self.client.get(
            url, {'lat': '29.3909', 'lng': '76.9635', 'radius_km': '3', 'sort': 'distance'}
        )
        self.assertEqual(r3.status_code, status.HTTP_200_OK)
        ids_3 = [item['id'] for item in r3.data['results']]
        self.assertEqual(ids_3, [self.near_listing.id])
        self.assertEqual(r3.data['results'][0]['distance_km'], 0.0)

        # 5 km radius -> near_listing + mid_listing sorted by distance
        r5 = self.client.get(
            url, {'lat': '29.3909', 'lng': '76.9635', 'radius_km': '5', 'sort': 'distance'}
        )
        self.assertEqual(r5.status_code, status.HTTP_200_OK)
        ids_5 = [item['id'] for item in r5.data['results']]
        self.assertEqual(ids_5, [self.near_listing.id, self.mid_listing.id])
        self.assertLess(
            r5.data['results'][0]['distance_km'],
            r5.data['results'][1]['distance_km'],
        )

        # 25 km radius -> all 3 listings
        r25 = self.client.get(
            url, {'lat': '29.3909', 'lng': '76.9635', 'radius_km': '25', 'sort': 'distance'}
        )
        self.assertEqual(len(r25.data['results']), 3)

        # Invalid radius rejected
        bad_rad = self.client.get(
            url, {'lat': '29.3909', 'lng': '76.9635', 'radius_km': '999'}
        )
        self.assertEqual(bad_rad.status_code, status.HTTP_400_BAD_REQUEST)

    def test_public_endpoints_hide_exact_address_and_exact_coordinates(self):
        pub_list = self.client.get(reverse('seller:public-listings'))
        item = [x for x in pub_list.data['results'] if x['id'] == self.near_listing.id][0]

        self.assertNotIn('address', item)
        self.assertNotIn('postal_code', item)
        self.assertNotIn('latitude', item)
        self.assertNotIn('longitude', item)
        self.assertNotIn('phone_number', item)
        self.assertEqual(item['public_location'], 'Model Town, Panipat')
        # Approximate coords are rounded to 2 decimals (~1.1 km)
        self.assertEqual(item['approximate_latitude'], 29.39)
        self.assertEqual(item['approximate_longitude'], 76.96)

        detail = self.client.get(
            reverse('seller:public-listing-detail', args=[self.near_listing.id])
        )
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertNotIn('address', detail.data)
        self.assertNotIn('postal_code', detail.data)

    def test_nearby_availability_summary_endpoint(self):
        summary = self.client.get(
            reverse('seller:nearby-summary'),
            {'lat': '29.3909', 'lng': '76.9635', 'radius_km': '5'},
        )
        self.assertEqual(summary.status_code, status.HTTP_200_OK)
        self.assertEqual(summary.data['matching_listings_count'], 2)
