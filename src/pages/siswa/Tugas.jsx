import { useState, useEffect, useMemo } from 'react';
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
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';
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
} from 'lucide-react';
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, timeRemaining, isDeadlinePassed } from '../../utils/dateUtils';

const FILTER_TABS = ['SEMUA', 'AKTIF', 'TERKUMPUL', 'DINILAI'];

export default function Tugas() {
  const { currentUser, userProfile } = useAuth();
  const { data: tugasList, loading } = useCollection('tugas', [
    orderBy('createdAt', 'desc'),
  ]);
  const [pengumpulanMap, setPengumpulanMap] = useState({});
  const [loadingMap, setLoadingMap] = useState(false);
  const [activeFilter, setActiveFilter] = useState('SEMUA');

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
    setDetailModal(tugas);
    setTeksJawaban('');
    setFile(null);
    setSubmitError('');
    setUploadProgress(0);
  }

  async function handleSubmit() {
    if (!teksJawaban.trim() && !file) {
      return setSubmitError('Masukkan teks jawaban atau upload file.');
    }
    if (!detailModal || !currentUser) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      let fileUrl = '';
      let fileName = '';

      if (file) {
        const storageRef = ref(
          storage,
          `pengumpulan/${currentUser.uid}/${Date.now()}_${file.name}`
        );
        await new Promise((resolve, reject) => {
          const task = uploadBytesResumable(storageRef, file);
          task.on(
            'state_changed',
            (snap) =>
              setUploadProgress(
                Math.round((snap.bytesTransferred / snap.totalBytes) * 100)
              ),
            reject,
            async () => {
              fileUrl = await getDownloadURL(task.snapshot.ref);
              fileName = file.name;
              resolve();
            }
          );
        });
      }

      const passed = isDeadlinePassed(detailModal.deadline);
      const existing = pengumpulanMap[detailModal.id];

      const data = {
        tugasId: detailModal.id,
        siswaId: currentUser.uid,
        siswaNama: userProfile?.nama ?? 'Siswa',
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
        [detailModal.id]: { id: docId, ...data },
      }));
      setDetailModal(null);
    } catch (err) {
      console.error(err);
      setSubmitError('Gagal mengumpulkan tugas. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  const filteredTugas = useMemo(() => {
    return tugasList.filter((t) => {
      const kumpul = pengumpulanMap[t.id];
      const isDinilai = kumpul?.status === 'dinilai' || kumpul?.nilai != null;
      const isTerkumpul = Boolean(kumpul) && !isDinilai;

      if (activeFilter === 'SEMUA') return true;
      if (activeFilter === 'AKTIF') return !kumpul;
      if (activeFilter === 'TERKUMPUL') return isTerkumpul;
      if (activeFilter === 'DINILAI') return isDinilai;
      return true;
    });
  }, [tugasList, pengumpulanMap, activeFilter]);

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

          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`px-5 py-2.5 rounded-full text-[11px] font-extrabold tracking-widest uppercase whitespace-nowrap transition cursor-pointer ${active
                    ? 'bg-[#0A0A0A] text-white shadow-xs'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
                    }`}
                >
                  {tab}
                </button>
              );
            })}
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
                statusBadgeClass = 'bg-[#D9F99D] text-[#1A2E05]';
              } else if (pengumpulan) {
                statusBadgeText = 'DIKERJAKAN';
                statusBadgeClass = 'bg-[#ECFCCB] text-[#3F6212]';
              } else if (!passed) {
                statusBadgeText = 'PERLU DIKUMPULKAN';
                statusBadgeClass = 'bg-[#ECFCCB] text-[#3F6212]';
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
                      className={`text-xs sm:text-sm font-semibold ${passed && !pengumpulan ? 'text-red-600' : 'text-neutral-700'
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-[26px] bg-white border border-neutral-200 p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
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
                      ? 'text-red-600 font-bold'
                      : 'text-neutral-900 font-bold'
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
                className="inline-flex items-center gap-2 text-xs font-bold text-neutral-900 bg-[#F8F8F7] hover:bg-neutral-100 border border-neutral-200 px-4 py-2.5 rounded-xl transition"
              >
                <Download size={14} />
                Unduh Lampiran Tugas
              </a>
            )}

            {pengumpulanMap[detailModal.id]?.status === 'dinilai' ? (
              <div className="bg-[#ECFCCB] border border-[#84CC16]/40 rounded-2xl p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#3F6212] mb-1">
                  Sudah dinilai
                </p>
                <p className="text-3xl font-extrabold text-neutral-950">
                  {pengumpulanMap[detailModal.id].nilai} / 100
                </p>
                {pengumpulanMap[detailModal.id].feedback && (
                  <p className="text-sm text-neutral-700 mt-2 italic">
                    &ldquo;{pengumpulanMap[detailModal.id].feedback}&rdquo;
                  </p>
                )}
              </div>
            ) : (
              <>
                {submitError && (
                  <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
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
                        <span>Kumpulkan</span>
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