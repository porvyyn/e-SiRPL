import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Lock,
  AlertCircle,
  Sparkles,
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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotHint, setShowForgotHint] = useState(false);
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
      const { profile } = await login(cleanEmail, password);
      const targetRole = profile?.role || 'siswa';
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
      const { profile } = await loginWithGoogle('siswa');
      const targetRole = profile?.role || 'siswa';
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
    <div className="min-h-screen w-full flex flex-col lg:flex-row relative bg-[#0A0A0A] font-sans overflow-x-hidden">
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

      {/* BAGIAN KIRI: Branding & Headline */}
      <div className="relative z-10 w-full lg:w-[55%] xl:w-[58%] flex flex-col justify-between p-8 sm:p-12 lg:p-16 text-white min-h-[430px] lg:min-h-screen">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#F8F8F7] flex items-center justify-center shadow-lg">
            <GraduationCap size={24} className="text-[#0A0A0A]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">
              e-SiRPL
            </h1>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#D9F99D] mt-1 uppercase">
              LEARN · GROW · ACHIEVE
            </p>
          </div>
        </div>

        <div className="my-12 lg:my-0 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A0A0A]/65 backdrop-blur-md border border-white/15 text-xs font-medium text-[#F8F8F7] mb-6 shadow-sm">
            <Sparkles size={14} className="text-[#D9F99D]" />
            <span>Platform pembelajaran SMK Negeri 8 Jakarta</span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.12] mb-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            Satu ruang untuk belajar dan berkembang.
          </h2>

          <p className="text-sm sm:text-base text-[#F8F8F7]/90 leading-relaxed max-w-md drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
            Terhubung dengan materi, tugas, jadwal, dan seluruh aktivitas sekolah
            dalam satu platform digital.
          </p>
        </div>

        <div className="hidden lg:block" />
      </div>

      {/* BAGIAN KANAN: Panel Form Login Siswa */}
      <div className="relative z-10 w-full lg:w-[45%] xl:w-[42%] p-3 sm:p-5 lg:p-6 flex items-center justify-center">
        <div className="w-full h-full bg-[#F8F8F7] rounded-[28px] sm:rounded-[32px] shadow-2xl p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div className="flex justify-end mb-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-xs font-semibold">
              <ShieldCheck size={14} />
              Portal resmi sekolah
            </span>
          </div>

          <div className="w-full max-w-md mx-auto my-auto">
            <p className="text-sm font-medium text-neutral-600 mb-1">
              Selamat datang kembali
            </p>
            <h2 className="text-3xl font-bold text-[#0A0A0A] tracking-tight">
              Masuk ke e-SiRPL
            </h2>
            <p className="text-sm text-neutral-500 mt-1.5 mb-7">
              Masukkan detail akun siswa untuk melanjutkan.
            </p>

            {error && (
              <div className="flex items-center gap-2 bg-[#0A0A0A] border border-[#0A0A0A] text-[#D9F99D] rounded-xl p-3 mb-4 text-xs sm:text-sm">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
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
                    placeholder="demo@esirpl.id"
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

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-neutral-300 accent-[#0A0A0A] cursor-pointer"
                  />
                  <span className="text-xs text-neutral-600">Ingat saya</span>
                </label>

                <button
                  type="button"
                  onClick={() => setShowForgotHint((v) => !v)}
                  className="text-xs font-semibold text-[#0A0A0A] hover:underline cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>

              {showForgotHint && (
                <div className="rounded-xl bg-[#D9F99D] border border-[#0A0A0A]/15 p-3 text-xs text-[#0A0A0A] leading-relaxed">
                  Silakan hubungi wali kelas / admin e-SiRPL untuk reset kata sandi, atau masuk menggunakan akun Google sekolah yang terdaftar.
                </div>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="w-full bg-[#0A0A0A] hover:bg-neutral-800 disabled:bg-neutral-400 text-[#F8F8F7] font-semibold text-sm rounded-xl py-3.5 px-4 flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer mt-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-[#D9F99D] rounded-full animate-spin" />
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
              className="w-full bg-white hover:bg-[#D9F99D]/45 disabled:bg-neutral-100 text-[#0A0A0A] font-semibold text-sm rounded-xl py-3 px-4 border border-neutral-200 hover:border-[#0A0A0A] flex items-center justify-center gap-2.5 transition active:scale-[0.98] cursor-pointer shadow-2xs"
            >
              {googleLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-neutral-300 border-t-[#0A0A0A] rounded-full animate-spin" />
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
                className="text-[#0A0A0A] font-bold hover:underline"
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
