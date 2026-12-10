import { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import {
  BookOpen,
  FileText,
  ClipboardList,
  Star,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import MetricCard from '../../components/ui/MetricCard';
import ProgressBar from '../../components/ui/ProgressBar';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, timeRemaining } from '../../utils/dateUtils';

export default function SiswaDashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    materiSelesai: 0,
    tugasTerkumpul: 0,
    rataRataNilai: 0,
    kuisSelesai: 0,
  });
  const [recentTugas, setRecentTugas] = useState([]);
  const [recentMateri, setRecentMateri] = useState([]);
  const [nilaiList, setNilaiList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    fetchData();
  }, [currentUser]);

  async function fetchData() {
    try {
      setLoading(true);

      const [progresDocs, pengumpulanDocs, jawabanDocs, materiDocs, tugasDocs] =
        await Promise.all([
          getDocs(query(collection(db, 'progres_materi'), where('siswaId', '==', currentUser.uid))),
          getDocs(query(collection(db, 'pengumpulan_tugas'), where('siswaId', '==', currentUser.uid))),
          getDocs(query(collection(db, 'jawaban_kuis'), where('siswaId', '==', currentUser.uid))),
          getDocs(collection(db, 'materi')),
          getDocs(collection(db, 'tugas')),
        ]);

      const progresSelesai = progresDocs.docs.filter((d) => d.data().selesai).length;
      const terkumpul = pengumpulanDocs.size;
      const kuisSelesai = jawabanDocs.size;

      // Calculate average nilai
      const allNilai = [
        ...pengumpulanDocs.docs.map((d) => d.data()).filter((d) => d.nilai != null).map((d) => d.nilai),
        ...jawabanDocs.docs.map((d) => d.data()).filter((d) => d.nilai != null).map((d) => d.nilai),
      ];
      const avg = allNilai.length
        ? Math.round(allNilai.reduce((a, b) => a + b, 0) / allNilai.length)
        : 0;

      setStats({
        materiSelesai: progresSelesai,
        tugasTerkumpul: terkumpul,
        rataRataNilai: avg,
        kuisSelesai,
      });

      // Recent tugas (last 4)
      const tugasList = tugasDocs.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 4);
      setRecentTugas(tugasList);

      // Recent materi
      const materiList = materiDocs.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 3);
      setRecentMateri(materiList);

      // Build nilai list
      const nilaiData = [
        ...pengumpulanDocs.docs
          .map((d) => ({ ...d.data(), type: 'tugas' }))
          .filter((d) => d.nilai != null),
        ...jawabanDocs.docs
          .map((d) => ({ ...d.data(), type: 'kuis' }))
          .filter((d) => d.nilai != null),
      ].slice(0, 5);
      setNilaiList(nilaiData);
    } catch (err) {
      console.error('Siswa dashboard error:', err);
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

  return (
    <AppLayout title="Dashboard">
      {/* Row 1 - Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Materi Selesai"
          value={stats.materiSelesai}
          icon={BookOpen}
          variant="primary"
          subtitle="Sudah dipelajari"
        />
        <MetricCard
          title="Tugas Terkumpul"
          value={stats.tugasTerkumpul}
          icon={FileText}
          variant="green"
          subtitle="Sudah dikumpul"
        />
        <MetricCard
          title="Rata-rata Nilai"
          value={stats.rataRataNilai || '-'}
          icon={Star}
          variant="orange"
          subtitle="Dari semua nilai"
        />
        <MetricCard
          title="Kuis Selesai"
          value={stats.kuisSelesai}
          icon={ClipboardList}
          variant="alt"
          subtitle="Sudah dikerjakan"
        />
      </div>

      {/* Row 2 - Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Nilai Terbaru */}
        <div className="card">
          <h3 className="font-bold text-[#1e1b4b] mb-5">Nilai Terbaru</h3>
          {nilaiList.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Belum ada nilai masuk</p>
          ) : (
            <div className="space-y-3">
              {nilaiList.map((n, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      n.type === 'kuis' ? 'bg-purple-100' : 'bg-green-100'
                    }`}
                  >
                    {n.type === 'kuis' ? (
                      <ClipboardList size={16} className="text-[#6D5DF6]" />
                    ) : (
                      <FileText size={16} className="text-green-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1e1b4b] truncate">
                      {n.type === 'kuis' ? 'Kuis' : 'Tugas'}
                    </p>
                    <p className="text-xs text-gray-400">{n.type === 'kuis' ? 'Dinilai guru' : 'Dikumpulkan'}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-lg font-bold ${
                        n.nilai >= 75 ? 'text-[#6D5DF6]' : n.nilai >= 60 ? 'text-amber-500' : 'text-red-500'
                      }`}
                    >
                      {n.nilai}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress Materi */}
        <div className="card">
          <h3 className="font-bold text-[#1e1b4b] mb-5">Materi Terbaru</h3>
          <div className="space-y-3">
            {recentMateri.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-3 bg-[#F5F3FF] rounded-xl">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] flex items-center justify-center shrink-0">
                  <BookOpen size={16} className="text-[#6D5DF6]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-[#1e1b4b] truncate">{m.judul}</p>
                  <p className="text-xs text-gray-400">{m.kategori}</p>
                </div>
                <Badge status="aktif" />
              </div>
            ))}
            {recentMateri.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Belum ada materi</p>
            )}
          </div>
        </div>
      </div>

      {/* Row 3 - Deadline Tugas */}
      <div>
        <h3 className="font-bold text-[#1e1b4b] mb-4">Tugas & Deadline</h3>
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
                <ProgressBar value={0} showLabel={false} />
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
            <div className="col-span-4 text-center py-8 text-gray-400 text-sm">Belum ada tugas</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
