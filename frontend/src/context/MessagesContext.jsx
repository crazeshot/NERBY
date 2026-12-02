import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { useChatSocket } from '../hooks/useChatSocket';
import { fetchUnreadMessageCount } from '../services/messagesApi';

const MessagesContext = createContext({
  totalUnreadMessages: 0,
  lastRealtimeEvent: null,
  refreshUnreadCount: async () => {},
  setTotalUnreadMessages: () => {},
});

export function MessagesProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [totalUnreadMessages, setTotalUnreadMessages] = useState(0);
  const [lastRealtimeEvent, setLastRealtimeEvent] = useState(null);

  const refreshUnreadCount = useCallback(async () => {
    if (!isAuthenticated) {
      setTotalUnreadMessages(0);
      return;
    }
    try {
      const res = await fetchUnreadMessageCount();
      setTotalUnreadMessages(res?.total_unread ?? 0);
    } catch {
      // keep existing count on transient network issues
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  useChatSocket({
    path: '/ws/chat/notifications/',
    enabled: isAuthenticated,
    onEvent: (event) => {
      if (event?.type === 'unread_count_update') {
        setTotalUnreadMessages(event.total_unread ?? 0);
        setLastRealtimeEvent({ ...event, _ts: Date.now() });
      }
    },
  });

  return (
    <MessagesContext.Provider
      value={{
        totalUnreadMessages,
        lastRealtimeEvent,
        refreshUnreadCount,
        setTotalUnreadMessages,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessagesContext() {
  return useContext(MessagesContext);
}
