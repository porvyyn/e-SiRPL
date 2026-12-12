import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  Search,
  Bell,
  X,
  ArrowRight,
  BookOpen,
  FileText,
  ClipboardCheck,
  BarChart2,
  LayoutGrid,
  LogOut,
  CheckCheck,
  Users,
} from 'lucide-react';
import { db } from '../../config/firebase';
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

const GURU_SHORTCUTS = [
  { label: 'Dashboard Guru', desc: 'Ringkasan kelas & statistik', to: '/guru/dashboard', icon: LayoutGrid },
  { label: 'Manajemen Materi', desc: 'Kelola bahan ajar RPL', to: '/guru/materi', icon: BookOpen },
  { label: 'Manajemen Kuis', desc: 'Buat & koreksi kuis', to: '/guru/kuis', icon: FileText },
  { label: 'Manajemen Tugas', desc: 'Kelola tugas & submisi', to: '/guru/tugas', icon: ClipboardCheck },
  { label: 'Rekap Nilai', desc: 'Pantau nilai seluruh siswa', to: '/guru/nilai', icon: BarChart2 },
];

const SISWA_SHORTCUTS = [
  { label: 'Dashboard Siswa', desc: 'Ringkasan progres belajarmu', to: '/siswa/dashboard', icon: LayoutGrid },
  { label: 'Materi Belajar', desc: 'Pelajari modul dan video', to: '/siswa/materi', icon: BookOpen },
  { label: 'Daftar Kuis', desc: 'Kerjakan evaluasi pilihan ganda', to: '/siswa/kuis', icon: FileText },
  { label: 'Daftar Tugas', desc: 'Lihat & kumpulkan tugas', to: '/siswa/tugas', icon: ClipboardCheck },
  { label: 'Nilai & Progres', desc: 'Pantau nilai semester', to: '/siswa/nilai', icon: BarChart2 },
];

