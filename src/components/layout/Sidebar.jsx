import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  BookOpen,
  FileText,
  ClipboardCheck,
  BarChart2,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const guruLinks = [
  { to: '/guru/dashboard', icon: LayoutGrid, label: 'DASHBOARD' },
  { to: '/guru/materi', icon: BookOpen, label: 'MATERI' },
  { to: '/guru/kuis', icon: FileText, label: 'KUIS' },
  { to: '/guru/tugas', icon: ClipboardCheck, label: 'TUGAS' },
  { to: '/guru/nilai', icon: BarChart2, label: 'NILAI' },
];

const siswaLinks = [
  { to: '/siswa/dashboard', icon: LayoutGrid, label: 'DASHBOARD' },
  { to: '/siswa/materi', icon: BookOpen, label: 'MATERI' },
  { to: '/siswa/kuis', icon: FileText, label: 'KUIS' },
  { to: '/siswa/tugas', icon: ClipboardCheck, label: 'TUGAS' },
  { to: '/siswa/nilai', icon: BarChart2, label: 'NILAI' },
];

export default function Sidebar({ role }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const links = role === 'guru' ? guruLinks : siswaLinks;

  const handleLogout = async () => {
    await logout();
    navigate(role === 'guru' ? '/guru/login' : '/login');
  };

  return (
    <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col justify-between bg-white border-r border-neutral-200/80 px-5 py-7 z-40 select-none">
      <div>
        {/* Brand Logo eS */}
        <div className="flex items-center gap-3.5 px-1 mb-9">
          <div className="w-11 h-11 rounded-full bg-[#0A0A0A] flex items-center justify-center shrink-0 shadow-xs">
            <span className="text-base font-extrabold tracking-tight leading-none">
              <span className="text-white">e</span>
              <span className="text-[#D9F99D]">S</span>
            </span>
          </div>
          <div className="leading-none">
            <p className="text-lg font-extrabold tracking-tight text-neutral-900">
              e-SiRPL
            </p>
            <p className="text-[10px] font-bold tracking-[0.22em] text-neutral-400 mt-1.5 uppercase">
              SCHOOL LMS
            </p>
          </div>
        </div>

        {/* Section Label */}
        <p className="text-[10px] font-bold tracking-[0.22em] text-neutral-400 uppercase px-3 mb-3.5">
          MENU UTAMA
        </p>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex items-center gap-3.5 px-4 py-3 rounded-full text-xs font-bold tracking-wider transition-all active:scale-[0.98] ${isActive
                  ? 'bg-[#0A0A0A] text-[#D9F99D] shadow-sm'
                  : 'text-neutral-800 hover:bg-[#F8F8F7]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={17}
                    strokeWidth={2}
                    className={isActive ? 'text-[#D9F99D]' : 'text-neutral-800'}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Tombol Keluar di Bawah */}
      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold tracking-wider text-neutral-600 hover:text-[#0A0A0A] hover:bg-[#D9F99D] transition-all active:scale-[0.98] cursor-pointer"
      >
        <LogOut size={16} />
        <span>KELUAR</span>
      </button>
    </aside>
  );
}