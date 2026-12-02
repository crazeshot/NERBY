from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import NotFound
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from seller.models import Listing

from .models import InAppNotification, Transaction
from .serializers import (
    CustomerCancelSerializer,
    CustomerTransactionSerializer,
    InAppNotificationSerializer,
    PurchaseCreateSerializer,
    RentalCreateSerializer,
    SellerActionSerializer,
    SellerStatusUpdateSerializer,
    SellerTransactionSerializer,
    ServiceBookingCreateSerializer,
)
from .workflows import (
    create_purchase_order,
    create_rental_booking,
    create_service_booking,
    customer_accept_reschedule,
    customer_cancel_transaction,
    seller_accept_transaction,
    seller_update_transaction_status,
)


class TransactionPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 50


SELLER_FILTER_GROUPS = {
    'pending': (
        Transaction.STATUS_PENDING,
        Transaction.STATUS_RESCHEDULE_PROPOSED,
    ),
    'accepted': (
        Transaction.STATUS_ACCEPTED,
        Transaction.STATUS_PROCESSING,
        Transaction.STATUS_READY_FOR_PICKUP,
        Transaction.STATUS_CONFIRMED,
        Transaction.STATUS_ACTIVE,
        Transaction.STATUS_RETURN_PENDING,
        Transaction.STATUS_RETURNED,
        Transaction.STATUS_IN_PROGRESS,
    ),
    'completed': (Transaction.STATUS_COMPLETED,),
    'cancelled': (Transaction.STATUS_CANCELLED, Transaction.STATUS_REJECTED),
}


