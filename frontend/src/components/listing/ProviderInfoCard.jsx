import { BadgeCheck, MapPin, Star } from 'lucide-react';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function ProviderInfoCard({
  name,
  avatarUrl,
  category,
  location,
  rating,
  reviewCount,
  verified,
}) {
  return (
    <div className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#777777]">
        Provider Information
      </h3>

      <div className="mt-4 flex items-center gap-3.5">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="h-11 w-11 rounded-full object-cover border border-[#E9E8E3]"
          />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E9E8E3] bg-[#F8F8F6] text-xs font-semibold text-[#202020] shrink-0">
            {getInitials(name)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-[#202020] truncate">
              {name}
            </p>
            {verified === true && (
              <BadgeCheck
                className="w-4 h-4 text-[#A98750] shrink-0"
                aria-label="Verified provider"
              />
            )}
          </div>
          {category && (
            <p className="text-xs text-[#777777] mt-0.5">{category}</p>
          )}
        </div>

        {typeof rating === 'number' && (
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020] shrink-0">
            <Star
              className="w-3.5 h-3.5 fill-[#C5A46D] text-[#C5A46D]"
              aria-hidden="true"
            />
            <span>{rating.toFixed(1)}</span>
            {typeof reviewCount === 'number' && (
              <span className="text-[#777777]">({reviewCount})</span>
            )}
          </div>
        )}
      </div>

      {location && (
        <div className="mt-4 pt-3.5 border-t border-[#E9E8E3] flex items-center gap-2 text-xs text-[#777777]">
          <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" aria-hidden="true" />
          <span>Service area: {location}</span>
        </div>
      )}
    </div>
  );
}
