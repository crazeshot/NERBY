from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .geo import (
    ALLOWED_RADII_KM,
    bounding_box,
    haversine_km,
    parse_coordinate,
)
from .models import Listing, ListingImage, SellerProfile
from .permissions import IsListingOwner
from .serializers import (
    ListingImageSerializer,
    PublicListingSerializer,
    SellerListingSerializer,
    SellerProfileSerializer,
    validate_listing_business_rules,
)
from .validators import validate_uploaded_image


class StandardListingPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 50


def _save_uploaded_images(listing: Listing, files) -> list[ListingImage]:
    """Validate and attach uploaded image files to a listing."""
    created = []
    for f in files:
        validate_uploaded_image(f)
        created.append(ListingImage.objects.create(listing=listing, image=f))
    return created


def _parse_geo_query(query_params):
    """
    Parse and validate optional lat, lng, and radius_km query parameters.
    Returns (lat_float, lng_float, radius_km_int) or (None, None, None).
    """
    raw_lat = query_params.get('lat')
    raw_lng = query_params.get('lng')
    raw_radius = query_params.get('radius_km')

    if raw_lat in (None, '') and raw_lng in (None, ''):
        if raw_radius not in (None, ''):
            raise ValidationError(
                {'radius_km': 'Latitude and longitude are required when filtering by radius.'}
            )
        return None, None, None

    if raw_lat in (None, '') or raw_lng in (None, ''):
        raise ValidationError(
            {'lat': 'Both lat and lng must be provided together.'}
        )

    try:
        lat_dec = parse_coordinate(raw_lat, -90, 90, 'lat')
        lng_dec = parse_coordinate(raw_lng, -180, 180, 'lng')
    except ValueError as exc:
        raise ValidationError({'coordinates': str(exc)})

    radius_km = None
    if raw_radius not in (None, ''):
        try:
            radius_km = int(raw_radius)
        except (TypeError, ValueError):
            raise ValidationError(
                {'radius_km': f'radius_km must be one of {ALLOWED_RADII_KM}.'}
            )
        if radius_km not in ALLOWED_RADII_KM:
            raise ValidationError(
                {'radius_km': f'radius_km must be one of {ALLOWED_RADII_KM}.'}
            )

    return float(lat_dec), float(lng_dec), radius_km


def _query_public_listings(query_params):
    """
    Filter active listings using SQL filters + bounding-box pre-filter and
    exact Haversine distance calculation.
    """
    qs = (
        Listing.objects.filter(status=Listing.STATUS_ACTIVE)
        .select_related('owner', 'owner__seller_profile')
        .prefetch_related('images')
    )

    type_filter = query_params.get('listing_type')
    if type_filter and type_filter != 'all':
        qs = qs.filter(listing_type=type_filter)

    category_filter = query_params.get('category')
    if category_filter and category_filter != 'All':
        qs = qs.filter(category=category_filter)

    search_q = (query_params.get('q') or '').strip()
    if search_q:
        qs = qs.filter(
            Q(title__icontains=search_q)
            | Q(description__icontains=search_q)
            | Q(category__icontains=search_q)
            | Q(locality__icontains=search_q)
            | Q(city__icontains=search_q)
            | Q(location__icontains=search_q)
        )

    sort_by = query_params.get('sort', 'recent')
    lat, lng, radius_km = _parse_geo_query(query_params)

    if lat is not None and lng is not None:
        qs = qs.filter(latitude__isnull=False, longitude__isnull=False)
        if radius_km is not None:
            min_lat, max_lat, min_lng, max_lng = bounding_box(lat, lng, radius_km)
            qs = qs.filter(
                latitude__gte=min_lat,
                latitude__lte=max_lat,
                longitude__gte=min_lng,
                longitude__lte=max_lng,
            )

        candidates = list(qs)
        matched = []
        for item in candidates:
            dist = haversine_km(lat, lng, float(item.latitude), float(item.longitude))
            if radius_km is None or dist <= radius_km:
                item.distance_km = dist
                matched.append(item)

        if sort_by == 'distance':
            matched.sort(key=lambda x: x.distance_km)
        elif sort_by == 'price_asc':
            matched.sort(key=lambda x: (x.price is None, x.price or 0))
        elif sort_by == 'price_desc':
            matched.sort(key=lambda x: (x.price is None, -(x.price or 0)))
        else:
            matched.sort(key=lambda x: x.created_at, reverse=True)
        return matched

    if sort_by == 'price_asc':
        return qs.order_by('price', '-created_at')
    if sort_by == 'price_desc':
        return qs.order_by('-price', '-created_at')
    return qs.order_by('-created_at')


