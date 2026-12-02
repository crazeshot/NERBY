import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

export function ListingGallery({ images = [], title, category }) {
  const normalizedImages = images.filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIndices, setFailedIndices] = useState({});

  useEffect(() => {
    setActiveIndex(0);
    setFailedIndices({});
  }, [title, normalizedImages.length]);

  const activeImage = normalizedImages[activeIndex];
  const showFallback = !activeImage || Boolean(failedIndices[activeIndex]);

  const handleImageError = (index) => {
    setFailedIndices((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <div className="space-y-3">
      {/* Main image container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] shadow-[0_2px_12px_rgba(32,32,32,0.03)]">
        {!showFallback ? (
          <img
            src={activeImage}
            alt={title}
            onError={() => handleImageError(activeIndex)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#F8F8F6] px-6 text-center">
            <ImageOff className="w-8 h-8 text-[#777777]" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-wider text-[#777777]">
              {category || 'Image unavailable'}
            </span>
          </div>
        )}

        {normalizedImages.length > 0 && (
          <div className="absolute bottom-3 right-3 rounded-lg border border-[#E9E8E3] bg-[#FFFFFF]/95 px-2.5 py-1 text-xs font-medium text-[#202020]">
            {activeIndex + 1} / {normalizedImages.length}
          </div>
        )}
      </div>

      {/* Thumbnail strip (supports 1 or more images cleanly) */}
      {normalizedImages.length > 0 && (
        <div
          className="flex items-center gap-2.5 overflow-x-auto pb-1"
          role="group"
          aria-label="Listing image thumbnails"
        >
          {normalizedImages.map((src, index) => {
            const isSelected = index === activeIndex;
            const thumbFailed = Boolean(failedIndices[index]);
            return (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View image ${index + 1} of ${normalizedImages.length}`}
                aria-pressed={isSelected}
                className={`relative h-16 w-20 sm:h-18 sm:w-24 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                  isSelected
                    ? 'border-[#C5A46D] ring-1 ring-[#C5A46D]'
                    : 'border-[#E9E8E3] opacity-75 hover:opacity-100 hover:border-[#C5A46D]/60'
                }`}
              >
                {!thumbFailed ? (
                  <img
                    src={src}
                    alt={`${title} thumbnail ${index + 1}`}
                    onError={() => handleImageError(index)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#F8F8F6] text-[#777777]">
                    <ImageOff className="w-4 h-4" aria-hidden="true" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
