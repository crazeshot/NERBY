export function UnreadBadge({ count = 0, className = '' }) {
  if (!count || count <= 0) return null;
  return (
    <span
      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#C5A46D] px-1.5 text-[11px] font-semibold text-[#FFFFFF] leading-none ${className}`}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}
