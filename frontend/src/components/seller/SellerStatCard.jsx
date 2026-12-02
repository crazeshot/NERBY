export function SellerStatCard({ label, value, icon: Icon, note }) {
  return (
    <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-[#777777]">
          {label}
        </span>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
            <Icon className="w-4 h-4" aria-hidden="true" />
          </span>
        )}
      </div>

      <p className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
        {value}
      </p>

      {note && <p className="mt-1.5 text-xs text-[#777777]">{note}</p>}
    </div>
  );
}
