import { useState } from 'react';
import { Search, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function getInitials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export default function Header({ title }) {
  const { userProfile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="flex items-center justify-between mb-6 gap-4">
      {/* Title */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-[#1e1b4b] leading-tight">{title}</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          {userProfile?.role === 'guru' ? 'Selamat mengajar,' : 'Selamat belajar,'}&nbsp;
          <span className="text-[#6D5DF6] font-medium">{userProfile?.nama?.split(' ')[0] ?? 'Pengguna'}</span>
        </p>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 w-52 md:w-64">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Cari..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none flex-1 min-w-0"
          />
        </div>

        {/* Notification bell */}
        <button className="relative w-9 h-9 flex items-center justify-center rounded-full bg-white shadow-sm text-gray-500 hover:text-[#6D5DF6] transition-colors">
          <Bell size={18} />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6D5DF6] to-[#A78BFA] flex items-center justify-center text-white font-bold text-sm shadow-sm">
            {getInitials(userProfile?.nama)}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#1e1b4b] leading-tight">{userProfile?.nama?.split(' ')[0]}</p>
            <p className="text-xs text-gray-400 capitalize">{userProfile?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
