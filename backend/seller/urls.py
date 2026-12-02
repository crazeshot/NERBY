from django.urls import path

from .views import (
    NearbyAvailabilitySummaryView,
    PublicListingDetailView,
    PublicListingListView,
    SellerDashboardView,
    SellerEarningsPlaceholderView,
    SellerListingArchiveView,
    SellerListingDetailView,
    SellerListingImageDeleteView,
    SellerListingImageUploadView,
    SellerListingListCreateView,
    SellerListingPauseView,
    SellerListingResumeView,
    SellerOnboardingView,
    SellerProfileView,
    SellerRentalsView,
    SellerRequestsView,
    SellerServicesView,
)

app_name = 'seller'

urlpatterns = [
    path('listings/', PublicListingListView.as_view(), name='public-listings'),
    path(
        'listings/<int:pk>/',
        PublicListingDetailView.as_view(),
        name='public-listing-detail',
    ),
    path(
        'listings/nearby-summary/',
        NearbyAvailabilitySummaryView.as_view(),
        name='nearby-summary',
    ),
    path('seller/profile/', SellerProfileView.as_view(), name='profile'),
    path('seller/onboarding/', SellerOnboardingView.as_view(), name='onboarding'),
    path('seller/dashboard/', SellerDashboardView.as_view(), name='dashboard'),
    path(
        'seller/listings/',
        SellerListingListCreateView.as_view(),
        name='listings',
    ),
    path(
        'seller/listings/<int:pk>/',
        SellerListingDetailView.as_view(),
        name='listing-detail',
    ),
    path(
        'seller/listings/<int:pk>/pause/',
        SellerListingPauseView.as_view(),
        name='listing-pause',
    ),
    path(
        'seller/listings/<int:pk>/resume/',
        SellerListingResumeView.as_view(),
        name='listing-resume',
    ),
    path(
        'seller/listings/<int:pk>/archive/',
        SellerListingArchiveView.as_view(),
        name='listing-archive',
    ),
    path(
        'seller/listings/<int:pk>/images/',
        SellerListingImageUploadView.as_view(),
        name='listing-images',
    ),
    path(
        'seller/listings/<int:pk>/images/<int:image_id>/',
        SellerListingImageDeleteView.as_view(),
        name='listing-image-delete',
    ),
    path('seller/rentals/', SellerRentalsView.as_view(), name='rentals'),
    path('seller/services/', SellerServicesView.as_view(), name='services'),
    path('seller/requests/', SellerRequestsView.as_view(), name='requests'),
    path(
        'seller/earnings/',
        SellerEarningsPlaceholderView.as_view(),
        name='earnings',
    ),
]
