import { useState, useEffect } from 'react';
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
  CheckCircle,
  Loader,
  AlertCircle,
  Send,
} from 'lucide-react';
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ProgressBar from '../../components/ui/ProgressBar';
import { formatDate, timeRemaining, isDeadlinePassed } from '../../utils/dateUtils';

export default function SiswaTugas() {
  const { currentUser, userProfile } = useAuth();
  const { data: tugasList, loading } = useCollection('tugas', [orderBy('createdAt', 'desc')]);
  const [pengumpulanMap, setPengumpulanMap] = useState({});
  const [loadingMap, setLoadingMap] = useState(false);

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
    const snap = await getDocs(
      query(collection(db, 'pengumpulan_tugas'), where('siswaId', '==', currentUser.uid))
    );
    const map = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      map[data.tugasId] = { id: d.id, ...data };
    });
    setPengumpulanMap(map);
    setLoadingMap(false);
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
            (snap) => setUploadProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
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

  return (
    <AppLayout title="Tugas">
      {loading || loadingMap ? (
        <LoadingSpinner />
      ) : tugasList.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Belum ada tugas"
            subtitle="Tugas dari guru akan muncul di sini"
            icon={FileText}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tugasList.map((t) => {
            const pengumpulan = pengumpulanMap[t.id];
            const rem = timeRemaining(t.deadline);
            const passed = rem === 'Sudah lewat';

            return (
              <div key={t.id} className="card flex flex-col gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] flex items-center justify-center">
                  <FileText size={20} className="text-[#6D5DF6]" />
                </div>

                <div className="flex-1">
                  <h3 className="font-bold text-[#1e1b4b] mb-1">{t.judul}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{t.deskripsi}</p>
                </div>

                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={12} />
                  <span className={passed ? 'text-red-500' : ''}>{rem ?? formatDate(t.deadline)}</span>
                </div>

                {pengumpulan && (
                  <div>
                    <ProgressBar value={100} showLabel={false} height={6} />
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-400">Sudah dikumpulkan</span>
                      <Badge status={pengumpulan.status} />
                    </div>
                    {pengumpulan.nilai != null && (
                      <div className="mt-2 p-2 bg-green-50 rounded-lg">
                        <p className="text-sm font-bold text-green-600">Nilai: {pengumpulan.nilai}/100</p>
                        {pengumpulan.feedback && (
                          <p className="text-xs text-gray-500 mt-1">"{pengumpulan.feedback}"</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <button
                  onClick={() => openDetail(t)}
                  className={pengumpulan ? 'btn-secondary w-full justify-center text-sm' : 'btn-primary w-full justify-center text-sm'}
                >
                  {pengumpulan ? (
                    <><CheckCircle size={14} /> Lihat Detail</>
                  ) : (
                    <><Send size={14} /> Kumpulkan Tugas</>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail / Submit Modal */}
      <Modal
        open={!!detailModal}
        onClose={() => setDetailModal(null)}
        title={detailModal?.judul}
        size="lg"
      >
        {detailModal && (
          <div className="space-y-4">
            {/* Instruksi */}
            <div className="bg-[#F5F3FF] rounded-xl p-4">
              <p className="text-sm font-medium text-[#1e1b4b] mb-1">Instruksi:</p>
              <p className="text-sm text-gray-600">{detailModal.deskripsi || 'Tidak ada instruksi.'}</p>
              <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                <Clock size={12} />
                <span>Deadline: {formatDate(detailModal.deadline)}</span>
                <span className={isDeadlinePassed(detailModal.deadline) ? 'text-red-500 font-semibold' : 'text-[#6D5DF6] font-semibold'}>
                  ({timeRemaining(detailModal.deadline)})
                </span>
              </div>
            </div>

            {detailModal.lampiranUrl && (
              <a
                href={detailModal.lampiranUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-[#6D5DF6] hover:underline"
              >
                <Download size={14} />
                Unduh Lampiran Tugas
              </a>
            )}

            {/* Status pengumpulan */}
            {pengumpulanMap[detailModal.id]?.status === 'dinilai' ? (
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-sm font-semibold text-green-700 mb-1">Sudah dinilai</p>
                <p className="text-2xl font-bold text-green-600">{pengumpulanMap[detailModal.id].nilai} / 100</p>
                {pengumpulanMap[detailModal.id].feedback && (
                  <p className="text-sm text-gray-600 mt-2 italic">
                    "{pengumpulanMap[detailModal.id].feedback}"
                  </p>
                )}
              </div>
            ) : (
              <>
                {submitError && (
                  <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
                    <AlertCircle size={15} />
                    {submitError}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Jawaban Teks</label>
                  <textarea
                    className="input-field resize-none"
                    rows={5}
                    value={teksJawaban}
                    onChange={(e) => setTeksJawaban(e.target.value)}
                    placeholder="Tulis jawabanmu di sini..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">
                    Upload File Jawaban (opsional)
                  </label>
                  <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#DDD6FE] rounded-xl p-4 cursor-pointer hover:bg-[#F5F3FF] transition-colors">
                    <Upload size={20} className="text-[#6D5DF6]" />
                    <span className="text-sm text-gray-500">{file ? file.name : 'Klik untuk upload file'}</span>
                    <span className="text-xs text-gray-400">PDF, ZIP, gambar, kode (.py, .js, dll)</span>
                    <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files[0] ?? null)} />
                  </label>
                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="mt-2">
                      <div className="progress-bar-track">
                        <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button className="btn-secondary flex-1 justify-center" onClick={() => setDetailModal(null)} disabled={submitting}>
                    Batal
                  </button>
                  <button className="btn-primary flex-1 justify-center" onClick={handleSubmit} disabled={submitting}>
                    {submitting ? (
                      <><Loader size={15} className="animate-spin" /> Mengumpulkan...</>
                    ) : (
                      <><Send size={15} /> Kumpulkan</>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
