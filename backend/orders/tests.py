from datetime import timedelta
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from seller.models import Listing, SellerProfile

from .models import InAppNotification, Transaction

User = get_user_model()


class TransactionWorkflowsTests(APITestCase):
    def setUp(self):
        self.seller1 = User.objects.create_user(
            email='seller1@example.com',
            full_name='Seller One',
            password='Password123!',
        )
        SellerProfile.objects.create(
            user=self.seller1,
            display_name='One Neighbourhood Store',
            location='Model Town, Panipat',
            can_sell_products=True,
            can_rent_items=True,
            can_offer_services=True,
        )
        self.seller2 = User.objects.create_user(
            email='seller2@example.com',
            full_name='Seller Two',
            password='Password123!',
        )
        SellerProfile.objects.create(
            user=self.seller2,
            display_name='Two Rentals',
            location='Sector 11, Panipat',
            can_sell_products=True,
            can_rent_items=True,
            can_offer_services=True,
        )
        self.customer1 = User.objects.create_user(
            email='customer1@example.com',
            full_name='Customer One',
            password='Password123!',
        )
        self.customer2 = User.objects.create_user(
            email='customer2@example.com',
            full_name='Customer Two',
            password='Password123!',
        )

        self.sale_listing = Listing.objects.create(
            owner=self.seller1,
            listing_type=Listing.TYPE_SALE,
            title='Study Desk Oak',
            category='Furniture',
            description='Solid oak desk in clean condition.',
            pricing_type=Listing.PRICING_FIXED,
            price=Decimal('2500.00'),
            condition='Good',
            locality='Model Town',
            city='Panipat',
            address='Private House 12',
            postal_code='132103',
            latitude=Decimal('29.390900'),
            longitude=Decimal('76.963500'),
            location='Model Town, Panipat',
            status=Listing.STATUS_ACTIVE,
        )

        self.rental_listing = Listing.objects.create(
            owner=self.seller1,
            listing_type=Listing.TYPE_RENTAL,
            title='Mirrorless Camera Kit',
            category='Photography',
            description='Includes 50mm lens and extra battery.',
            pricing_type=Listing.PRICING_FIXED,
            price=Decimal('600.00'),
            price_unit='day',
            deposit=Decimal('3000.00'),
            availability='Available',
            location='Model Town, Panipat',
            status=Listing.STATUS_ACTIVE,
        )

        self.weekly_rental_listing = Listing.objects.create(
            owner=self.seller2,
            listing_type=Listing.TYPE_RENTAL,
            title='Event Projector',
            category='Electronics',
            description='HD projector rented per week.',
            pricing_type=Listing.PRICING_FIXED,
            price=Decimal('1400.00'),
            price_unit='week',
            deposit=Decimal('2000.00'),
            availability='Available',
            location='Sector 11, Panipat',
            status=Listing.STATUS_ACTIVE,
        )

        self.service_listing = Listing.objects.create(
            owner=self.seller1,
            listing_type=Listing.TYPE_SERVICE,
            title='Licensed Electrician Visit',
            category='Electrical',
            description='Home wiring inspection and repairs.',
            pricing_type=Listing.PRICING_STARTING,
            price=Decimal('499.00'),
            price_unit='starting',
            availability='Mon-Sat',
            location='Model Town, Panipat',
            status=Listing.STATUS_ACTIVE,
        )

        self.draft_listing = Listing.objects.create(
            owner=self.seller1,
            listing_type=Listing.TYPE_SALE,
            title='Draft Unlisted Item',
            category='Electronics',
            description='Not published yet.',
            pricing_type=Listing.PRICING_FIXED,
            price=Decimal('1000.00'),
            location='Model Town, Panipat',
            status=Listing.STATUS_DRAFT,
        )

    def test_13_unauthenticated_users_cannot_create_or_modify_transactions(self):
        res = self.client.post('/api/orders/', {'listing_id': self.sale_listing.id, 'quantity': 1})
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        res2 = self.client.post('/api/rentals/', {})
        self.assertEqual(res2.status_code, status.HTTP_401_UNAUTHORIZED)

        res3 = self.client.post('/api/service-bookings/', {})
        self.assertEqual(res3.status_code, status.HTTP_401_UNAUTHORIZED)

        res4 = self.client.get('/api/seller/orders/')
        self.assertEqual(res4.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_1_2_3_4_12_purchase_workflow_accept_reject_snapshot_and_privacy(self):
        # 1. Customer submits purchase request (even if client tampers with price)
        self.client.force_authenticate(user=self.customer1)
        res = self.client.post(
            '/api/orders/',
            {
                'listing_id': self.sale_listing.id,
                'quantity': 2,
                'fulfilment_preference': 'pickup',
                'customer_note': 'Can pick up Saturday evening.',
                'unit_price_snapshot': '1.00',
                'payment_status': 'paid',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        order_id = res.data['id']
        self.assertEqual(res.data['status'], Transaction.STATUS_PENDING)
        self.assertEqual(res.data['payment_status'], Transaction.PAYMENT_NOT_INITIATED)
        self.assertEqual(Decimal(res.data['unit_price_snapshot']), Decimal('2500.00'))
        self.assertEqual(Decimal(res.data['subtotal_amount']), Decimal('5000.00'))
        self.assertNotIn('Private House 12', str(res.data))
        self.assertNotIn('132103', str(res.data))

        # Seller receives notification
        self.assertTrue(
            InAppNotification.objects.filter(
                recipient=self.seller1,
                transaction_id=order_id,
                notification_type='order_created',
            ).exists()
        )

        # Customer cannot accept their own purchase via seller endpoint
        tamper_res = self.client.post(f'/api/seller/orders/{order_id}/accept/')
        self.assertEqual(tamper_res.status_code, status.HTTP_404_NOT_FOUND)

        # 2. Seller views incoming request
        self.client.force_authenticate(user=self.seller1)
        seller_list = self.client.get('/api/seller/orders/?filter=pending')
        self.assertEqual(seller_list.status_code, status.HTTP_200_OK)
        self.assertEqual(len(seller_list.data['results']), 1)
        self.assertEqual(seller_list.data['results'][0]['id'], order_id)
        self.assertEqual(seller_list.data['results'][0]['customer_name'], 'Customer One')

        # 3. Seller accepts -> processing -> ready_for_pickup -> completed
        accept_res = self.client.post(
            f'/api/seller/orders/{order_id}/accept/',
            {'seller_note': 'Reserved for Saturday pickup.'},
            format='json',
        )
        self.assertEqual(accept_res.status_code, status.HTTP_200_OK)
        self.assertEqual(accept_res.data['status'], Transaction.STATUS_ACCEPTED)

        ready_res = self.client.post(
            f'/api/seller/orders/{order_id}/status/',
            {'status': Transaction.STATUS_READY_FOR_PICKUP},
            format='json',
        )
        self.assertEqual(ready_res.status_code, status.HTTP_200_OK)
        self.assertEqual(ready_res.data['status'], Transaction.STATUS_READY_FOR_PICKUP)

        # 12. Mutate listing price: snapshot on existing order remains 2500 / 5000
        self.sale_listing.price = Decimal('3900.00')
        self.sale_listing.save(update_fields=['price'])

        # 4. Customer sees updated status and preserved price snapshot
        self.client.force_authenticate(user=self.customer1)
        cust_detail = self.client.get(f'/api/orders/{order_id}/')
        self.assertEqual(cust_detail.status_code, status.HTTP_200_OK)
        self.assertEqual(cust_detail.data['status'], Transaction.STATUS_READY_FOR_PICKUP)
        self.assertEqual(Decimal(cust_detail.data['unit_price_snapshot']), Decimal('2500.00'))
        self.assertEqual(Decimal(cust_detail.data['subtotal_amount']), Decimal('5000.00'))

        # Also verify reject flow on a fresh order
        res2 = self.client.post(
            '/api/orders/',
            {'listing_id': self.sale_listing.id, 'quantity': 1},
            format='json',
        )
        self.assertEqual(res2.status_code, status.HTTP_201_CREATED)
        order2_id = res2.data['id']
        self.client.force_authenticate(user=self.seller1)
        rej = self.client.post(
            f'/api/seller/orders/{order2_id}/reject/',
            {'seller_note': 'Sold out locally.'},
            format='json',
        )
        self.assertEqual(rej.status_code, status.HTTP_200_OK)
        self.assertEqual(rej.data['status'], Transaction.STATUS_REJECTED)

    def test_5_6_ownership_isolation_for_customers_and_sellers(self):
        self.client.force_authenticate(user=self.customer1)
        res = self.client.post(
            '/api/orders/',
            {'listing_id': self.sale_listing.id, 'quantity': 1},
            format='json',
        )
        order_id = res.data['id']

        # Customer 2 cannot read or cancel Customer 1's transaction
        self.client.force_authenticate(user=self.customer2)
        self.assertEqual(self.client.get(f'/api/orders/{order_id}/').status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.client.post(f'/api/orders/{order_id}/cancel/').status_code,
            status.HTTP_404_NOT_FOUND,
        )

        # Seller 2 cannot read, accept, or reject Seller 1's transaction
        self.client.force_authenticate(user=self.seller2)
        self.assertEqual(
            self.client.get(f'/api/seller/orders/{order_id}/').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.post(f'/api/seller/orders/{order_id}/accept/').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.post(f'/api/seller/orders/{order_id}/reject/').status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_7_8_9_rental_pricing_validation_and_overlap_prevention(self):
        today = timezone.localdate()
        start = today + timedelta(days=3)
        end = today + timedelta(days=5)  # 3 inclusive days: 600 * 3 = 1800, deposit 3000

        # 8. Invalid dates rejected (past start date & end < start)
        self.client.force_authenticate(user=self.customer1)
        past_res = self.client.post(
            '/api/rentals/',
            {
                'listing_id': self.rental_listing.id,
                'start_date': (today - timedelta(days=1)).isoformat(),
                'end_date': start.isoformat(),
            },
            format='json',
        )
        self.assertEqual(past_res.status_code, status.HTTP_400_BAD_REQUEST)

        inverted_res = self.client.post(
            '/api/rentals/',
            {
                'listing_id': self.rental_listing.id,
                'start_date': end.isoformat(),
                'end_date': start.isoformat(),
            },
            format='json',
        )
        self.assertEqual(inverted_res.status_code, status.HTTP_400_BAD_REQUEST)

        # 7. Valid daily rental booking calculation & separate deposit
        r1 = self.client.post(
            '/api/rentals/',
            {
                'listing_id': self.rental_listing.id,
                'start_date': start.isoformat(),
                'end_date': end.isoformat(),
            },
            format='json',
        )
        self.assertEqual(r1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(r1.data['rental_duration_days'], 3)
        self.assertEqual(Decimal(r1.data['subtotal_amount']), Decimal('1800.00'))
        self.assertEqual(Decimal(r1.data['deposit_snapshot']), Decimal('3000.00'))
        self.assertEqual(Decimal(r1.data['estimated_total_amount']), Decimal('4800.00'))
        r1_id = r1.data['id']

        # Weekly rental pricing check (9 inclusive days => ceil(9/7) = 2 weeks * 1400 = 2800)
        w_res = self.client.post(
            '/api/rentals/',
            {
                'listing_id': self.weekly_rental_listing.id,
                'start_date': (today + timedelta(days=10)).isoformat(),
                'end_date': (today + timedelta(days=18)).isoformat(),
            },
            format='json',
        )
        self.assertEqual(w_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(w_res.data['rental_duration_days'], 9)
        self.assertEqual(w_res.data['rental_units_charged'], 2)
        self.assertEqual(Decimal(w_res.data['subtotal_amount']), Decimal('2800.00'))

        # Customer 2 requests an overlapping pending rental before Seller 1 accepts R1
        self.client.force_authenticate(user=self.customer2)
        r2 = self.client.post(
            '/api/rentals/',
            {
                'listing_id': self.rental_listing.id,
                'start_date': (start + timedelta(days=1)).isoformat(),
                'end_date': (end + timedelta(days=2)).isoformat(),
            },
            format='json',
        )
        self.assertEqual(r2.status_code, status.HTTP_201_CREATED)
        r2_id = r2.data['id']

        # Seller 1 accepts R1 -> status becomes Confirmed
        self.client.force_authenticate(user=self.seller1)
        acc1 = self.client.post(f'/api/seller/orders/{r1_id}/accept/')
        self.assertEqual(acc1.status_code, status.HTTP_200_OK)
        self.assertEqual(acc1.data['status'], Transaction.STATUS_CONFIRMED)

        # 9. Seller 1 tries to confirm overlapping R2 -> rejected (409 Conflict)
        acc2 = self.client.post(f'/api/seller/orders/{r2_id}/accept/')
        self.assertEqual(acc2.status_code, status.HTTP_409_CONFLICT)

        # 9b. New customer request overlapping confirmed R1 -> rejected on creation (409 Conflict)
        self.client.force_authenticate(user=self.customer2)
        r3 = self.client.post(
            '/api/rentals/',
            {
                'listing_id': self.rental_listing.id,
                'start_date': end.isoformat(),
                'end_date': (end + timedelta(days=1)).isoformat(),
            },
            format='json',
        )
        self.assertEqual(r3.status_code, status.HTTP_409_CONFLICT)

        # Non-overlapping future dates succeed
        r4 = self.client.post(
            '/api/rentals/',
            {
                'listing_id': self.rental_listing.id,
                'start_date': (end + timedelta(days=1)).isoformat(),
                'end_date': (end + timedelta(days=2)).isoformat(),
            },
            format='json',
        )
        self.assertEqual(r4.status_code, status.HTTP_201_CREATED)

        # Seller advances R1: active -> returned -> completed
        self.client.force_authenticate(user=self.seller1)
        for next_st in (
            Transaction.STATUS_ACTIVE,
            Transaction.STATUS_RETURNED,
            Transaction.STATUS_COMPLETED,
        ):
            step_res = self.client.post(
                f'/api/seller/orders/{r1_id}/status/',
                {'status': next_st},
                format='json',
            )
            self.assertEqual(step_res.status_code, status.HTTP_200_OK)

    def test_10_11_service_booking_reschedule_and_invalid_transitions(self):
        today = timezone.localdate()
        req_date = today + timedelta(days=2)

        self.client.force_authenticate(user=self.customer1)
        res = self.client.post(
            '/api/service-bookings/',
            {
                'listing_id': self.service_listing.id,
                'service_date': req_date.isoformat(),
                'service_time_window': 'Morning (9 AM - 12 PM)',
                'work_description': 'Install ceiling fan and check MCB.',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        booking_id = res.data['id']
        # Initial status is pending, NOT confirmed
        self.assertEqual(res.data['status'], Transaction.STATUS_PENDING)

        # 11. Invalid transition rejected: pending service -> completed directly
        self.client.force_authenticate(user=self.seller1)
        bad_res = self.client.post(
            f'/api/seller/orders/{booking_id}/status/',
            {'status': Transaction.STATUS_COMPLETED},
            format='json',
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Seller proposes reschedule
        proposed_day = today + timedelta(days=4)
        resched = self.client.post(
            f'/api/seller/orders/{booking_id}/status/',
            {
                'status': Transaction.STATUS_RESCHEDULE_PROPOSED,
                'proposed_date': proposed_day.isoformat(),
                'proposed_time_window': 'Afternoon (2 PM - 5 PM)',
                'seller_note': 'Morning slot is booked; afternoon works.',
            },
            format='json',
        )
        self.assertEqual(resched.status_code, status.HTTP_200_OK)
        self.assertEqual(resched.data['status'], Transaction.STATUS_RESCHEDULE_PROPOSED)

        # Customer accepts reschedule -> status Confirmed & date/time updated
        self.client.force_authenticate(user=self.customer1)
        acc_resched = self.client.post(f'/api/service-bookings/{booking_id}/accept-reschedule/')
        self.assertEqual(acc_resched.status_code, status.HTTP_200_OK)
        self.assertEqual(acc_resched.data['status'], Transaction.STATUS_CONFIRMED)
        self.assertEqual(acc_resched.data['service_date'], proposed_day.isoformat())
        self.assertEqual(acc_resched.data['service_time_window'], 'Afternoon (2 PM - 5 PM)')

        # Seller completes service
        self.client.force_authenticate(user=self.seller1)
        for st in (Transaction.STATUS_IN_PROGRESS, Transaction.STATUS_COMPLETED):
            s_res = self.client.post(
                f'/api/seller/orders/{booking_id}/status/',
                {'status': st},
                format='json',
            )
            self.assertEqual(s_res.status_code, status.HTTP_200_OK)

        # 11b. Completed -> Pending is rejected
        reopen = self.client.post(
            f'/api/seller/orders/{booking_id}/status/',
            {'status': Transaction.STATUS_PENDING},
            format='json',
        )
        self.assertEqual(reopen.status_code, status.HTTP_400_BAD_REQUEST)

    def test_draft_and_self_order_rejected_and_notifications_work(self):
        self.client.force_authenticate(user=self.customer1)
        draft_res = self.client.post(
            '/api/orders/',
            {'listing_id': self.draft_listing.id, 'quantity': 1},
            format='json',
        )
        self.assertEqual(draft_res.status_code, status.HTTP_400_BAD_REQUEST)

        self.client.force_authenticate(user=self.seller1)
        self_res = self.client.post(
            '/api/orders/',
            {'listing_id': self.sale_listing.id, 'quantity': 1},
            format='json',
        )
        self.assertEqual(self_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Notifications endpoint check
        self.client.force_authenticate(user=self.customer1)
        self.client.post(
            '/api/orders/',
            {'listing_id': self.sale_listing.id, 'quantity': 1},
            format='json',
        )
        self.client.force_authenticate(user=self.seller1)
        notifs = self.client.get('/api/notifications/')
        self.assertEqual(notifs.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(notifs.data['unread_count'], 1)
        mark_all = self.client.post('/api/notifications/read-all/')
        self.assertEqual(mark_all.status_code, status.HTTP_200_OK)
        after = self.client.get('/api/notifications/')
        self.assertEqual(after.data['unread_count'], 0)
