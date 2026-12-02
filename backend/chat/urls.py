from django.urls import path

from .views import (
    ConversationArchiveView,
    ConversationBlockView,
    ConversationDetailView,
    ConversationListCreateView,
    ConversationMessagesView,
    ConversationReadView,
    ConversationReportView,
    ConversationUnblockView,
    UnreadCountView,
)

app_name = 'chat'

urlpatterns = [
    path(
        'conversations/',
        ConversationListCreateView.as_view(),
        name='conversation-list-create',
    ),
    path(
        'conversations/<int:pk>/',
        ConversationDetailView.as_view(),
        name='conversation-detail',
    ),
    path(
        'conversations/<int:pk>/messages/',
        ConversationMessagesView.as_view(),
        name='conversation-messages',
    ),
    path(
        'conversations/<int:pk>/read/',
        ConversationReadView.as_view(),
        name='conversation-read',
    ),
    path(
        'conversations/<int:pk>/archive/',
        ConversationArchiveView.as_view(),
        name='conversation-archive',
    ),
    path(
        'conversations/<int:pk>/block/',
        ConversationBlockView.as_view(),
        name='conversation-block',
    ),
    path(
        'conversations/<int:pk>/unblock/',
        ConversationUnblockView.as_view(),
        name='conversation-unblock',
    ),
    path(
        'conversations/<int:pk>/report/',
        ConversationReportView.as_view(),
        name='conversation-report',
    ),
    path(
        'unread-count/',
        UnreadCountView.as_view(),
        name='unread-count',
    ),
]
