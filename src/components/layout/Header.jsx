import { useState } from 'react';
import { Search, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'U'
  );
}

export default function Header({ title }) {
  const { userProfile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="flex items-center justify-between mb-6 gap-4">
      {/* Title */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-neutral-900 tracking-tight leading-tight">
          {title}
        </h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          {userProfile?.role === 'guru' ? 'Selamat mengajar,' : 'Selamat belajar,'}&nbsp;
          <span className="text-neutral-900 font-semibold">
            {userProfile?.nama?.split(' ')[0] ?? 'Pengguna'}
          </span>
        </p>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 bg-[#F8F8F7] border border-neutral-200/90 focus-within:border-neutral-900 rounded-full px-4 py-2 w-52 md:w-64 transition">
          <Search size={15} className="text-neutral-400 shrink-0" />
          <input
            type="text"
            placeholder="Cari..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-sm text-neutral-800 placeholder-neutral-400 outline-none flex-1 min-w-0"
          />
        </div>

        {/* Notification bell */}
        <button
          type="button"
          className="relative w-9 h-9 flex items-center justify-center rounded-full bg-[#F8F8F7] border border-neutral-200/90 text-neutral-600 hover:text-neutral-900 hover:bg-white transition cursor-pointer"
        >
          <Bell size={17} />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5 bg-[#F8F8F7] border border-neutral-200/90 rounded-full pl-1 pr-3.5 py-1">
          <div className="w-8 h-8 rounded-full bg-[#0A0A0A] text-[#D9F99D] flex items-center justify-center font-bold text-xs">
            {getInitials(userProfile?.nama)}
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-bold text-neutral-900">
              {userProfile?.nama?.split(' ')[0] ?? 'Pengguna'}
            </p>
            <p className="text-[11px] text-neutral-500 capitalize">
              {userProfile?.role ?? 'siswa'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}