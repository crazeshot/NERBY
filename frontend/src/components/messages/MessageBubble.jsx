import { Check, CheckCheck } from 'lucide-react';

function formatMessageTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function MessageBubble({ message, isMine }) {
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-[0_1px_2px_rgba(32,32,32,0.03)] ${
          isMine
            ? 'bg-[#202020] text-[#FFFFFF] rounded-br-sm'
            : 'border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] rounded-bl-sm'
        }`}
      >
        <p className="whitespace-pre-wrap break-words leading-relaxed">
          {message.content}
        </p>

        <div
          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
            isMine ? 'text-[#FFFFFF]/70' : 'text-[#777777]'
          }`}
        >
          <span>{formatMessageTime(message.created_at)}</span>
          {isMine &&
            (message.is_read ? (
              <CheckCheck
                className="w-3.5 h-3.5 text-[#C5A46D]"
                aria-label="Read"
              />
            ) : (
              <Check className="w-3.5 h-3.5" aria-label="Sent" />
            ))}
        </div>
      </div>
    </div>
  );
}
