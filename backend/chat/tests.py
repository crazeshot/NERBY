from decimal import Decimal
from channels.routing import URLRouter
from channels.testing import WebsocketCommunicator
from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import TransactionTestCase
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken

from orders.models import InAppNotification, Transaction
from seller.models import Listing, SellerProfile

from .middleware import CookieJWTAuthMiddleware
from .models import Conversation, ConversationReport, Message
from .routing import websocket_urlpatterns

User = get_user_model()


class MessagingRestTests(APITestCase):
    def setUp(self):
        self.seller = User.objects.create_user(
            email='chatseller@example.com',
            full_name='Seller Chat',
            phone_number='9876543210',
            password='Password123!',
        )
        SellerProfile.objects.create(
            user=self.seller,
            display_name='Panipat Craft Studio',
            location='Model Town, Panipat',
            address='Private Studio 99',
            postal_code='132103',
            can_sell_products=True,
            can_rent_items=True,
            can_offer_services=True,
        )
        self.customer = User.objects.create_user(
            email='chatcustomer@example.com',
            full_name='Customer Chat',
            phone_number='9111122222',
            password='Password123!',
        )
        self.outsider = User.objects.create_user(
            email='chatoutsider@example.com',
            full_name='Outsider User',
            password='Password123!',
        )

        self.listing = Listing.objects.create(
            owner=self.seller,
            listing_type=Listing.TYPE_SALE,
            title='Handwoven Cotton Rug',
            category='Home & Living',
            description='Minimalist geometric rug.',
            pricing_type=Listing.PRICING_FIXED,
            price=Decimal('1800.00'),
            condition='New',
            location='Model Town, Panipat',
            status=Listing.STATUS_ACTIVE,
        )

        self.order = Transaction.objects.create(
            customer=self.customer,
            seller=self.seller,
            listing=self.listing,
            transaction_type=Transaction.TYPE_PURCHASE,
            status=Transaction.STATUS_PENDING,
            listing_title_snapshot=self.listing.title,
            listing_type_snapshot=self.listing.listing_type,
            seller_name_snapshot='Panipat Craft Studio',
            unit_price_snapshot=Decimal('1800.00'),
            subtotal_amount=Decimal('1800.00'),
            estimated_total_amount=Decimal('1800.00'),
            quantity=1,
        )

    def test_1_2_3_4_5_6_7_start_reuse_send_persist_unread_read_and_privacy(self):
        # 1. Customer starts conversation from listing with initial message
        self.client.force_authenticate(user=self.customer)
        res1 = self.client.post(
            '/api/messages/conversations/',
            {
                'listing_id': self.listing.id,
                'initial_message': 'Hi, is this rug still available?',
            },
            format='json',
        )
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        conv_id = res1.data['id']
        self.assertEqual(res1.data['conversation_type'], Conversation.TYPE_PRODUCT_ENQUIRY)
        # Privacy: no personal emails/phones/addresses exposed
        payload_str = str(res1.data)
        self.assertNotIn('chatseller@example.com', payload_str)
        self.assertNotIn('9876543210', payload_str)
        self.assertNotIn('Private Studio 99', payload_str)

        # 2. Starting again on same listing reuses existing conversation
        res2 = self.client.post(
            '/api/messages/conversations/',
            {'listing_id': self.listing.id},
            format='json',
        )
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertEqual(res2.data['id'], conv_id)

        # 3. Seller views conversation list -> unread count stays 1 (opening list does NOT mark read)
        self.client.force_authenticate(user=self.seller)
        list_res = self.client.get('/api/messages/conversations/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data['results']), 1)
        self.assertEqual(list_res.data['results'][0]['unread_count'], 1)
        self.assertEqual(list_res.data['total_unread'], 1)

        unread_res = self.client.get('/api/messages/unread-count/')
        self.assertEqual(unread_res.data['total_unread'], 1)

        # In-app notification created for seller
        self.assertTrue(
            InAppNotification.objects.filter(
                recipient=self.seller, notification_type='new_message'
            ).exists()
        )

        # 7. Seller marks conversation read when opening it
        read_res = self.client.post(f'/api/messages/conversations/{conv_id}/read/')
        self.assertEqual(read_res.status_code, status.HTTP_200_OK)
        self.assertEqual(read_res.data['marked_count'], 1)
        self.assertEqual(read_res.data['total_unread'], 0)

        # 4. Seller replies -> Customer sees message & read receipt on own messages
        reply_res = self.client.post(
            f'/api/messages/conversations/{conv_id}/messages/',
            {'content': 'Yes, available for pickup this evening!'},
            format='json',
        )
        self.assertEqual(reply_res.status_code, status.HTTP_201_CREATED)

        # 5. Persistence & chronological ordering
        self.client.force_authenticate(user=self.customer)
        hist_res = self.client.get(f'/api/messages/conversations/{conv_id}/messages/')
        self.assertEqual(hist_res.status_code, status.HTTP_200_OK)
        msgs = hist_res.data['results']
        self.assertEqual(len(msgs), 2)
        self.assertTrue(msgs[0]['is_read'])
        self.assertFalse(msgs[1]['is_read'])
        self.assertEqual(
            self.client.get('/api/messages/unread-count/').data['total_unread'], 1
        )

    def test_8_9_10_11_security_self_message_and_tampering_rejected(self):
        # 10. Seller cannot message themselves via their own listing
        self.client.force_authenticate(user=self.seller)
        self_res = self.client.post(
            '/api/messages/conversations/',
            {'listing_id': self.listing.id},
            format='json',
        )
        self.assertEqual(self_res.status_code, status.HTTP_400_BAD_REQUEST)

        # 11. Cannot create arbitrary conversation by spoofing participant IDs
        spoof_res = self.client.post(
            '/api/messages/conversations/',
            {'recipient_id': self.outsider.id, 'customer_id': self.customer.id},
            format='json',
        )
        self.assertEqual(spoof_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Customer starts legit conversation
        self.client.force_authenticate(user=self.customer)
        conv_res = self.client.post(
            '/api/messages/conversations/',
            {'transaction_id': self.order.id},
            format='json',
        )
        self.assertEqual(conv_res.status_code, status.HTTP_201_CREATED)
        conv_id = conv_res.data['id']
        self.assertEqual(conv_res.data['conversation_type'], Conversation.TYPE_PURCHASE_ORDER)

        # Seller opening same transaction reuses exact conversation
        self.client.force_authenticate(user=self.seller)
        reused_res = self.client.post(
            '/api/messages/conversations/',
            {'transaction_id': self.order.id},
            format='json',
        )
        self.assertEqual(reused_res.status_code, status.HTTP_200_OK)
        self.assertEqual(reused_res.data['id'], conv_id)

        # 8 & 9. Outsider cannot view conversation, read messages, or send messages
        self.client.force_authenticate(user=self.outsider)
        self.assertEqual(
            self.client.get(f'/api/messages/conversations/{conv_id}/').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.get(f'/api/messages/conversations/{conv_id}/messages/').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.post(
                f'/api/messages/conversations/{conv_id}/messages/',
                {'content': 'Trying to intrude'},
                format='json',
            ).status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_13_block_prevents_new_messages_and_report_works(self):
        self.client.force_authenticate(user=self.customer)
        conv = self.client.post(
            '/api/messages/conversations/',
            {'listing_id': self.listing.id, 'initial_message': 'Hello'},
            format='json',
        ).data

        # Customer blocks seller
        block_res = self.client.post(f'/api/messages/conversations/{conv["id"]}/block/')
        self.assertEqual(block_res.status_code, status.HTTP_200_OK)
        self.assertTrue(block_res.data['is_blocked'])

        # Neither side can send new messages while blocked
        self.assertEqual(
            self.client.post(
                f'/api/messages/conversations/{conv["id"]}/messages/',
                {'content': 'Blocked msg'},
                format='json',
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.client.force_authenticate(user=self.seller)
        self.assertEqual(
            self.client.post(
                f'/api/messages/conversations/{conv["id"]}/messages/',
                {'content': 'Seller reply while blocked'},
                format='json',
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # Report abuse creates ConversationReport
        rep_res = self.client.post(
            f'/api/messages/conversations/{conv["id"]}/report/',
            {'reason': ConversationReport.REASON_SPAM, 'details': 'Repeated spam.'},
            format='json',
        )
        self.assertEqual(rep_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(ConversationReport.objects.filter(conversation_id=conv['id']).exists())

        # Unblock restores messaging
        self.client.force_authenticate(user=self.customer)
        unblock_res = self.client.post(f'/api/messages/conversations/{conv["id"]}/unblock/')
        self.assertEqual(unblock_res.status_code, status.HTTP_200_OK)
        self.assertFalse(unblock_res.data['is_blocked'])
        send_again = self.client.post(
            f'/api/messages/conversations/{conv["id"]}/messages/',
            {'content': 'Unblocked message'},
            format='json',
        )
        self.assertEqual(send_again.status_code, status.HTTP_201_CREATED)


class MessagingWebSocketTests(TransactionTestCase):
    async def _make_users_and_conversation(self):
        from asgiref.sync import sync_to_async

        def _create():
            seller = User.objects.create_user(
                email='wsseller@example.com',
                full_name='WS Seller',
                password='Password123!',
            )
            customer = User.objects.create_user(
                email='wscust@example.com',
                full_name='WS Customer',
                password='Password123!',
            )
            outsider = User.objects.create_user(
                email='wsoutsider@example.com',
                full_name='WS Outsider',
                password='Password123!',
            )
            listing = Listing.objects.create(
                owner=seller,
                listing_type=Listing.TYPE_RENTAL,
                title='Camera Tripod',
                category='Photography',
                description='Heavy-duty tripod.',
                pricing_type=Listing.PRICING_FIXED,
                price=Decimal('250.00'),
                price_unit='day',
                location='Sector 11, Panipat',
                status=Listing.STATUS_ACTIVE,
            )
            conv = Conversation.objects.create(
                conversation_type=Conversation.TYPE_RENTAL_ENQUIRY,
                customer=customer,
                seller=seller,
                listing=listing,
                subject_snapshot=listing.title,
            )
            return seller, customer, outsider, conv

        return await sync_to_async(_create)()

    async def test_12_websocket_auth_permissions_realtime_exchange_and_read_receipts(self):
        seller, customer, outsider, conv = await self._make_users_and_conversation()
        app = CookieJWTAuthMiddleware(URLRouter(websocket_urlpatterns))

        # Unauthenticated WS rejected
        unauth_comm = WebsocketCommunicator(app, f'/ws/chat/conversations/{conv.id}/')
        connected, _ = await unauth_comm.connect()
        self.assertFalse(connected)

        # Non-participant WS rejected
        outsider_token = str(AccessToken.for_user(outsider))
        outsider_comm = WebsocketCommunicator(
            app,
            f'/ws/chat/conversations/{conv.id}/',
            headers=[(b'cookie', f'{settings.AUTH_COOKIE_ACCESS}={outsider_token}'.encode())],
        )
        connected, _ = await outsider_comm.connect()
        self.assertFalse(connected)

        # Customer & Seller connect with HttpOnly JWT access cookies
        cust_token = str(AccessToken.for_user(customer))
        seller_token = str(AccessToken.for_user(seller))

        cust_comm = WebsocketCommunicator(
            app,
            f'/ws/chat/conversations/{conv.id}/',
            headers=[(b'cookie', f'{settings.AUTH_COOKIE_ACCESS}={cust_token}'.encode())],
        )
        seller_comm = WebsocketCommunicator(
            app,
            f'/ws/chat/conversations/{conv.id}/',
            headers=[(b'cookie', f'{settings.AUTH_COOKIE_ACCESS}={seller_token}'.encode())],
        )
        self.assertTrue((await cust_comm.connect())[0])
        self.assertTrue((await seller_comm.connect())[0])

        # Customer sends message over WebSocket
        await cust_comm.send_json_to(
            {'action': 'send_message', 'content': 'Is this tripod free next Sunday?'}
        )
        c_evt = await cust_comm.receive_json_from()
        s_evt = await seller_comm.receive_json_from()
        self.assertEqual(c_evt['type'], 'chat_message')
        self.assertEqual(s_evt['type'], 'chat_message')
        self.assertEqual(s_evt['message']['content'], 'Is this tripod free next Sunday?')

        # Seller sends mark_read over WebSocket -> both receive live messages_read
        await seller_comm.send_json_to({'action': 'mark_read'})
        r_evt = await cust_comm.receive_json_from()
        self.assertEqual(r_evt['type'], 'messages_read')
        self.assertEqual(r_evt['reader_id'], seller.id)

        from asgiref.sync import sync_to_async
        persisted = await sync_to_async(
            lambda: Message.objects.filter(conversation=conv, is_read=True).count()
        )()
        self.assertEqual(persisted, 1)

        await cust_comm.disconnect()
        await seller_comm.disconnect()
