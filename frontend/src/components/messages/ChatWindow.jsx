import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Ban, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMessagesContext } from '../../context/MessagesContext';
import { useChatSocket } from '../../hooks/useChatSocket';
import { extractApiErrorMessage } from '../../lib/api';
import {
  archiveConversation,
  blockConversationUser,
  fetchConversationMessages,
  markConversationRead,
  reportConversation,
  sendRestMessage,
  unblockConversationUser,
} from '../../services/messagesApi';
import { ConversationHeader } from './ConversationHeader';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { ErrorState } from '../ui/ErrorState';
import { LoadingState } from '../ui/LoadingState';

export function ChatWindow({
  conversation,
  onBackMobile,
  onConversationUpdated,
}) {
  const { user } = useAuth();
  const { setTotalUnreadMessages, refreshUnreadCount } = useMessagesContext();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMorePages, setHasMorePages] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');
  const [actionBanner, setActionBanner] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const sendJsonRef = useRef(null);
  const convId = conversation?.id || null;

  const markReadNow = async () => {
    if (!convId) return;
    if (sendJsonRef.current?.({ action: 'mark_read' })) {
      onConversationUpdated?.({ ...conversation, unread_count: 0 });
      return;
    }
    try {
      const res = await markConversationRead(convId);
      if (typeof res?.total_unread === 'number') {
        setTotalUnreadMessages(res.total_unread);
      }
      onConversationUpdated?.({ ...conversation, unread_count: 0 });
    } catch {
      // ignore
    }
  };

  const { connectionState, isConnected, sendJson } = useChatSocket({
    path: convId ? `/ws/chat/conversations/${convId}/` : null,
    enabled: Boolean(convId),
    onEvent: (evt) => {
      if (!evt) return;
      if (evt.type === 'chat_message' && evt.message) {
        const incoming = evt.message;
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });
        onConversationUpdated?.({
          ...conversation,
          last_message_preview: incoming.content.slice(0, 200),
          last_message_at: incoming.created_at,
          unread_count: 0,
        });
        if (incoming.sender !== user?.id) {
          markReadNow();
        }
      } else if (evt.type === 'messages_read' && evt.reader_id !== user?.id) {
        setMessages((prev) =>
          prev.map((m) =>
            m.sender === user?.id
              ? { ...m, is_read: true, read_at: evt.read_at }
              : m
          )
        );
      } else if (evt.type === 'chat_error' && evt.detail) {
        setActionBanner(String(evt.detail));
      }
    },
  });

  useEffect(() => {
    sendJsonRef.current = sendJson;
  }, [sendJson]);

  const loadMessages = async (page = 1, appendOlder = false) => {
    if (!convId) return;
    if (appendOlder) {
      setLoadingOlder(true);
    } else {
      setLoading(true);
      setError('');
    }
    try {
      const data = await fetchConversationMessages(convId, page);
      const list = Array.isArray(data?.results) ? data.results : [];
      setHasMorePages(Boolean(data?.next));
      setCurrentPage(page);
      setMessages((prev) => (appendOlder ? [...list, ...prev] : list));
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load conversation messages.'));
    } finally {
      setLoading(false);
      setLoadingOlder(false);
    }
  };

  useEffect(() => {
    if (!convId) {
      setMessages([]);
      return;
    }
    setActionBanner('');
    loadMessages(1, false).then(() => {
      markReadNow();
    });
  }, [convId]);

  useEffect(() => {
    if (isConnected && convId) {
      markReadNow();
    }
  }, [isConnected, convId]);

  useEffect(() => {
    if (!loading && !loadingOlder) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, loading, loadingOlder]);

  const handleSendMessage = async (text) => {
    if (!convId || conversation?.is_blocked) return false;
    setActionBanner('');

    if (isConnected && sendJson({ action: 'send_message', content: text })) {
      return true;
    }

    setSending(true);
    try {
      const created = await sendRestMessage(convId, text);
      setMessages((prev) =>
        prev.some((m) => m.id === created.id) ? prev : [...prev, created]
      );
      onConversationUpdated?.({
        ...conversation,
        last_message_preview: created.content.slice(0, 200),
        last_message_at: created.created_at,
        unread_count: 0,
      });
      return true;
    } catch (err) {
      setActionBanner(
        extractApiErrorMessage(err, 'Message could not be sent.')
      );
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleToggleArchive = async () => {
    try {
      const updated = await archiveConversation(
        convId,
        !conversation.is_archived
      );
      onConversationUpdated?.(updated);
      refreshUnreadCount();
    } catch (err) {
      setActionBanner(extractApiErrorMessage(err, 'Unable to update archive state.'));
    }
  };

  const handleToggleBlock = async () => {
    try {
      const updated = conversation.blocked_by_me
        ? await unblockConversationUser(convId)
        : await blockConversationUser(convId);
      onConversationUpdated?.(updated);
    } catch (err) {
      setActionBanner(extractApiErrorMessage(err, 'Unable to update block setting.'));
    }
  };

  const handleReport = async ({ reason, details }) => {
    try {
      const res = await reportConversation(convId, { reason, details });
      setActionBanner(
        res?.detail || 'Conversation reported for safety review.'
      );
    } catch (err) {
      setActionBanner(extractApiErrorMessage(err, 'Unable to file report.'));
    }
  };

  if (!conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-[#F8F8F6]/50">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] text-[#A98750]">
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#202020]">
          Select a conversation
        </h2>
        <p className="mt-1 max-w-sm text-xs sm:text-sm text-[#777777]">
          Choose a conversation from the left sidebar or start one from any
          listing, order, rental, or service booking.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#F8F8F6]/60">
      <ConversationHeader
        conversation={conversation}
        connectionState={connectionState}
        onBackMobile={onBackMobile}
        onToggleArchive={handleToggleArchive}
        onToggleBlock={handleToggleBlock}
        onReport={handleReport}
      />

      {actionBanner && (
        <div
          className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-[#C5A46D]/60 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#202020]"
          role="status"
        >
          <AlertCircle className="w-4 h-4 text-[#A98750] shrink-0" aria-hidden="true" />
          <span>{actionBanner}</span>
        </div>
      )}

      {conversation.is_blocked && (
        <div className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
          <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {conversation.blocked_by_me
              ? 'You blocked this user. Unblock to resume sending messages.'
              : 'Messaging is currently unavailable on this conversation.'}
          </span>
        </div>
      )}

      {/* Message stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
        {hasMorePages && !loading && (
          <div className="text-center pb-2">
            <button
              type="button"
              disabled={loadingOlder}
              onClick={() => loadMessages(currentPage + 1, true)}
              className="rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#202020] hover:border-[#C5A46D] cursor-pointer disabled:opacity-50"
            >
              {loadingOlder ? 'Loading earlier...' : 'Load earlier messages'}
            </button>
          </div>
        )}

        {loading ? (
          <LoadingState label="Loading messages..." />
        ) : error ? (
          <ErrorState
            title="Could not load messages"
            message={error}
            onRetry={() => loadMessages(1, false)}
          />
        ) : messages.length === 0 ? (
          <div className="py-12 text-center space-y-1.5">
            <p className="text-sm font-medium text-[#202020]">
              Start the conversation
            </p>
            <p className="text-xs text-[#777777]">
              Send a message below to discuss availability, pickup details, or
              requirements.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMine={msg.sender === user?.id}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput
        onSend={handleSendMessage}
        disabled={Boolean(conversation.is_blocked)}
        sending={sending}
      />
    </div>
  );
}
