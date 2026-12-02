export function MarketplaceTabs({ modes, activeMode, onSelectMode }) {
  const currentMode = modes.find((m) => m.id === activeMode) || modes[0];

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Marketplace discovery modes"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-2 shadow-[0_1px_2px_rgba(32,32,32,0.03)]"
      >
        {modes.map((mode) => {
          const isActive = mode.id === activeMode;
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectMode(mode.id)}
              className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                isActive
                  ? 'bg-[#202020] text-[#FFFFFF] shadow-[0_2px_8px_rgba(32,32,32,0.12)]'
                  : 'bg-transparent text-[#777777] hover:bg-[#F8F8F6] hover:text-[#202020]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${
                    isActive
                      ? 'bg-white/10 text-[#C5A46D]'
                      : 'bg-[#F8F8F6] border border-[#E9E8E3] text-[#202020]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {mode.label}
                  </div>
                </div>
              </div>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-md shrink-0 ${
                  isActive
                    ? 'bg-white/10 text-white/85'
                    : 'bg-[#F8F8F6] text-[#777777]'
                }`}
              >
                {mode.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active mode title and description */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#202020]">
            {currentMode.label}
          </h2>
          <p className="text-sm text-[#777777]">{currentMode.description}</p>
        </div>
        <span className="self-start sm:self-auto rounded-md border border-[#E9E8E3] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#777777]">
          Sample dataset · Frontend demo
        </span>
      </div>
    </div>
  );
}
