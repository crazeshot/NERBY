export function CategoryFilters({
  categories,
  selectedCategory,
  onSelectCategory,
}) {
  return (
    <div className="relative">
      <div
        role="group"
        aria-label="Filter by category"
        className="flex items-center gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(category)}
              className={`shrink-0 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                isSelected
                  ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                  : 'border-[#E9E8E3] bg-[#FFFFFF] text-[#777777] hover:border-[#C5A46D] hover:text-[#202020]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}
