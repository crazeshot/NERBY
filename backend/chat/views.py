from django.db.models import Q
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .consumers import broadcast_message_events, broadcast_read_events
from .models import Conversation, ConversationParticipant, Message, UserBlock
from .serializers import (
    ConversationArchiveSerializer,
    ConversationCreateSerializer,
    ConversationReportSerializer,
    ConversationSerializer,
    MessageCreateSerializer,
    MessageSerializer,
)
from .services import (
    file_conversation_report,
    get_other_participant,
    get_total_unread_count,
    get_user_conversation_or_404,
    mark_conversation_read,
    send_chat_message,
    start_or_get_conversation,
)


class MessagePagination(PageNumberPagination):
    page_size = 30
    page_size_query_param = 'page_size'
    max_page_size = 100


class ConversationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        archived_param = (
            request.query_params.get('archived') or 'false'
        ).strip().lower()
        want_archived = archived_param in ('true', '1', 'yes')
        search = (request.query_params.get('search') or '').strip()

        qs = (
            Conversation.objects.select_related(
                'customer',
                'seller',
                'seller__seller_profile',
                'listing',
                'transaction',
            )
            .prefetch_related('participant_states')
            .filter(Q(customer=request.user) | Q(seller=request.user))
        )

        archived_ids = list(
            ConversationParticipant.objects.filter(
                user=request.user, is_archived=True
            ).values_list('conversation_id', flat=True)
        )
        if want_archived:
            qs = qs.filter(id__in=archived_ids)
        else:
            qs = qs.exclude(id__in=archived_ids)

        if search:
            qs = qs.filter(
                Q(subject_snapshot__icontains=search)
                | Q(last_message_preview__icontains=search)
                | Q(customer__full_name__icontains=search)
                | Q(seller__full_name__icontains=search)
                | Q(seller__seller_profile__display_name__icontains=search)
            )

        serializer = ConversationSerializer(
            qs, many=True, context={'request': request, 'user': request.user}
        )
        return Response(
            {
                'results': serializer.data,
                'total_unread': get_total_unread_count(request.user.id),
            }
        )

    def post(self, request):
        serializer = ConversationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        conv, created = start_or_get_conversation(
            user=request.user,
            listing_id=serializer.validated_data.get('listing_id'),
            transaction_id=serializer.validated_data.get('transaction_id'),
            initial_message=serializer.validated_data.get('initial_message', ''),
        )
        data = ConversationSerializer(
            conv, context={'request': request, 'user': request.user}
        ).data
        return Response(
            data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class ConversationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        return Response(
            ConversationSerializer(
                conv, context={'request': request, 'user': request.user}
            ).data
        )


class ConversationMessagesView(APIView):
    permission_classes = [IsAuthenticated]

    def get_throttles(self):
        if self.request and self.request.method == 'POST':
            self.throttle_scope = 'chat_send'
            return [ScopedRateThrottle()]
        return super().get_throttles()

    def get(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        # Paginate newest-first in DB, then return chronological order for display
        qs = (
            Message.objects.filter(conversation=conv)
            .select_related('sender', 'conversation', 'conversation__seller__seller_profile')
            .order_by('-created_at', '-id')
        )
        paginator = MessagePagination()
        page = paginator.paginate_queryset(qs, request)
        items = list(page if page is not None else qs)
        items.reverse()
        serializer = MessageSerializer(
            items, many=True, context={'request': request, 'user': request.user}
        )
        if page is not None:
            return paginator.get_paginated_response(serializer.data)
        return Response({'results': serializer.data})

    def post(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        serializer = MessageCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = send_chat_message(
            conversation=conv,
            sender=request.user,
            content=serializer.validated_data['content'],
        )
        broadcast_message_events(result)

        return Response(
            MessageSerializer(
                result['message'],
                context={'request': request, 'user': request.user},
            ).data,
            status=status.HTTP_201_CREATED,
        )


class ConversationReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        read_result = mark_conversation_read(conversation=conv, user=request.user)
        broadcast_read_events(
            conversation=conv, reader_id=request.user.id, read_result=read_result
        )
        return Response(read_result)


class ConversationArchiveView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        serializer = ConversationArchiveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        archived = serializer.validated_data['archived']

        state, _ = ConversationParticipant.objects.get_or_create(
            conversation=conv, user=request.user
        )
        state.is_archived = archived
        state.save(update_fields=['is_archived', 'updated_at'])

        return Response(
            ConversationSerializer(
                conv, context={'request': request, 'user': request.user}
            ).data
        )


class ConversationBlockView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        other = get_other_participant(conv, request.user.id)
        UserBlock.objects.get_or_create(blocker=request.user, blocked=other)
        return Response(
            ConversationSerializer(
                conv, context={'request': request, 'user': request.user}
            ).data
        )


class ConversationUnblockView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        other = get_other_participant(conv, request.user.id)
        UserBlock.objects.filter(blocker=request.user, blocked=other).delete()
        return Response(
            ConversationSerializer(
                conv, context={'request': request, 'user': request.user}
            ).data
        )


class ConversationReportView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        conv = get_user_conversation_or_404(request.user, pk)
        serializer = ConversationReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        report = file_conversation_report(
            conversation=conv,
            reporter=request.user,
            reason=serializer.validated_data['reason'],
            details=serializer.validated_data.get('details', ''),
        )
        return Response(
            {
                'id': report.id,
                'reason': report.reason,
                'detail': 'Conversation has been reported to NEARBY safety moderation.',
            },
            status=status.HTTP_201_CREATED,
        )


class UnreadCountView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'total_unread': get_total_unread_count(request.user.id)})
