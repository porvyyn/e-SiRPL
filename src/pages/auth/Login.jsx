import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Lock,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  UserCheck,
  ArrowRight,
  AtSign,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SCHOOL_BG_IMAGE = encodeURI('/SMK8.png');

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.85z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export default function Login() {
  const [role, setRole] = useState('siswa'); // 'siswa' | 'guru'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { login, loginWithGoogle, userProfile, currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser && userProfile?.role) {
      const dest =
        userProfile.role === 'guru' ? '/guru/dashboard' : '/siswa/dashboard';
      navigate(dest, { replace: true });
    }
  }, [currentUser, userProfile, navigate]);

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      await login(cleanEmail, password);
      const targetRole = userProfile?.role || role;
      const dest =
        targetRole === 'guru' ? '/guru/dashboard' : '/siswa/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      console.error('Detail error login:', err);
      const code = err?.code || 'unknown';
      setError(`${getFirebaseError(code)} (${code})`);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const { profile } = await loginWithGoogle(role);
      const targetRole = profile?.role || userProfile?.role || role;
      const dest =
        targetRole === 'guru' ? '/guru/dashboard' : '/siswa/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      console.error('Detail error login Google:', err);
      const code = err?.code || 'unknown';
      setError(`${getFirebaseError(code)} (${code})`);
    } finally {
      setGoogleLoading(false);
    }
  };

  const isBusy = loading || googleLoading;

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row relative bg-[#18181b] font-sans overflow-x-hidden">
      {/* Latar Foto Gerbang Sekolah + Gradasi Halus */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="w-full h-full bg-cover bg-no-repeat scale-[1.08]"
          style={{
            backgroundImage: `url("${SCHOOL_BG_IMAGE}")`,
            backgroundPosition: '26% 36%',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(12, 14, 18, 0.72) 0%, rgba(12, 14, 18, 0.42) 45%, rgba(12, 14, 18, 0.14) 75%, rgba(12, 14, 18, 0.25) 100%)',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0.04) 45%, rgba(0, 0, 0, 0.48) 100%)',
          }}
        />
      </div>

      {/* BAGIAN KIRI: Branding, Headline & Statistik */}
      <div className="relative z-10 w-full lg:w-[55%] xl:w-[58%] flex flex-col justify-between p-8 sm:p-12 lg:p-16 text-white min-h-[430px] lg:min-h-screen">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center shadow-lg">
            <GraduationCap size={24} className="text-neutral-900" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">
              EduClass
            </h1>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#D9F99D] mt-1 uppercase">
              LEARN · GROW · ACHIEVE
            </p>
          </div>
        </div>

        <div className="my-12 lg:my-0 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-medium text-white mb-6 shadow-sm">
            <Sparkles size={14} className="text-[#D9F99D]" />
            <span>Platform pembelajaran SMK Negeri 8 Jakarta</span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.12] mb-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            Satu ruang untuk belajar dan berkembang.
          </h2>

          <p className="text-sm sm:text-base text-gray-100 leading-relaxed max-w-md drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
            Terhubung dengan materi, tugas, jadwal, dan seluruh aktivitas sekolah
            dalam satu platform digital.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-md">
          <div className="bg-black/55 backdrop-blur-md border border-white/15 rounded-2xl p-4">
            <p className="text-xl sm:text-2xl font-bold text-white">12K+</p>
            <p className="text-xs text-gray-300 mt-0.5">Siswa aktif</p>
          </div>
          <div className="bg-black/55 backdrop-blur-md border border-white/15 rounded-2xl p-4">
            <p className="text-xl sm:text-2xl font-bold text-white">480+</p>
            <p className="text-xs text-gray-300 mt-0.5">Guru terbaik</p>
          </div>
          <div className="bg-black/55 backdrop-blur-md border border-white/15 rounded-2xl p-4">
            <p className="text-xl sm:text-2xl font-bold text-white">98%</p>
            <p className="text-xs text-gray-300 mt-0.5">Kepuasan pengguna</p>
          </div>
        </div>
      </div>

      {/* BAGIAN KANAN: Panel Form Login */}
      <div className="relative z-10 w-full lg:w-[45%] xl:w-[42%] p-3 sm:p-5 lg:p-6 flex items-center justify-center">
        <div className="w-full h-full bg-[#F8F8F7] rounded-[28px] sm:rounded-[32px] shadow-2xl p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div className="flex justify-end mb-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D9F99D] text-[#1A2E05] text-xs font-semibold">
              <ShieldCheck size={14} />
              Portal resmi sekolah
            </span>
          </div>

          <div className="w-full max-w-md mx-auto my-auto">
            <p className="text-sm font-medium text-neutral-600 mb-1">
              Selamat datang kembali
            </p>
            <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">
              Masuk ke EduClass
            </h2>
            <p className="text-sm text-neutral-500 mt-1.5 mb-7">
              Masukkan detail akun untuk melanjutkan.
            </p>

            {/* Pilihan Role (Siswa / Guru) */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => setRole('siswa')}
                className={`relative flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${role === 'siswa'
                  ? 'bg-white border-neutral-900 shadow-sm ring-1 ring-neutral-900'
                  : 'bg-white/70 border-neutral-200 hover:bg-white'
                  }`}
              >
                {role === 'siswa' && (
                  <CheckCircle2
                    size={16}
                    className="absolute -top-1.5 -right-1.5 text-neutral-900 bg-white rounded-full"
                  />
                )}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${role === 'siswa'
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600'
                    }`}
                >
                  <GraduationCap size={20} />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-neutral-900">
                    Saya Siswa
                  </p>
                  <p className="text-[11px] text-neutral-500 leading-tight mt-0.5">
                    Akses kelas & tugas
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('guru')}
                className={`relative flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${role === 'guru'
                  ? 'bg-white border-neutral-900 shadow-sm ring-1 ring-neutral-900'
                  : 'bg-white/70 border-neutral-200 hover:bg-white'
                  }`}
              >
                {role === 'guru' && (
                  <CheckCircle2
                    size={16}
                    className="absolute -top-1.5 -right-1.5 text-neutral-900 bg-white rounded-full"
                  />
                )}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${role === 'guru'
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600'
                    }`}
                >
                  <UserCheck size={20} />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-neutral-900">
                    Saya Guru
                  </p>
                  <p className="text-[11px] text-neutral-500 leading-tight mt-0.5">
                    Kelola pembelajaran
                  </p>
                </div>
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-4 text-xs sm:text-sm">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                  Email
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
                    placeholder="demo@educlass.id"
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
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
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-14 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
                  >
                    {showPass ? 'Tutup' : 'Lihat'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                  />
                  <span className="text-xs text-neutral-600">Ingat saya</span>
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-neutral-800 hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="w-full bg-[#0A0A0A] hover:bg-neutral-800 disabled:bg-neutral-400 text-white font-semibold text-sm rounded-xl py-3.5 px-4 flex items-center justify-center gap-2 transition cursor-pointer mt-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Dashboard</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Pemisah & Tombol Login dengan Google */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-[#F8F8F7] px-3 text-neutral-400 font-medium">
                  atau
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isBusy}
              className="w-full bg-white hover:bg-neutral-50 disabled:bg-neutral-100 text-neutral-900 font-semibold text-sm rounded-xl py-3 px-4 border border-neutral-200 flex items-center justify-center gap-2.5 transition cursor-pointer shadow-2xs"
            >
              {googleLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin" />
                  <span>Menghubungkan ke Google...</span>
                </>
              ) : (
                <>
                  <GoogleIcon />
                  <span>Masuk dengan Google</span>
                </>
              )}
            </button>

            <p className="text-center text-xs sm:text-sm text-neutral-500 mt-6">
              Belum punya akun?{' '}
              <Link
                to="/register"
                className="text-neutral-900 font-bold hover:underline"
              >
                Daftar sekarang
              </Link>
            </p>
          </div>

          <div className="h-2" />
        </div>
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
    'auth/popup-closed-by-user': 'Jendela login Google ditutup sebelum selesai.',
    'auth/cancelled-popup-request': 'Permintaan login Google dibatalkan.',
    'auth/account-exists-with-different-credential':
      'Email ini sudah terdaftar dengan metode login lain.',
  };
  return map[code] ?? 'Terjadi kesalahan. Silakan coba lagi.';
}