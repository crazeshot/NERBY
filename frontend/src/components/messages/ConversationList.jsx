import { MessageSquare, Search } from 'lucide-react';
import { ConversationItem } from './ConversationItem';
import { LoadingState } from '../ui/LoadingState';

export function ConversationList({
  conversations,
  selectedId,
  searchQuery,
  onSearchChange,
  showArchived,
  onToggleArchived,
  loading,
  error,
  onSelectConversation,
  onRetry,
}) {
  return (
    <div className="flex h-full flex-col bg-[#FFFFFF]">
      <div className="p-4 border-b border-[#E9E8E3] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#202020]">Messages</h2>
          <button
            type="button"
            onClick={() => onToggleArchived(!showArchived)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              showArchived
                ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777] hover:text-[#202020]'
            }`}
          >
            {showArchived ? 'Viewing Archived' : 'Archived'}
          </button>
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search people or listings..."
            aria-label="Search conversations"
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] py-2 pl-9 pr-3 text-xs text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-6">
            <LoadingState label="Loading conversations..." />
          </div>
        ) : error ? (
          <div className="p-6 text-center space-y-2">
            <p className="text-xs text-red-700">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="text-xs font-semibold text-[#A98750] hover:underline cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[#202020]">
              {showArchived ? 'No archived conversations' : 'No conversations yet'}
            </p>
            <p className="text-xs text-[#777777] leading-relaxed">
              {showArchived
                ? 'Archived threads will appear here.'
                : 'Start a chat from any product, rental, service listing, or order page.'}
            </p>
          </div>
        ) : (
          conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === selectedId}
              onSelect={onSelectConversation}
            />
          ))
        )}
      </div>
    </div>
  );
}
