import { useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../ui/Button';

export function MessageInput({ onSend, disabled = false, sending = false }) {
  const [text, setText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled || sending) return;
    const ok = await onSend(trimmed);
    if (ok) {
      setText('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-[#E9E8E3] bg-[#FFFFFF] p-3.5 sm:p-4 flex items-end gap-2.5"
    >
      <label htmlFor="chat-message-input" className="sr-only">
        Write a message
      </label>
      <textarea
        id="chat-message-input"
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        maxLength={2000}
        placeholder={
          disabled
            ? 'Messaging is unavailable in this conversation.'
            : 'Write a message on NEARBY...'
        }
        className="flex-1 resize-none rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-60"
      />
      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={disabled || sending || !text.trim()}
        className="shrink-0"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">
          {sending ? 'Sending...' : 'Send'}
        </span>
      </Button>
    </form>
  );
}
