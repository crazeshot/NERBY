import re
from decimal import Decimal

from rest_framework import serializers

from .geo import (
    ALLOWED_RADII_KM,
    approximate_coordinate,
    build_public_location_label,
)
from .models import Listing, ListingImage, SellerProfile
from .validators import validate_uploaded_image

PHONE_PATTERN = re.compile(r'^[0-9+\-\s()]{7,20}$')

VALID_CONDITIONS = {'New', 'Like New', 'Good', 'Fair'}
VALID_RENTAL_UNITS = {'day', 'week'}


def _clean_phone(value: str) -> str:
    cleaned = (value or '').strip()
    if not cleaned:
        return ''
    if not PHONE_PATTERN.match(cleaned):
        raise serializers.ValidationError(
            'Enter a valid phone number (7–20 digits or standard symbols).'
        )
    return cleaned


def _validate_coordinate_pair(attrs, instance=None):
    lat = attrs.get('latitude', instance.latitude if instance else None)
    lng = attrs.get('longitude', instance.longitude if instance else None)

    if (lat is None) != (lng is None):
        raise serializers.ValidationError(
            {
                'latitude': 'Both latitude and longitude must be provided together.'
            }
        )

    if lat is not None and (lat < Decimal('-90') or lat > Decimal('90')):
        raise serializers.ValidationError(
            {'latitude': 'Latitude must be between -90 and 90.'}
        )

    if lng is not None and (lng < Decimal('-180') or lng > Decimal('180')):
        raise serializers.ValidationError(
            {'longitude': 'Longitude must be between -180 and 180.'}
        )


def _sync_location_summary(attrs, instance=None):
    locality = attrs.get('locality', instance.locality if instance else '').strip()
    city = attrs.get('city', instance.city if instance else '').strip()
    location = attrs.get('location', instance.location if instance else '').strip()

    if not location and (locality or city):
        attrs['location'] = ', '.join([p for p in (locality, city) if p])


