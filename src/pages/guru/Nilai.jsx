import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';
import {
  BarChart2,
  Users,
  Star,
  TrendingUp,
  Search,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import MetricCard from '../../components/ui/MetricCard';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils/dateUtils';

export default function GuruNilai() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [siswaList, setSiswaList] = useState([]);
  const [nilaiMap, setNilaiMap] = useState({});
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ total: 0, avg: 0, lulus: 0, belumDinilai: 0 });

  useEffect(() => {
    if (currentUser) fetchData();
  }, [currentUser]);

  async function fetchData() {
    setLoading(true);
    try {
      const [siswaSnap, jawabanSnap, pengumpulanSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), where('role', '==', 'siswa'))),
        getDocs(collection(db, 'jawaban_kuis')),
        getDocs(collection(db, 'pengumpulan_tugas')),
      ]);

      const siswa = siswaSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setSiswaList(siswa);

      // Build nilai map per siswa
      const map = {};
      siswa.forEach((s) => {
        map[s.uid] = { kuisNilai: [], tugasNilai: [] };
      });

      jawabanSnap.docs.forEach((d) => {
        const data = d.data();
        if (data.status === 'dinilai' && map[data.siswaId]) {
          map[data.siswaId].kuisNilai.push(data.nilai);
        }
      });

      pengumpulanSnap.docs.forEach((d) => {
        const data = d.data();
        if (data.status === 'dinilai' && map[data.siswaId]) {
          map[data.siswaId].tugasNilai.push(data.nilai);
        }
      });

      setNilaiMap(map);

      // Calculate stats
      const allNilai = [];
      Object.values(map).forEach(({ kuisNilai, tugasNilai }) => {
        allNilai.push(...kuisNilai, ...tugasNilai);
      });
      const avg = allNilai.length
        ? Math.round(allNilai.reduce((a, b) => a + b, 0) / allNilai.length)
        : 0;
      const lulus = allNilai.filter((n) => n >= 75).length;

      const belumDinilai =
        jawabanSnap.docs.filter((d) => d.data().status === 'menunggu_koreksi').length +
        pengumpulanSnap.docs.filter((d) => d.data().status === 'dikumpulkan').length;

      setStats({ total: allNilai.length, avg, lulus, belumDinilai });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = siswaList.filter(
    (s) =>
      s.nama?.toLowerCase().includes(search.toLowerCase()) ||
      s.nomorInduk?.includes(search)
  );

  if (loading) return <AppLayout title="Rekap Nilai"><LoadingSpinner /></AppLayout>;

  return (
    <AppLayout title="Rekap Nilai Siswa">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard title="Total Penilaian" value={stats.total} icon={Star} variant="primary" />
        <MetricCard title="Rata-rata Nilai" value={stats.avg || '-'} icon={TrendingUp} variant="green" />
        <MetricCard title="Nilai ≥ 75 (Lulus)" value={stats.lulus} icon={BarChart2} variant="alt" />
        <MetricCard title="Belum Dinilai" value={stats.belumDinilai} icon={Users} variant="orange" />
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2.5 flex-1 max-w-sm shadow-sm">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Cari siswa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none flex-1"
          />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState title="Belum ada siswa terdaftar" icon={Users} />
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-gray-100">
                <th className="pb-3 font-semibold text-gray-500">Nama Siswa</th>
                <th className="pb-3 font-semibold text-gray-500">NIS</th>
                <th className="pb-3 font-semibold text-gray-500 text-center">Rata-rata Kuis</th>
                <th className="pb-3 font-semibold text-gray-500 text-center">Rata-rata Tugas</th>
                <th className="pb-3 font-semibold text-gray-500 text-center">Rata-rata Akhir</th>
                <th className="pb-3 font-semibold text-gray-500 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const data = nilaiMap[s.uid] ?? { kuisNilai: [], tugasNilai: [] };
                const avgKuis = data.kuisNilai.length
                  ? Math.round(data.kuisNilai.reduce((a, b) => a + b, 0) / data.kuisNilai.length)
                  : null;
                const avgTugas = data.tugasNilai.length
                  ? Math.round(data.tugasNilai.reduce((a, b) => a + b, 0) / data.tugasNilai.length)
                  : null;
                const all = [...data.kuisNilai, ...data.tugasNilai];
                const avgFinal = all.length
                  ? Math.round(all.reduce((a, b) => a + b, 0) / all.length)
                  : null;

                return (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6D5DF6] to-[#A78BFA] flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {s.nama?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-[#1e1b4b]">{s.nama}</span>
                      </div>
                    </td>
                    <td className="py-3 text-gray-500">{s.nomorInduk ?? '-'}</td>
                    <td className="py-3 text-center">
                      {avgKuis != null ? (
                        <span className={`font-bold ${avgKuis >= 75 ? 'text-green-600' : 'text-amber-500'}`}>
                          {avgKuis}
                        </span>
                      ) : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="py-3 text-center">
                      {avgTugas != null ? (
                        <span className={`font-bold ${avgTugas >= 75 ? 'text-green-600' : 'text-amber-500'}`}>
                          {avgTugas}
                        </span>
                      ) : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="py-3 text-center">
                      {avgFinal != null ? (
                        <span className={`font-bold text-base ${avgFinal >= 75 ? 'text-[#6D5DF6]' : 'text-red-500'}`}>
                          {avgFinal}
                        </span>
                      ) : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="py-3 text-center">
                      {avgFinal != null ? (
                        <Badge status={avgFinal >= 75 ? 'dinilai' : 'terlambat'} />
                      ) : <span className="text-xs text-gray-300">Belum ada</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
