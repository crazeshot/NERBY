from django.contrib import admin

from .models import InAppNotification, Transaction


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = (
        'reference',
        'transaction_type',
        'status',
        'payment_status',
        'customer',
        'seller',
        'estimated_total_amount',
        'created_at',
    )
    list_filter = ('transaction_type', 'status', 'payment_status')
    search_fields = ('reference', 'listing_title_snapshot', 'customer__email', 'seller__email')


@admin.register(InAppNotification)
class InAppNotificationAdmin(admin.ModelAdmin):
    list_display = ('id', 'recipient', 'notification_type', 'title', 'is_read', 'created_at')
    list_filter = ('is_read', 'notification_type')
