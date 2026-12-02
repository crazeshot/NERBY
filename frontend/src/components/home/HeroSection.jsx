import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import heroIllustration from '../../assets/hero-neighbourhood.jpg';
import { SUGGESTED_SEARCHES } from '../../data/homeContent';
import { SearchBar } from './SearchBar';

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const handleSearchSubmit = (query) => {
    const trimmed = (query || '').trim();
    if (trimmed) {
      navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/explore');
    }
  };

  const handleSuggestionClick = (term) => {
    setSearchQuery(term);
    searchInputRef.current?.focus();
  };

  return (
    <section className="border-b border-[#E9E8E3] bg-[#F8F8F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left column: Copy + Search + Suggested Searches */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              One neighbourhood. Many everyday needs.
            </p>

            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-[#202020] leading-[1.08]">
              Everything you need.
              <br />
              Available around you.
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg text-[#777777] leading-relaxed">
              Buy, sell, rent, and discover trusted local services — all within
              your neighbourhood.
            </p>

            <div className="mt-8 max-w-2xl">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={handleSearchSubmit}
                inputRef={searchInputRef}
                placeholder="Search for products, rentals or services..."
              />
            </div>

            {/* Suggested searches */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#777777] mr-1">
                Suggested:
              </span>
              {SUGGESTED_SEARCHES.map((term) => {
                const isSelected = searchQuery === term;
                return (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleSuggestionClick(term)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                      isSelected
                        ? 'border-[#C5A46D] bg-[#FFFFFF] text-[#202020]'
                        : 'border-[#E9E8E3] bg-[#FFFFFF]/80 text-[#777777] hover:border-[#C5A46D]/70 hover:text-[#202020]'
                    }`}
                  >
                    {term}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Custom Neighbourhood Illustration */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] shadow-[0_8px_30px_rgba(32,32,32,0.04)]">
              <img
                src={heroIllustration}
                alt="Illustration of a connected neighbourhood with a local storefront, residential home, and repair workshop"
                className="block w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
