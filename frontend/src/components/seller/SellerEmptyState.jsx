import { Layers } from 'lucide-react';
import { Button } from '../ui/Button';

export function SellerEmptyState({
  icon: Icon = Layers,
  title,
  description,
  ctaLabel,
  ctaTo,
  onAction,
}) {
  return (
    <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] px-6 py-14 text-center shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-[#202020]">{title}</h2>

      <p className="mt-2 mx-auto max-w-md text-sm text-[#777777] leading-relaxed">
        {description}
      </p>

      {(ctaLabel && (ctaTo || onAction)) && (
        <div className="mt-6">
          <Button to={ctaTo} onClick={onAction} variant="primary" size="md">
            {ctaLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