class SellerProfileView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        profile = SellerProfile.objects.filter(user=request.user).first()
        if not profile:
            return Response({'onboarded': False, 'profile': None})
        return Response(
            {
                'onboarded': True,
                'profile': SellerProfileSerializer(
                    profile, context={'request': request}
                ).data,
            }
        )

    def patch(self, request):
        profile = get_object_or_404(SellerProfile, user=request.user)
        serializer = SellerProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'onboarded': True, 'profile': serializer.data})


class SellerOnboardingView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def post(self, request):
        existing = SellerProfile.objects.filter(user=request.user).first()
        serializer = SellerProfileSerializer(
            existing,
            data=request.data,
            partial=bool(existing),
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        profile = serializer.save(user=request.user)
        return Response(
            {
                'onboarded': True,
                'profile': SellerProfileSerializer(
                    profile, context={'request': request}
                ).data,
            },
            status=status.HTTP_200_OK if existing else status.HTTP_201_CREATED,
        )


class SellerDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = SellerProfile.objects.filter(user=request.user).first()
        qs = Listing.objects.filter(owner=request.user).prefetch_related('images')

        active_count = qs.filter(status=Listing.STATUS_ACTIVE).count()
        draft_count = qs.filter(status=Listing.STATUS_DRAFT).count()
        paused_count = qs.filter(status=Listing.STATUS_PAUSED).count()
        archived_count = qs.filter(status=Listing.STATUS_ARCHIVED).count()

        recent_listings = qs[:5]
        recent_activity = [
            {
                'id': item.id,
                'title': item.title,
                'listing_type': item.listing_type,
                'status': item.status,
                'timestamp': item.updated_at,
                'action': (
                    'Created draft'
                    if item.status == Listing.STATUS_DRAFT
                    else f'Listing {item.status}'
                ),
            }
            for item in recent_listings
        ]

        from orders.models import Transaction

        txn_qs = Transaction.objects.filter(seller=request.user)
        total_orders = txn_qs.filter(
            transaction_type=Transaction.TYPE_PURCHASE
        ).count()
        total_bookings = txn_qs.filter(
            transaction_type__in=(
                Transaction.TYPE_RENTAL,
                Transaction.TYPE_SERVICE,
            )
        ).count()

        return Response(
            {
                'onboarded': bool(profile),
                'seller_name': (
                    profile.display_name if profile else request.user.full_name
                ),
                'profile_completion': (
                    profile.completion_percentage if profile else 0
                ),
                'capabilities': {
                    'can_sell_products': (
                        profile.can_sell_products if profile else False
                    ),
                    'can_rent_items': (
                        profile.can_rent_items if profile else False
                    ),
                    'can_offer_services': (
                        profile.can_offer_services if profile else False
                    ),
                },
                'stats': {
                    'active_listings': active_count,
                    'draft_listings': draft_count,
                    'paused_listings': paused_count,
                    'archived_listings': archived_count,
                    'total_orders': total_orders,
                    'total_bookings': total_bookings,
                    'earnings': 0,
                },
                'recent_listings': SellerListingSerializer(
                    recent_listings, many=True, context={'request': request}
                ).data,
                'recent_activity': recent_activity,
            }
        )


class SellerListingListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = SellerListingSerializer
    pagination_class = StandardListingPagination
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        qs = (
            Listing.objects.filter(owner=self.request.user)
            .select_related('owner', 'owner__seller_profile')
            .prefetch_related('images')
        )
        status_filter = self.request.query_params.get('status')
        if status_filter and status_filter != 'all':
            qs = qs.filter(status=status_filter)

        type_filter = self.request.query_params.get('listing_type')
        if type_filter and type_filter != 'all':
            qs = qs.filter(listing_type=type_filter)

        return qs

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        uploaded_files = request.FILES.getlist('uploaded_images')
        with transaction.atomic():
            listing = serializer.save(owner=request.user)
            if uploaded_files:
                _save_uploaded_images(listing, uploaded_files)

        output = self.get_serializer(listing)
        return Response(output.data, status=status.HTTP_201_CREATED)


class SellerListingDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated, IsListingOwner]
    serializer_class = SellerListingSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    queryset = Listing.objects.select_related(
        'owner', 'owner__seller_profile'
    ).prefetch_related('images')

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(
            instance, data=request.data, partial=partial
        )
        serializer.is_valid(raise_exception=True)

        uploaded_files = request.FILES.getlist('uploaded_images')
        with transaction.atomic():
            listing = serializer.save()
            if uploaded_files:
                _save_uploaded_images(listing, uploaded_files)

        return Response(self.get_serializer(listing).data)


