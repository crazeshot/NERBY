import time
from asgiref.sync import async_to_sync
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.layers import get_channel_layer
from django.db.models import Q
from rest_framework.exceptions import PermissionDenied, ValidationError

from .models import Conversation, Message
from .serializers import MessageSerializer
from .services import (
    get_other_participant,
    get_total_unread_count,
    mark_conversation_read,
    send_chat_message,
)


def serialize_ws_message(msg: Message) -> dict:
    # Avoid setting viewer-specific is_mine on shared broadcast payload; frontend checks sender === user.id
    return {
        'id': msg.id,
        'conversation': msg.conversation_id,
        'sender': msg.sender_id,
        'sender_name': MessageSerializer(msg).data['sender_name'],
        'content': msg.content,
        'is_read': msg.is_read,
        'read_at': msg.read_at.isoformat() if msg.read_at else None,
        'created_at': msg.created_at.isoformat(),
    }


def broadcast_message_events(send_result: dict):
    channel_layer = get_channel_layer()
    if not channel_layer:
        return

    msg = send_result['message']
    conv = send_result['conversation']
    recipient_id = send_result['recipient_id']
    recipient_unread = send_result['recipient_total_unread']
    payload = serialize_ws_message(msg)

    async_to_sync(channel_layer.group_send)(
        f'chat_conv_{conv.id}',
        {
            'type': 'chat.message',
            'message': payload,
        },
    )
    async_to_sync(channel_layer.group_send)(
        f'user_chat_{recipient_id}',
        {
            'type': 'user.unread',
            'total_unread': recipient_unread,
            'conversation_id': conv.id,
            'last_message_preview': conv.last_message_preview,
            'last_message_at': conv.last_message_at.isoformat()
            if conv.last_message_at
            else None,
        },
    )


def broadcast_read_events(
    *, conversation: Conversation, reader_id: int, read_result: dict
):
    channel_layer = get_channel_layer()
    if not channel_layer:
        return

    async_to_sync(channel_layer.group_send)(
        f'chat_conv_{conversation.id}',
        {
            'type': 'chat.read',
            'conversation_id': conversation.id,
            'reader_id': reader_id,
            'read_at': read_result['read_at'],
        },
    )
    async_to_sync(channel_layer.group_send)(
        f'user_chat_{reader_id}',
        {
            'type': 'user.unread',
            'total_unread': read_result['total_unread'],
            'conversation_id': conversation.id,
        },
    )


@database_sync_to_async
def _load_participant_conversation(conversation_id: int, user_id: int):
    return (
        Conversation.objects.select_related(
            'customer', 'seller', 'seller__seller_profile'
        )
        .filter(pk=conversation_id)
        .filter(Q(customer_id=user_id) | Q(seller_id=user_id))
        .first()
    )


@database_sync_to_async
def _ws_send_message(conversation_id: int, user, content: str):
    conv = (
        Conversation.objects.select_related(
            'customer', 'seller', 'seller__seller_profile'
        )
        .filter(pk=conversation_id)
        .filter(Q(customer=user) | Q(seller=user))
        .first()
    )
    if not conv:
        raise PermissionDenied('Conversation access denied.')
    res = send_chat_message(conversation=conv, sender=user, content=content)
    msg = res['message']
    return {
        'conversation': conv,
        'recipient_id': res['recipient_id'],
        'recipient_total_unread': res['recipient_total_unread'],
        'message_payload': serialize_ws_message(msg),
    }


@database_sync_to_async
def _ws_mark_read(conversation_id: int, user):
    conv = (
        Conversation.objects.filter(pk=conversation_id)
        .filter(Q(customer=user) | Q(seller=user))
        .first()
    )
    if not conv:
        return None
    return mark_conversation_read(conversation=conv, user=user)


class ConversationConsumer(AsyncJsonWebsocketConsumer):
    """Authenticated WebSocket consumer scoped strictly to one conversation."""

    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        self.conversation_id = int(self.scope['url_route']['kwargs']['conversation_id'])
        conv = await _load_participant_conversation(self.conversation_id, user.id)
        if not conv:
            await self.close(code=4003)
            return

        self.user = user
        self.group_name = f'chat_conv_{self.conversation_id}'
        self._recent_timestamps = []

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive_json(self, content, **kwargs):
        if not isinstance(content, dict):
            return
        action = content.get('action')

        if action == 'send_message':
            now = time.monotonic()
            self._recent_timestamps = [
                ts for ts in self._recent_timestamps if now - ts < 60
            ]
            if len(self._recent_timestamps) >= 30:
                await self.send_json(
                    {
                        'type': 'chat_error',
                        'detail': 'Rate limit exceeded. Please wait before sending more messages.',
                    }
                )
                return

            text = content.get('content', '')
            try:
                res = await _ws_send_message(self.conversation_id, self.user, text)
            except (ValidationError, PermissionDenied) as exc:
                await self.send_json(
                    {
                        'type': 'chat_error',
                        'detail': str(exc.detail) if hasattr(exc, 'detail') else str(exc),
                    }
                )
                return

            self._recent_timestamps.append(now)
            conv = res['conversation']
            await self.channel_layer.group_send(
                self.group_name,
                {
                    'type': 'chat.message',
                    'message': res['message_payload'],
                },
            )
            await self.channel_layer.group_send(
                f'user_chat_{res["recipient_id"]}',
                {
                    'type': 'user.unread',
                    'total_unread': res['recipient_total_unread'],
                    'conversation_id': conv.id,
                    'last_message_preview': conv.last_message_preview,
                    'last_message_at': conv.last_message_at.isoformat()
                    if conv.last_message_at
                    else None,
                },
            )

        elif action == 'mark_read':
            read_res = await _ws_mark_read(self.conversation_id, self.user)
            if not read_res:
                return
            await self.channel_layer.group_send(
                self.group_name,
                {
                    'type': 'chat.read',
                    'conversation_id': self.conversation_id,
                    'reader_id': self.user.id,
                    'read_at': read_res['read_at'],
                },
            )
            await self.channel_layer.group_send(
                f'user_chat_{self.user.id}',
                {
                    'type': 'user.unread',
                    'total_unread': read_res['total_unread'],
                    'conversation_id': self.conversation_id,
                },
            )

    async def chat_message(self, event):
        await self.send_json(
            {
                'type': 'chat_message',
                'message': event['message'],
            }
        )

    async def chat_read(self, event):
        await self.send_json(
            {
                'type': 'messages_read',
                'conversation_id': event['conversation_id'],
                'reader_id': event['reader_id'],
                'read_at': event['read_at'],
            }
        )


class UserChatConsumer(AsyncJsonWebsocketConsumer):
    """Per-user WebSocket channel streaming unread count and conversation sidebar updates."""

    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        self.user = user
        self.group_name = f'user_chat_{user.id}'
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        total_unread = await database_sync_to_async(get_total_unread_count)(user.id)
        await self.send_json(
            {
                'type': 'unread_count_update',
                'total_unread': total_unread,
            }
        )

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def user_unread(self, event):
        await self.send_json(
            {
                'type': 'unread_count_update',
                'total_unread': event.get('total_unread', 0),
                'conversation_id': event.get('conversation_id'),
                'last_message_preview': event.get('last_message_preview'),
                'last_message_at': event.get('last_message_at'),
            }
        )
