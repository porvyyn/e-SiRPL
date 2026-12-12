import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import {
  BarChart2,
  Users,
  Star,
  TrendingUp,
  Search,
  ArrowUpDown,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import MetricCard from '../../components/ui/MetricCard';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

export default function GuruNilai() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [siswaList, setSiswaList] = useState([]);
  const [nilaiMap, setNilaiMap] = useState({});
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q) setSearch(q);
  }, [searchParams]);
  const [statusFilter, setStatusFilter] = useState('SEMUA');
  const [sortBy, setSortBy] = useState('nama');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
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

  const getAvgs = (uid) => {
    const data = nilaiMap[uid] ?? { kuisNilai: [], tugasNilai: [] };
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
    return { avgKuis, avgTugas, avgFinal, data };
  };

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortAsc((v) => !v);
    } else {
      setSortBy(col);
      setSortAsc(col === 'nama');
    }
  };

  const filtered = siswaList
    .filter((s) => {
      const matchSearch =
        s.nama?.toLowerCase().includes(search.toLowerCase()) ||
        s.nomorInduk?.includes(search);
      if (!matchSearch) return false;
      const { avgFinal } = getAvgs(s.uid);
      if (statusFilter === 'LULUS') return avgFinal != null && avgFinal >= 75;
      if (statusFilter === 'BELUM_LULUS') return avgFinal != null && avgFinal < 75;
      return true;
    })
    .sort((a, b) => {
      const avA = getAvgs(a.uid);
      const avB = getAvgs(b.uid);
      let cmp = 0;
      if (sortBy === 'nama') {
        cmp = (a.nama ?? '').localeCompare(b.nama ?? '');
      } else if (sortBy === 'kuis') {
        cmp = (avA.avgKuis ?? -1) - (avB.avgKuis ?? -1);
      } else if (sortBy === 'tugas') {
        cmp = (avA.avgTugas ?? -1) - (avB.avgTugas ?? -1);
      } else {
        cmp = (avA.avgFinal ?? -1) - (avB.avgFinal ?? -1);
      }
      return sortAsc ? cmp : -cmp;
    });

  if (loading) return <AppLayout title="Rekap Nilai"><LoadingSpinner /></AppLayout>;

  return (
    <AppLayout title="Rekap Nilai Siswa">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Total Penilaian"
          value={stats.total}
          icon={Star}
          variant="primary"
          onClick={() => setStatusFilter('SEMUA')}
        />
        <MetricCard
          title="Rata-rata Nilai"
          value={stats.avg || '-'}
          icon={TrendingUp}
          variant="green"
          onClick={() => handleSort('akhir')}
        />
        <MetricCard
          title="Nilai ≥ 75 (Lulus)"
          value={stats.lulus}
          icon={BarChart2}
          variant="alt"
          onClick={() => setStatusFilter((f) => (f === 'LULUS' ? 'SEMUA' : 'LULUS'))}
        />
        <MetricCard
          title="Belum Dinilai"
          value={stats.belumDinilai}
          icon={Users}
          variant="orange"
          onClick={() => setStatusFilter((f) => (f === 'BELUM_LULUS' ? 'SEMUA' : 'BELUM_LULUS'))}
        />
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 bg-white border border-neutral-200 focus-within:border-[#0A0A0A] rounded-full px-4 py-2.5 flex-1 max-w-sm shadow-2xs transition">
          <Search size={15} className="text-neutral-400 shrink-0" />
          <input
            type="text"
            placeholder="Cari siswa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm text-[#0A0A0A] placeholder-neutral-400 outline-none flex-1"
          />
        </div>

        <div className="flex items-center gap-2">
          {[
            { key: 'SEMUA', label: 'Semua' },
            { key: 'LULUS', label: 'Lulus (≥ 75)' },
            { key: 'BELUM_LULUS', label: 'Perlu Bimbingan' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#0A0A0A] text-[#D9F99D]'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-[#D9F99D]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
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
              <tr className="text-left border-b border-neutral-200">
                <th className="pb-3 font-semibold text-neutral-500">
                  <button type="button" onClick={() => handleSort('nama')} className="inline-flex items-center gap-1 hover:text-[#0A0A0A] cursor-pointer">
                    Nama Siswa <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="pb-3 font-semibold text-neutral-500">NIS</th>
                <th className="pb-3 font-semibold text-neutral-500 text-center">
                  <button type="button" onClick={() => handleSort('kuis')} className="inline-flex items-center gap-1 hover:text-[#0A0A0A] cursor-pointer">
                    Rata-rata Kuis <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="pb-3 font-semibold text-neutral-500 text-center">
                  <button type="button" onClick={() => handleSort('tugas')} className="inline-flex items-center gap-1 hover:text-[#0A0A0A] cursor-pointer">
                    Rata-rata Tugas <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="pb-3 font-semibold text-neutral-500 text-center">
                  <button type="button" onClick={() => handleSort('akhir')} className="inline-flex items-center gap-1 hover:text-[#0A0A0A] cursor-pointer">
                    Rata-rata Akhir <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="pb-3 font-semibold text-neutral-500 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const { avgKuis, avgTugas, avgFinal, data } = getAvgs(s.uid);

                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedSiswa({ ...s, avgKuis, avgTugas, avgFinal, data })}
                    className="border-b border-neutral-100 hover:bg-[#F8F8F7] transition-colors cursor-pointer"
                  >
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#0A0A0A] flex items-center justify-center text-[#D9F99D] text-xs font-bold shrink-0">
                          {s.nama?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-[#0A0A0A]">{s.nama}</span>
                      </div>
                    </td>
                    <td className="py-3 text-neutral-500">{s.nomorInduk ?? '-'}</td>
                    <td className="py-3 text-center">
                      {avgKuis != null ? (
                        <span className="font-bold text-[#0A0A0A]">{avgKuis}</span>
                      ) : <span className="text-neutral-300">-</span>}
                    </td>
                    <td className="py-3 text-center">
                      {avgTugas != null ? (
                        <span className="font-bold text-[#0A0A0A]">{avgTugas}</span>
                      ) : <span className="text-neutral-300">-</span>}
                    </td>
                    <td className="py-3 text-center">
                      {avgFinal != null ? (
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-sm ${
                            avgFinal >= 75
                              ? 'bg-[#D9F99D] text-[#0A0A0A]'
                              : 'bg-[#0A0A0A] text-[#F8F8F7]'
                          }`}
                        >
                          {avgFinal}
                        </span>
                      ) : <span className="text-neutral-300">-</span>}
                    </td>
                    <td className="py-3 text-center">
                      {avgFinal != null ? (
                        <Badge status={avgFinal >= 75 ? 'dinilai' : 'terlambat'} />
                      ) : <span className="text-xs text-neutral-400">Belum ada</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Nilai Siswa Modal */}
      <Modal
        open={!!selectedSiswa}
        onClose={() => setSelectedSiswa(null)}
        title={`Rincian Nilai: ${selectedSiswa?.nama ?? ''}`}
      >
        {selectedSiswa && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#0A0A0A] text-[#F8F8F7] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-neutral-400">NIS: {selectedSiswa.nomorInduk ?? '-'}</p>
                <p className="text-sm font-bold mt-0.5">Rata-rata Akhir</p>
              </div>
              <span className="px-4 py-1.5 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-xl font-extrabold">
                {selectedSiswa.avgFinal ?? '-'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white border border-neutral-200 p-3.5">
                <p className="text-xs text-neutral-500 font-semibold">Nilai Kuis ({selectedSiswa.data.kuisNilai.length})</p>
                <p className="text-lg font-bold text-[#0A0A0A] mt-1">
                  {selectedSiswa.data.kuisNilai.length ? selectedSiswa.data.kuisNilai.join(', ') : 'Belum ada'}
                </p>
              </div>
              <div className="rounded-xl bg-white border border-neutral-200 p-3.5">
                <p className="text-xs text-neutral-500 font-semibold">Nilai Tugas ({selectedSiswa.data.tugasNilai.length})</p>
                <p className="text-lg font-bold text-[#0A0A0A] mt-1">
                  {selectedSiswa.data.tugasNilai.length ? selectedSiswa.data.tugasNilai.join(', ') : 'Belum ada'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
