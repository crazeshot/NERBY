from django.contrib import admin

from .models import (
    Conversation,
    ConversationParticipant,
    ConversationReport,
    Message,
    UserBlock,
)


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'conversation_type',
        'subject_snapshot',
        'customer',
        'seller',
        'last_message_at',
        'is_active',
    )
    list_filter = ('conversation_type', 'is_active')
    search_fields = ('subject_snapshot', 'customer__email', 'seller__email')


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'conversation', 'sender', 'is_read', 'created_at')
    list_filter = ('is_read',)


admin.site.register(ConversationParticipant)
admin.site.register(UserBlock)
admin.site.register(ConversationReport)
