import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-[#202020] text-[#FFFFFF] hover:bg-[#333333] border border-transparent shadow-[0_1px_2px_rgba(32,32,32,0.08)]',
  accent:
    'bg-[#C5A46D] text-[#FFFFFF] hover:bg-[#A98750] border border-transparent shadow-[0_1px_2px_rgba(32,32,32,0.06)]',
  secondary:
    'bg-[#FFFFFF] text-[#202020] border border-[#E9E8E3] hover:border-[#C5A46D] hover:bg-[#F8F8F6]',
  ghost:
    'bg-transparent text-[#202020] hover:bg-[#E9E8E3]/50 border border-transparent',
  light:
    'bg-[#FFFFFF] text-[#202020] hover:bg-[#F8F8F6] border border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.12)]',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs font-medium rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm font-medium rounded-lg gap-2',
  lg: 'px-6 py-3.5 text-sm font-medium rounded-xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  type = 'button',
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

  const combined = `${baseClasses} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${
    SIZE_CLASSES[size] || SIZE_CLASSES.md
  } ${className}`;

  if (to) {
    return (
      <Link to={to} className={combined} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={combined} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={combined} {...props}>
      {children}
    </button>
  );
}
