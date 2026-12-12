import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  collection,
  query,
  orderBy,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  FileText,
  Clock,
  Download,
  Upload,
  Loader,
  AlertCircle,
  Send,
  ChevronRight,
  X,
  Search,
} from 'lucide-react';
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, timeRemaining, isDeadlinePassed } from '../../utils/dateUtils';
import { uploadFileWithFallback } from '../../utils/storageUtils';

const FILTER_TABS = ['SEMUA', 'AKTIF', 'TERKUMPUL', 'DINILAI'];

export default function Tugas() {
  const { currentUser, userProfile } = useAuth();
  const { data: tugasList, loading } = useCollection('tugas', [
    orderBy('createdAt', 'desc'),
  ]);
  const [pengumpulanMap, setPengumpulanMap] = useState({});
  const [loadingMap, setLoadingMap] = useState(false);
  const [searchParams] = useSearchParams();
  const [activeFilter, setActiveFilter] = useState('SEMUA');
  const [search, setSearch] = useState(() => searchParams.get('q') || '');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q) setSearch(q);
  }, [searchParams]);

  const [detailModal, setDetailModal] = useState(null);
  const [teksJawaban, setTeksJawaban] = useState('');
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!currentUser || tugasList.length === 0) return;
    fetchPengumpulan();
  }, [currentUser, tugasList]);

  useEffect(() => {
    if (!detailModal) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) setDetailModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailModal, submitting]);

  async function fetchPengumpulan() {
    setLoadingMap(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'pengumpulan_tugas'), where('siswaId', '==', currentUser.uid))
      );
      const map = {};
      snap.docs.forEach((d) => {
        const data = d.data();
        map[data.tugasId] = { id: d.id, ...data };
      });
      setPengumpulanMap(map);
    } catch (err) {
      console.error('Gagal memuat pengumpulan tugas:', err);
    } finally {
      setLoadingMap(false);
    }
  }

  function openDetail(tugas) {
    const existing = pengumpulanMap[tugas.id];
    setDetailModal(tugas);
    setTeksJawaban(existing?.teksJawaban ?? '');
    setFile(null);
    setSubmitError('');
    setUploadProgress(0);
  }

  async function handleSubmit() {
    if (!currentUser || !detailModal) return;
    const existing = pengumpulanMap[detailModal.id];

    if (!teksJawaban.trim() && !file && !existing?.fileUrl) {
      return setSubmitError('Masukkan teks jawaban atau upload file.');
    }

    setSubmitting(true);
    setSubmitError('');
    setUploadProgress(0);

    try {
      let fileUrl = existing?.fileUrl ?? '';
      let fileName = existing?.fileName ?? '';

      if (file) {
        const uploaded = await uploadFileWithFallback(
          storage,
          `pengumpulan/${currentUser.uid}/${Date.now()}_${file.name}`,
          file,
          setUploadProgress
        );
        fileUrl = uploaded.url;
        fileName = uploaded.name;
      }

      const passed = isDeadlinePassed(detailModal.deadline);

      const data = {
        tugasId: detailModal.id,
        siswaId: currentUser.uid,
        siswaNama: userProfile?.nama ?? currentUser.displayName ?? 'Siswa',
        teksJawaban: teksJawaban.trim(),
        fileUrl,
        fileName,
        status: passed ? 'terlambat' : 'dikumpulkan',
        nilai: null,
        feedback: '',
        submittedAt: serverTimestamp(),
      };

      let docId;
      if (existing) {
        await updateDoc(doc(db, 'pengumpulan_tugas', existing.id), data);
        docId = existing.id;
      } else {
        const ref2 = await addDoc(collection(db, 'pengumpulan_tugas'), data);
        docId = ref2.id;
      }

      setPengumpulanMap((m) => ({
        ...m,
        [detailModal.id]: { id: docId, ...data, submittedAt: new Date() },
      }));
      setFile(null);
      setUploadProgress(0);
      setDetailModal(null);
    } catch (err) {
      console.error('Error kumpul tugas:', err);
      if (err?.code === 'permission-denied') {
        setSubmitError('Akses ditolak Firestore. Pastikan akun Anda terdaftar sebagai siswa.');
      } else {
        setSubmitError(err?.message || 'Gagal mengumpulkan tugas. Coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const filteredTugas = useMemo(() => {
    return tugasList.filter((t) => {
      const matchSearch =
        !search.trim() ||
        t.judul?.toLowerCase().includes(search.toLowerCase()) ||
        t.deskripsi?.toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;

      const kumpul = pengumpulanMap[t.id];
      const isDinilai = kumpul?.status === 'dinilai' || kumpul?.nilai != null;
      const isTerkumpul = Boolean(kumpul) && !isDinilai;

      if (activeFilter === 'SEMUA') return true;
      if (activeFilter === 'AKTIF') return !kumpul;
      if (activeFilter === 'TERKUMPUL') return isTerkumpul;
      if (activeFilter === 'DINILAI') return isDinilai;
      return true;
    });
  }, [tugasList, pengumpulanMap, activeFilter, search]);

  return (
    <AppLayout title="Tugas" hideHeader>
      <div className="space-y-6 font-sans text-neutral-900">
        {/* Header Ruang Kerja + Garis Pemisah + Filter Pill */}
        <div className="space-y-5">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] text-neutral-400 uppercase">
              RUANG KERJA
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 mt-1">
              Tugas
            </h2>
          </div>

          <div className="border-b border-neutral-300/90" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`px-5 py-2.5 rounded-full text-[11px] font-extrabold tracking-widest uppercase whitespace-nowrap transition active:scale-95 cursor-pointer ${active
                      ? 'bg-[#0A0A0A] text-[#D9F99D] shadow-xs'
                      : 'bg-white text-[#0A0A0A] border border-neutral-200 hover:bg-[#D9F99D]/50'
                      }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 bg-white border border-neutral-200 focus-within:border-[#0A0A0A] rounded-full px-4 py-2 w-full sm:w-64 transition">
              <Search size={14} className="text-neutral-400 shrink-0" />
              <input
                type="text"
                placeholder="Cari tugas..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent text-xs sm:text-sm text-[#0A0A0A] placeholder-neutral-400 outline-none flex-1 min-w-0"
              />
            </div>
          </div>
        </div>

        {/* Daftar Baris Tugas atau Empty State */}
        {loading || loadingMap ? (
          <LoadingSpinner />
        ) : filteredTugas.length === 0 ? (
          <div className="rounded-[24px] bg-white border border-neutral-200/90 p-10 flex flex-col items-center justify-center text-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-[#F8F8F7] border border-neutral-200 flex items-center justify-center text-neutral-700 mb-1">
              <FileText size={22} />
            </div>
            <p className="text-base font-bold text-neutral-900">Belum ada tugas</p>
            <p className="text-xs sm:text-sm text-neutral-500">
              Tugas dari guru akan muncul di sini
            </p>
          </div>
        ) : (
          <div className="rounded-[24px] bg-white border border-neutral-200/90 divide-y divide-neutral-200/80 overflow-hidden">
            {filteredTugas.map((t, idx) => {
              const pengumpulan = pengumpulanMap[t.id];
              const rem = timeRemaining(t.deadline);
              const passed = rem === 'Sudah lewat';
              const isDinilai =
                pengumpulan?.status === 'dinilai' || pengumpulan?.nilai != null;

              let statusBadgeText = 'BELUM MULAI';
              let statusBadgeClass =
                'bg-[#F8F8F7] text-neutral-600 border border-neutral-200';

              if (isDinilai) {
                statusBadgeText = `DINILAI · ${pengumpulan.nilai}`;
                statusBadgeClass = 'bg-[#D9F99D] text-[#0A0A0A]';
              } else if (pengumpulan) {
                statusBadgeText = 'DIKERJAKAN';
                statusBadgeClass = 'bg-[#D9F99D] text-[#0A0A0A]';
              } else if (!passed) {
                statusBadgeText = 'PERLU DIKUMPULKAN';
                statusBadgeClass = 'bg-[#0A0A0A] text-[#D9F99D]';
              }

              const kategoriLabel = (
                t.kategori ||
                t.mapel ||
                'TUGAS KELAS'
              ).toUpperCase();

              return (
                <div
                  key={t.id}
                  onClick={() => openDetail(t)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openDetail(t);
                    }
                  }}
                  className="p-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F8F7]/80 transition cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-4 sm:gap-6 min-w-0">
                    <span className="text-sm font-mono font-bold text-neutral-400 pt-0.5 sm:pt-0 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight truncate">
                        {t.judul}
                      </h3>
                      <p className="text-[11px] font-bold tracking-[0.16em] text-neutral-400 uppercase mt-1">
                        {kategoriLabel}
                      </p>
                      {pengumpulan?.feedback && (
                        <p className="text-xs text-neutral-500 italic mt-1 truncate">
                          Catatan guru: &ldquo;{pengumpulan.feedback}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                    <span
                      className={`text-xs sm:text-sm font-semibold ${passed && !pengumpulan ? 'text-[#0A0A0A] font-bold' : 'text-neutral-700'
                        }`}
                    >
                      {rem ?? formatDate(t.deadline)}
                    </span>

                    <span
                      className={`px-3.5 py-1.5 rounded-full text-[10px] font-extrabold tracking-widest uppercase whitespace-nowrap ${statusBadgeClass}`}
                    >
                      {statusBadgeText}
                    </span>

                    <ChevronRight size={17} className="text-neutral-700 shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Detail & Pengumpulan Tugas */}
      {detailModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0A0A]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !submitting && setDetailModal(null)}
        >
          <div
            className="w-full max-w-2xl rounded-[26px] bg-white border border-neutral-200 p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-neutral-400 uppercase">
                  DETAIL TUGAS
                </p>
                <h3 className="text-xl font-bold text-neutral-900 mt-0.5">
                  {detailModal.judul}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDetailModal(null)}
                disabled={submitting}
                className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-[#F8F8F7] border border-neutral-200/80 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
                Instruksi
              </p>
              <p className="text-sm text-neutral-800 leading-relaxed whitespace-pre-line">
                {detailModal.deskripsi || 'Tidak ada instruksi.'}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-neutral-200/70 text-xs text-neutral-600">
                <Clock size={13} />
                <span>Deadline: {formatDate(detailModal.deadline)}</span>
                <span
                  className={
                    isDeadlinePassed(detailModal.deadline)
                      ? 'text-[#0A0A0A] font-bold'
                      : 'text-[#0A0A0A] font-bold'
                  }
                >
                  ({timeRemaining(detailModal.deadline)})
                </span>
              </div>
            </div>

            {detailModal.lampiranUrl && (
              <a
                href={detailModal.lampiranUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={detailModal.lampiranUrl.startsWith('data:') ? (detailModal.lampiranName || 'lampiran') : undefined}
                className="inline-flex items-center gap-2 text-xs font-bold text-neutral-900 bg-[#F8F8F7] hover:bg-neutral-100 border border-neutral-200 px-4 py-2.5 rounded-xl transition"
              >
                <Download size={14} />
                Unduh Lampiran Tugas
              </a>
            )}

            {pengumpulanMap[detailModal.id]?.status === 'dinilai' || pengumpulanMap[detailModal.id]?.nilai != null ? (
              <div className="bg-[#D9F99D] border border-[#0A0A0A]/15 rounded-2xl p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] mb-1">
                  Sudah dinilai
                </p>
                <p className="text-3xl font-extrabold text-[#0A0A0A]">
                  {pengumpulanMap[detailModal.id].nilai} / 100
                </p>
                {pengumpulanMap[detailModal.id].feedback && (
                  <p className="text-sm text-[#0A0A0A]/80 mt-2 italic">
                    &ldquo;{pengumpulanMap[detailModal.id].feedback}&rdquo;
                  </p>
                )}
              </div>
            ) : (
              <>
                {pengumpulanMap[detailModal.id] && (
                  <div className="rounded-2xl bg-[#D9F99D]/60 border border-[#0A0A0A]/15 p-3.5 text-xs text-[#0A0A0A] flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      Status: Sudah dikumpulkan ({formatDate(pengumpulanMap[detailModal.id].submittedAt)})
                    </span>
                    {pengumpulanMap[detailModal.id].fileName && (
                      <span className="font-semibold underline">
                        File: {pengumpulanMap[detailModal.id].fileName}
                      </span>
                    )}
                  </div>
                )}

                {submitError && (
                  <div className="flex items-center gap-2 text-sm text-[#D9F99D] bg-[#0A0A0A] border border-[#0A0A0A] rounded-xl p-3">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Jawaban Teks
                  </label>
                  <textarea
                    className="w-full bg-[#F8F8F7] border border-neutral-200 focus:border-neutral-900 focus:bg-white rounded-2xl p-3.5 text-sm text-neutral-900 outline-none resize-none transition"
                    rows={5}
                    value={teksJawaban}
                    onChange={(e) => setTeksJawaban(e.target.value)}
                    placeholder="Tulis jawabanmu di sini..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Upload File Jawaban (opsional)
                  </label>
                  <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-neutral-300 rounded-2xl p-5 cursor-pointer hover:bg-[#F8F8F7] transition-colors">
                    <Upload size={20} className="text-neutral-800" />
                    <span className="text-sm font-medium text-neutral-700">
                      {file ? file.name : 'Klik untuk upload file'}
                    </span>
                    <span className="text-xs text-neutral-400">
                      PDF, ZIP, gambar, kode (.py, .js, dll)
                    </span>
                    <input
                      type="file"
                      className="sr-only"
                      onChange={(e) => setFile(e.target.files[0] ?? null)}
                    />
                  </label>

                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="mt-2.5 w-full h-2 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className="h-full bg-[#0A0A0A] transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    className="flex-1 py-3 px-4 rounded-xl bg-[#F8F8F7] hover:bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs font-extrabold tracking-wider uppercase transition cursor-pointer"
                    onClick={() => setDetailModal(null)}
                    disabled={submitting}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    className="flex-1 py-3 px-4 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 disabled:bg-neutral-400 text-white text-xs font-extrabold tracking-wider uppercase flex items-center justify-center gap-2 transition cursor-pointer"
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader size={15} className="animate-spin" />
                        <span>Mengumpulkan...</span>
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>{pengumpulanMap[detailModal.id] ? 'Perbarui Jawaban' : 'Kumpulkan'}</span>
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