export default function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
          {eyebrow}
        </p>
      )}
      {title && (
        <h1 className="text-3xl font-bold text-[#0A0A0A] tracking-tight leading-tight">
          {title}
        </h1>
      )}
      {description && (
        <p className="text-sm text-neutral-600 mt-1">{description}</p>
      )}
    </div>
  );
}
