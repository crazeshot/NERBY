import { User } from 'lucide-react';
import { UnreadBadge } from './UnreadBadge';

function formatConversationTimestamp(iso) {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    const now = new Date();
    const isSameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    if (isSameDay) {
      return date.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
      });
    }
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return '';
  }
}

export function ConversationItem({ conversation, isActive, onSelect }) {
  const other = conversation.other_participant || {};
  const timestamp = formatConversationTimestamp(
    conversation.last_message_at || conversation.updated_at
  );

  return (
    <button
      type="button"
      onClick={() => onSelect(conversation)}
      className={`w-full text-left flex items-start gap-3 px-4 py-3.5 border-b border-[#E9E8E3] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A46D] ${
        isActive ? 'bg-[#F8F8F6]' : 'bg-[#FFFFFF] hover:bg-[#F8F8F6]/70'
      }`}
    >
      <div className="h-10 w-10 rounded-full border border-[#E9E8E3] bg-[#F8F8F6] flex items-center justify-center overflow-hidden shrink-0">
        {other.avatar_url ? (
          <img
            src={other.avatar_url}
            alt={other.display_name || 'Participant'}
            className="h-full w-full object-cover"
          />
        ) : (
          <User className="w-4 h-4 text-[#777777]" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#202020] truncate">
            {other.display_name || 'NEARBY Member'}
          </p>
          {timestamp && (
            <span className="text-[11px] text-[#777777] shrink-0">
              {timestamp}
            </span>
          )}
        </div>

        <p className="text-[11px] font-medium text-[#A98750] truncate">
          {conversation.conversation_type_label} · {conversation.subject_snapshot}
        </p>

        <div className="flex items-center justify-between gap-2">
          <p
            className={`text-xs truncate ${
              conversation.unread_count > 0
                ? 'font-semibold text-[#202020]'
                : 'text-[#777777]'
            }`}
          >
            {conversation.last_message_preview || 'No messages yet'}
          </p>
          <UnreadBadge count={conversation.unread_count} className="shrink-0" />
        </div>
      </div>
    </button>
  );
}
