import { useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  orderBy,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';
import {
  Plus,
  Edit2,
  Trash2,
  FileText,
  Loader,
  Clock,
  Download,
  Users,
  Star,
  Upload,
} from 'lucide-react';
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, timeRemaining } from '../../utils/dateUtils';

const emptyForm = {
  judul: '',
  deskripsi: '',
  deadline: '',
};

export default function GuruTugas() {
  const { currentUser } = useAuth();
  const { data: tugasList, loading } = useCollection('tugas', [orderBy('createdAt', 'desc')]);

  const [modalOpen, setModalOpen] = useState(false);
  const [submisiModal, setSubmisiModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Submisi state
  const [submisiList, setSubmisiList] = useState([]);
  const [loadingSubmisi, setLoadingSubmisi] = useState(false);
  const [nilaiInput, setNilaiInput] = useState({});
  const [feedbackInput, setFeedbackInput] = useState({});
  const [savingNilai, setSavingNilai] = useState(null);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setFile(null);
    setError('');
    setModalOpen(true);
  }

  function openEdit(t) {
    setEditingId(t.id);
    setForm({
      judul: t.judul,
      deskripsi: t.deskripsi ?? '',
      deadline: t.deadline?.toDate
        ? t.deadline.toDate().toISOString().slice(0, 16)
        : '',
    });
    setFile(null);
    setError('');
    setModalOpen(true);
  }

  async function openSubmisi(t) {
    setSubmisiModal({ tugasId: t.id, tugasJudul: t.judul });
    setLoadingSubmisi(true);
    const snap = await getDocs(
      query(collection(db, 'pengumpulan_tugas'), where('tugasId', '==', t.id))
    );
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setSubmisiList(list);
    const ni = {}, fi = {};
    list.forEach((s) => {
      ni[s.id] = s.nilai ?? '';
      fi[s.id] = s.feedback ?? '';
    });
    setNilaiInput(ni);
    setFeedbackInput(fi);
    setLoadingSubmisi(false);
  }

  async function handleSave() {
    if (!form.judul.trim()) return setError('Judul wajib diisi.');
    if (!form.deadline) return setError('Deadline wajib diisi.');
    setSaving(true);
    setError('');

    try {
      let lampiranUrl = editingId ? (tugasList.find((t) => t.id === editingId)?.lampiranUrl ?? '') : '';
      let lampiranName = editingId ? (tugasList.find((t) => t.id === editingId)?.lampiranName ?? '') : '';

      if (file) {
        const storageRef = ref(storage, `tugas/${currentUser.uid}/${Date.now()}_${file.name}`);
        await new Promise((resolve, reject) => {
          const task = uploadBytesResumable(storageRef, file);
          task.on('state_changed',
            (snap) => setUploadProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
            reject,
            async () => {
              lampiranUrl = await getDownloadURL(task.snapshot.ref);
              lampiranName = file.name;
              resolve();
            }
          );
        });
      }

      const data = {
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        deadline: new Date(form.deadline),
        lampiranUrl,
        lampiranName,
        createdBy: currentUser.uid,
      };

      if (editingId) {
        await updateDoc(doc(db, 'tugas', editingId), data);
      } else {
        await addDoc(collection(db, 'tugas'), { ...data, createdAt: serverTimestamp() });
      }

      setModalOpen(false);
      setUploadProgress(0);
    } catch (err) {
      console.error(err);
      setError('Gagal menyimpan tugas.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveNilai(submisiId) {
    setSavingNilai(submisiId);
    try {
      await updateDoc(doc(db, 'pengumpulan_tugas', submisiId), {
        nilai: Number(nilaiInput[submisiId]),
        feedback: feedbackInput[submisiId] ?? '',
        status: 'dinilai',
      });
      setSubmisiList((list) =>
        list.map((s) =>
          s.id === submisiId
            ? { ...s, nilai: Number(nilaiInput[submisiId]), feedback: feedbackInput[submisiId], status: 'dinilai' }
            : s
        )
      );
    } catch (err) {
      console.error(err);
    } finally {
      setSavingNilai(null);
    }
  }

  async function handleDelete(tugas) {
    try {
      await deleteDoc(doc(db, 'tugas', tugas.id));
    } catch (err) {
      console.error(err);
    }
    setDeleteModal(null);
  }

  return (
    <AppLayout title="Manajemen Tugas">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">{tugasList.length} tugas tersedia</p>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} /> Buat Tugas
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : tugasList.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Belum ada tugas"
            subtitle="Buat tugas untuk siswamu"
            icon={FileText}
            action={
              <button className="btn-primary" onClick={openCreate}>
                <Plus size={16} /> Buat Tugas
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tugasList.map((t) => {
            const rem = timeRemaining(t.deadline);
            const passed = rem === 'Sudah lewat';
            return (
              <div key={t.id} className="card flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] flex items-center justify-center shrink-0">
                    <FileText size={20} className="text-[#6D5DF6]" />
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openEdit(t)}
                      className="w-8 h-8 rounded-lg bg-[#EDE9FE] hover:bg-[#DDD6FE] flex items-center justify-center text-[#6D5DF6] transition-colors"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteModal(t)}
                      className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="font-bold text-[#1e1b4b] mb-1">{t.judul}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{t.deskripsi}</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock size={12} />
                  <span className={passed ? 'text-red-500' : ''}>{rem ?? formatDate(t.deadline)}</span>
                  <span className="ml-auto"><Badge status={passed ? 'terlambat' : 'aktif'} /></span>
                </div>

                {t.lampiranUrl && (
                  <a
                    href={t.lampiranUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-[#6D5DF6] hover:underline"
                  >
                    <Download size={12} /> {t.lampiranName || 'Unduh Lampiran'}
                  </a>
                )}

                <button
                  onClick={() => openSubmisi(t)}
                  className="btn-secondary w-full justify-center text-sm"
                >
                  <Users size={14} /> Lihat & Koreksi Pengumpulan
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Tugas' : 'Buat Tugas Baru'}
      >
        <div className="space-y-4">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Judul Tugas *</label>
            <input
              className="input-field"
              value={form.judul}
              onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
              placeholder="Judul tugas..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Instruksi / Deskripsi</label>
            <textarea
              className="input-field resize-none"
              rows={4}
              value={form.deskripsi}
              onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
              placeholder="Tuliskan instruksi pengerjaan tugas..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Deadline *</label>
            <input
              type="datetime-local"
              className="input-field"
              value={form.deadline}
              onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Lampiran (opsional)</label>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#DDD6FE] rounded-xl p-5 cursor-pointer hover:bg-[#F5F3FF] transition-colors">
              <Upload size={22} className="text-[#6D5DF6]" />
              <span className="text-sm text-gray-500">{file ? file.name : 'Klik untuk memilih file'}</span>
              <input
                type="file"
                className="sr-only"
                onChange={(e) => setFile(e.target.files[0] ?? null)}
              />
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
            <button className="btn-secondary flex-1 justify-center" onClick={() => setModalOpen(false)} disabled={saving}>Batal</button>
            <button className="btn-primary flex-1 justify-center" onClick={handleSave} disabled={saving}>
              {saving ? <><Loader size={15} className="animate-spin" /> Menyimpan...</> : editingId ? 'Simpan' : 'Buat Tugas'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Submisi Modal */}
      <Modal
        open={!!submisiModal}
        onClose={() => setSubmisiModal(null)}
        title={`Pengumpulan: ${submisiModal?.tugasJudul}`}
        size="lg"
      >
        {loadingSubmisi ? (
          <LoadingSpinner />
        ) : submisiList.length === 0 ? (
          <EmptyState title="Belum ada siswa yang mengumpulkan" />
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {submisiList.map((s) => (
              <div key={s.id} className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-[#1e1b4b]">{s.siswaNama}</p>
                    <p className="text-xs text-gray-400">Dikumpul: {formatDate(s.submittedAt)}</p>
                  </div>
                  <Badge status={s.status} />
                </div>

                {s.teksJawaban && (
                  <div className="bg-gray-50 rounded-lg p-3 mb-3 text-sm text-gray-700 max-h-32 overflow-y-auto">
                    {s.teksJawaban}
                  </div>
                )}

                {s.fileUrl && (
                  <a
                    href={s.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-[#6D5DF6] hover:underline mb-3"
                  >
                    <Download size={12} /> {s.fileName || 'Unduh File Jawaban'}
                  </a>
                )}

                {s.status === 'dinilai' ? (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-600 font-bold text-xl">{s.nilai}</span>
                    <span className="text-gray-400">/100</span>
                    {s.feedback && <span className="text-gray-500 ml-2 text-xs">"{s.feedback}"</span>}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2 mt-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="Nilai (0-100)"
                      className="input-field w-32 text-sm"
                      value={nilaiInput[s.id] ?? ''}
                      onChange={(e) => setNilaiInput((n) => ({ ...n, [s.id]: e.target.value }))}
                    />
                    <input
                      placeholder="Feedback (opsional)"
                      className="input-field flex-1 text-sm"
                      value={feedbackInput[s.id] ?? ''}
                      onChange={(e) => setFeedbackInput((n) => ({ ...n, [s.id]: e.target.value }))}
                    />
                    <button
                      className="btn-primary text-sm py-2 px-4 shrink-0"
                      onClick={() => handleSaveNilai(s.id)}
                      disabled={savingNilai === s.id || !nilaiInput[s.id]}
                    >
                      {savingNilai === s.id ? <Loader size={14} className="animate-spin" /> : 'Simpan Nilai'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Delete Modal */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Hapus Tugas">
        <p className="text-gray-600 mb-6">
          Yakin ingin menghapus tugas <strong>"{deleteModal?.judul}"</strong>?
        </p>
        <div className="flex gap-3">
          <button className="btn-secondary flex-1 justify-center" onClick={() => setDeleteModal(null)}>Batal</button>
          <button className="btn-danger flex-1 justify-center" onClick={() => handleDelete(deleteModal)}>
            <Trash2 size={15} /> Hapus
          </button>
        </div>
      </Modal>
    </AppLayout>
  );
}
