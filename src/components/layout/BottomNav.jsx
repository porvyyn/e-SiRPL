import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  FileText,
  BarChart2,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const guruLinks = [
  { to: '/guru/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/guru/materi', icon: BookOpen, label: 'Materi' },
  { to: '/guru/kuis', icon: ClipboardList, label: 'Kuis' },
  { to: '/guru/tugas', icon: FileText, label: 'Tugas' },
  { to: '/guru/nilai', icon: BarChart2, label: 'Nilai' },
];

const siswaLinks = [
  { to: '/siswa/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/siswa/materi', icon: BookOpen, label: 'Materi' },
  { to: '/siswa/kuis', icon: ClipboardList, label: 'Kuis' },
  { to: '/siswa/tugas', icon: FileText, label: 'Tugas' },
  { to: '/siswa/nilai', icon: BarChart2, label: 'Nilai' },
];

export default function BottomNav({ role }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const links = role === 'guru' ? guruLinks : siswaLinks;

  const handleLogout = async () => {
    await logout();
    navigate(role === 'guru' ? '/guru/login' : '/login');
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#F8F8F7] border-t border-neutral-200 shadow-2xl z-40">
      <div className="flex items-center justify-around px-2 py-2">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${isActive
                ? 'bg-[#0A0A0A] text-[#D9F99D]'
                : 'text-neutral-500 hover:text-neutral-900'
              }`
            }
          >
            <Icon size={19} />
            <span className="text-[10px] font-semibold">{label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-neutral-600 hover:text-[#0A0A0A] hover:bg-[#D9F99D]/60 transition cursor-pointer"
        >
          <LogOut size={19} />
          <span className="text-[10px] font-semibold">Keluar</span>
        </button>
      </div>
    </nav>
  );
}