export default function Header({ title }) {
  const { userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const role = userProfile?.role === 'guru' ? 'guru' : 'siswa';
  const shortcuts = role === 'guru' ? GURU_SHORTCUTS : SISWA_SHORTCUTS;

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [readNotifs, setReadNotifs] = useState(false);

  const [searchIndex, setSearchIndex] = useState({
    loaded: false,
    loading: false,
    materi: [],
    kuis: [],
    tugas: [],
    siswa: [],
  });

  const headerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function ensureSearchIndex() {
    if (searchIndex.loaded || searchIndex.loading) return;
    setSearchIndex((s) => ({ ...s, loading: true }));
    try {
      const requests = [
        getDocs(collection(db, 'materi')),
        getDocs(collection(db, 'kuis')),
        getDocs(collection(db, 'tugas')),
      ];
      if (role === 'guru') {
        requests.push(getDocs(query(collection(db, 'users'), where('role', '==', 'siswa'))));
      }
      const snaps = await Promise.all(requests);
      setSearchIndex({
        loaded: true,
        loading: false,
        materi: snaps[0].docs.map((d) => ({ id: d.id, ...d.data() })),
        kuis: snaps[1].docs.map((d) => ({ id: d.id, ...d.data() })),
        tugas: snaps[2].docs.map((d) => ({ id: d.id, ...d.data() })),
        siswa: snaps[3] ? snaps[3].docs.map((d) => ({ id: d.id, ...d.data() })) : [],
      });
    } catch (err) {
      console.error('Gagal memuat indeks pencarian:', err);
      setSearchIndex((s) => ({ ...s, loading: false }));
    }
  }

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const contentResults = useMemo(() => {
    if (!trimmedQuery) return [];
    const results = [];

    searchIndex.materi.forEach((m) => {
      if (
        m.judul?.toLowerCase().includes(trimmedQuery) ||
        m.kategori?.toLowerCase().includes(trimmedQuery) ||
        m.deskripsi?.toLowerCase().includes(trimmedQuery)
      ) {
        results.push({
          key: `materi-${m.id}`,
          label: m.judul,
          desc: `Materi · ${m.kategori || 'Umum'}`,
          to: `/${role}/materi?q=${encodeURIComponent(m.judul)}`,
          icon: BookOpen,
        });
      }
    });

    searchIndex.kuis.forEach((k) => {
      if (
        k.judul?.toLowerCase().includes(trimmedQuery) ||
        k.deskripsi?.toLowerCase().includes(trimmedQuery)
      ) {
        results.push({
          key: `kuis-${k.id}`,
          label: k.judul,
          desc: `Kuis · ${k.soal?.length ?? 0} soal`,
          to: `/${role}/kuis?q=${encodeURIComponent(k.judul)}`,
          icon: FileText,
        });
      }
    });

    searchIndex.tugas.forEach((t) => {
      if (
        t.judul?.toLowerCase().includes(trimmedQuery) ||
        t.deskripsi?.toLowerCase().includes(trimmedQuery)
      ) {
        results.push({
          key: `tugas-${t.id}`,
          label: t.judul,
          desc: 'Tugas kelas',
          to: `/${role}/tugas?q=${encodeURIComponent(t.judul)}`,
          icon: ClipboardCheck,
        });
      }
    });

    if (role === 'guru') {
      searchIndex.siswa.forEach((s) => {
        if (
          s.nama?.toLowerCase().includes(trimmedQuery) ||
          s.nomorInduk?.toLowerCase().includes(trimmedQuery)
        ) {
          results.push({
            key: `siswa-${s.id}`,
            label: s.nama,
            desc: `Siswa · ${s.nomorInduk || '-'}`,
            to: `/guru/nilai?q=${encodeURIComponent(s.nama)}`,
            icon: Users,
          });
        }
      });
    }

    return results.slice(0, 8);
  }, [trimmedQuery, searchIndex, role]);

  const filteredShortcuts = useMemo(
    () =>
      shortcuts.filter(
        (s) =>
          !trimmedQuery ||
          s.label.toLowerCase().includes(trimmedQuery) ||
          s.desc.toLowerCase().includes(trimmedQuery)
      ),
    [shortcuts, trimmedQuery]
  );

  const notifications =
    role === 'guru'
      ? [
          { id: 1, title: 'Cek jawaban masuk', desc: 'Pantau kuis dan tugas yang menunggu koreksi.', to: '/guru/tugas' },
          { id: 2, title: 'Rekap nilai siswa', desc: 'Lihat perkembangan nilai terbaru di kelas.', to: '/guru/nilai' },
        ]
      : [
          { id: 1, title: 'Cek tugas aktif', desc: 'Pastikan tugas dikumpulkan sebelum tenggat waktu.', to: '/siswa/tugas' },
          { id: 2, title: 'Lanjutkan materi', desc: 'Selesaikan modul belajar untuk tingkatkan progres.', to: '/siswa/materi' },
        ];

  const handleNavigate = (to) => {
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setSearchQuery('');
    navigate(to);
  };

  const handleSearchEnter = () => {
    if (contentResults[0]) {
      handleNavigate(contentResults[0].to);
    } else if (filteredShortcuts[0]) {
      handleNavigate(filteredShortcuts[0].to);
    } else if (trimmedQuery) {
      handleNavigate(`/${role}/materi?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate(role === 'guru' ? '/guru/login' : '/login');
  };

  const renderSearchDropdown = () => (
    <div className="absolute right-0 mt-2 w-full sm:w-80 rounded-2xl bg-white border border-neutral-200 shadow-xl p-2 z-40 max-h-96 overflow-y-auto">
      {trimmedQuery && (
        <div className="mb-2">
          <p className="px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase text-neutral-400">
            Hasil Konten {searchIndex.loading ? '(Memuat...)' : `(${contentResults.length})`}
          </p>
          {contentResults.length === 0 && !searchIndex.loading ? (
            <p className="px-3 py-2 text-xs text-neutral-500">
              Tidak ada materi, kuis, atau tugas yang cocok dengan &ldquo;{searchQuery.trim()}&rdquo;.
            </p>
          ) : (
            <div className="space-y-1">
              {contentResults.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavigate(item.to)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#D9F99D]/65 text-left transition cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#D9F99D] text-[#0A0A0A] group-hover:bg-[#0A0A0A] group-hover:text-[#D9F99D] flex items-center justify-center shrink-0 transition">
                      <Icon size={15} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#0A0A0A] truncate">{item.label}</p>
                      <p className="text-[11px] text-neutral-500 truncate">{item.desc}</p>
                    </div>
                    <ArrowRight size={13} className="text-neutral-400 group-hover:text-[#0A0A0A]" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div>
        <p className="px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase text-neutral-400">
          Navigasi Cepat
        </p>
        {filteredShortcuts.length === 0 ? (
          <p className="px-3 py-2 text-xs text-neutral-500">Menu tidak ditemukan.</p>
        ) : (
          <div className="space-y-1">
            {filteredShortcuts.map(({ label, desc, to, icon: Icon }) => (
              <button
                key={to}
                type="button"
                onClick={() => handleNavigate(to)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#F8F8F7] text-left transition cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-lg bg-[#F8F8F7] border border-neutral-200 group-hover:bg-[#0A0A0A] group-hover:text-[#D9F99D] flex items-center justify-center text-[#0A0A0A] shrink-0 transition">
                  <Icon size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#0A0A0A] truncate">{label}</p>
                  <p className="text-[11px] text-neutral-500 truncate">{desc}</p>
                </div>
                <ArrowRight size={13} className="text-neutral-400 group-hover:text-[#0A0A0A]" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <header ref={headerRef} className="mb-6 relative z-30">
      <div className="flex items-center justify-between gap-4">
        {/* Title */}
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#0A0A0A] tracking-tight leading-tight">
            {title}
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {role === 'guru' ? 'Selamat mengajar,' : 'Selamat belajar,'}&nbsp;
            <span className="text-[#0A0A0A] font-semibold">
              {userProfile?.nama?.split(' ')[0] ?? 'Pengguna'}
            </span>
          </p>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setNotifOpen(false);
              setProfileOpen(false);
              ensureSearchIndex();
            }}
            aria-label="Cari"
            className={`sm:hidden w-9 h-9 flex items-center justify-center rounded-full border transition cursor-pointer ${
              mobileSearchOpen
                ? 'bg-[#0A0A0A] border-[#0A0A0A] text-[#D9F99D]'
                : 'bg-white border-neutral-200/90 text-[#0A0A0A]'
            }`}
          >
            <Search size={16} />
          </button>

          {/* Desktop Search Bar */}
          <div className="relative hidden sm:block">
            <div className="flex items-center gap-2 bg-white border border-neutral-200/90 focus-within:border-[#0A0A0A] rounded-full px-4 py-2 w-56 md:w-72 transition shadow-2xs">
              <Search size={15} className="text-neutral-400 shrink-0" />
              <input
                type="text"
                placeholder="Cari materi, kuis, tugas..."
                value={searchQuery}
                onFocus={() => {
                  setSearchFocused(true);
                  setNotifOpen(false);
                  setProfileOpen(false);
                  ensureSearchIndex();
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                  ensureSearchIndex();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearchEnter();
                  } else if (e.key === 'Escape') {
                    setSearchFocused(false);
                  }
                }}
                className="bg-transparent text-sm text-[#0A0A0A] placeholder-neutral-400 outline-none flex-1 min-w-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-neutral-400 hover:text-[#0A0A0A] cursor-pointer"
                  aria-label="Hapus pencarian"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {searchFocused && renderSearchDropdown()}
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
                setSearchFocused(false);
              }}
              aria-label="Notifikasi"
              className={`relative w-9 h-9 flex items-center justify-center rounded-full border transition cursor-pointer active:scale-95 ${
                notifOpen
                  ? 'bg-[#0A0A0A] border-[#0A0A0A] text-[#D9F99D]'
                  : 'bg-white border-neutral-200/90 text-[#0A0A0A] hover:bg-[#D9F99D]'
              }`}
            >
              <Bell size={17} />
              {!readNotifs && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D9F99D] ring-2 ring-[#0A0A0A]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-neutral-200 shadow-xl p-3 z-40">
                <div className="flex items-center justify-between px-1 pb-2.5 border-b border-neutral-100">
                  <span className="text-xs font-extrabold tracking-wider uppercase text-[#0A0A0A]">
                    Notifikasi
                  </span>
                  <button
                    type="button"
                    onClick={() => setReadNotifs(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600 hover:text-[#0A0A0A] cursor-pointer"
                  >
                    <CheckCheck size={13} />
                    {readNotifs ? 'Sudah dibaca' : 'Tandai dibaca'}
                  </button>
                </div>
                <div className="mt-2 space-y-1.5">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setReadNotifs(true);
                        handleNavigate(n.to);
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-[#F8F8F7] hover:bg-[#D9F99D]/60 transition cursor-pointer"
                    >
                      <p className="text-xs font-bold text-[#0A0A0A]">{n.title}</p>
                      <p className="text-[11px] text-neutral-600 mt-0.5">{n.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Avatar / Account Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
                setSearchFocused(false);
              }}
              className="flex items-center gap-2.5 bg-white border border-neutral-200/90 hover:border-[#0A0A0A] rounded-full pl-1 pr-3.5 py-1 transition cursor-pointer active:scale-[0.98]"
            >
              <div className="w-8 h-8 rounded-full bg-[#0A0A0A] text-[#D9F99D] flex items-center justify-center font-bold text-xs">
                {getInitials(userProfile?.nama)}
              </div>
              <div className="hidden sm:block leading-tight text-left">
                <p className="text-xs font-bold text-[#0A0A0A]">
                  {userProfile?.nama?.split(' ')[0] ?? 'Pengguna'}
                </p>
                <p className="text-[11px] text-neutral-500 capitalize">
                  {role}
                </p>
              </div>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-neutral-200 shadow-xl p-3 z-40">
                <div className="pb-2.5 border-b border-neutral-100">
                  <p className="text-sm font-bold text-[#0A0A0A] truncate">
                    {userProfile?.nama ?? 'Pengguna'}
                  </p>
                  <p className="text-xs text-neutral-500 truncate">
                    {userProfile?.email ?? ''}
                  </p>
                  <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-[10px] font-extrabold uppercase tracking-wider">
                    {role}
                  </span>
                </div>
                <div className="pt-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => handleNavigate(`/${role}/dashboard`)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0A0A0A] hover:bg-[#F8F8F7] transition cursor-pointer"
                  >
                    <LayoutGrid size={14} />
                    Ke Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0A0A0A] hover:bg-[#D9F99D]/60 transition cursor-pointer"
                  >
                    <LogOut size={14} />
                    Keluar Akun
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="sm:hidden mt-3 relative">
          <div className="flex items-center gap-2 bg-white border border-[#0A0A0A] rounded-full px-4 py-2.5 shadow-xs">
            <Search size={15} className="text-neutral-400 shrink-0" />
            <input
              type="text"
              placeholder="Cari materi, kuis, tugas..."
              autoFocus
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearchEnter();
                } else if (e.key === 'Escape') {
                  setMobileSearchOpen(false);
                  setSearchFocused(false);
                }
              }}
              className="bg-transparent text-sm text-[#0A0A0A] placeholder-neutral-400 outline-none flex-1 min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-neutral-400 hover:text-[#0A0A0A]"
              >
                <X size={14} />
              </button>
            )}
          </div>
          {searchFocused && renderSearchDropdown()}
        </div>
      )}
    </header>
  );
}
