import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  AlertCircle,
  ArrowRight,
  AtSign,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function GuruLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, logout, userProfile, currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser && userProfile?.role === 'guru') {
      navigate('/guru/dashboard', { replace: true });
    }
  }, [currentUser, userProfile, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const { profile } = await login(cleanEmail, password);
      if (profile?.role !== 'guru') {
        await logout();
        setError('Akses ditolak. Akun ini tidak terdaftar sebagai Guru.');
        return;
      }
      navigate('/guru/dashboard', { replace: true });
    } catch (err) {
      console.error('Detail error login guru:', err);
      const code = err?.code || 'unknown';
      setError(`${getFirebaseError(code)} (${code})`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-[#F8F8F7] rounded-[28px] shadow-2xl p-7 sm:p-10 border border-white/10">
        <div className="flex items-center justify-between mb-7">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0A0A0A] flex items-center justify-center shrink-0">
              <span className="text-sm font-extrabold tracking-tight leading-none">
                <span className="text-white">e</span>
                <span className="text-[#D9F99D]">S</span>
              </span>
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#0A0A0A] leading-none">
                e-SiRPL
              </p>
              <p className="text-[10px] font-bold tracking-[0.18em] text-neutral-500 uppercase mt-1">
                PORTAL GURU
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-[11px] font-bold">
            <ShieldCheck size={13} />
            Akses Privat
          </span>
        </div>

        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">
            <UserCheck size={14} className="text-[#0A0A0A]" />
            <span>Otentikasi Pengajar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0A0A0A] tracking-tight">
            Masuk Portal Guru
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Gunakan akun guru terdaftar untuk mengelola kelas dan penilaian.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-[#0A0A0A] border border-[#0A0A0A] text-[#D9F99D] rounded-xl p-3 mb-4 text-xs sm:text-sm">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
              Email Guru
            </label>
            <div className="relative">
              <AtSign
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guru@esirpl.id"
                className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-4 py-3 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none focus:border-[#0A0A0A] focus:ring-1 focus:ring-[#0A0A0A] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
              Kata sandi
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type={showPass ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-16 py-3 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:outline-none focus:border-[#0A0A0A] focus:ring-1 focus:ring-[#0A0A0A] transition"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-xs font-semibold text-[#0A0A0A] hover:bg-[#D9F99D] transition cursor-pointer"
              >
                {showPass ? 'Tutup' : 'Lihat'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0A0A0A] hover:bg-neutral-800 disabled:bg-neutral-400 text-[#F8F8F7] font-semibold text-sm rounded-xl py-3.5 px-4 flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer mt-2 shadow-sm"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-[#D9F99D] rounded-full animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <span>Masuk Dashboard Guru</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function getFirebaseError(code) {
  const map = {
    'auth/user-not-found': 'Email tidak ditemukan.',
    'auth/wrong-password': 'Password salah.',
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.',
    'auth/invalid-credential': 'Email atau password salah.',
  };
  return map[code] ?? 'Terjadi kesalahan. Silakan coba lagi.';
}
