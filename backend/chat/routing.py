from django.urls import re_path

from .consumers import ConversationConsumer, UserChatConsumer

websocket_urlpatterns = [
    re_path(r'^ws/chat/notifications/$', UserChatConsumer.as_asgi()),
    re_path(
        r'^ws/chat/conversations/(?P<conversation_id>\d+)/$',
        ConversationConsumer.as_asgi(),
    ),
]