class SellerListingStatusActionView(APIView):
    permission_classes = [IsAuthenticated, IsListingOwner]
    target_status = None

    def post(self, request, pk):
        listing = get_object_or_404(Listing, pk=pk)
        self.check_object_permissions(request, listing)

        if self.target_status == Listing.STATUS_ACTIVE:
            validate_listing_business_rules(
                {'status': Listing.STATUS_ACTIVE}, instance=listing
            )

        listing.status = self.target_status
        listing.save(update_fields=['status', 'updated_at'])
        return Response(
            SellerListingSerializer(listing, context={'request': request}).data
        )


class SellerListingPauseView(SellerListingStatusActionView):
    target_status = Listing.STATUS_PAUSED


class SellerListingResumeView(SellerListingStatusActionView):
    target_status = Listing.STATUS_ACTIVE


class SellerListingArchiveView(SellerListingStatusActionView):
    target_status = Listing.STATUS_ARCHIVED


class SellerListingImageUploadView(APIView):
    permission_classes = [IsAuthenticated, IsListingOwner]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        listing = get_object_or_404(Listing, pk=pk)
        self.check_object_permissions(request, listing)

        files = request.FILES.getlist('uploaded_images') or request.FILES.getlist('image')
        if not files:
            return Response(
                {'detail': 'No image files were provided.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            created = _save_uploaded_images(listing, files)

        return Response(
            ListingImageSerializer(
                created, many=True, context={'request': request}
            ).data,
            status=status.HTTP_201_CREATED,
        )


class SellerListingImageDeleteView(APIView):
    permission_classes = [IsAuthenticated, IsListingOwner]

    def delete(self, request, pk, image_id):
        listing = get_object_or_404(Listing, pk=pk)
        self.check_object_permissions(request, listing)
        image = get_object_or_404(ListingImage, pk=image_id, listing=listing)
        image.image.delete(save=False)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SellerRentalsView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = SellerListingSerializer
    pagination_class = StandardListingPagination

    def get_queryset(self):
        return (
            Listing.objects.filter(
                owner=self.request.user, listing_type=Listing.TYPE_RENTAL
            )
            .select_related('owner', 'owner__seller_profile')
            .prefetch_related('images')
        )


class SellerServicesView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = SellerListingSerializer
    pagination_class = StandardListingPagination

    def get_queryset(self):
        return (
            Listing.objects.filter(
                owner=self.request.user, listing_type=Listing.TYPE_SERVICE
            )
            .select_related('owner', 'owner__seller_profile')
            .prefetch_related('images')
        )


class SellerRequestsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                'results': [],
                'backend_enabled': False,
                'message': (
                    'Backend Need It Now request responses are not implemented yet. '
                    'Demonstration requests from Part 5 are shown for preview only.'
                ),
            }
        )


class SellerOrdersPlaceholderView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                'results': [],
                'total_orders': 0,
                'total_bookings': 0,
                'backend_enabled': False,
                'message': (
                    'Order and booking management will be available in a future update.'
                ),
            }
        )


class SellerEarningsPlaceholderView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                'results': [],
                'earnings': 0,
                'backend_enabled': False,
                'message': (
                    'Earnings and payout tracking will be available once transactions are enabled. '
                    'Security deposits are never counted as platform revenue.'
                ),
            }
        )


class PublicListingListView(generics.ListAPIView):
    """
    Public read-only listing feed exposing only active published listings,
    supporting nearby radius filtering and distance sorting.
    """

    permission_classes = [AllowAny]
    serializer_class = PublicListingSerializer
    pagination_class = StandardListingPagination

    def get_queryset(self):
        return _query_public_listings(self.request.query_params)


class PublicListingDetailView(generics.RetrieveAPIView):
    """Public read-only detail endpoint for a single active published listing."""

    permission_classes = [AllowAny]
    serializer_class = PublicListingSerializer
    queryset = (
        Listing.objects.filter(status=Listing.STATUS_ACTIVE)
        .select_related('owner', 'owner__seller_profile')
        .prefetch_related('images')
    )


class NearbyAvailabilitySummaryView(APIView):
    """
    Aggregate nearby provider/listing count for Need It Now requests without
    exposing any seller addresses or customer coordinates.
    """

    permission_classes = [AllowAny]

    def get(self, request):
        matched = _query_public_listings(request.query_params)
        count = len(matched) if isinstance(matched, list) else matched.count()
        radius_km = request.query_params.get('radius_km')
        return Response(
            {
                'matching_listings_count': count,
                'radius_km': int(radius_km) if radius_km else None,
            }
        )
