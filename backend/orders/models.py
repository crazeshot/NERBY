import uuid
from django.conf import settings
from django.db import models


class Transaction(models.Model):
    """
    Unified Part 9 transaction record covering Product Purchases, Rentals,
    and Local Service Bookings. Stores immutable price/listing snapshots at
    request time and keeps payment status separate from fulfilment status.
    """

    TYPE_PURCHASE = 'purchase'
    TYPE_RENTAL = 'rental'
    TYPE_SERVICE = 'service'
    TRANSACTION_TYPE_CHOICES = [
        (TYPE_PURCHASE, 'Product Purchase'),
        (TYPE_RENTAL, 'Rental Booking'),
        (TYPE_SERVICE, 'Service Booking'),
    ]

    STATUS_PENDING = 'pending'
    STATUS_ACCEPTED = 'accepted'
    STATUS_REJECTED = 'rejected'
    STATUS_PROCESSING = 'processing'
    STATUS_READY_FOR_PICKUP = 'ready_for_pickup'
    STATUS_RESCHEDULE_PROPOSED = 'reschedule_proposed'
    STATUS_CONFIRMED = 'confirmed'
    STATUS_ACTIVE = 'active'
    STATUS_RETURN_PENDING = 'return_pending'
    STATUS_RETURNED = 'returned'
    STATUS_IN_PROGRESS = 'in_progress'
    STATUS_COMPLETED = 'completed'
    STATUS_CANCELLED = 'cancelled'

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_ACCEPTED, 'Accepted'),
        (STATUS_REJECTED, 'Rejected'),
        (STATUS_PROCESSING, 'Processing'),
        (STATUS_READY_FOR_PICKUP, 'Ready for Pickup'),
        (STATUS_RESCHEDULE_PROPOSED, 'Reschedule Proposed'),
        (STATUS_CONFIRMED, 'Confirmed'),
        (STATUS_ACTIVE, 'Active'),
        (STATUS_RETURN_PENDING, 'Return Pending'),
        (STATUS_RETURNED, 'Returned'),
        (STATUS_IN_PROGRESS, 'In Progress'),
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_CANCELLED, 'Cancelled'),
    ]

    BLOCKING_RENTAL_STATUSES = (
        STATUS_ACCEPTED,
        STATUS_CONFIRMED,
        STATUS_ACTIVE,
        STATUS_RETURN_PENDING,
    )

    FULFILMENT_PICKUP = 'pickup'
    FULFILMENT_CHOICES = [
        (FULFILMENT_PICKUP, 'Local Pickup / Collection'),
    ]

    PAYMENT_NOT_INITIATED = 'not_initiated'
    PAYMENT_PENDING = 'pending'
    PAYMENT_PAID = 'paid'
    PAYMENT_FAILED = 'failed'
    PAYMENT_REFUNDED = 'refunded'
    PAYMENT_STATUS_CHOICES = [
        (PAYMENT_NOT_INITIATED, 'Not Initiated'),
        (PAYMENT_PENDING, 'Pending'),
        (PAYMENT_PAID, 'Paid'),
        (PAYMENT_FAILED, 'Failed'),
        (PAYMENT_REFUNDED, 'Refunded'),
    ]

    reference = models.CharField(max_length=24, unique=True, db_index=True, editable=False)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='customer_transactions',
    )
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='seller_transactions',
    )
    listing = models.ForeignKey(
        'seller.Listing',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='transactions',
    )
    transaction_type = models.CharField(
        max_length=20, choices=TRANSACTION_TYPE_CHOICES, db_index=True
    )
    status = models.CharField(
        max_length=32, choices=STATUS_CHOICES, default=STATUS_PENDING, db_index=True
    )
    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default=PAYMENT_NOT_INITIATED,
    )

    # Immutable snapshots captured at request creation
    listing_title_snapshot = models.CharField(max_length=180)
    listing_category_snapshot = models.CharField(max_length=80, blank=True, default='')
    listing_type_snapshot = models.CharField(max_length=20, blank=True, default='')
    listing_image_snapshot = models.CharField(max_length=500, blank=True, default='')
    listing_location_snapshot = models.CharField(max_length=180, blank=True, default='')
    seller_name_snapshot = models.CharField(max_length=150)

    pricing_type_snapshot = models.CharField(max_length=20, default='fixed')
    unit_price_snapshot = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    price_unit_snapshot = models.CharField(max_length=20, blank=True, default='')
    deposit_snapshot = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    subtotal_amount = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    estimated_total_amount = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )

    # Purchase fields
    quantity = models.PositiveIntegerField(default=1)
    fulfilment_preference = models.CharField(
        max_length=20, choices=FULFILMENT_CHOICES, default=FULFILMENT_PICKUP
    )

    # Rental fields
    rental_start_date = models.DateField(null=True, blank=True)
    rental_end_date = models.DateField(null=True, blank=True)
    rental_duration_days = models.PositiveIntegerField(null=True, blank=True)
    rental_units_charged = models.PositiveIntegerField(null=True, blank=True)

    # Service booking fields
    service_date = models.DateField(null=True, blank=True)
    service_time_window = models.CharField(max_length=60, blank=True, default='')
    proposed_date = models.DateField(null=True, blank=True)
    proposed_time_window = models.CharField(max_length=60, blank=True, default='')

    customer_note = models.TextField(blank=True, default='')
    seller_note = models.TextField(blank=True, default='')
    status_history = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['customer', 'transaction_type', 'status']),
            models.Index(fields=['seller', 'transaction_type', 'status']),
            models.Index(fields=['listing', 'transaction_type', 'status']),
        ]

    @classmethod
    def generate_reference(cls, transaction_type: str) -> str:
        prefix = {
            cls.TYPE_PURCHASE: 'NB-ORD',
            cls.TYPE_RENTAL: 'NB-RNT',
            cls.TYPE_SERVICE: 'NB-SRV',
        }.get(transaction_type, 'NB-TXN')
        return f'{prefix}-{uuid.uuid4().hex[:6].upper()}'

    def save(self, *args, **kwargs):
        if not self.reference:
            candidate = self.generate_reference(self.transaction_type)
            while Transaction.objects.filter(reference=candidate).exists():
                candidate = self.generate_reference(self.transaction_type)
            self.reference = candidate
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.reference} ({self.transaction_type} · {self.status})'


class InAppNotification(models.Model):
    """Database-backed in-app notifications for customers and sellers."""

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    transaction = models.ForeignKey(
        Transaction,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='notifications',
    )
    notification_type = models.CharField(max_length=50)
    title = models.CharField(max_length=160)
    message = models.TextField()
    action_url = models.CharField(max_length=255, blank=True, default='')
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['recipient', 'is_read', '-created_at']),
        ]

    def __str__(self):
        return f'{self.recipient_id}: {self.title}'
