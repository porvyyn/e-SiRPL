import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  collection,
  query,
  orderBy,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  FileText,
  Clock,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Calendar,
  Search,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/dateUtils';

export default function SiswaKuis() {
  const { currentUser, userProfile } = useAuth();
  const { data: kuisList, loading } = useCollection('kuis', [
    orderBy('createdAt', 'desc'),
  ]);
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [jawabanMap, setJawabanMap] = useState({});

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q) setSearch(q);
  }, [searchParams]);
  const [loadingMap, setLoadingMap] = useState(false);

  // Quiz state
  const [activeKuis, setActiveKuis] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!currentUser || kuisList.length === 0) return;
    fetchJawaban();
  }, [currentUser, kuisList]);

  async function fetchJawaban() {
    setLoadingMap(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'jawaban_kuis'), where('siswaId', '==', currentUser.uid))
      );
      const map = {};
      snap.docs.forEach((d) => {
        const data = d.data();
        map[data.kuisId] = { id: d.id, ...data };
      });
      setJawabanMap(map);
    } catch (err) {
      console.error('Gagal memuat status jawaban kuis:', err);
    } finally {
      setLoadingMap(false);
    }
  }

  function startKuis(kuis) {
    setActiveKuis(kuis);
    setAnswers({});
    setSubmitted(false);
    setTimeLeft((kuis.durasiMenit ?? 30) * 60);
  }

  useEffect(() => {
    if (!activeKuis || submitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKuis, submitted]);

  async function handleSubmit() {
    if (submitting || !activeKuis || !currentUser) return;
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'jawaban_kuis'), {
        kuisId: activeKuis.id,
        siswaId: currentUser.uid,
        siswaNama: userProfile?.nama ?? 'Siswa',
        jawaban: answers,
        status: 'menunggu_koreksi',
        nilai: null,
        feedback: '',
        submittedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setJawabanMap((m) => ({
        ...m,
        [activeKuis.id]: { kuisId: activeKuis.id, status: 'menunggu_koreksi' },
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  const isUrgent = timeLeft < 60;
  const filteredKuis = kuisList.filter(
    (k) =>
      !search.trim() ||
      k.judul?.toLowerCase().includes(search.toLowerCase()) ||
      k.deskripsi?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout title="Kuis">
      <div className="space-y-6 font-sans text-[#0A0A0A]">
        {/* Banner Header */}
        <div className="rounded-[26px] bg-[#0A0A0A] text-white p-6 sm:p-7 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full opacity-20 blur-3xl"
            style={{ background: '#D9F99D' }}
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold tracking-wider uppercase mb-2.5">
                <Sparkles size={13} className="text-[#D9F99D]" />
                <span>UJI PEMAHAMAN</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Daftar Kuis & Evaluasi
              </h2>
              <p className="text-sm text-neutral-300 mt-1">
                Uji pemahaman materi dengan mengerjakan kuis sesuai jadwal dan durasi yang tersedia.
              </p>
            </div>

            <div className="self-start sm:self-auto">
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-xs font-bold">
                {kuisList.length} Kuis Tersedia
              </span>
            </div>
          </div>
        </div>

        {/* Bar Pencarian Kuis */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-sm text-neutral-500">
            Menampilkan {filteredKuis.length} dari {kuisList.length} kuis
          </p>
          <div className="flex items-center gap-2 bg-white border border-neutral-200 focus-within:border-[#0A0A0A] rounded-full px-4 py-2 w-full sm:w-64 transition">
            <Search size={14} className="text-neutral-400 shrink-0" />
            <input
              type="text"
              placeholder="Cari kuis..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-xs sm:text-sm text-[#0A0A0A] placeholder-neutral-400 outline-none flex-1 min-w-0"
            />
          </div>
        </div>

        {/* Daftar Kartu Kuis */}
        {loading || loadingMap ? (
          <LoadingSpinner />
        ) : filteredKuis.length === 0 ? (
          <div className="rounded-[24px] bg-white border border-neutral-200 p-8">
            <EmptyState
              title="Belum ada kuis"
              subtitle="Kuis dari guru akan muncul di sini"
              icon={FileText}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredKuis.map((k, idx) => {
              const jawaban = jawabanMap[k.id];
              const isSelesai = jawaban?.status === 'dinilai' || jawaban?.nilai != null;
              const isMenunggu = jawaban && !isSelesai;

              // Cek apakah kuis dijadwalkan di masa depan
              const jadwalDate = k.jadwalMulai?.toDate
                ? k.jadwalMulai.toDate()
                : k.jadwalMulai
                  ? new Date(k.jadwalMulai)
                  : null;
              const isScheduledFuture =
                !jawaban && jadwalDate && jadwalDate > new Date();

              return (
                <div
                  key={k.id}
                  className="rounded-[24px] bg-white border border-neutral-200/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-neutral-300 transition"
                >
                  {/* Kiri: Ikon + Nomor Kuis + Judul + Info Soal & Durasi */}
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[#F8F8F7] border border-neutral-200/80 flex items-center justify-center shrink-0 text-neutral-900">
                      <FileText size={20} strokeWidth={1.85} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] font-bold tracking-[0.18em] text-neutral-400 uppercase">
                        KUIS {String(idx + 1).padStart(2, '0')}
                      </p>
                      <h3 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight truncate mt-0.5">
                        {k.judul}
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
                        {k.soal?.length ?? 0} soal · {k.durasiMenit ?? 30} menit
                      </p>
                      {jawaban?.feedback && (
                        <p className="text-xs text-neutral-500 italic mt-1 truncate">
                          Catatan guru: &ldquo;{jawaban.feedback}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Kanan: Blok Nilai + Tombol Status / Mulai Kuis */}
                  <div className="flex items-center justify-between md:justify-end gap-5 pt-3 md:pt-0 border-t md:border-t-0 border-neutral-100 shrink-0">
                    <div className="text-left md:text-right">
                      <p className="text-[10px] font-bold tracking-[0.18em] text-neutral-400 uppercase">
                        NILAI
                      </p>
                      <p className="text-2xl font-extrabold text-neutral-900 leading-tight mt-0.5">
                        {jawaban?.nilai != null ? jawaban.nilai : '—'}
                      </p>
                    </div>

                    {isSelesai ? (
                      <span className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D9F99D] text-[#0A0A0A] text-xs font-extrabold tracking-wider uppercase">
                        <span>SELESAI</span>
                        <ChevronRight size={15} />
                      </span>
                    ) : isMenunggu ? (
                      <span className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F8F8F7] border border-neutral-200 text-neutral-700 text-xs font-extrabold tracking-wider uppercase">
                        <span>MENUNGGU NILAI</span>
                        <ChevronRight size={15} />
                      </span>
                    ) : isScheduledFuture ? (
                      <span className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F8F8F7] border border-neutral-200 text-neutral-600 text-xs font-extrabold tracking-wider uppercase">
                        <Calendar size={14} />
                        <span>{formatDate(jadwalDate)}</span>
                        <ChevronRight size={15} />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startKuis(k)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 active:scale-95 text-[#F8F8F7] text-xs font-extrabold tracking-wider uppercase transition cursor-pointer shadow-xs"
                      >
                        <span>MULAI KUIS</span>
                        <ChevronRight size={15} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Pengerjaan Kuis Aktif */}
      {activeKuis && (
        <div className="fixed inset-0 bg-[#F8F8F7] z-50 overflow-y-auto font-sans">
          <div className="max-w-2xl mx-auto p-4 sm:p-6 py-8">
            {/* Header Kuis Aktif */}
            <div className="rounded-[24px] bg-[#0A0A0A] text-white p-5 sm:p-6 flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-[#D9F99D] uppercase">
                  SEDANG MENGERJAKAN
                </p>
                <h2 className="text-lg sm:text-xl font-bold mt-0.5">
                  {activeKuis.judul}
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {Object.keys(answers).length} dari {activeKuis.soal?.length ?? 0} soal terjawab
                </p>
              </div>

              {!submitted && (
                <div
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold text-base sm:text-lg shrink-0 ${isUrgent
                      ? 'bg-[#F8F8F7] text-[#0A0A0A] border-2 border-[#D9F99D] animate-pulse'
                      : 'bg-[#D9F99D] text-[#0A0A0A]'
                    }`}
                >
                  <Clock size={17} />
                  {formatTime(timeLeft)}
                </div>
              )}
            </div>

            {!submitted && (activeKuis.soal?.length ?? 0) > 0 && (
              <div className="rounded-2xl bg-white border border-neutral-200 p-3.5 mb-5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(activeKuis.soal ?? []).map((soal, idx) => {
                    const soalKey = soal.id ?? idx;
                    const answered = Boolean(answers[soalKey]);
                    return (
                      <button
                        key={soalKey}
                        type="button"
                        onClick={() => {
                          document
                            .getElementById(`quiz-soal-${soalKey}`)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                          answered
                            ? 'bg-[#D9F99D] text-[#0A0A0A] border border-[#0A0A0A]/20'
                            : 'bg-[#F8F8F7] text-neutral-600 border border-neutral-200 hover:border-[#0A0A0A]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-semibold text-neutral-500">
                  {Math.round((Object.keys(answers).length / (activeKuis.soal?.length || 1)) * 100)}% terisi
                </span>
              </div>
            )}

            {submitted ? (
              <div className="rounded-[24px] bg-white border border-neutral-200 flex flex-col items-center gap-4 py-12 px-6 text-center">
                <div className="w-16 h-16 rounded-full bg-[#D9F99D] text-[#0A0A0A] flex items-center justify-center">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-bold text-[#0A0A0A]">
                  Kuis Dikumpulkan!
                </h3>
                <p className="text-sm text-neutral-500 max-w-sm">
                  Jawabanmu sudah diterima. Nilai akan muncul setelah dikoreksi oleh guru.
                </p>
                <button
                  type="button"
                  className="mt-2 px-6 py-3 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 text-[#F8F8F7] text-xs font-extrabold tracking-wider uppercase transition cursor-pointer"
                  onClick={() => setActiveKuis(null)}
                >
                  Kembali ke Daftar Kuis
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  {(activeKuis.soal ?? []).map((soal, idx) => {
                    const soalKey = soal.id ?? idx;
                    return (
                      <div
                        id={`quiz-soal-${soalKey}`}
                        key={soalKey}
                        className="rounded-[24px] bg-white border border-neutral-200/90 p-5 sm:p-6"
                      >
                        <p className="font-bold text-sm sm:text-base text-neutral-900 mb-4 leading-relaxed">
                          {idx + 1}. {soal.pertanyaan}
                        </p>
                        <div className="space-y-2.5">
                          {Object.entries(soal.opsi ?? {}).map(([key, text]) => {
                            const selected = answers[soalKey] === key;
                            return (
                              <label
                                key={key}
                                className={`flex items-center gap-3 p-3.5 rounded-2xl cursor-pointer border transition-all ${selected
                                    ? 'border-neutral-900 bg-[#F8F8F7] ring-1 ring-neutral-900'
                                    : 'border-neutral-200 hover:bg-neutral-50'
                                  }`}
                              >
                                <input
                                  type="radio"
                                  name={`soal-${soalKey}`}
                                  value={key}
                                  checked={selected}
                                  onChange={() =>
                                    setAnswers((a) => ({ ...a, [soalKey]: key }))
                                  }
                                  className="sr-only"
                                />
                                <span
                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${selected
                                      ? 'bg-[#0A0A0A] text-[#D9F99D]'
                                      : 'bg-neutral-100 text-neutral-600'
                                    }`}
                                >
                                  {key}
                                </span>
                                <span className="text-sm text-neutral-900">
                                  {text}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    className="flex-1 py-3.5 px-4 rounded-xl bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-800 text-xs font-extrabold tracking-wider uppercase transition cursor-pointer"
                    onClick={() => {
                      clearInterval(timerRef.current);
                      setActiveKuis(null);
                    }}
                  >
                    Batalkan
                  </button>
                  <button
                    type="button"
                    className="flex-1 py-3.5 px-4 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 disabled:bg-neutral-400 text-white text-xs font-extrabold tracking-wider uppercase flex items-center justify-center gap-2 transition cursor-pointer"
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        <span>Mengumpulkan...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} />
                        <span>Kumpulkan Jawaban</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}