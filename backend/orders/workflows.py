import math
from decimal import Decimal
from django.db import transaction as db_transaction
from django.utils import timezone
from rest_framework import status as http_status
from rest_framework.exceptions import APIException, ValidationError

from seller.geo import build_public_location_label
from seller.models import Listing

from .models import InAppNotification, Transaction

MAX_PURCHASE_QUANTITY = 50
MAX_RENTAL_DAYS = 90

PURCHASE_TRANSITIONS = {
    Transaction.STATUS_PENDING: {
        Transaction.STATUS_ACCEPTED,
        Transaction.STATUS_REJECTED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_ACCEPTED: {
        Transaction.STATUS_PROCESSING,
        Transaction.STATUS_READY_FOR_PICKUP,
        Transaction.STATUS_COMPLETED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_PROCESSING: {
        Transaction.STATUS_READY_FOR_PICKUP,
        Transaction.STATUS_COMPLETED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_READY_FOR_PICKUP: {
        Transaction.STATUS_COMPLETED,
        Transaction.STATUS_CANCELLED,
    },
}

RENTAL_TRANSITIONS = {
    Transaction.STATUS_PENDING: {
        Transaction.STATUS_ACCEPTED,
        Transaction.STATUS_CONFIRMED,
        Transaction.STATUS_REJECTED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_ACCEPTED: {
        Transaction.STATUS_CONFIRMED,
        Transaction.STATUS_ACTIVE,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_CONFIRMED: {
        Transaction.STATUS_ACTIVE,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_ACTIVE: {
        Transaction.STATUS_RETURN_PENDING,
        Transaction.STATUS_RETURNED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_RETURN_PENDING: {
        Transaction.STATUS_RETURNED,
    },
    Transaction.STATUS_RETURNED: {
        Transaction.STATUS_COMPLETED,
    },
}

SERVICE_TRANSITIONS = {
    Transaction.STATUS_PENDING: {
        Transaction.STATUS_ACCEPTED,
        Transaction.STATUS_CONFIRMED,
        Transaction.STATUS_RESCHEDULE_PROPOSED,
        Transaction.STATUS_REJECTED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_ACCEPTED: {
        Transaction.STATUS_CONFIRMED,
        Transaction.STATUS_IN_PROGRESS,
        Transaction.STATUS_RESCHEDULE_PROPOSED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_RESCHEDULE_PROPOSED: {
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_CONFIRMED: {
        Transaction.STATUS_IN_PROGRESS,
        Transaction.STATUS_COMPLETED,
        Transaction.STATUS_CANCELLED,
    },
    Transaction.STATUS_IN_PROGRESS: {
        Transaction.STATUS_COMPLETED,
        Transaction.STATUS_CANCELLED,
    },
}

CUSTOMER_CANCELLABLE_STATUSES = {
    Transaction.TYPE_PURCHASE: {
        Transaction.STATUS_PENDING,
        Transaction.STATUS_ACCEPTED,
    },
    Transaction.TYPE_RENTAL: {
        Transaction.STATUS_PENDING,
        Transaction.STATUS_ACCEPTED,
        Transaction.STATUS_CONFIRMED,
    },
    Transaction.TYPE_SERVICE: {
        Transaction.STATUS_PENDING,
        Transaction.STATUS_ACCEPTED,
        Transaction.STATUS_RESCHEDULE_PROPOSED,
        Transaction.STATUS_CONFIRMED,
    },
}

TYPE_TRANSITIONS = {
    Transaction.TYPE_PURCHASE: PURCHASE_TRANSITIONS,
    Transaction.TYPE_RENTAL: RENTAL_TRANSITIONS,
    Transaction.TYPE_SERVICE: SERVICE_TRANSITIONS,
}


class RentalOverlapConflict(APIException):
    status_code = http_status.HTTP_409_CONFLICT
    default_detail = 'Selected dates overlap with an existing confirmed or active rental booking.'
    default_code = 'rental_date_conflict'


def _append_history(txn: Transaction, actor_role: str, next_status: str, note: str = ''):
    history = list(txn.status_history or [])
    history.append(
        {
            'status': next_status,
            'actor_role': actor_role,
            'note': (note or '').strip(),
            'timestamp': timezone.now().isoformat(),
        }
    )
    txn.status_history = history


def _notify(
    *,
    recipient,
    txn: Transaction,
    notification_type: str,
    title: str,
    message: str,
):
    InAppNotification.objects.create(
        recipient=recipient,
        transaction=txn,
        notification_type=notification_type,
        title=title[:160],
        message=message,
    )


def _get_validated_listing(listing_id: int, expected_type: str, customer) -> Listing:
    listing = (
        Listing.objects.select_for_update()
        .select_related('owner', 'owner__seller_profile')
        .prefetch_related('images')
        .filter(pk=listing_id)
        .first()
    )
    if not listing:
        raise ValidationError({'listing_id': 'Listing was not found.'})

    if listing.status != Listing.STATUS_ACTIVE:
        raise ValidationError(
            {'listing_id': 'This listing is not currently published for orders or bookings.'}
        )

    if listing.listing_type != expected_type:
        raise ValidationError(
            {
                'listing_id': (
                    f'This listing is a "{listing.listing_type}" offering and cannot be '
                    f'booked as "{expected_type}".'
                )
            }
        )

    if listing.owner_id == customer.id:
        raise ValidationError(
            {'listing_id': 'You cannot submit an order or booking for your own listing.'}
        )

    return listing


def _extract_listing_snapshots(listing: Listing) -> dict:
    profile = getattr(listing.owner, 'seller_profile', None)
    seller_name = (
        profile.display_name
        if profile and profile.display_name
        else listing.owner.full_name
    )
    first_image = listing.images.first()
    image_url = first_image.image.url if first_image and first_image.image else ''

    return {
        'listing_title_snapshot': listing.title,
        'listing_category_snapshot': listing.category or '',
        'listing_type_snapshot': listing.listing_type,
        'listing_image_snapshot': image_url,
        'listing_location_snapshot': build_public_location_label(listing),
        'seller_name_snapshot': seller_name,
        'pricing_type_snapshot': listing.pricing_type or Listing.PRICING_FIXED,
        'unit_price_snapshot': listing.price,
        'price_unit_snapshot': listing.price_unit or '',
        'deposit_snapshot': listing.deposit,
    }


def _find_overlapping_rental(
    listing_id: int,
    start_date,
    end_date,
    exclude_txn_id: int | None = None,
):
    qs = Transaction.objects.filter(
        listing_id=listing_id,
        transaction_type=Transaction.TYPE_RENTAL,
        status__in=Transaction.BLOCKING_RENTAL_STATUSES,
        rental_start_date__lte=end_date,
        rental_end_date__gte=start_date,
    )
    if exclude_txn_id is not None:
        qs = qs.exclude(pk=exclude_txn_id)
    return qs.first()


def calculate_rental_pricing(*, price: Decimal, price_unit: str, start_date, end_date):
    if end_date < start_date:
        raise ValidationError({'end_date': 'Rental end date cannot be before start date.'})

    duration_days = (end_date - start_date).days + 1
    if duration_days < 1:
        raise ValidationError({'end_date': 'Minimum rental duration is 1 day.'})
    if duration_days > MAX_RENTAL_DAYS:
        raise ValidationError(
            {'end_date': f'Rental duration cannot exceed {MAX_RENTAL_DAYS} days.'}
        )

    normalized_unit = (price_unit or 'day').strip().lower()
    if normalized_unit == 'week':
        units_charged = math.ceil(duration_days / 7)
    else:
        units_charged = duration_days

    subtotal = (price * Decimal(units_charged)).quantize(Decimal('0.01'))
    return duration_days, units_charged, subtotal


def create_purchase_order(
    *,
    customer,
    listing_id: int,
    quantity: int = 1,
    fulfilment_preference: str = Transaction.FULFILMENT_PICKUP,
    customer_note: str = '',
) -> Transaction:
    if quantity < 1 or quantity > MAX_PURCHASE_QUANTITY:
        raise ValidationError(
            {'quantity': f'Quantity must be between 1 and {MAX_PURCHASE_QUANTITY}.'}
        )
    if fulfilment_preference != Transaction.FULFILMENT_PICKUP:
        raise ValidationError(
            {
                'fulfilment_preference': (
                    'Only local pickup / collection is supported at this stage.'
                )
            }
        )

    with db_transaction.atomic():
        listing = _get_validated_listing(listing_id, Listing.TYPE_SALE, customer)
        if listing.price is None or listing.price <= 0:
            raise ValidationError(
                {'listing_id': 'This product listing does not have a valid selling price.'}
            )

        snapshots = _extract_listing_snapshots(listing)
        subtotal = (listing.price * Decimal(quantity)).quantize(Decimal('0.01'))

        txn = Transaction(
            customer=customer,
            seller=listing.owner,
            listing=listing,
            transaction_type=Transaction.TYPE_PURCHASE,
            status=Transaction.STATUS_PENDING,
            payment_status=Transaction.PAYMENT_NOT_INITIATED,
            quantity=quantity,
            fulfilment_preference=fulfilment_preference,
            customer_note=(customer_note or '').strip(),
            subtotal_amount=subtotal,
            estimated_total_amount=subtotal,
            **snapshots,
        )
        _append_history(
            txn,
            'customer',
            Transaction.STATUS_PENDING,
            'Purchase request submitted.',
        )
        txn.save()

        _notify(
            recipient=listing.owner,
            txn=txn,
            notification_type='order_created',
            title='New purchase order received',
            message=(
                f'{customer.full_name} requested {quantity} x "{listing.title}" '
                f'({txn.reference}).'
            ),
        )
        return txn


def create_rental_booking(
    *,
    customer,
    listing_id: int,
    start_date,
    end_date,
    customer_note: str = '',
) -> Transaction:
    today = timezone.localdate()
    if start_date < today:
        raise ValidationError({'start_date': 'Rental start date cannot be in the past.'})

    with db_transaction.atomic():
        listing = _get_validated_listing(listing_id, Listing.TYPE_RENTAL, customer)
        if listing.price is None or listing.price <= 0:
            raise ValidationError(
                {'listing_id': 'This rental listing does not have a valid rental rate.'}
            )

        duration_days, units_charged, subtotal = calculate_rental_pricing(
            price=listing.price,
            price_unit=listing.price_unit or 'day',
            start_date=start_date,
            end_date=end_date,
        )

        if _find_overlapping_rental(listing.id, start_date, end_date):
            raise RentalOverlapConflict(
                'Those dates overlap with an existing confirmed or active rental booking.'
            )

        deposit = (
            listing.deposit.quantize(Decimal('0.01'))
            if listing.deposit is not None and listing.deposit > 0
            else Decimal('0.00')
        )
        estimated_total = (subtotal + deposit).quantize(Decimal('0.01'))
        snapshots = _extract_listing_snapshots(listing)

        txn = Transaction(
            customer=customer,
            seller=listing.owner,
            listing=listing,
            transaction_type=Transaction.TYPE_RENTAL,
            status=Transaction.STATUS_PENDING,
            payment_status=Transaction.PAYMENT_NOT_INITIATED,
            rental_start_date=start_date,
            rental_end_date=end_date,
            rental_duration_days=duration_days,
            rental_units_charged=units_charged,
            fulfilment_preference=Transaction.FULFILMENT_PICKUP,
            customer_note=(customer_note or '').strip(),
            subtotal_amount=subtotal,
            estimated_total_amount=estimated_total,
            **snapshots,
        )
        _append_history(
            txn,
            'customer',
            Transaction.STATUS_PENDING,
            f'Rental requested for {start_date} to {end_date} ({duration_days} days).',
        )
        txn.save()

        _notify(
            recipient=listing.owner,
            txn=txn,
            notification_type='rental_requested',
            title='New rental request received',
            message=(
                f'{customer.full_name} requested "{listing.title}" from '
                f'{start_date} to {end_date} ({txn.reference}).'
            ),
        )
        return txn


def create_service_booking(
    *,
    customer,
    listing_id: int,
    service_date,
    service_time_window: str = '',
    work_description: str = '',
) -> Transaction:
    today = timezone.localdate()
    if service_date < today:
        raise ValidationError({'service_date': 'Preferred service date cannot be in the past.'})
    if len((work_description or '').strip()) < 5:
        raise ValidationError(
            {
                'work_description': (
                    'Please describe the required work (at least 5 characters).'
                )
            }
        )

    with db_transaction.atomic():
        listing = _get_validated_listing(listing_id, Listing.TYPE_SERVICE, customer)
        snapshots = _extract_listing_snapshots(listing)

        if listing.pricing_type == Listing.PRICING_QUOTATION or listing.price is None:
            subtotal = None
            estimated_total = None
        else:
            subtotal = listing.price.quantize(Decimal('0.01'))
            estimated_total = subtotal

        txn = Transaction(
            customer=customer,
            seller=listing.owner,
            listing=listing,
            transaction_type=Transaction.TYPE_SERVICE,
            status=Transaction.STATUS_PENDING,
            payment_status=Transaction.PAYMENT_NOT_INITIATED,
            service_date=service_date,
            service_time_window=(service_time_window or '').strip(),
            customer_note=work_description.strip(),
            subtotal_amount=subtotal,
            estimated_total_amount=estimated_total,
            **snapshots,
        )
        _append_history(
            txn,
            'customer',
            Transaction.STATUS_PENDING,
            f'Service booking requested for {service_date}.',
        )
        txn.save()

        _notify(
            recipient=listing.owner,
            txn=txn,
            notification_type='service_requested',
            title='New service booking request received',
            message=(
                f'{customer.full_name} requested "{listing.title}" on '
                f'{service_date} ({txn.reference}).'
            ),
        )
        return txn


def _validate_transition(txn: Transaction, next_status: str):
    allowed_map = TYPE_TRANSITIONS.get(txn.transaction_type, {})
    allowed_next = allowed_map.get(txn.status, set())
    if next_status not in allowed_next:
        raise ValidationError(
            {
                'status': (
                    f'Cannot transition {txn.transaction_type} transaction from '
                    f'"{txn.status}" to "{next_status}".'
                )
            }
        )


def seller_update_transaction_status(
    *,
    seller,
    txn_id: int,
    next_status: str,
    seller_note: str = '',
    proposed_date=None,
    proposed_time_window: str = '',
) -> Transaction:
    with db_transaction.atomic():
        txn = (
            Transaction.objects.select_for_update()
            .select_related('customer', 'seller', 'listing')
            .filter(pk=txn_id, seller=seller)
            .first()
        )
        if not txn:
            raise ValidationError({'detail': 'Transaction not found.'})

        _validate_transition(txn, next_status)

        if (
            txn.transaction_type == Transaction.TYPE_RENTAL
            and next_status in Transaction.BLOCKING_RENTAL_STATUSES
        ):
            if not txn.listing_id:
                raise ValidationError(
                    {'listing': 'Cannot confirm rental because the listing no longer exists.'}
                )
            Listing.objects.select_for_update().get(pk=txn.listing_id)
            if _find_overlapping_rental(
                txn.listing_id,
                txn.rental_start_date,
                txn.rental_end_date,
                exclude_txn_id=txn.id,
            ):
                raise RentalOverlapConflict(
                    'Cannot confirm rental: dates now overlap with another confirmed or active rental.'
                )

        if next_status == Transaction.STATUS_RESCHEDULE_PROPOSED:
            if txn.transaction_type != Transaction.TYPE_SERVICE:
                raise ValidationError(
                    {'status': 'Reschedule proposals only apply to service bookings.'}
                )
            if not proposed_date and not (proposed_time_window or '').strip():
                raise ValidationError(
                    {
                        'proposed_date': (
                            'Provide a proposed date or time window when suggesting a reschedule.'
                        )
                    }
                )
            if proposed_date and proposed_date < timezone.localdate():
                raise ValidationError(
                    {'proposed_date': 'Proposed reschedule date cannot be in the past.'}
                )
            txn.proposed_date = proposed_date
            txn.proposed_time_window = (proposed_time_window or '').strip()

        txn.status = next_status
        if seller_note is not None and seller_note.strip():
            txn.seller_note = seller_note.strip()

        _append_history(
            txn,
            'seller',
            next_status,
            seller_note or f'Updated status to {next_status}.',
        )
        txn.save()

        notif_type = {
            Transaction.STATUS_ACCEPTED: 'order_accepted',
            Transaction.STATUS_REJECTED: 'order_rejected',
            Transaction.STATUS_CONFIRMED: (
                'rental_accepted'
                if txn.transaction_type == Transaction.TYPE_RENTAL
                else 'service_accepted'
            ),
            Transaction.STATUS_RESCHEDULE_PROPOSED: 'reschedule_proposed',
            Transaction.STATUS_COMPLETED: 'transaction_completed',
            Transaction.STATUS_CANCELLED: 'transaction_cancelled',
        }.get(next_status, 'transaction_updated')

        label = next_status.replace('_', ' ').title()
        _notify(
            recipient=txn.customer,
            txn=txn,
            notification_type=notif_type,
            title=f'{txn.listing_title_snapshot}: {label}',
            message=(
                f'Your {txn.transaction_type} request ({txn.reference}) status is now {label}.'
            ),
        )
        return txn


def seller_accept_transaction(*, seller, txn_id: int, seller_note: str = '') -> Transaction:
    with db_transaction.atomic():
        txn = (
            Transaction.objects.select_for_update()
            .filter(pk=txn_id, seller=seller)
            .first()
        )
        if not txn:
            raise ValidationError({'detail': 'Transaction not found.'})

        target_status = (
            Transaction.STATUS_ACCEPTED
            if txn.transaction_type == Transaction.TYPE_PURCHASE
            else Transaction.STATUS_CONFIRMED
        )
    return seller_update_transaction_status(
        seller=seller,
        txn_id=txn_id,
        next_status=target_status,
        seller_note=seller_note,
    )


def customer_cancel_transaction(
    *, customer, txn_id: int, customer_note: str = ''
) -> Transaction:
    with db_transaction.atomic():
        txn = (
            Transaction.objects.select_for_update()
            .select_related('customer', 'seller')
            .filter(pk=txn_id, customer=customer)
            .first()
        )
        if not txn:
            raise ValidationError({'detail': 'Transaction not found.'})

        allowed = CUSTOMER_CANCELLABLE_STATUSES.get(txn.transaction_type, set())
        if txn.status not in allowed:
            raise ValidationError(
                {
                    'status': (
                        f'Cannot cancel a {txn.transaction_type} transaction in "{txn.status}" status.'
                    )
                }
            )

        txn.status = Transaction.STATUS_CANCELLED
        _append_history(
            txn,
            'customer',
            Transaction.STATUS_CANCELLED,
            customer_note or 'Cancelled by customer.',
        )
        txn.save()

        _notify(
            recipient=txn.seller,
            txn=txn,
            notification_type='transaction_cancelled',
            title=f'{txn.listing_title_snapshot}: Cancelled',
            message=f'Customer cancelled {txn.transaction_type} request ({txn.reference}).',
        )
        return txn


def customer_accept_reschedule(*, customer, txn_id: int) -> Transaction:
    with db_transaction.atomic():
        txn = (
            Transaction.objects.select_for_update()
            .select_related('customer', 'seller')
            .filter(pk=txn_id, customer=customer)
            .first()
        )
        if not txn:
            raise ValidationError({'detail': 'Transaction not found.'})

        if (
            txn.transaction_type != Transaction.TYPE_SERVICE
            or txn.status != Transaction.STATUS_RESCHEDULE_PROPOSED
        ):
            raise ValidationError(
                {'status': 'No pending reschedule proposal to accept on this booking.'}
            )

        if txn.proposed_date:
            txn.service_date = txn.proposed_date
        if txn.proposed_time_window:
            txn.service_time_window = txn.proposed_time_window
        txn.status = Transaction.STATUS_CONFIRMED

        _append_history(
            txn,
            'customer',
            Transaction.STATUS_CONFIRMED,
            'Customer accepted the proposed reschedule.',
        )
        txn.save()

        _notify(
            recipient=txn.seller,
            txn=txn,
            notification_type='service_accepted',
            title=f'{txn.listing_title_snapshot}: Reschedule Confirmed',
            message=(
                f'Customer accepted your proposed schedule for booking {txn.reference}.'
            ),
        )
        return txn
