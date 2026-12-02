from django.db import transaction as db_transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError

from orders.models import InAppNotification, Transaction
from seller.geo import build_public_location_label
from seller.models import Listing

from .models import (
    Conversation,
    ConversationParticipant,
    ConversationReport,
    Message,
    UserBlock,
)

MAX_MESSAGE_LENGTH = 2000


def is_blocked_between(user_a_id: int, user_b_id: int) -> bool:
    return UserBlock.objects.filter(
        Q(blocker_id=user_a_id, blocked_id=user_b_id)
        | Q(blocker_id=user_b_id, blocked_id=user_a_id)
    ).exists()


def get_other_participant(conversation: Conversation, user_id: int):
    if conversation.customer_id == user_id:
        return conversation.seller
    return conversation.customer


def get_participant_display_name(conversation: Conversation, participant_user) -> str:
    if participant_user.id == conversation.seller_id:
        profile = getattr(participant_user, 'seller_profile', None)
        if profile and profile.display_name:
            return profile.display_name
    return participant_user.full_name


def get_conversation_unread_count(conversation_id: int, user_id: int) -> int:
    return (
        Message.objects.filter(
            conversation_id=conversation_id,
            is_read=False,
        )
        .exclude(sender_id=user_id)
        .count()
    )


def get_total_unread_count(user_id: int) -> int:
    archived_conv_ids = ConversationParticipant.objects.filter(
        user_id=user_id, is_archived=True
    ).values_list('conversation_id', flat=True)
    return (
        Message.objects.filter(
            Q(conversation__customer_id=user_id)
            | Q(conversation__seller_id=user_id),
            is_read=False,
        )
        .exclude(sender_id=user_id)
        .exclude(conversation_id__in=archived_conv_ids)
        .count()
    )


def _infer_listing_conversation_type(listing: Listing) -> str:
    return {
        Listing.TYPE_SALE: Conversation.TYPE_PRODUCT_ENQUIRY,
        Listing.TYPE_RENTAL: Conversation.TYPE_RENTAL_ENQUIRY,
        Listing.TYPE_SERVICE: Conversation.TYPE_SERVICE_ENQUIRY,
    }.get(listing.listing_type, Conversation.TYPE_PRODUCT_ENQUIRY)


def _infer_transaction_conversation_type(txn: Transaction) -> str:
    return {
        Transaction.TYPE_PURCHASE: Conversation.TYPE_PURCHASE_ORDER,
        Transaction.TYPE_RENTAL: Conversation.TYPE_RENTAL_BOOKING,
        Transaction.TYPE_SERVICE: Conversation.TYPE_SERVICE_BOOKING,
    }.get(txn.transaction_type, Conversation.TYPE_PURCHASE_ORDER)


def start_or_get_conversation(
    *,
    user,
    listing_id: int | None = None,
    transaction_id: int | None = None,
    initial_message: str = '',
) -> tuple[Conversation, bool]:
    if not listing_id and not transaction_id:
        raise ValidationError(
            {'detail': 'Provide either a valid listing_id or transaction_id.'}
        )
    if listing_id and transaction_id:
        raise ValidationError(
            {'detail': 'Specify either listing_id or transaction_id, not both.'}
        )

    cleaned_initial = (initial_message or '').strip()
    if cleaned_initial and len(cleaned_initial) > MAX_MESSAGE_LENGTH:
        raise ValidationError(
            {'initial_message': f'Message cannot exceed {MAX_MESSAGE_LENGTH} characters.'}
        )

    with db_transaction.atomic():
        if transaction_id:
            txn = (
                Transaction.objects.select_related(
                    'customer', 'seller', 'listing', 'seller__seller_profile'
                )
                .filter(pk=transaction_id)
                .first()
            )
            if not txn or user.id not in (txn.customer_id, txn.seller_id):
                raise NotFound('Transaction was not found.')
            if txn.customer_id == txn.seller_id:
                raise ValidationError({'detail': 'You cannot message yourself.'})

            customer = txn.customer
            seller = txn.seller
            conv_type = _infer_transaction_conversation_type(txn)
            conv, created = Conversation.objects.get_or_create(
                customer=customer,
                seller=seller,
                transaction=txn,
                defaults={
                    'conversation_type': conv_type,
                    'listing': txn.listing,
                    'subject_snapshot': f'{txn.reference} · {txn.listing_title_snapshot}'[:200],
                },
            )
        else:
            listing = (
                Listing.objects.select_related('owner', 'owner__seller_profile')
                .filter(pk=listing_id)
                .first()
            )
            if not listing:
                raise NotFound('Listing was not found.')
            if listing.status != Listing.STATUS_ACTIVE:
                raise ValidationError(
                    {'listing_id': 'Cannot start an enquiry on an unpublished listing.'}
                )
            if listing.owner_id == user.id:
                raise ValidationError(
                    {'detail': 'You cannot start a conversation with yourself.'}
                )

            customer = user
            seller = listing.owner
            conv_type = _infer_listing_conversation_type(listing)
            conv, created = Conversation.objects.get_or_create(
                customer=customer,
                seller=seller,
                listing=listing,
                transaction=None,
                conversation_type=conv_type,
                defaults={
                    'subject_snapshot': listing.title[:200],
                },
            )

        for participant in (customer, seller):
            state, _ = ConversationParticipant.objects.get_or_create(
                conversation=conv, user=participant
            )
            if participant.id == user.id and state.is_archived:
                state.is_archived = False
                state.save(update_fields=['is_archived', 'updated_at'])

    if cleaned_initial:
        send_chat_message(conversation=conv, sender=user, content=cleaned_initial)
        conv.refresh_from_db()

    return conv, created


