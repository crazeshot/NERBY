from django.contrib import admin

from .models import Listing, ListingImage, SellerProfile


class ListingImageInline(admin.TabularInline):
    model = ListingImage
    extra = 0


@admin.register(SellerProfile)
class SellerProfileAdmin(admin.ModelAdmin):
    list_display = [
        'display_name',
        'user',
        'location',
        'can_sell_products',
        'can_rent_items',
        'can_offer_services',
        'created_at',
    ]
    search_fields = ['display_name', 'user__email', 'location']


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = [
        'title',
        'owner',
        'listing_type',
        'category',
        'price',
        'status',
        'created_at',
    ]
    list_filter = ['listing_type', 'status', 'category']
    search_fields = ['title', 'owner__email', 'category', 'location']
    inlines = [ListingImageInline]
