import { MapPin } from 'lucide-react';

export function ProductCard({
  title,
  category,
  price,
  priceUnit,
  distance,
  location,
  imageUrl,
  isPlaceholder = true,
  onClick,
}) {
  return (
    <article
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(32,32,32,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A46D]/60 hover:shadow-[0_10px_28px_rgba(32,32,32,0.06)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F8F8F6] border-b border-[#E9E8E3]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium uppercase tracking-wider text-[#777777]">
            Preview Listing
          </div>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {category && (
            <span className="rounded-md bg-[#FFFFFF]/95 backdrop-blur-xs border border-[#E9E8E3] px-2.5 py-1 text-[11px] font-medium text-[#202020]">
              {category}
            </span>
          )}
          {isPlaceholder && (
            <span className="rounded-md bg-[#202020]/85 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-[#FFFFFF]">
              Sample
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="text-sm sm:text-base font-medium text-[#202020] line-clamp-1">
            {title}
          </h3>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#777777]">
            <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {location}
              {distance ? ` · ${distance}` : ''}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#E9E8E3] flex items-baseline justify-between">
          <div className="text-base font-semibold text-[#202020]">
            {price}
            {priceUnit && (
              <span className="ml-1 text-xs font-normal text-[#777777]">
                {priceUnit}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
