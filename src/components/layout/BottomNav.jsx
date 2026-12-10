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
    navigate('/login');
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-purple-100 shadow-2xl z-40 safe-area-pb">
      <div className="flex items-center justify-around px-2 py-2">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${
                isActive
                  ? 'text-[#6D5DF6] bg-[#EDE9FE]'
                  : 'text-gray-400'
              }`
            }
          >
            <Icon size={20} />
            <span className="text-[10px] font-medium">{label}</span>
          </NavLink>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-red-400"
        >
          <LogOut size={20} />
          <span className="text-[10px] font-medium">Keluar</span>
        </button>
      </div>
    </nav>
  );
}
