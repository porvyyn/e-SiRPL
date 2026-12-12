import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import {
  Users,
  BookOpen,
  ClipboardList,
  FileText,
  Clock,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import MetricCard from '../../components/ui/MetricCard';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, timeRemaining } from '../../utils/dateUtils';

export default function GuruDashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalSiswa: 0,
    materiAktif: 0,
    perluDikoreksi: 0,
    totalKuisTugas: 0,
  });
  const [recentTugas, setRecentTugas] = useState([]);
  const [recentKuis, setRecentKuis] = useState([]);
  const [nilaiStats, setNilaiStats] = useState({ avg: 0, distribution: [], total: 0 });
  const [selectedDist, setSelectedDist] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    fetchDashboardData();
  }, [currentUser]);

  async function fetchDashboardData() {
    try {
      setLoading(true);

      const [siswaSnap, materiSnap, kuisSnap, tugasSnap, jawabanSnap, pengumpulanSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'users'), where('role', '==', 'siswa'))),
          getDocs(query(collection(db, 'materi'), where('createdBy', '==', currentUser.uid))),
          getDocs(query(collection(db, 'kuis'), where('createdBy', '==', currentUser.uid))),
          getDocs(query(collection(db, 'tugas'), where('createdBy', '==', currentUser.uid))),
          getDocs(query(collection(db, 'jawaban_kuis'), where('status', '==', 'menunggu_koreksi'))),
          getDocs(query(collection(db, 'pengumpulan_tugas'), where('status', '==', 'dikumpulkan'))),
        ]);

      const perluDikoreksi = jawabanSnap.size + pengumpulanSnap.size;

      setStats({
        totalSiswa: siswaSnap.size,
        materiAktif: materiSnap.size,
        perluDikoreksi,
        totalKuisTugas: kuisSnap.size + tugasSnap.size,
      });

      const recentTugasDocs = tugasSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 4);
      setRecentTugas(recentTugasDocs);

      const recentKuisDocs = kuisSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 3);
      setRecentKuis(recentKuisDocs);

      const dinilaiSnap = await getDocs(
        query(collection(db, 'jawaban_kuis'), where('status', '==', 'dinilai'))
      );
      const nilaiList = dinilaiSnap.docs.map((d) => d.data().nilai ?? 0);
      const avg = nilaiList.length
        ? Math.round(nilaiList.reduce((a, b) => a + b, 0) / nilaiList.length)
        : 0;

      const dist = [
        { label: '< 60', count: nilaiList.filter((n) => n < 60).length, color: '#D4D4D4', textColor: '#0A0A0A' },
        { label: '60–74', count: nilaiList.filter((n) => n >= 60 && n < 75).length, color: '#A3A3A3', textColor: '#F8F8F7' },
        { label: '75–84', count: nilaiList.filter((n) => n >= 75 && n < 85).length, color: '#D9F99D', textColor: '#0A0A0A' },
        { label: '≥ 85', count: nilaiList.filter((n) => n >= 85).length, color: '#0A0A0A', textColor: '#D9F99D' },
      ];
      setNilaiStats({ avg, distribution: dist, total: nilaiList.length });
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <AppLayout title="Dashboard">
        <LoadingSpinner />
      </AppLayout>
    );
  }

  const maxDist = Math.max(...nilaiStats.distribution.map((d) => d.count), 1);

  return (
    <AppLayout title="Dashboard">
      {/* Row 1 - Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Total Siswa"
          value={stats.totalSiswa}
          icon={Users}
          variant="primary"
          subtitle="Terdaftar"
          onClick={() => navigate('/guru/nilai')}
        />
        <MetricCard
          title="Materi Aktif"
          value={stats.materiAktif}
          icon={BookOpen}
          variant="alt"
          subtitle="Sudah dibuat"
          onClick={() => navigate('/guru/materi')}
        />
        <MetricCard
          title="Perlu Dikoreksi"
          value={stats.perluDikoreksi}
          icon={AlertTriangle}
          variant="orange"
          subtitle="Jawaban masuk"
          onClick={() => navigate('/guru/tugas')}
        />
        <MetricCard
          title="Kuis & Tugas"
          value={stats.totalKuisTugas}
          icon={ClipboardList}
          variant="green"
          subtitle="Total dibuat"
          onClick={() => navigate('/guru/kuis')}
        />
      </div>

      {/* Row 2 - Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Distribusi Nilai */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-[#0A0A0A]">Distribusi Nilai Kuis</h3>
              <p className="text-sm text-neutral-500">Total {nilaiStats.total ?? 0} jawaban dinilai</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-[#0A0A0A]">{nilaiStats.avg}</p>
              <p className="text-xs text-neutral-500">Rata-rata</p>
            </div>
          </div>

          <div className="space-y-3">
            {nilaiStats.distribution.map((d) => {
              const isSelected = selectedDist === d.label;
              const pct = nilaiStats.total ? Math.round((d.count / nilaiStats.total) * 100) : 0;
              return (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setSelectedDist(isSelected ? null : d.label)}
                  className={`w-full flex items-center gap-3 p-1.5 rounded-xl transition cursor-pointer ${
                    isSelected ? 'bg-[#F8F8F7] ring-1 ring-[#0A0A0A]' : 'hover:bg-[#F8F8F7]'
                  }`}
                >
                  <span className="text-xs font-semibold text-neutral-600 w-11 shrink-0 text-left">{d.label}</span>
                  <div className="flex-1 bg-[#F8F8F7] border border-neutral-200/70 rounded-full h-6 overflow-hidden">
                    <div
                      className="h-full rounded-full flex items-center pl-2.5 transition-all duration-700"
                      style={{
                        width: `${maxDist ? (d.count / maxDist) * 100 : 0}%`,
                        minWidth: d.count > 0 ? '2rem' : 0,
                        backgroundColor: d.color,
                      }}
                    >
                      {d.count > 0 && (
                        <span className="text-xs font-bold" style={{ color: d.textColor }}>
                          {d.count}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-neutral-500 w-10 text-right">
                    {isSelected ? `${pct}%` : d.count}
                  </span>
                </button>
              );
            })}
          </div>
          {selectedDist && (
            <div className="mt-4 px-3 py-2 rounded-xl bg-[#D9F99D] text-[#0A0A0A] text-xs font-semibold flex items-center justify-between">
              <span>Rentang nilai {selectedDist}</span>
              <button
                type="button"
                onClick={() => navigate('/guru/nilai')}
                className="underline cursor-pointer"
              >
                Lihat rekap nilai
              </button>
            </div>
          )}
        </div>

        {/* Aktivitas Terbaru */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-[#0A0A0A]">Aktivitas Terbaru</h3>
            <button
              type="button"
              onClick={() => navigate('/guru/kuis')}
              className="text-xs font-semibold text-[#0A0A0A] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Kelola Kuis <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="space-y-3">
            {recentKuis.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => navigate('/guru/kuis')}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#F8F8F7] hover:bg-[#D9F99D]/45 border border-transparent hover:border-[#0A0A0A]/15 transition text-left cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-[#0A0A0A] text-[#D9F99D] flex items-center justify-center shrink-0">
                  <ClipboardList size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[#0A0A0A] truncate">{k.judul}</p>
                  <p className="text-xs text-neutral-500">{k.durasiMenit} menit · {k.soal?.length ?? 0} soal</p>
                </div>
                <Badge status="aktif" />
              </button>
            ))}
            {recentKuis.length === 0 && (
              <p className="text-sm text-neutral-400 text-center py-4">Belum ada kuis</p>
            )}
          </div>
        </div>
      </div>

      {/* Row 3 - Tugas Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-[#0A0A0A]">Tugas Terkini</h3>
          <button
            type="button"
            onClick={() => navigate('/guru/tugas')}
            className="text-xs font-semibold text-[#0A0A0A] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Semua Tugas <ArrowUpRight size={13} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recentTugas.map((t) => {
            const remaining = timeRemaining(t.deadline);
            const passed = remaining === 'Sudah lewat';
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate('/guru/tugas')}
                className="card-sm flex flex-col gap-3 text-left hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-2xl bg-[#D9F99D] flex items-center justify-center">
                  <FileText size={18} className="text-[#0A0A0A]" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-[#0A0A0A] leading-snug">{t.judul}</p>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{t.deskripsi}</p>
                </div>
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1 text-xs text-neutral-500">
                    <Clock size={12} />
                    <span className={passed ? 'text-[#0A0A0A] font-semibold' : ''}>{remaining ?? formatDate(t.deadline)}</span>
                  </div>
                  <Badge status={passed ? 'terlambat' : 'aktif'} />
                </div>
              </button>
            );
          })}
          {recentTugas.length === 0 && (
            <div className="col-span-4 text-center py-8 text-neutral-400 text-sm">Belum ada tugas dibuat</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
