import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMessagesContext } from '../context/MessagesContext';
import { useDebounce } from '../hooks/useDebounce';
import { extractApiErrorMessage } from '../lib/api';
import {
  fetchConversationDetail,
  fetchConversations,
} from '../services/messagesApi';
import { ChatWindow } from '../components/messages/ChatWindow';
import { ConversationList } from '../components/messages/ConversationList';

export function Messages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = Number(searchParams.get('conversation')) || null;

  const { lastRealtimeEvent, setTotalUnreadMessages } = useMessagesContext();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(requestedId));

  const debouncedSearch = useDebounce(searchQuery, 250);

  const loadConversations = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchConversations({
        search: debouncedSearch,
        archived: showArchived,
      });
      const list = Array.isArray(data?.results) ? data.results : [];
      setConversations(list);
      if (typeof data?.total_unread === 'number') {
        setTotalUnreadMessages(data.total_unread);
      }

      if (requestedId) {
        const match = list.find((c) => c.id === requestedId);
        if (match) {
          setSelectedConversation(match);
          setMobileShowThread(true);
        } else {
          try {
            const fetched = await fetchConversationDetail(requestedId);
            setSelectedConversation(fetched);
            setMobileShowThread(true);
          } catch {
            // ignore inaccessible requested id
          }
        }
      } else if (!selectedConversation && list.length > 0) {
        setSelectedConversation(list[0]);
      }
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to load your conversations.')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [debouncedSearch, showArchived, requestedId]);

  useEffect(() => {
    if (!lastRealtimeEvent?.conversation_id) return;
    setConversations((prev) => {
      const idx = prev.findIndex(
        (c) => c.id === lastRealtimeEvent.conversation_id
      );
      if (idx === -1) {
        loadConversations();
        return prev;
      }
      const next = [...prev];
      const existing = next[idx];
      const isCurrentlyOpen = selectedConversation?.id === existing.id;
      const updated = {
        ...existing,
        last_message_preview:
          lastRealtimeEvent.last_message_preview ??
          existing.last_message_preview,
        last_message_at:
          lastRealtimeEvent.last_message_at ?? existing.last_message_at,
        unread_count: isCurrentlyOpen
          ? 0
          : lastRealtimeEvent.last_message_preview
          ? (existing.unread_count || 0) + 1
          : existing.unread_count,
      };
      next.splice(idx, 1);
      return [updated, ...next];
    });
  }, [lastRealtimeEvent]);

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
    setMobileShowThread(true);
    setSearchParams({ conversation: String(conv.id) }, { replace: true });
  };

  const handleConversationUpdated = (updatedConv) => {
    setSelectedConversation(updatedConv);
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== updatedConv.id);
      if (Boolean(updatedConv.is_archived) !== showArchived) {
        return filtered;
      }
      return [updatedConv, ...filtered];
    });
  };

  return (
    <div className="bg-[#F8F8F6] py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] shadow-[0_2px_12px_rgba(32,32,32,0.04)] h-[calc(100vh-11rem)] min-h-[540px] grid grid-cols-1 lg:grid-cols-12">
          {/* Sidebar */}
          <div
            className={`lg:col-span-4 xl:col-span-4 border-r border-[#E9E8E3] h-full overflow-hidden ${
              mobileShowThread ? 'hidden lg:block' : 'block'
            }`}
          >
            <ConversationList
              conversations={conversations}
              selectedId={selectedConversation?.id || null}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              showArchived={showArchived}
              onToggleArchived={(val) => {
                setShowArchived(val);
                setSelectedConversation(null);
              }}
              loading={loading}
              error={error}
              onSelectConversation={handleSelectConversation}
              onRetry={loadConversations}
            />
          </div>

          {/* Chat Thread */}
          <div
            className={`lg:col-span-8 xl:col-span-8 h-full overflow-hidden ${
              mobileShowThread ? 'block' : 'hidden lg:block'
            }`}
          >
            <ChatWindow
              conversation={selectedConversation}
              onBackMobile={() => setMobileShowThread(false)}
              onConversationUpdated={handleConversationUpdated}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
