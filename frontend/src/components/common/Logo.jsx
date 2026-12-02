import { Link } from 'react-router-dom';

export function Logo({ inverted = false, to = '/', className = '' }) {
  const textColor = inverted ? 'text-[#FFFFFF]' : 'text-[#202020]';
  const markBg = inverted ? 'bg-[#FFFFFF]' : 'bg-[#202020]';
  const markFg = inverted ? 'text-[#202020]' : 'text-[#F8F8F6]';

  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded-md ${className}`}
      aria-label="NEARBY home"
    >
      <span
        className={`relative flex h-7 w-7 items-center justify-center rounded-md ${markBg} ${markFg} text-xs font-bold tracking-tight transition-transform duration-150 group-hover:scale-[1.03]`}
      >
        N
        <span
          className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#C5A46D]"
          aria-hidden="true"
        />
      </span>
      <span
        className={`text-base font-semibold tracking-[0.12em] uppercase ${textColor}`}
      >
        NEARBY
      </span>
    </Link>
  );
}