def get_user_conversation_or_404(user, conversation_id: int) -> Conversation:
    conv = (
        Conversation.objects.select_related(
            'customer',
            'seller',
            'seller__seller_profile',
            'listing',
            'transaction',
        )
        .filter(pk=conversation_id)
        .filter(Q(customer=user) | Q(seller=user))
        .first()
    )
    if not conv:
        raise NotFound('Conversation not found.')
    return conv


def send_chat_message(*, conversation: Conversation, sender, content: str) -> dict:
    if sender.id not in (conversation.customer_id, conversation.seller_id):
        raise PermissionDenied('You are not a participant in this conversation.')

    cleaned = (content or '').strip()
    if not cleaned:
        raise ValidationError({'content': 'Message content cannot be empty.'})
    if len(cleaned) > MAX_MESSAGE_LENGTH:
        raise ValidationError(
            {'content': f'Message cannot exceed {MAX_MESSAGE_LENGTH} characters.'}
        )

    if is_blocked_between(conversation.customer_id, conversation.seller_id):
        raise PermissionDenied(
            'New messages cannot be sent because a user block is active on this conversation.'
        )

    recipient = get_other_participant(conversation, sender.id)

    with db_transaction.atomic():
        msg = Message.objects.create(
            conversation=conversation,
            sender=sender,
            content=cleaned,
        )
        conversation.last_message_preview = cleaned[:200]
        conversation.last_message_at = msg.created_at
        conversation.save(
            update_fields=['last_message_preview', 'last_message_at', 'updated_at']
        )

        sender_state, _ = ConversationParticipant.objects.get_or_create(
            conversation=conversation, user=sender
        )
        sender_state.last_read_message = msg
        sender_state.last_read_at = msg.created_at
        sender_state.is_archived = False
        sender_state.save(
            update_fields=[
                'last_read_message',
                'last_read_at',
                'is_archived',
                'updated_at',
            ]
        )

        recipient_state, _ = ConversationParticipant.objects.get_or_create(
            conversation=conversation, user=recipient
        )
        if recipient_state.is_archived:
            recipient_state.is_archived = False
            recipient_state.save(update_fields=['is_archived', 'updated_at'])

        if not recipient_state.is_muted:
            sender_display = get_participant_display_name(conversation, sender)
            action_url = f'/messages?conversation={conversation.id}'
            existing_unread_notif = InAppNotification.objects.filter(
                recipient=recipient,
                notification_type='new_message',
                action_url=action_url,
                is_read=False,
            ).first()
            preview_text = cleaned[:120] + ('...' if len(cleaned) > 120 else '')
            if existing_unread_notif:
                existing_unread_notif.title = f'New message from {sender_display}'[:160]
                existing_unread_notif.message = f'{conversation.subject_snapshot}: "{preview_text}"'
                existing_unread_notif.save(update_fields=['title', 'message'])
            else:
                InAppNotification.objects.create(
                    recipient=recipient,
                    transaction=conversation.transaction,
                    notification_type='new_message',
                    title=f'New message from {sender_display}'[:160],
                    message=f'{conversation.subject_snapshot}: "{preview_text}"',
                    action_url=action_url,
                )

    recipient_total_unread = get_total_unread_count(recipient.id)
    return {
        'message': msg,
        'recipient_id': recipient.id,
        'recipient_total_unread': recipient_total_unread,
        'conversation': conversation,
    }


def mark_conversation_read(*, conversation: Conversation, user) -> dict:
    if user.id not in (conversation.customer_id, conversation.seller_id):
        raise PermissionDenied('You are not a participant in this conversation.')

    now = timezone.now()
    with db_transaction.atomic():
        unread_qs = Message.objects.filter(
            conversation=conversation, is_read=False
        ).exclude(sender=user)
        marked_count = unread_qs.update(is_read=True, read_at=now)
        latest_msg = (
            Message.objects.filter(conversation=conversation)
            .order_by('-created_at', '-id')
            .first()
        )
        state, _ = ConversationParticipant.objects.get_or_create(
            conversation=conversation, user=user
        )
        state.last_read_message = latest_msg
        state.last_read_at = now
        state.save(update_fields=['last_read_message', 'last_read_at', 'updated_at'])

    return {
        'marked_count': marked_count,
        'read_at': now.isoformat(),
        'total_unread': get_total_unread_count(user.id),
    }


def serialize_conversation_context(conversation: Conversation) -> dict:
    if conversation.transaction:
        txn = conversation.transaction
        return {
            'kind': 'transaction',
            'id': txn.id,
            'reference': txn.reference,
            'title': txn.listing_title_snapshot,
            'status': txn.status,
            'status_label': txn.get_status_display(),
            'transaction_type': txn.transaction_type,
            'location': txn.listing_location_snapshot,
        }
    if conversation.listing:
        listing = conversation.listing
        return {
            'kind': 'listing',
            'id': listing.id,
            'title': listing.title,
            'listing_type': listing.listing_type,
            'status': listing.status,
            'location': build_public_location_label(listing),
        }
    return {
        'kind': 'general',
        'title': conversation.subject_snapshot,
    }


def file_conversation_report(
    *, conversation: Conversation, reporter, reason: str, details: str = ''
) -> ConversationReport:
    if reporter.id not in (conversation.customer_id, conversation.seller_id):
        raise PermissionDenied('You are not a participant in this conversation.')
    return ConversationReport.objects.create(
        conversation=conversation,
        reporter=reporter,
        reason=reason,
        details=(details or '').strip(),
    )
