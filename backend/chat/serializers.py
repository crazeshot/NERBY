from rest_framework import serializers

from .models import (
    Conversation,
    ConversationParticipant,
    ConversationReport,
    Message,
    UserBlock,
)
from .services import (
    get_conversation_unread_count,
    get_other_participant,
    get_participant_display_name,
    is_blocked_between,
    serialize_conversation_context,
)


class ConversationCreateSerializer(serializers.Serializer):
    listing_id = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    transaction_id = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    initial_message = serializers.CharField(
        max_length=2000, required=False, allow_blank=True, default=''
    )


class MessageCreateSerializer(serializers.Serializer):
    content = serializers.CharField(max_length=2000)


class ConversationArchiveSerializer(serializers.Serializer):
    archived = serializers.BooleanField(default=True)


class ConversationReportSerializer(serializers.Serializer):
    reason = serializers.ChoiceField(choices=ConversationReport.REASON_CHOICES)
    details = serializers.CharField(
        max_length=1000, required=False, allow_blank=True, default=''
    )


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = [
            'id',
            'conversation',
            'sender',
            'sender_name',
            'is_mine',
            'content',
            'is_read',
            'read_at',
            'created_at',
        ]
        read_only_fields = fields

    def get_sender_name(self, obj) -> str:
        conv = obj.conversation
        return get_participant_display_name(conv, obj.sender)

    def get_is_mine(self, obj) -> bool:
        user = self.context.get('user') or getattr(
            self.context.get('request'), 'user', None
        )
        return bool(user and user.is_authenticated and obj.sender_id == user.id)


class ConversationSerializer(serializers.ModelSerializer):
    conversation_type_label = serializers.SerializerMethodField()
    other_participant = serializers.SerializerMethodField()
    context = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    is_archived = serializers.SerializerMethodField()
    is_muted = serializers.SerializerMethodField()
    is_blocked = serializers.SerializerMethodField()
    blocked_by_me = serializers.SerializerMethodField()
    my_role = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            'id',
            'conversation_type',
            'conversation_type_label',
            'listing',
            'transaction',
            'subject_snapshot',
            'last_message_preview',
            'last_message_at',
            'is_active',
            'my_role',
            'other_participant',
            'context',
            'unread_count',
            'is_archived',
            'is_muted',
            'is_blocked',
            'blocked_by_me',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields

    def _get_user(self):
        return self.context.get('user') or getattr(
            self.context.get('request'), 'user', None
        )

    def _get_state(self, obj):
        user = self._get_user()
        if not user:
            return None
        for st in obj.participant_states.all():
            if st.user_id == user.id:
                return st
        return ConversationParticipant.objects.filter(
            conversation=obj, user=user
        ).first()

    def get_conversation_type_label(self, obj) -> str:
        return obj.get_conversation_type_display()

    def get_my_role(self, obj) -> str:
        user = self._get_user()
        if not user:
            return 'customer'
        return 'seller' if obj.seller_id == user.id else 'customer'

    def get_other_participant(self, obj) -> dict:
        user = self._get_user()
        if not user:
            return {}
        other = get_other_participant(obj, user.id)
        avatar_url = ''
        if other.id == obj.seller_id:
            profile = getattr(other, 'seller_profile', None)
            if profile and profile.profile_image:
                raw_url = profile.profile_image.url
                request = self.context.get('request')
                avatar_url = (
                    request.build_absolute_uri(raw_url) if request else raw_url
                )
        return {
            'id': other.id,
            'display_name': get_participant_display_name(obj, other),
            'avatar_url': avatar_url,
            'role': 'seller' if other.id == obj.seller_id else 'customer',
        }

    def get_context(self, obj) -> dict:
        return serialize_conversation_context(obj)

    def get_unread_count(self, obj) -> int:
        user = self._get_user()
        if not user:
            return 0
        return get_conversation_unread_count(obj.id, user.id)

    def get_is_archived(self, obj) -> bool:
        state = self._get_state(obj)
        return bool(state and state.is_archived)

    def get_is_muted(self, obj) -> bool:
        state = self._get_state(obj)
        return bool(state and state.is_muted)

    def get_is_blocked(self, obj) -> bool:
        return is_blocked_between(obj.customer_id, obj.seller_id)

    def get_blocked_by_me(self, obj) -> bool:
        user = self._get_user()
        if not user:
            return False
        other = get_other_participant(obj, user.id)
        return UserBlock.objects.filter(blocker=user, blocked=other).exists()
