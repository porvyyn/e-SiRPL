import { useState } from 'react';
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
  User,
  Hash,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SCHOOL_BG_IMAGE = encodeURI('/SMK8.png');

export default function Register() {
  const [form, setForm] = useState({
    nama: '',
    email: '',
    nomorInduk: '',
    role: 'siswa',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleRoleSelect = (selectedRole) => {
    setForm((f) => ({ ...f, role: selectedRole }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      return setError('Password dan konfirmasi password tidak sama.');
    }
    if (form.password.length < 6) {
      return setError('Password minimal 6 karakter.');
    }

    setLoading(true);
    try {
      await register({
        email: form.email,
        password: form.password,
        nama: form.nama,
        role: form.role,
        nomorInduk: form.nomorInduk,
      });
      navigate(form.role === 'guru' ? '/guru/dashboard' : '/siswa/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(getFirebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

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

        {/* Gradasi horizontal dari kiri ke kanan */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(12, 14, 18, 0.72) 0%, rgba(12, 14, 18, 0.42) 45%, rgba(12, 14, 18, 0.14) 75%, rgba(12, 14, 18, 0.25) 100%)',
          }}
        />

        {/* Gradasi vertikal tipis atas & bawah */}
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
        {/* Logo Header */}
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

        {/* Hero Copy */}
        <div className="my-12 lg:my-0 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-medium text-white mb-6 shadow-sm">
            <Sparkles size={14} className="text-[#D9F99D]" />
            <span>Platform pembelajaran SMK Negeri 8 Jakarta</span>
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.12] mb-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            Satu ruang untuk belajar dan berkembang.
          </h2>

          <p className="text-sm sm:text-base text-gray-100 leading-relaxed max-w-md drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
            Buat akun baru untuk mengakses materi, tugas, jadwal, dan seluruh
            aktivitas pembelajaran dalam satu platform digital.
          </p>
        </div>

        {/* Kartu Statistik Bawah */}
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

      {/* BAGIAN KANAN: Panel Form Register */}
      <div className="relative z-10 w-full lg:w-[45%] xl:w-[42%] p-3 sm:p-5 lg:p-6 flex items-center justify-center">
        <div className="w-full bg-[#F8F8F7] rounded-[28px] sm:rounded-[32px] shadow-2xl p-7 sm:p-10 lg:p-11 flex flex-col justify-between">
          {/* Badge Pojok Kanan Atas */}
          <div className="flex justify-end mb-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D9F99D] text-[#1A2E05] text-xs font-semibold">
              <ShieldCheck size={14} />
              Portal resmi sekolah
            </span>
          </div>

          {/* Konten Utama Form */}
          <div className="w-full max-w-md mx-auto my-auto">
            <p className="text-sm font-medium text-neutral-600 mb-1">
              Mulai perjalanan belajarmu
            </p>
            <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">
              Daftar Akun
            </h2>
            <p className="text-sm text-neutral-500 mt-1.5 mb-6">
              Lengkapi data di bawah untuk membuat akun baru.
            </p>

            {/* Pilihan Role (Siswa / Guru) */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                onClick={() => handleRoleSelect('siswa')}
                className={`relative flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${form.role === 'siswa'
                    ? 'bg-white border-neutral-900 shadow-sm ring-1 ring-neutral-900'
                    : 'bg-white/70 border-neutral-200 hover:bg-white'
                  }`}
              >
                {form.role === 'siswa' && (
                  <CheckCircle2
                    size={16}
                    className="absolute -top-1.5 -right-1.5 text-neutral-900 bg-white rounded-full"
                  />
                )}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${form.role === 'siswa'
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
                onClick={() => handleRoleSelect('guru')}
                className={`relative flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${form.role === 'guru'
                    ? 'bg-white border-neutral-900 shadow-sm ring-1 ring-neutral-900'
                    : 'bg-white/70 border-neutral-200 hover:bg-white'
                  }`}
              >
                {form.role === 'guru' && (
                  <CheckCircle2
                    size={16}
                    className="absolute -top-1.5 -right-1.5 text-neutral-900 bg-white rounded-full"
                  />
                )}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${form.role === 'guru'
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

            {/* Pesan Error */}
            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-4 text-xs sm:text-sm">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form Input */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Nama Lengkap */}
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type="text"
                    name="nama"
                    required
                    value={form.nama}
                    onChange={handleChange}
                    placeholder="Nama lengkap Anda"
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition"
                  />
                </div>
              </div>

              {/* Email */}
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
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="nama@email.com"
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition"
                  />
                </div>
              </div>

              {/* NIS / NIP */}
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                  {form.role === 'guru' ? 'NIP' : 'NIS'}
                </label>
                <div className="relative">
                  <Hash
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type="text"
                    name="nomorInduk"
                    required
                    value={form.nomorInduk}
                    onChange={handleChange}
                    placeholder={
                      form.role === 'guru'
                        ? 'Nomor Induk Pegawai'
                        : 'Nomor Induk Siswa'
                    }
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 karakter"
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-14 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition"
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

              {/* Konfirmasi Password */}
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="confirmPassword"
                    required
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Ulangi password"
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 transition"
                  />
                </div>
              </div>

              {/* Tombol Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0A0A0A] hover:bg-neutral-800 disabled:bg-neutral-400 text-white font-semibold text-sm rounded-xl py-3.5 px-4 flex items-center justify-center gap-2 transition cursor-pointer mt-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    <span>Mendaftar...</span>
                  </>
                ) : (
                  <>
                    <span>Daftar Akun</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Footer Link Login */}
            <p className="text-center text-xs sm:text-sm text-neutral-500 mt-5">
              Sudah punya akun?{' '}
              <Link
                to="/login"
                className="text-neutral-900 font-bold hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getFirebaseError(code) {
  const map = {
    'auth/email-already-in-use': 'Email sudah digunakan.',
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/weak-password': 'Password terlalu lemah.',
  };
  return map[code] ?? 'Terjadi kesalahan. Silakan coba lagi.';
}