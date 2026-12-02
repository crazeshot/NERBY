from django.conf import settings
from django.db import models


class SellerProfile(models.Model):
    """
    Capability-based seller/provider profile attached to a unified NEARBY user.
    """

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='seller_profile',
    )
    display_name = models.CharField(max_length=150)
    description = models.TextField(blank=True, default='')
    phone_number = models.CharField(max_length=20, blank=True, default='')
    location = models.CharField(max_length=180)
    address = models.CharField(max_length=255, blank=True, default='')
    locality = models.CharField(max_length=120, blank=True, default='')
    city = models.CharField(max_length=100, blank=True, default='')
    state = models.CharField(max_length=100, blank=True, default='')
    postal_code = models.CharField(max_length=20, blank=True, default='')
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    service_radius_km = models.PositiveSmallIntegerField(null=True, blank=True)
    service_areas = models.JSONField(default=list, blank=True)
    profile_image = models.ImageField(
        upload_to='seller_profiles/', blank=True, null=True
    )
    can_sell_products = models.BooleanField(default=False)
    can_rent_items = models.BooleanField(default=False)
    can_offer_services = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.display_name} ({self.user.email})'

    @property
    def has_any_capability(self) -> bool:
        return (
            self.can_sell_products
            or self.can_rent_items
            or self.can_offer_services
        )

    @property
    def completion_percentage(self) -> int:
        checks = [
            bool(self.display_name.strip()),
            bool(self.location.strip() or self.city.strip()),
            bool(self.description.strip()),
            bool(self.phone_number.strip()),
            self.has_any_capability,
        ]
        return int((sum(checks) / len(checks)) * 100)


class Listing(models.Model):
    """
    Unified listing model covering Buy & Sell products, Rentals, and Local Services.
    """

    TYPE_SALE = 'sale'
    TYPE_RENTAL = 'rental'
    TYPE_SERVICE = 'service'
    LISTING_TYPE_CHOICES = [
        (TYPE_SALE, 'Product for Sale'),
        (TYPE_RENTAL, 'Item for Rent'),
        (TYPE_SERVICE, 'Local Service'),
    ]

    STATUS_DRAFT = 'draft'
    STATUS_ACTIVE = 'active'
    STATUS_PAUSED = 'paused'
    STATUS_ARCHIVED = 'archived'
    STATUS_CHOICES = [
        (STATUS_DRAFT, 'Draft'),
        (STATUS_ACTIVE, 'Active'),
        (STATUS_PAUSED, 'Paused'),
        (STATUS_ARCHIVED, 'Archived'),
    ]

    PRICING_FIXED = 'fixed'
    PRICING_STARTING = 'starting'
    PRICING_QUOTATION = 'quotation'
    PRICING_TYPE_CHOICES = [
        (PRICING_FIXED, 'Fixed price'),
        (PRICING_STARTING, 'Starting price'),
        (PRICING_QUOTATION, 'Quotation required'),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='listings',
    )
    listing_type = models.CharField(max_length=20, choices=LISTING_TYPE_CHOICES)
    title = models.CharField(max_length=180)
    category = models.CharField(max_length=80, blank=True, default='')
    description = models.TextField(blank=True, default='')
    pricing_type = models.CharField(
        max_length=20, choices=PRICING_TYPE_CHOICES, default=PRICING_FIXED
    )
    price = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    price_unit = models.CharField(max_length=20, blank=True, default='')
    condition = models.CharField(max_length=30, blank=True, default='')
    deposit = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    availability = models.CharField(max_length=80, blank=True, default='')
    rental_terms = models.TextField(blank=True, default='')
    contact_preference = models.CharField(max_length=60, blank=True, default='')
    location = models.CharField(max_length=180, blank=True, default='')
    address = models.CharField(max_length=255, blank=True, default='')
    locality = models.CharField(max_length=120, blank=True, default='')
    city = models.CharField(max_length=100, blank=True, default='')
    state = models.CharField(max_length=100, blank=True, default='')
    postal_code = models.CharField(max_length=20, blank=True, default='')
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    service_radius_km = models.PositiveSmallIntegerField(null=True, blank=True)
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default=STATUS_DRAFT
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title} ({self.listing_type} · {self.status})'


class ListingImage(models.Model):
    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name='images',
    )
    image = models.ImageField(upload_to='listing_images/')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'Image for {self.listing_id}'