class CustomerOrderListCreateView(APIView):
    """
    GET  /api/orders/ -> list customer's transactions (all types or filtered by transaction_type)
    POST /api/orders/ -> create a new product purchase request
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Transaction.objects.filter(customer=request.user).select_related(
            'listing', 'seller', 'customer'
        )
        txn_type = (request.query_params.get('transaction_type') or '').strip().lower()
        if txn_type in (
            Transaction.TYPE_PURCHASE,
            Transaction.TYPE_RENTAL,
            Transaction.TYPE_SERVICE,
        ):
            qs = qs.filter(transaction_type=txn_type)

        status_param = (request.query_params.get('status') or '').strip().lower()
        if status_param and status_param != 'all':
            qs = qs.filter(status=status_param)

        paginator = TransactionPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = CustomerTransactionSerializer(
            page if page is not None else qs,
            many=True,
            context={'request': request},
        )
        if page is not None:
            return paginator.get_paginated_response(serializer.data)
        return Response({'results': serializer.data})

    def post(self, request):
        serializer = PurchaseCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        txn = create_purchase_order(
            customer=request.user,
            listing_id=serializer.validated_data['listing_id'],
            quantity=serializer.validated_data['quantity'],
            fulfilment_preference=serializer.validated_data['fulfilment_preference'],
            customer_note=serializer.validated_data['customer_note'],
        )
        return Response(
            CustomerTransactionSerializer(txn, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )


class CustomerTransactionDetailView(APIView):
    permission_classes = [IsAuthenticated]
    required_type = None

    def get(self, request, pk):
        filters = {'pk': pk, 'customer': request.user}
        if self.required_type:
            filters['transaction_type'] = self.required_type
        txn = (
            Transaction.objects.select_related('listing', 'seller', 'customer')
            .filter(**filters)
            .first()
        )
        if not txn:
            raise NotFound('Transaction not found.')
        return Response(
            CustomerTransactionSerializer(txn, context={'request': request}).data
        )


class CustomerTransactionCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if not Transaction.objects.filter(pk=pk, customer=request.user).exists():
            raise NotFound('Transaction not found.')
        serializer = CustomerCancelSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        txn = customer_cancel_transaction(
            customer=request.user,
            txn_id=pk,
            customer_note=serializer.validated_data['customer_note'],
        )
        return Response(
            CustomerTransactionSerializer(txn, context={'request': request}).data
        )


class CustomerAcceptRescheduleView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if not Transaction.objects.filter(pk=pk, customer=request.user).exists():
            raise NotFound('Service booking not found.')
        txn = customer_accept_reschedule(customer=request.user, txn_id=pk)
        return Response(
            CustomerTransactionSerializer(txn, context={'request': request}).data
        )


class RentalBookingListCreateView(APIView):
    """
    GET  /api/rentals/ -> list customer's rental bookings
    POST /api/rentals/ -> submit a rental booking request
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Transaction.objects.filter(
            customer=request.user, transaction_type=Transaction.TYPE_RENTAL
        ).select_related('listing', 'seller', 'customer')
        paginator = TransactionPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = CustomerTransactionSerializer(
            page if page is not None else qs,
            many=True,
            context={'request': request},
        )
        if page is not None:
            return paginator.get_paginated_response(serializer.data)
        return Response({'results': serializer.data})

    def post(self, request):
        serializer = RentalCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        txn = create_rental_booking(
            customer=request.user,
            listing_id=serializer.validated_data['listing_id'],
            start_date=serializer.validated_data['start_date'],
            end_date=serializer.validated_data['end_date'],
            customer_note=serializer.validated_data['customer_note'],
        )
        return Response(
            CustomerTransactionSerializer(txn, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )


class ServiceBookingListCreateView(APIView):
    """
    GET  /api/service-bookings/ -> list customer's service bookings
    POST /api/service-bookings/ -> submit a service booking request
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Transaction.objects.filter(
            customer=request.user, transaction_type=Transaction.TYPE_SERVICE
        ).select_related('listing', 'seller', 'customer')
        paginator = TransactionPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = CustomerTransactionSerializer(
            page if page is not None else qs,
            many=True,
            context={'request': request},
        )
        if page is not None:
            return paginator.get_paginated_response(serializer.data)
        return Response({'results': serializer.data})

    def post(self, request):
        serializer = ServiceBookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        txn = create_service_booking(
            customer=request.user,
            listing_id=serializer.validated_data['listing_id'],
            service_date=serializer.validated_data['service_date'],
            service_time_window=serializer.validated_data['service_time_window'],
            work_description=serializer.validated_data['work_description'],
        )
        return Response(
            CustomerTransactionSerializer(txn, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )


class PublicRentalAvailabilityView(APIView):
    """
    GET /api/listings/<int:pk>/availability/
    Returns confirmed/active/return-pending date ranges for a rental listing
    without exposing any customer details.
    """

    permission_classes = [AllowAny]

    def get(self, request, pk):
        listing = get_object_or_404(Listing, pk=pk, status=Listing.STATUS_ACTIVE)
        today = timezone.localdate()
        qs = Transaction.objects.filter(
            listing=listing,
            transaction_type=Transaction.TYPE_RENTAL,
            status__in=Transaction.BLOCKING_RENTAL_STATUSES,
            rental_end_date__gte=today,
        ).order_by('rental_start_date')

        blocked_ranges = [
            {
                'start_date': item.rental_start_date.isoformat(),
                'end_date': item.rental_end_date.isoformat(),
                'status': item.status,
            }
            for item in qs
            if item.rental_start_date and item.rental_end_date
        ]
        return Response(
            {
                'listing_id': listing.id,
                'blocked_ranges': blocked_ranges,
            }
        )


class SellerOrderListView(generics.ListAPIView):
    """GET /api/seller/orders/ -> list incoming transactions owned by seller."""

    permission_classes = [IsAuthenticated]
    serializer_class = SellerTransactionSerializer
    pagination_class = TransactionPagination

    def get_queryset(self):
        qs = Transaction.objects.filter(seller=self.request.user).select_related(
            'listing', 'customer', 'seller'
        )
        txn_type = (
            self.request.query_params.get('transaction_type') or ''
        ).strip().lower()
        if txn_type in (
            Transaction.TYPE_PURCHASE,
            Transaction.TYPE_RENTAL,
            Transaction.TYPE_SERVICE,
        ):
            qs = qs.filter(transaction_type=txn_type)

        filter_group = (
            self.request.query_params.get('filter') or 'all'
        ).strip().lower()
        if filter_group in SELLER_FILTER_GROUPS:
            qs = qs.filter(status__in=SELLER_FILTER_GROUPS[filter_group])
        elif filter_group and filter_group != 'all':
            qs = qs.filter(status=filter_group)

        return qs


class SellerOrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        txn = (
            Transaction.objects.select_related('listing', 'customer', 'seller')
            .filter(pk=pk, seller=request.user)
            .first()
        )
        if not txn:
            raise NotFound('Transaction not found.')
        return Response(
            SellerTransactionSerializer(txn, context={'request': request}).data
        )


class SellerOrderAcceptView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if not Transaction.objects.filter(pk=pk, seller=request.user).exists():
            raise NotFound('Transaction not found.')
        serializer = SellerActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        txn = seller_accept_transaction(
            seller=request.user,
            txn_id=pk,
            seller_note=serializer.validated_data['seller_note'],
        )
        return Response(
            SellerTransactionSerializer(txn, context={'request': request}).data
        )


class SellerOrderRejectView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if not Transaction.objects.filter(pk=pk, seller=request.user).exists():
            raise NotFound('Transaction not found.')
        serializer = SellerActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        txn = seller_update_transaction_status(
            seller=request.user,
            txn_id=pk,
            next_status=Transaction.STATUS_REJECTED,
            seller_note=serializer.validated_data['seller_note'],
        )
        return Response(
            SellerTransactionSerializer(txn, context={'request': request}).data
        )


class SellerOrderStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if not Transaction.objects.filter(pk=pk, seller=request.user).exists():
            raise NotFound('Transaction not found.')
        serializer = SellerStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        txn = seller_update_transaction_status(
            seller=request.user,
            txn_id=pk,
            next_status=serializer.validated_data['status'],
            seller_note=serializer.validated_data['seller_note'],
            proposed_date=serializer.validated_data.get('proposed_date'),
            proposed_time_window=serializer.validated_data.get(
                'proposed_time_window', ''
            ),
        )
        return Response(
            SellerTransactionSerializer(txn, context={'request': request}).data
        )


class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = InAppNotification.objects.filter(recipient=request.user).select_related(
            'transaction'
        )
        unread_count = qs.filter(is_read=False).count()
        items = qs[:40]
        return Response(
            {
                'unread_count': unread_count,
                'results': InAppNotificationSerializer(items, many=True).data,
            }
        )


class NotificationReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        notif = InAppNotification.objects.filter(pk=pk, recipient=request.user).first()
        if not notif:
            raise NotFound('Notification not found.')
        if not notif.is_read:
            notif.is_read = True
            notif.save(update_fields=['is_read'])
        return Response(InAppNotificationSerializer(notif).data)


class NotificationReadAllView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        updated = InAppNotification.objects.filter(
            recipient=request.user, is_read=False
        ).update(is_read=True)
        return Response({'marked_read': updated})
