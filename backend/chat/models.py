from django.conf import settings
from django.db import models


class Conversation(models.Model):
    """
    Internal NEARBY customer-seller conversation scoped to a listing,
    transaction (purchase, rental, or service booking), or Need It Now context.
    """

    TYPE_PRODUCT_ENQUIRY = 'product_enquiry'
    TYPE_PURCHASE_ORDER = 'purchase_order'
    TYPE_RENTAL_ENQUIRY = 'rental_enquiry'
    TYPE_RENTAL_BOOKING = 'rental_booking'
    TYPE_SERVICE_ENQUIRY = 'service_enquiry'
    TYPE_SERVICE_BOOKING = 'service_booking'
    TYPE_NEED_IT_NOW = 'need_it_now'

    CONVERSATION_TYPE_CHOICES = [
        (TYPE_PRODUCT_ENQUIRY, 'Product Enquiry'),
        (TYPE_PURCHASE_ORDER, 'Purchase Order Discussion'),
        (TYPE_RENTAL_ENQUIRY, 'Rental Enquiry'),
        (TYPE_RENTAL_BOOKING, 'Rental Booking Discussion'),
        (TYPE_SERVICE_ENQUIRY, 'Service Enquiry'),
        (TYPE_SERVICE_BOOKING, 'Service Booking Discussion'),
        (TYPE_NEED_IT_NOW, 'Need It Now Discussion'),
    ]

    conversation_type = models.CharField(
        max_length=32, choices=CONVERSATION_TYPE_CHOICES, db_index=True
    )
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='customer_conversations',
    )
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='seller_conversations',
    )
    listing = models.ForeignKey(
        'seller.Listing',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='conversations',
    )
    transaction = models.ForeignKey(
        'orders.Transaction',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='conversations',
    )
    need_it_now_reference = models.CharField(max_length=64, blank=True, default='')

    subject_snapshot = models.CharField(max_length=200)
    last_message_preview = models.CharField(max_length=240, blank=True, default='')
    last_message_at = models.DateTimeField(null=True, blank=True, db_index=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-last_message_at', '-updated_at']
        indexes = [
            models.Index(fields=['customer', 'seller', 'conversation_type']),
            models.Index(fields=['customer', '-last_message_at']),
            models.Index(fields=['seller', '-last_message_at']),
        ]

    def __str__(self):
        return f'{self.id}: {self.subject_snapshot} ({self.conversation_type})'


class Message(models.Model):
    """Individual persistent chat message within a Conversation."""

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='messages',
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_chat_messages',
    )
    content = models.TextField(max_length=2000)
    is_read = models.BooleanField(default=False, db_index=True)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['created_at', 'id']
        indexes = [
            models.Index(fields=['conversation', 'created_at']),
            models.Index(fields=['conversation', 'sender', 'is_read']),
        ]

    def __str__(self):
        return f'Msg {self.id} in conv {self.conversation_id} by {self.sender_id}'


class ConversationParticipant(models.Model):
    """
    Per-user state for a conversation: read cursor, archive status, and mute toggle.
    """

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='participant_states',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='conversation_states',
    )
    last_read_message = models.ForeignKey(
        Message,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='+',
    )
    last_read_at = models.DateTimeField(null=True, blank=True)
    is_archived = models.BooleanField(default=False, db_index=True)
    is_muted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('conversation', 'user')

    def __str__(self):
        return f'Participant {self.user_id} in conv {self.conversation_id}'


class UserBlock(models.Model):
    """User-level block preventing new messages between blocker and blocked."""

    blocker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='blocked_users',
    )
    blocked = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='blocked_by_users',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('blocker', 'blocked')

    def __str__(self):
        return f'{self.blocker_id} blocked {self.blocked_id}'


class ConversationReport(models.Model):
    """Safety report filed by a participant on an inappropriate conversation."""

    REASON_SPAM = 'spam'
    REASON_HARASSMENT = 'harassment'
    REASON_SCAM = 'scam'
    REASON_OTHER = 'other'
    REASON_CHOICES = [
        (REASON_SPAM, 'Spam or unwanted solicitation'),
        (REASON_HARASSMENT, 'Harassment or abusive language'),
        (REASON_SCAM, 'Suspicious or off-platform scam attempt'),
        (REASON_OTHER, 'Other safety concern'),
    ]

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='reports',
    )
    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='filed_chat_reports',
    )
    reason = models.CharField(max_length=32, choices=REASON_CHOICES)
    details = models.TextField(blank=True, default='', max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Report {self.id} on conv {self.conversation_id} ({self.reason})'
