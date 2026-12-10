import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, Mail, Lock, User, Hash, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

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
      navigate(form.role === 'guru' ? '/guru/dashboard' : '/siswa/dashboard', { replace: true });
    } catch (err) {
      setError(getFirebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EDE9FE] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#6D5DF6] to-[#A78BFA] flex items-center justify-center shadow-xl mb-4">
            <GraduationCap size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#1e1b4b]">e-SiRPL</h1>
          <p className="text-sm text-gray-500 mt-1">Learning Management System SMK RPL</p>
        </div>

        {/* Card */}
        <div className="card">
          <h2 className="text-xl font-bold text-[#1e1b4b] mb-1">Daftar Akun</h2>
          <p className="text-sm text-gray-400 mb-6">Buat akun baru untuk memulai</p>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-4 text-sm">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nama */}
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Nama Lengkap</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="nama"
                  required
                  value={form.nama}
                  onChange={handleChange}
                  placeholder="Nama lengkap Anda"
                  className="input-field pl-9"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className="input-field pl-9"
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Role</label>
              <div className="grid grid-cols-2 gap-3">
                {['siswa', 'guru'].map((r) => (
                  <label
                    key={r}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 cursor-pointer transition-colors ${
                      form.role === r
                        ? 'border-[#6D5DF6] bg-[#EDE9FE] text-[#6D5DF6]'
                        : 'border-gray-200 text-gray-500'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={r}
                      checked={form.role === r}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className="font-semibold capitalize text-sm">{r}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* NIS/NIP */}
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">
                {form.role === 'guru' ? 'NIP' : 'NIS'}
              </label>
              <div className="relative">
                <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="nomorInduk"
                  required
                  value={form.nomorInduk}
                  onChange={handleChange}
                  placeholder={form.role === 'guru' ? 'Nomor Induk Pegawai' : 'Nomor Induk Siswa'}
                  className="input-field pl-9"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6 karakter"
                  className="input-field pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Konfirmasi Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="confirmPassword"
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Ulangi password"
                  className="input-field pl-9"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Mendaftar...
                </span>
              ) : 'Daftar'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-[#6D5DF6] font-semibold hover:underline">
              Masuk di sini
            </Link>
          </p>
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