class SellerProfileSerializer(serializers.ModelSerializer):
    completion_percentage = serializers.IntegerField(read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    location = serializers.CharField(max_length=180, required=False, allow_blank=True)

    class Meta:
        model = SellerProfile
        fields = [
            'id',
            'email',
            'display_name',
            'description',
            'phone_number',
            'location',
            'address',
            'locality',
            'city',
            'state',
            'postal_code',
            'latitude',
            'longitude',
            'service_radius_km',
            'service_areas',
            'profile_image',
            'can_sell_products',
            'can_rent_items',
            'can_offer_services',
            'completion_percentage',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'email',
            'completion_percentage',
            'created_at',
            'updated_at',
        ]

    def validate_display_name(self, value: str) -> str:
        cleaned = (value or '').strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError(
                'Display or business name must be at least 2 characters.'
            )
        return cleaned

    def validate_phone_number(self, value: str) -> str:
        return _clean_phone(value)

    def validate_profile_image(self, value):
        if value is not None:
            validate_uploaded_image(value)
        return value

    def validate_service_radius_km(self, value):
        if value is not None and value not in ALLOWED_RADII_KM:
            raise serializers.ValidationError(
                f'Service radius must be one of {ALLOWED_RADII_KM} km.'
            )
        return value

    def validate_service_areas(self, value):
        if value is None:
            return []
        if not isinstance(value, list):
            raise serializers.ValidationError('Service areas must be a list.')
        return [str(item).strip() for item in value if str(item).strip()][:15]

    def validate(self, attrs):
        instance = self.instance
        _sync_location_summary(attrs, instance=instance)
        _validate_coordinate_pair(attrs, instance=instance)

        loc = attrs.get('location', instance.location if instance else '').strip()
        if len(loc) < 2:
            raise serializers.ValidationError(
                {'location': 'Operating location or service area is required.'}
            )

        can_sell = attrs.get(
            'can_sell_products',
            instance.can_sell_products if instance else False,
        )
        can_rent = attrs.get(
            'can_rent_items',
            instance.can_rent_items if instance else False,
        )
        can_service = attrs.get(
            'can_offer_services',
            instance.can_offer_services if instance else False,
        )

        if not (can_sell or can_rent or can_service):
            raise serializers.ValidationError(
                {'capabilities': 'Select at least one seller or provider capability.'}
            )
        return attrs


class ListingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingImage
        fields = ['id', 'image', 'created_at']
        read_only_fields = ['id', 'created_at']


def validate_listing_business_rules(attrs, instance=None):
    """
    Shared validation for Listing creation, updates, and publishing.
    """
    _sync_location_summary(attrs, instance=instance)
    _validate_coordinate_pair(attrs, instance=instance)

    listing_type = attrs.get(
        'listing_type', instance.listing_type if instance else None
    )
    target_status = attrs.get(
        'status', instance.status if instance else Listing.STATUS_DRAFT
    )

    title = attrs.get('title', instance.title if instance else '').strip()
    category = attrs.get('category', instance.category if instance else '').strip()
    description = attrs.get(
        'description', instance.description if instance else ''
    ).strip()
    location = attrs.get('location', instance.location if instance else '').strip()
    pricing_type = attrs.get(
        'pricing_type',
        instance.pricing_type if instance else Listing.PRICING_FIXED,
    )
    price = attrs.get('price', instance.price if instance else None)
    price_unit = attrs.get(
        'price_unit', instance.price_unit if instance else ''
    ).strip()
    condition = attrs.get(
        'condition', instance.condition if instance else ''
    ).strip()
    deposit = attrs.get('deposit', instance.deposit if instance else None)
    availability = attrs.get(
        'availability', instance.availability if instance else ''
    ).strip()
    service_radius_km = attrs.get(
        'service_radius_km', instance.service_radius_km if instance else None
    )

    if len(title) < 2:
        raise serializers.ValidationError(
            {'title': 'Title must be at least 2 characters.'}
        )

    if price is not None and price <= 0:
        raise serializers.ValidationError(
            {'price': 'Price must be greater than zero.'}
        )

    if deposit is not None and deposit < 0:
        raise serializers.ValidationError(
            {'deposit': 'Security deposit cannot be negative.'}
        )

    if service_radius_km is not None and service_radius_km not in ALLOWED_RADII_KM:
        raise serializers.ValidationError(
            {'service_radius_km': f'Service radius must be one of {ALLOWED_RADII_KM} km.'}
        )

    if target_status == Listing.STATUS_ACTIVE:
        if not category:
            raise serializers.ValidationError(
                {'category': 'Category is required to publish a listing.'}
            )
        if len(description) < 10:
            raise serializers.ValidationError(
                {
                    'description': 'Description must be at least 10 characters to publish.'
                }
            )
        if not location:
            raise serializers.ValidationError(
                {'location': 'Location or service area is required to publish.'}
            )

        if listing_type == Listing.TYPE_SALE:
            if price is None or price <= 0:
                raise serializers.ValidationError(
                    {'price': 'Selling price greater than zero is required.'}
                )
            if condition not in VALID_CONDITIONS:
                raise serializers.ValidationError(
                    {
                        'condition': 'Select a valid condition: New, Like New, Good, or Fair.'
                    }
                )

        elif listing_type == Listing.TYPE_RENTAL:
            if price is None or price <= 0:
                raise serializers.ValidationError(
                    {'price': 'Rental price greater than zero is required.'}
                )
            if price_unit not in VALID_RENTAL_UNITS:
                raise serializers.ValidationError(
                    {'price_unit': 'Rental price period must be day or week.'}
                )
            if not availability:
                raise serializers.ValidationError(
                    {'availability': 'Availability status is required for rentals.'}
                )

        elif listing_type == Listing.TYPE_SERVICE:
            if pricing_type not in {
                Listing.PRICING_FIXED,
                Listing.PRICING_STARTING,
                Listing.PRICING_QUOTATION,
            }:
                raise serializers.ValidationError(
                    {'pricing_type': 'Select a valid service pricing type.'}
                )
            if pricing_type != Listing.PRICING_QUOTATION and (
                price is None or price <= 0
            ):
                raise serializers.ValidationError(
                    {
                        'price': 'Price greater than zero is required unless quotation is selected.'
                    }
                )


class SellerListingSerializer(serializers.ModelSerializer):
    images = ListingImageSerializer(many=True, read_only=True)
    owner_name = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            'id',
            'owner_name',
            'listing_type',
            'title',
            'category',
            'description',
            'pricing_type',
            'price',
            'price_unit',
            'condition',
            'deposit',
            'availability',
            'rental_terms',
            'contact_preference',
            'location',
            'address',
            'locality',
            'city',
            'state',
            'postal_code',
            'latitude',
            'longitude',
            'service_radius_km',
            'status',
            'images',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'owner_name', 'images', 'created_at', 'updated_at']

    def get_owner_name(self, obj) -> str:
        profile = getattr(obj.owner, 'seller_profile', None)
        if profile and profile.display_name:
            return profile.display_name
        return obj.owner.full_name

    def validate(self, attrs):
        validate_listing_business_rules(attrs, instance=self.instance)
        return attrs


class PublicListingSerializer(serializers.ModelSerializer):
    """
    Public read-only serializer exposing only active published listings.
    Omits private seller street addresses, postal codes, phone numbers,
    and exact coordinates (providing approximate ~1 km rounded coordinates).
    """

    images = ListingImageSerializer(many=True, read_only=True)
    seller_display_name = serializers.SerializerMethodField()
    public_location = serializers.SerializerMethodField()
    approximate_latitude = serializers.SerializerMethodField()
    approximate_longitude = serializers.SerializerMethodField()
    distance_km = serializers.SerializerMethodField()
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            'id',
            'listing_type',
            'title',
            'category',
            'description',
            'pricing_type',
            'price',
            'price_unit',
            'condition',
            'deposit',
            'availability',
            'rental_terms',
            'location',
            'public_location',
            'locality',
            'city',
            'state',
            'approximate_latitude',
            'approximate_longitude',
            'distance_km',
            'service_radius_km',
            'seller_display_name',
            'is_owner',
            'images',
            'created_at',
        ]

    def get_seller_display_name(self, obj) -> str:
        profile = getattr(obj.owner, 'seller_profile', None)
        if profile and profile.display_name:
            return profile.display_name
        return obj.owner.full_name

    def get_public_location(self, obj) -> str:
        return build_public_location_label(obj)

    def get_approximate_latitude(self, obj):
        return approximate_coordinate(obj.latitude)

    def get_approximate_longitude(self, obj):
        return approximate_coordinate(obj.longitude)

    def get_distance_km(self, obj):
        return getattr(obj, 'distance_km', None)

    def get_is_owner(self, obj) -> bool:
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        return bool(user and user.is_authenticated and obj.owner_id == user.id)
