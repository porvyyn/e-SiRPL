import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';
import {
  Star,
  ClipboardList,
  FileText,
  TrendingUp,
  Award,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import MetricCard from '../../components/ui/MetricCard';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/dateUtils';

export default function SiswaNilai() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [kuisNilai, setKuisNilai] = useState([]);
  const [tugasNilai, setTugasNilai] = useState([]);
  const [stats, setStats] = useState({ avgKuis: null, avgTugas: null, avgFinal: null, totalDinilai: 0 });

  useEffect(() => {
    if (currentUser) fetchData();
  }, [currentUser]);

  async function fetchData() {
    setLoading(true);
    try {
      const [jawabanSnap, pengumpulanSnap, kuisSnap, tugasSnap] = await Promise.all([
        getDocs(query(collection(db, 'jawaban_kuis'), where('siswaId', '==', currentUser.uid))),
        getDocs(query(collection(db, 'pengumpulan_tugas'), where('siswaId', '==', currentUser.uid))),
        getDocs(collection(db, 'kuis')),
        getDocs(collection(db, 'tugas')),
      ]);

      const kuisMap = {};
      kuisSnap.docs.forEach((d) => { kuisMap[d.id] = d.data(); });

      const tugasMap = {};
      tugasSnap.docs.forEach((d) => { tugasMap[d.id] = d.data(); });

      const kuisList = jawabanSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        kuisJudul: kuisMap[d.data().kuisId]?.judul ?? 'Kuis',
      }));

      const tugasList = pengumpulanSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        tugasJudul: tugasMap[d.data().tugasId]?.judul ?? 'Tugas',
      }));

      setKuisNilai(kuisList);
      setTugasNilai(tugasList);

      const avgKuis = kuisList.filter((k) => k.nilai != null).length
        ? Math.round(
            kuisList.filter((k) => k.nilai != null).reduce((a, b) => a + b.nilai, 0) /
              kuisList.filter((k) => k.nilai != null).length
          )
        : null;

      const avgTugas = tugasList.filter((t) => t.nilai != null).length
        ? Math.round(
            tugasList.filter((t) => t.nilai != null).reduce((a, b) => a + b.nilai, 0) /
              tugasList.filter((t) => t.nilai != null).length
          )
        : null;

      const allNilai = [
        ...kuisList.filter((k) => k.nilai != null).map((k) => k.nilai),
        ...tugasList.filter((t) => t.nilai != null).map((t) => t.nilai),
      ];
      const avgFinal = allNilai.length
        ? Math.round(allNilai.reduce((a, b) => a + b, 0) / allNilai.length)
        : null;

      setStats({ avgKuis, avgTugas, avgFinal, totalDinilai: allNilai.length });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <AppLayout title="Nilai & Progres"><LoadingSpinner /></AppLayout>;

  return (
    <AppLayout title="Nilai & Progres Belajar">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Rata-rata Kuis"
          value={stats.avgKuis ?? '-'}
          icon={ClipboardList}
          variant="primary"
        />
        <MetricCard
          title="Rata-rata Tugas"
          value={stats.avgTugas ?? '-'}
          icon={FileText}
          variant="alt"
        />
        <MetricCard
          title="Rata-rata Akhir"
          value={stats.avgFinal ?? '-'}
          icon={Star}
          variant={stats.avgFinal >= 75 ? 'green' : 'orange'}
        />
        <MetricCard
          title="Total Dinilai"
          value={stats.totalDinilai}
          icon={Award}
          variant="green"
        />
      </div>

      {/* Progress visualization */}
      {stats.avgFinal != null && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-[#1e1b4b]">Progres Nilai Akhir</h3>
              <p className="text-sm text-gray-400">
                {stats.avgFinal >= 75 ? '🎉 Selamat! Nilaimu sudah lulus.' : 'Terus semangat belajar ya!'}
              </p>
            </div>
            <span
              className={`text-3xl font-bold ${
                stats.avgFinal >= 75 ? 'text-green-500' : 'text-amber-500'
              }`}
            >
              {stats.avgFinal}
            </span>
          </div>
          <ProgressBar value={stats.avgFinal} showLabel={false} height={12} />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>0</span>
            <span className="text-[#6D5DF6]">KKM: 75</span>
            <span>100</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Nilai Kuis */}
        <div className="card">
          <h3 className="font-bold text-[#1e1b4b] mb-4">Nilai Kuis</h3>
          {kuisNilai.length === 0 ? (
            <EmptyState title="Belum ada kuis" subtitle="Kerjakan kuis untuk mendapat nilai" icon={ClipboardList} />
          ) : (
            <div className="space-y-3">
              {kuisNilai.map((k) => (
                <div key={k.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] flex items-center justify-center shrink-0">
                    <ClipboardList size={16} className="text-[#6D5DF6]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-[#1e1b4b] truncate">{k.kuisJudul}</p>
                    {k.feedback && (
                      <p className="text-xs text-gray-400 italic truncate">"{k.feedback}"</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    {k.nilai != null ? (
                      <span
                        className={`text-lg font-bold ${
                          k.nilai >= 75 ? 'text-green-600' : k.nilai >= 60 ? 'text-amber-500' : 'text-red-500'
                        }`}
                      >
                        {k.nilai}
                      </span>
                    ) : (
                      <Badge status={k.status} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nilai Tugas */}
        <div className="card">
          <h3 className="font-bold text-[#1e1b4b] mb-4">Nilai Tugas</h3>
          {tugasNilai.length === 0 ? (
            <EmptyState title="Belum ada tugas" subtitle="Kumpulkan tugas untuk mendapat nilai" icon={FileText} />
          ) : (
            <div className="space-y-3">
              {tugasNilai.map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                    <FileText size={16} className="text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-[#1e1b4b] truncate">{t.tugasJudul}</p>
                    {t.feedback && (
                      <p className="text-xs text-gray-400 italic truncate">"{t.feedback}"</p>
                    )}
                    <p className="text-xs text-gray-300">{formatDate(t.submittedAt)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    {t.nilai != null ? (
                      <span
                        className={`text-lg font-bold ${
                          t.nilai >= 75 ? 'text-green-600' : t.nilai >= 60 ? 'text-amber-500' : 'text-red-500'
                        }`}
                      >
                        {t.nilai}
                      </span>
                    ) : (
                      <Badge status={t.status} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
