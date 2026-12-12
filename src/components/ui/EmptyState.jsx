import { FolderOpen } from 'lucide-react';

export default function EmptyState({ title = 'Belum ada data', subtitle, icon: Icon = FolderOpen, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-3xl bg-[#D9F99D] border border-[#0A0A0A]/10 flex items-center justify-center mb-4">
        <Icon size={30} className="text-[#0A0A0A]" />
      </div>
      <p className="text-[#0A0A0A] font-semibold text-base mb-1">{title}</p>
      {subtitle && <p className="text-neutral-500 text-sm">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
