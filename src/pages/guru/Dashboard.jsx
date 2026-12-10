import { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
} from 'firebase/firestore';
import {
  Users,
  BookOpen,
  ClipboardList,
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import MetricCard from '../../components/ui/MetricCard';
import ProgressBar from '../../components/ui/ProgressBar';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, timeRemaining } from '../../utils/dateUtils';

export default function GuruDashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalSiswa: 0,
    materiAktif: 0,
    perluDikoreksi: 0,
    totalKuisTugas: 0,
  });
  const [recentTugas, setRecentTugas] = useState([]);
  const [recentKuis, setRecentKuis] = useState([]);
  const [nilaiStats, setNilaiStats] = useState({ avg: 0, distribution: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    fetchDashboardData();
  }, [currentUser]);

  async function fetchDashboardData() {
    try {
      setLoading(true);

      // Fetch counts in parallel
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

      // Recent tugas
      const recentTugasDocs = tugasSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 4);
      setRecentTugas(recentTugasDocs);

      // Recent kuis
      const recentKuisDocs = kuisSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 3);
      setRecentKuis(recentKuisDocs);

      // Nilai distribution from jawaban_kuis
      const dinilaiSnap = await getDocs(
        query(collection(db, 'jawaban_kuis'), where('status', '==', 'dinilai'))
      );
      const nilaiList = dinilaiSnap.docs.map((d) => d.data().nilai ?? 0);
      const avg = nilaiList.length
        ? Math.round(nilaiList.reduce((a, b) => a + b, 0) / nilaiList.length)
        : 0;

      const dist = [
        { label: '< 60', count: nilaiList.filter((n) => n < 60).length, color: '#FCA5A5' },
        { label: '60–74', count: nilaiList.filter((n) => n >= 60 && n < 75).length, color: '#FCD34D' },
        { label: '75–84', count: nilaiList.filter((n) => n >= 75 && n < 85).length, color: '#86EFAC' },
        { label: '≥ 85', count: nilaiList.filter((n) => n >= 85).length, color: '#6D5DF6' },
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
        />
        <MetricCard
          title="Materi Aktif"
          value={stats.materiAktif}
          icon={BookOpen}
          variant="alt"
          subtitle="Sudah dibuat"
        />
        <MetricCard
          title="Perlu Dikoreksi"
          value={stats.perluDikoreksi}
          icon={AlertTriangle}
          variant="orange"
          subtitle="Jawaban masuk"
        />
        <MetricCard
          title="Kuis & Tugas"
          value={stats.totalKuisTugas}
          icon={ClipboardList}
          variant="green"
          subtitle="Total dibuat"
        />
      </div>

      {/* Row 2 - Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Distribusi Nilai */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-[#1e1b4b]">Distribusi Nilai Kuis</h3>
              <p className="text-sm text-gray-400">Total {nilaiStats.total ?? 0} jawaban dinilai</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#6D5DF6]">{nilaiStats.avg}</p>
              <p className="text-xs text-gray-400">Rata-rata</p>
            </div>
          </div>

          <div className="space-y-3">
            {nilaiStats.distribution.map((d) => (
              <div key={d.label} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-10 shrink-0">{d.label}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                  <div
                    className="h-full rounded-full flex items-center pl-2 transition-all duration-700"
                    style={{
                      width: `${maxDist ? (d.count / maxDist) * 100 : 0}%`,
                      minWidth: d.count > 0 ? '2rem' : 0,
                      backgroundColor: d.color,
                    }}
                  >
                    {d.count > 0 && (
                      <span className="text-xs font-bold text-white">{d.count}</span>
                    )}
                  </div>
                </div>
                <span className="text-xs text-gray-400 w-6 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Pengumpulan */}
        <div className="card">
          <h3 className="font-bold text-[#1e1b4b] mb-5">Aktivitas Terbaru</h3>
          <div className="space-y-3">
            {recentKuis.map((k) => (
              <div key={k.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F3FF]">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] flex items-center justify-center shrink-0">
                  <ClipboardList size={16} className="text-[#6D5DF6]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-[#1e1b4b] truncate">{k.judul}</p>
                  <p className="text-xs text-gray-400">{k.durasiMenit} menit · {k.soal?.length ?? 0} soal</p>
                </div>
                <Badge status="aktif" />
              </div>
            ))}
            {recentKuis.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Belum ada kuis</p>
            )}
          </div>
        </div>
      </div>

      {/* Row 3 - Tugas Cards */}
      <div>
        <h3 className="font-bold text-[#1e1b4b] mb-4">Tugas Terkini</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recentTugas.map((t) => {
            const remaining = timeRemaining(t.deadline);
            const passed = remaining === 'Sudah lewat';
            return (
              <div key={t.id} className="card-sm flex flex-col gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] flex items-center justify-center">
                  <FileText size={18} className="text-[#6D5DF6]" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-[#1e1b4b] leading-snug">{t.judul}</p>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{t.deskripsi}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={12} />
                    <span className={passed ? 'text-red-500' : ''}>{remaining ?? formatDate(t.deadline)}</span>
                  </div>
                  <Badge status={passed ? 'terlambat' : 'aktif'} />
                </div>
              </div>
            );
          })}
          {recentTugas.length === 0 && (
            <div className="col-span-4 text-center py-8 text-gray-400 text-sm">Belum ada tugas dibuat</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
