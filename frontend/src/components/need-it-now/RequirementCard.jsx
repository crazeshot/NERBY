import { Link } from 'react-router-dom';
import { Clock, MapPin, MessageSquare } from 'lucide-react';
import {
  formatRequirementBudget,
  getFulfilmentLabel,
  getUrgencyLabel,
} from '../../lib/needItNowHelpers';

export function RequirementCard({ requirement, offerCount }) {
  const urgencyLabel = getUrgencyLabel(requirement.urgency);
  const fulfilmentLabel = getFulfilmentLabel(requirement.fulfilmentPreference);
  const budgetLabel = formatRequirementBudget(requirement);

  return (
    <Link
      to={`/need-it-now/${requirement.id}`}
      className="group flex flex-col justify-between rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 sm:p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A46D]/75 hover:shadow-[0_10px_28px_rgba(32,32,32,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
    >
      <div>
        {/* Badges row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-[11px] font-medium text-[#202020]">
              {requirement.category}
            </span>
            <span className="rounded-md border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-2.5 py-1 text-[11px] font-medium text-[#A98750]">
              {fulfilmentLabel}
            </span>
          </div>

          <span className="rounded-md border border-[#E9E8E3] bg-[#FFFFFF] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#777777]">
            {requirement.isLocalDemo ? 'Local Demo' : 'Sample'}
          </span>
        </div>

        <h3 className="mt-4 text-base sm:text-lg font-semibold tracking-tight text-[#202020] group-hover:text-[#A98750] transition-colors">
          {requirement.title}
        </h3>

        <p className="mt-2 text-sm text-[#777777] leading-relaxed line-clamp-2">
          {requirement.description}
        </p>

        {/* Budget */}
        <div className="mt-4 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5">
          <p className="text-[11px] uppercase tracking-wider text-[#777777]">
            Budget
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[#202020]">
            {budgetLabel}
          </p>
        </div>
      </div>

      {/* Footer metadata */}
      <div className="mt-5 pt-4 border-t border-[#E9E8E3] space-y-2.5 text-xs text-[#777777]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" aria-hidden="true" />
            <span>
              {requirement.location?.area}, {requirement.location?.city}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 font-medium text-[#202020]">
            <Clock className="w-3.5 h-3.5 text-[#777777] shrink-0" aria-hidden="true" />
            {urgencyLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {requirement.postedAt && <span>Posted {requirement.postedAt}</span>}
            {typeof offerCount === 'number' && offerCount > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-[#202020]">
                <MessageSquare className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                {offerCount} {offerCount === 1 ? 'offer' : 'offers'}
              </span>
            )}
          </div>
          <span className="font-medium text-[#202020] group-hover:text-[#A98750] transition-colors">
            View details &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
