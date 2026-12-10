import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  FileText,
  BarChart2,
  LogOut,
  GraduationCap,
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

function Tooltip({ label }) {
  return (
    <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-[#1e1b4b] text-white text-xs font-medium px-2.5 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg">
      {label}
    </span>
  );
}

export default function Sidebar({ role }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const links = role === 'guru' ? guruLinks : siswaLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="hidden md:flex fixed left-4 top-4 bottom-4 w-16 flex-col items-center py-5 rounded-3xl shadow-2xl z-40"
      style={{ background: 'linear-gradient(180deg, #6D5DF6 0%, #5B4CE0 100%)' }}>
      {/* Logo */}
      <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-white/20 mb-6">
        <GraduationCap size={22} className="text-white" />
      </div>

      {/* Nav links */}
      <nav className="flex flex-col items-center gap-2 flex-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link group ${isActive ? 'active' : ''}`
            }
            title={label}
          >
            <Icon size={20} />
            <Tooltip label={label} />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="sidebar-link group text-white/60 hover:text-red-300 hover:bg-red-500/20 mt-4"
        title="Logout"
      >
        <LogOut size={20} />
        <Tooltip label="Logout" />
      </button>
    </aside>
  );
}
