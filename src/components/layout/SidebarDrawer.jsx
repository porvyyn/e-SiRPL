import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  BookOpen,
  FileText,
  ClipboardList,
  BarChart2,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const guruLinks = [
  { to: '/guru/dashboard', icon: Home, label: 'Beranda' },
  { to: '/guru/materi', icon: BookOpen, label: 'Materi Saya' },
  { to: '/guru/tugas', icon: FileText, label: 'Tugas' },
  { to: '/guru/kuis', icon: ClipboardList, label: 'Kuis' },
  { to: '/guru/nilai', icon: BarChart2, label: 'Nilai & Progres' },
];

const siswaLinks = [
  { to: '/siswa/dashboard', icon: Home, label: 'Beranda' },
  { to: '/siswa/materi', icon: BookOpen, label: 'Materi Saya' },
  { to: '/siswa/tugas', icon: FileText, label: 'Tugas' },
  { to: '/siswa/kuis', icon: ClipboardList, label: 'Kuis' },
  { to: '/siswa/nilai', icon: BarChart2, label: 'Nilai & Progres' },
];

export default function SidebarDrawer({ open, onClose, role }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const links = role === 'guru' ? guruLinks : siswaLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={onClose}
        />
      )}

      {/* Drawer panel */}
      <div
        className={`fixed left-0 top-0 h-full w-64 bg-white z-50 flex flex-col
                    transition-transform duration-300 ease-in-out
                    ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Header with close button */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-neutral-200">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Logo e-SiRPL"
              className="w-8 h-8 rounded-xl object-contain bg-[#F8F8F7] p-1 border border-neutral-200/80 shrink-0"
            />
            <span className="font-bold text-[#0A0A0A] text-sm">e-SiRPL</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#F8F8F7] flex items-center justify-center text-[#0A0A0A] hover:bg-[#D9F99D] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-widest mb-2 px-2">
            Menu Utama
          </p>
          <nav className="flex flex-col gap-1">
            {links.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0A0A0A] text-[#D9F99D] rounded-lg'
                      : 'text-neutral-600 hover:bg-[#F8F8F7] hover:text-[#0A0A0A] rounded-lg'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom actions */}
        <div className="px-4 py-4 border-t border-neutral-200 flex flex-col gap-1">
          <button
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-neutral-600 hover:bg-[#F8F8F7] hover:text-[#0A0A0A] rounded-lg transition-colors w-full text-left cursor-pointer"
            onClick={onClose}
          >
            <Settings size={18} />
            Pengaturan
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-neutral-600 hover:bg-[#D9F99D]/50 hover:text-[#0A0A0A] rounded-lg transition-colors w-full text-left cursor-pointer"
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>
      </div>
    </>
  );
}
