export default function MetricCard({ title, value, icon: Icon, variant = 'primary', subtitle }) {
  const variants = {
    primary: 'metric-card',
    alt: 'metric-card-alt',
    green: 'metric-card-green',
    orange: 'metric-card-orange',
  };

  return (
    <div className={variants[variant] ?? variants.primary}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-white/75 text-sm font-medium mb-1 truncate">{title}</p>
          <p className="text-3xl font-bold text-white leading-tight">{value}</p>
          {subtitle && <p className="text-white/60 text-xs mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 ml-3">
            <Icon size={22} className="text-white" />
          </div>
        )}
      </div>
    </div>
  );
}
