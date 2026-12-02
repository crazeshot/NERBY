from django.urls import path

from .models import Transaction
from .views import (
    CustomerAcceptRescheduleView,
    CustomerOrderListCreateView,
    CustomerTransactionCancelView,
    CustomerTransactionDetailView,
    NotificationListView,
    NotificationReadAllView,
    NotificationReadView,
    PublicRentalAvailabilityView,
    RentalBookingListCreateView,
    SellerOrderAcceptView,
    SellerOrderDetailView,
    SellerOrderListView,
    SellerOrderRejectView,
    SellerOrderStatusUpdateView,
    ServiceBookingListCreateView,
)

app_name = 'orders'

urlpatterns = [
    # Customer Purchase & Unified Orders
    path('orders/', CustomerOrderListCreateView.as_view(), name='customer-orders'),
    path(
        'orders/<int:pk>/',
        CustomerTransactionDetailView.as_view(),
        name='customer-order-detail',
    ),
    path(
        'orders/<int:pk>/cancel/',
        CustomerTransactionCancelView.as_view(),
        name='customer-order-cancel',
    ),
    path(
        'orders/<int:pk>/accept-reschedule/',
        CustomerAcceptRescheduleView.as_view(),
        name='customer-order-accept-reschedule',
    ),
    # Rental Bookings
    path('rentals/', RentalBookingListCreateView.as_view(), name='rental-list-create'),
    path(
        'rentals/<int:pk>/',
        CustomerTransactionDetailView.as_view(
            required_type=Transaction.TYPE_RENTAL
        ),
        name='rental-detail',
    ),
    path(
        'rentals/<int:pk>/cancel/',
        CustomerTransactionCancelView.as_view(),
        name='rental-cancel',
    ),
    path(
        'listings/<int:pk>/availability/',
        PublicRentalAvailabilityView.as_view(),
        name='listing-availability',
    ),
    # Service Bookings
    path(
        'service-bookings/',
        ServiceBookingListCreateView.as_view(),
        name='service-booking-list-create',
    ),
    path(
        'service-bookings/<int:pk>/',
        CustomerTransactionDetailView.as_view(
            required_type=Transaction.TYPE_SERVICE
        ),
        name='service-booking-detail',
    ),
    path(
        'service-bookings/<int:pk>/cancel/',
        CustomerTransactionCancelView.as_view(),
        name='service-booking-cancel',
    ),
    path(
        'service-bookings/<int:pk>/accept-reschedule/',
        CustomerAcceptRescheduleView.as_view(),
        name='service-booking-accept-reschedule',
    ),
    # Seller Orders & Bookings
    path('seller/orders/', SellerOrderListView.as_view(), name='seller-orders'),
    path(
        'seller/orders/<int:pk>/',
        SellerOrderDetailView.as_view(),
        name='seller-order-detail',
    ),
    path(
        'seller/orders/<int:pk>/accept/',
        SellerOrderAcceptView.as_view(),
        name='seller-order-accept',
    ),
    path(
        'seller/orders/<int:pk>/reject/',
        SellerOrderRejectView.as_view(),
        name='seller-order-reject',
    ),
    path(
        'seller/orders/<int:pk>/status/',
        SellerOrderStatusUpdateView.as_view(),
        name='seller-order-status',
    ),
    # In-App Notifications
    path('notifications/', NotificationListView.as_view(), name='notifications'),
    path(
        'notifications/read-all/',
        NotificationReadAllView.as_view(),
        name='notifications-read-all',
    ),
    path(
        'notifications/<int:pk>/read/',
        NotificationReadView.as_view(),
        name='notification-read',
    ),
]
