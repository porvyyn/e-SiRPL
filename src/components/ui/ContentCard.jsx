import { FileText, MoreHorizontal, Download, ClipboardList, BookOpen } from 'lucide-react';
import Badge from './Badge';

/**
 * ContentCard — reusable card for Materi, Tugas, Kuis items.
 *
 * Props:
 *   title        {string}    — main title
 *   kategori     {string}    — uppercase label shown above title
 *   metadata     {string}    — muted text below title (e.g. "Diperbarui 1 hari lalu · 2 lampiran")
 *   ctaLabel     {string}    — text of the primary action button (e.g. "Buka materi", "Kerjakan")
 *   status       {string?}   — if provided, renders a Badge in the metadata row
 *   type         {'materi'|'kuis'|'tugas'} — controls the icon shown
 *   onCta        {function}  — called when CTA button is clicked
 *   onDownload   {function?} — called when download button is clicked; if omitted, download button hidden
 *   onMenu       {function?} — called when ⋯ menu button is clicked; if omitted, button still shown
 *   menuActions  {ReactNode?}— optional dropdown content for the menu button
 */
export default function ContentCard({
  title,
  kategori,
  metadata,
  ctaLabel = 'Lihat',
  status,
  type = 'materi',
  onCta,
  onDownload,
  onMenu,
}) {
  const IconMap = { materi: BookOpen, kuis: ClipboardList, tugas: FileText };
  const Icon = IconMap[type] ?? FileText;

  return (
    <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden hover:shadow-md hover:border-[#0A0A0A]/25 transition-all">
      {/* Card header */}
      <div className="p-4 pb-3 flex items-start justify-between">
        <div className="w-9 h-9 rounded-lg border border-neutral-200 bg-[#F8F8F7] flex items-center justify-center shrink-0">
          <Icon size={16} className="text-[#0A0A0A]" />
        </div>
        <button
          type="button"
          onClick={onMenu}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-400 hover:bg-[#D9F99D] hover:text-[#0A0A0A] transition-colors cursor-pointer"
          aria-label="Menu aksi"
        >
          <MoreHorizontal size={15} />
        </button>
      </div>

      {/* Card body */}
      <div className="px-4 pb-3">
        {kategori && (
          <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1">
            {kategori}
          </p>
        )}
        <h3 className="font-semibold text-[#0A0A0A] text-sm leading-snug mb-1.5 line-clamp-2">
          {title}
        </h3>
        <div className="flex items-center gap-2 flex-wrap">
          {metadata && (
            <p className="text-xs text-neutral-400">{metadata}</p>
          )}
          {status && <Badge status={status} />}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-neutral-200 mx-4" />

      {/* Card footer */}
      <div className="px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onCta}
          className="text-sm font-semibold text-[#0A0A0A] hover:underline underline-offset-2 transition-all cursor-pointer"
        >
          {ctaLabel}
        </button>
        {onDownload && (
          <button
            type="button"
            onClick={onDownload}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#0A0A0A] hover:bg-[#D9F99D] border border-neutral-200 transition-colors cursor-pointer"
            aria-label="Unduh"
          >
            <Download size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
