import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  Sparkles,
  ArrowRight,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, timeRemaining } from '../../utils/dateUtils';

const HARI_MINGGU = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];

export default function SiswaDashboard() {
  const { currentUser, userProfile } = useAuth();
  const [stats, setStats] = useState({
    materiSelesai: 0,
    tugasTerkumpul: 0,
    rataRataNilai: 0,
    kuisSelesai: 0,
  });
  const [recentTugas, setRecentTugas] = useState([]);
  const [recentMateri, setRecentMateri] = useState([]);
  const [recentKuis, setRecentKuis] = useState([]);
  const [nilaiList, setNilaiList] = useState([]);
  const [progresMap, setProgresMap] = useState({});
  const [selectedDay, setSelectedDay] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    fetchData();
  }, [currentUser]);

  async function fetchData() {
    try {
      setLoading(true);

      const [
        progresDocs,
        pengumpulanDocs,
        jawabanDocs,
        materiDocs,
        tugasDocs,
        kuisDocs,
      ] = await Promise.all([
        getDocs(
          query(collection(db, 'progres_materi'), where('siswaId', '==', currentUser.uid))
        ),
        getDocs(
          query(collection(db, 'pengumpulan_tugas'), where('siswaId', '==', currentUser.uid))
        ),
        getDocs(
          query(collection(db, 'jawaban_kuis'), where('siswaId', '==', currentUser.uid))
        ),
        getDocs(collection(db, 'materi')),
        getDocs(collection(db, 'tugas')),
        getDocs(collection(db, 'kuis')),
      ]);

      const nextProgresMap = {};
      progresDocs.docs.forEach((d) => {
        const data = d.data();
        if (data.materiId) {
          nextProgresMap[data.materiId] = data.progres ?? (data.selesai ? 100 : 35);
        }
      });
      setProgresMap(nextProgresMap);

      const progresSelesai = progresDocs.docs.filter((d) => d.data().selesai).length;
      const terkumpul = pengumpulanDocs.size;
      const kuisSelesai = jawabanDocs.size;

      const allNilai = [
        ...pengumpulanDocs.docs
          .map((d) => d.data())
          .filter((d) => d.nilai != null)
          .map((d) => d.nilai),
        ...jawabanDocs.docs
          .map((d) => d.data())
          .filter((d) => d.nilai != null)
          .map((d) => d.nilai),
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

      const tugasList = tugasDocs.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 4);
      setRecentTugas(tugasList);

      const materiList = materiDocs.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 3);
      setRecentMateri(materiList);

      const kuisList = kuisDocs.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0))
        .slice(0, 3);
      setRecentKuis(kuisList);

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

  const namaSiswa =
    userProfile?.nama || currentUser?.displayName || 'Siswa';
  const kelasLabel = userProfile?.kelas || 'XI RPL 1';
  const tanggalHariIni = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
    .format(new Date())
    .toUpperCase();

  const totalAktivitas = Math.max(
    stats.materiSelesai + stats.tugasTerkumpul + stats.kuisSelesai,
    1
  );
  const aktivitasSelesai =
    stats.materiSelesai + stats.tugasTerkumpul + stats.kuisSelesai;
  const persenSemester = Math.min(
    Math.round((aktivitasSelesai / Math.max(totalAktivitas + 6, 10)) * 100),
    100
  );

  const statCards = [
    {
      label: 'MATERI SELESAI',
      value: stats.materiSelesai,
      subtitle: 'Sudah dipelajari',
      icon: BookOpen,
      dark: true,
      to: '/siswa/materi',
    },
    {
      label: 'TUGAS TERKUMPUL',
      value: stats.tugasTerkumpul,
      subtitle: 'Sudah dikumpul',
      icon: FileText,
      dark: false,
      to: '/siswa/tugas',
    },
    {
      label: 'KUIS SELESAI',
      value: stats.kuisSelesai,
      subtitle: 'Sudah dikerjakan',
      icon: ClipboardList,
      dark: false,
      to: '/siswa/kuis',
    },
    {
      label: 'RATA-RATA NILAI',
      value: stats.rataRataNilai || '-',
      subtitle: 'Dari semua nilai',
      icon: Star,
      dark: false,
      to: '/siswa/nilai',
    },
  ];

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6 font-sans text-[#0A0A0A]">
        {/* Header Ruang Belajar */}
        <div className="rounded-[26px] bg-[#0A0A0A] text-white p-6 sm:p-8 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full opacity-20 blur-3xl"
            style={{ background: '#D9F99D' }}
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 font-medium">
                  <Sparkles size={13} className="text-[#D9F99D]" />
                  RUANG BELAJAR · e-SiRPL
                </span>
                <span className="text-neutral-400 font-semibold tracking-wider">
                  {tanggalHariIni}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Selamat datang, {namaSiswa}.
              </h2>
              <p className="text-sm text-neutral-300 mt-1">
                Pantau kegiatan belajar dan selesaikan targetmu hari ini.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <span className="px-3.5 py-1.5 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-xs font-bold">
                {kelasLabel}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Kartu Statistik Utama */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`rounded-[22px] p-5 border transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] block ${item.dark
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                  : 'bg-[#F8F8F7] text-[#0A0A0A] border-neutral-200/80 hover:border-[#0A0A0A]/30'
                  }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-[11px] font-bold tracking-wider ${item.dark ? 'text-neutral-300' : 'text-neutral-500'
                      }`}
                  >
                    {item.label}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.dark
                      ? 'bg-[#D9F99D] text-[#0A0A0A]'
                      : 'bg-white border border-neutral-200 text-[#0A0A0A]'
                      }`}
                  >
                    <Icon size={17} />
                  </div>
                </div>

                <p className="text-3xl font-bold tracking-tight">{item.value}</p>
                <p
                  className={`text-xs mt-1 ${item.dark ? 'text-neutral-400' : 'text-neutral-500'
                    }`}
                >
                  {item.subtitle}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Grid Utama: Ritme Belajarmu + Deadline Terdekat + Kuis Berikutnya */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Kolom Kiri (7 kolom): Ritme Belajarmu & Progres Semester */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-[24px] bg-[#F8F8F7] border border-neutral-200/80 p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                    AKTIVITAS MINGGUAN
                  </span>
                  <h3 className="text-lg font-bold text-[#0A0A0A] mt-0.5">
                    Ritme belajarmu
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-xs font-bold">
                  <TrendingUp size={13} />+12%
                </span>
              </div>

              {/* Strip Hari SEN - SAB */}
              <div className="grid grid-cols-6 gap-2 mb-4">
                {HARI_MINGGU.map((hari, idx) => {
                  const activeDay = idx < Math.min(aktivitasSelesai, 6);
                  const isSelected = selectedDay?.hari === hari;
                  return (
                    <button
                      key={hari}
                      type="button"
                      onClick={() =>
                        setSelectedDay(isSelected ? null : { hari, activeDay })
                      }
                      className={`rounded-2xl py-3 px-2 text-center border transition-all cursor-pointer active:scale-95 ${
                        isSelected
                          ? 'bg-[#D9F99D] text-[#0A0A0A] border-[#0A0A0A] ring-1 ring-[#0A0A0A]'
                          : activeDay
                            ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] hover:bg-neutral-800'
                            : 'bg-white text-neutral-500 border-neutral-200/80 hover:border-[#0A0A0A]/40'
                      }`}
                    >
                      <p className="text-[11px] font-bold tracking-wide">{hari}</p>
                      <div
                        className={`w-2 h-2 rounded-full mx-auto mt-2 ${
                          isSelected
                            ? 'bg-[#0A0A0A]'
                            : activeDay
                              ? 'bg-[#D9F99D]'
                              : 'bg-neutral-200'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {selectedDay && (
                <div className="mb-4 px-3.5 py-2 rounded-xl bg-[#D9F99D] text-[#0A0A0A] text-xs font-semibold flex items-center justify-between">
                  <span>
                    Hari {selectedDay.hari}:{' '}
                    {selectedDay.activeDay
                      ? 'Target belajar aktif tercapai'
                      : 'Belum ada aktivitas tercatat'}
                  </span>
                  <Link to="/siswa/materi" className="underline">
                    Buka materi
                  </Link>
                </div>
              )}

              {/* Ringkasan Progres Semester */}
              <div className="rounded-2xl bg-white border border-neutral-200/80 p-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-neutral-700">
                    Progres semester
                  </span>
                  <span className="font-bold text-[#0A0A0A]">
                    {aktivitasSelesai} AKTIVITAS · {persenSemester}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-neutral-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0A0A0A] transition-all duration-500"
                    style={{ width: `${persenSemester}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Nilai Terbaru */}
            <div className="rounded-[24px] bg-[#F8F8F7] border border-neutral-200/80 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#0A0A0A]">
                  Nilai Terbaru
                </h3>
                <Link
                  to="/siswa/nilai"
                  className="text-xs font-semibold text-[#0A0A0A] hover:underline inline-flex items-center gap-1"
                >
                  Lihat semua <ArrowRight size={13} />
                </Link>
              </div>

              {nilaiList.length === 0 ? (
                <p className="text-sm text-neutral-400 text-center py-6">
                  Belum ada nilai masuk
                </p>
              ) : (
                <div className="space-y-2.5">
                  {nilaiList.map((n, i) => (
                    <Link
                      key={i}
                      to="/siswa/nilai"
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#0A0A0A]/30 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#F8F8F7] text-[#0A0A0A] flex items-center justify-center shrink-0">
                          {n.type === 'kuis' ? (
                            <ClipboardList size={16} />
                          ) : (
                            <FileText size={16} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0A0A0A] truncate">
                            {n.judul || (n.type === 'kuis' ? 'Kuis' : 'Tugas')}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {n.type === 'kuis' ? 'Evaluasi kuis' : 'Pengumpulan tugas'}
                          </p>
                        </div>
                      </div>

                      <span className="px-3 py-1 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-sm font-bold shrink-0">
                        {n.nilai}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Kolom Kanan (5 kolom): Deadline Terdekat & Kuis Berikutnya */}
          <div className="lg:col-span-5 space-y-5">
            {/* Deadline Terdekat */}
            <div className="rounded-[24px] bg-[#F8F8F7] border border-neutral-200/80 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#0A0A0A]">
                  Deadline terdekat
                </h3>
                <Link
                  to="/siswa/tugas"
                  className="text-xs font-semibold text-[#0A0A0A] hover:underline"
                >
                  Semua tugas
                </Link>
              </div>

              <div className="space-y-3">
                {recentTugas.map((t) => {
                  const remaining = timeRemaining(t.deadline);
                  const passed = remaining === 'Sudah lewat';
                  return (
                    <Link
                      key={t.id}
                      to="/siswa/tugas"
                      className="p-3.5 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#0A0A0A]/30 transition flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0A0A0A] truncate">
                          {t.judul}
                        </p>
                        <p className="text-xs text-neutral-500 line-clamp-1 mt-0.5">
                          {t.deskripsi || t.mapel || 'Tugas kelas'}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 mt-2">
                          <Clock size={12} />
                          <span className={passed ? 'text-[#0A0A0A] font-semibold' : ''}>
                            {remaining ?? formatDate(t.deadline)}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${passed
                          ? 'bg-[#0A0A0A] text-[#F8F8F7]'
                          : 'bg-[#D9F99D] text-[#0A0A0A]'
                          }`}
                      >
                        {passed ? 'Lewat' : 'Aktif'}
                      </span>
                    </Link>
                  );
                })}

                {recentTugas.length === 0 && (
                  <p className="text-sm text-neutral-400 text-center py-6">
                    Belum ada deadline tugas
                  </p>
                )}
              </div>
            </div>

            {/* Kuis Berikutnya */}
            <div className="rounded-[24px] bg-[#F8F8F7] border border-neutral-200/80 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#0A0A0A]">
                  Kuis berikutnya
                </h3>
                <Calendar size={16} className="text-neutral-500" />
              </div>

              <div className="space-y-3">
                {recentKuis.map((k) => (
                  <div
                    key={k.id}
                    className="p-3.5 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#0A0A0A]/30 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0A0A0A] truncate">
                        {k.judul}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {k.durasiMenit ?? 30} menit · {k.soal?.length ?? 0} soal
                      </p>
                    </div>
                    <Link
                      to="/siswa/kuis"
                      className="px-3 py-1.5 rounded-xl bg-[#0A0A0A] text-[#F8F8F7] text-xs font-semibold hover:bg-neutral-800 active:scale-95 transition shrink-0"
                    >
                      Mulai
                    </Link>
                  </div>
                ))}

                {recentKuis.length === 0 && (
                  <p className="text-sm text-neutral-400 text-center py-6">
                    Belum ada jadwal kuis
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Materi Terbaru */}
        <div className="rounded-[24px] bg-[#F8F8F7] border border-neutral-200/80 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-[#0A0A0A]">
                Materi terbaru
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Lanjutkan materi pembelajaran yang tersedia di kelasmu
              </p>
            </div>
            <Link
              to="/siswa/materi"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0A] text-[#F8F8F7] text-xs font-semibold hover:bg-neutral-800 active:scale-95 transition"
            >
              <span>LANJUTKAN BELAJAR</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentMateri.map((m) => {
              const pct = progresMap[m.id] ?? 0;
              return (
                <Link
                  key={m.id}
                  to="/siswa/materi"
                  className="rounded-2xl bg-white border border-neutral-200/80 hover:border-[#0A0A0A] hover:-translate-y-0.5 p-4 flex flex-col justify-between gap-4 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-[11px] font-bold">
                        {m.kategori || 'Materi'}
                      </span>
                      <span className="text-xs font-bold text-[#0A0A0A]">
                        {pct}%
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#0A0A0A] leading-snug">
                      {m.judul}
                    </p>
                  </div>

                  <div className="w-full h-2 rounded-full bg-neutral-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0A0A0A] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}

            {recentMateri.length === 0 && (
              <div className="col-span-full rounded-2xl bg-white border border-dashed border-neutral-300 py-8 text-center text-sm text-neutral-400">
                Belum ada materi tersedia
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}