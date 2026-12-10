export default function ProgressBar({ value = 0, showLabel = true, height = 8 }) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div>
      <div
        className="progress-bar-track"
        style={{ height }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      {showLabel && (
        <p className="text-xs text-gray-500 mt-1">{pct}% selesai</p>
      )}
    </div>
  );
}
