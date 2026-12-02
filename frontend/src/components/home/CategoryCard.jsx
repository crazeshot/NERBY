import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function CategoryCard({
  icon: Icon,
  title,
  description,
  to,
  ctaLabel = 'Explore',
}) {
  return (
    <Link
      to={to}
      className="group flex flex-col justify-between rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-7 shadow-[0_1px_2px_rgba(32,32,32,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A46D]/75 hover:shadow-[0_10px_28px_rgba(32,32,32,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
    >
      <div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] text-[#202020] transition-colors duration-200 group-hover:border-[#C5A46D]/40 group-hover:text-[#A98750]">
          {Icon && (
            <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </div>

        <h3 className="mt-5 text-base font-semibold tracking-tight text-[#202020]">
          {title}
        </h3>
        <p className="mt-2 text-sm text-[#777777] leading-relaxed">
          {description}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-[#E9E8E3] flex items-center justify-between text-xs font-medium text-[#202020] group-hover:text-[#A98750] transition-colors">
        <span>{ctaLabel}</span>
        <ArrowRight
          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
