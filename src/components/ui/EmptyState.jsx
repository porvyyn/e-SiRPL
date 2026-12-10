import { FolderOpen } from 'lucide-react';

export default function EmptyState({ title = 'Belum ada data', subtitle, icon: Icon = FolderOpen, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-3xl bg-[#EDE9FE] flex items-center justify-center mb-4">
        <Icon size={30} className="text-[#6D5DF6]" />
      </div>
      <p className="text-[#1e1b4b] font-semibold text-base mb-1">{title}</p>
      {subtitle && <p className="text-gray-400 text-sm">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
