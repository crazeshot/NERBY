from rest_framework import serializers

from .models import InAppNotification, Transaction
from .workflows import CUSTOMER_CANCELLABLE_STATUSES, TYPE_TRANSITIONS


class PurchaseCreateSerializer(serializers.Serializer):
    listing_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=50, default=1)
    fulfilment_preference = serializers.ChoiceField(
        choices=Transaction.FULFILMENT_CHOICES,
        default=Transaction.FULFILMENT_PICKUP,
    )
    customer_note = serializers.CharField(
        max_length=1000, required=False, allow_blank=True, default=''
    )


class RentalCreateSerializer(serializers.Serializer):
    listing_id = serializers.IntegerField(min_value=1)
    start_date = serializers.DateField()
    end_date = serializers.DateField()
    customer_note = serializers.CharField(
        max_length=1000, required=False, allow_blank=True, default=''
    )


class ServiceBookingCreateSerializer(serializers.Serializer):
    listing_id = serializers.IntegerField(min_value=1)
    service_date = serializers.DateField()
    service_time_window = serializers.CharField(
        max_length=60, required=False, allow_blank=True, default=''
    )
    work_description = serializers.CharField(max_length=1500)


class SellerActionSerializer(serializers.Serializer):
    seller_note = serializers.CharField(
        max_length=1000, required=False, allow_blank=True, default=''
    )


class SellerStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Transaction.STATUS_CHOICES)
    seller_note = serializers.CharField(
        max_length=1000, required=False, allow_blank=True, default=''
    )
    proposed_date = serializers.DateField(required=False, allow_null=True)
    proposed_time_window = serializers.CharField(
        max_length=60, required=False, allow_blank=True, default=''
    )


class CustomerCancelSerializer(serializers.Serializer):
    customer_note = serializers.CharField(
        max_length=500, required=False, allow_blank=True, default=''
    )


def _absolute_media_url(request, raw_url: str) -> str:
    if not raw_url:
        return ''
    if raw_url.startswith('http://') or raw_url.startswith('https://'):
        return raw_url
    if request:
        return request.build_absolute_uri(raw_url)
    return raw_url


class BaseTransactionSerializer(serializers.ModelSerializer):
    listing_image = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()
    payment_status_label = serializers.SerializerMethodField()
    transaction_type_label = serializers.SerializerMethodField()

    class Meta:
        model = Transaction
        fields = [
            'id',
            'reference',
            'listing',
            'transaction_type',
            'transaction_type_label',
            'status',
            'status_label',
            'payment_status',
            'payment_status_label',
            'listing_title_snapshot',
            'listing_category_snapshot',
            'listing_type_snapshot',
            'listing_image',
            'listing_location_snapshot',
            'seller_name_snapshot',
            'pricing_type_snapshot',
            'unit_price_snapshot',
            'price_unit_snapshot',
            'deposit_snapshot',
            'subtotal_amount',
            'estimated_total_amount',
            'quantity',
            'fulfilment_preference',
            'rental_start_date',
            'rental_end_date',
            'rental_duration_days',
            'rental_units_charged',
            'service_date',
            'service_time_window',
            'proposed_date',
            'proposed_time_window',
            'customer_note',
            'seller_note',
            'status_history',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields

    def get_listing_image(self, obj) -> str:
        return _absolute_media_url(
            self.context.get('request'), obj.listing_image_snapshot
        )

    def get_status_label(self, obj) -> str:
        return obj.get_status_display()

    def get_payment_status_label(self, obj) -> str:
        return obj.get_payment_status_display()

    def get_transaction_type_label(self, obj) -> str:
        return obj.get_transaction_type_display()


class CustomerTransactionSerializer(BaseTransactionSerializer):
    can_cancel = serializers.SerializerMethodField()
    can_accept_reschedule = serializers.SerializerMethodField()

    class Meta(BaseTransactionSerializer.Meta):
        fields = BaseTransactionSerializer.Meta.fields + [
            'can_cancel',
            'can_accept_reschedule',
        ]
        read_only_fields = fields

    def get_can_cancel(self, obj) -> bool:
        allowed = CUSTOMER_CANCELLABLE_STATUSES.get(obj.transaction_type, set())
        return obj.status in allowed

    def get_can_accept_reschedule(self, obj) -> bool:
        return (
            obj.transaction_type == Transaction.TYPE_SERVICE
            and obj.status == Transaction.STATUS_RESCHEDULE_PROPOSED
        )


class SellerTransactionSerializer(BaseTransactionSerializer):
    customer_name = serializers.SerializerMethodField()
    allowed_next_statuses = serializers.SerializerMethodField()

    class Meta(BaseTransactionSerializer.Meta):
        fields = BaseTransactionSerializer.Meta.fields + [
            'customer_name',
            'allowed_next_statuses',
        ]
        read_only_fields = fields

    def get_customer_name(self, obj) -> str:
        return obj.customer.full_name

    def get_allowed_next_statuses(self, obj) -> list[str]:
        allowed_map = TYPE_TRANSITIONS.get(obj.transaction_type, {})
        return sorted(allowed_map.get(obj.status, set()))


class InAppNotificationSerializer(serializers.ModelSerializer):
    transaction_reference = serializers.SerializerMethodField()
    transaction_type = serializers.SerializerMethodField()

    class Meta:
        model = InAppNotification
        fields = [
            'id',
            'transaction',
            'transaction_reference',
            'transaction_type',
            'notification_type',
            'title',
            'message',
            'action_url',
            'is_read',
            'created_at',
        ]
        read_only_fields = fields

    def get_transaction_reference(self, obj):
        return obj.transaction.reference if obj.transaction else None

    def get_transaction_type(self, obj):
        return obj.transaction.transaction_type if obj.transaction else None
