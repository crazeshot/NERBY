export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) {
  const alignClasses =
    align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col max-w-2xl ${alignClasses} ${className}`}>
      {eyebrow && (
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750] mb-3">
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020] leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm sm:text-base text-[#777777] leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
