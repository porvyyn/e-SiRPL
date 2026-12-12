export default function MetricCard({ title, value, icon: Icon, variant = 'primary', subtitle, onClick }) {
  const variants = {
    primary: 'metric-card',
    alt: 'metric-card-alt',
    green: 'metric-card-green',
    orange: 'metric-card-orange',
  };

  const isDark = variant === 'primary';
  const isLime = variant === 'green';

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      className={`${variants[variant] ?? variants.primary} ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium mb-1 truncate ${isDark ? 'text-[#F8F8F7]/75' : 'text-[#0A0A0A]/65'}`}>
            {title}
          </p>
          <p className={`text-3xl font-bold leading-tight ${isDark ? 'text-[#F8F8F7]' : 'text-[#0A0A0A]'}`}>
            {value}
          </p>
          {subtitle && (
            <p className={`text-xs mt-1 ${isDark ? 'text-[#D9F99D]/90' : 'text-[#0A0A0A]/55'}`}>
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ml-3 ${
              isDark
                ? 'bg-[#D9F99D] text-[#0A0A0A]'
                : isLime
                  ? 'bg-[#0A0A0A] text-[#D9F99D]'
                  : 'bg-[#D9F99D] text-[#0A0A0A]'
            }`}
          >
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
}
