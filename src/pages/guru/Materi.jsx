import { useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import {
  Plus,
  Edit2,
  Trash2,
  BookOpen,
  FileText,
  Play,
  Upload,
  X,
  Loader,
} from 'lucide-react';
const Youtube = Play;
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/dateUtils';

const KATEGORI_OPTIONS = [
  'Pemrograman Dasar',
  'Pemrograman Web',
  'Pemrograman Berorientasi Objek',
  'Basis Data',
  'Jaringan Komputer',
  'Sistem Operasi',
  'Rekayasa Perangkat Lunak',
  'Desain UI/UX',
  'Lainnya',
];

const emptyForm = {
  judul: '',
  deskripsi: '',
  kategori: 'Pemrograman Dasar',
  videoUrl: '',
};

export default function GuruMateri() {
  const { currentUser } = useAuth();
  const { data: materiList, loading } = useCollection('materi', [orderBy('createdAt', 'desc')]);

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setFile(null);
    setError('');
    setModalOpen(true);
  }

  function openEdit(m) {
    setEditingId(m.id);
    setForm({
      judul: m.judul,
      deskripsi: m.deskripsi,
      kategori: m.kategori,
      videoUrl: m.videoUrl ?? '',
    });
    setFile(null);
    setError('');
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.judul.trim()) return setError('Judul wajib diisi.');
    setSaving(true);
    setError('');

    try {
      let fileUrl = editingId
        ? (materiList.find((m) => m.id === editingId)?.fileUrl ?? '')
        : '';
      let fileName = editingId
        ? (materiList.find((m) => m.id === editingId)?.fileName ?? '')
        : '';

      // Upload file if selected
      if (file) {
        const storageRef = ref(storage, `materi/${currentUser.uid}/${Date.now()}_${file.name}`);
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

      const data = {
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        kategori: form.kategori,
        videoUrl: form.videoUrl.trim(),
        fileUrl,
        fileName,
        createdBy: currentUser.uid,
      };

      if (editingId) {
        await updateDoc(doc(db, 'materi', editingId), data);
      } else {
        await addDoc(collection(db, 'materi'), {
          ...data,
          createdAt: serverTimestamp(),
        });
      }

      setModalOpen(false);
      setUploadProgress(0);
    } catch (err) {
      console.error(err);
      setError('Gagal menyimpan materi. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(materi) {
    try {
      if (materi.fileUrl) {
        try {
          const fileRef = ref(storage, materi.fileUrl);
          await deleteObject(fileRef);
        } catch (_) {}
      }
      await deleteDoc(doc(db, 'materi', materi.id));
    } catch (err) {
      console.error(err);
    }
    setDeleteModal(null);
  }

  return (
    <AppLayout title="Manajemen Materi">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-gray-500">{materiList.length} materi tersedia</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} />
          Tambah Materi
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : materiList.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Belum ada materi"
            subtitle="Mulai tambahkan materi pembelajaran untuk siswamu"
            icon={BookOpen}
            action={
              <button className="btn-primary" onClick={openCreate}>
                <Plus size={16} /> Tambah Materi
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {materiList.map((m) => (
            <div key={m.id} className="card flex flex-col gap-3">
              {/* Top */}
              <div className="flex items-start justify-between gap-2">
                <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] flex items-center justify-center shrink-0">
                  <BookOpen size={20} className="text-[#6D5DF6]" />
                </div>
                <div className="flex gap-1.5 ml-auto">
                  <button
                    onClick={() => openEdit(m)}
                    className="w-8 h-8 rounded-lg bg-[#EDE9FE] hover:bg-[#DDD6FE] flex items-center justify-center text-[#6D5DF6] transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteModal(m)}
                    className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs bg-[#EDE9FE] text-[#6D5DF6] font-medium px-2 py-0.5 rounded-full">
                    {m.kategori}
                  </span>
                </div>
                <h3 className="font-bold text-[#1e1b4b] mb-1 leading-snug">{m.judul}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{m.deskripsi}</p>
              </div>

              {/* Footer */}
              <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                {m.fileUrl && (
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-[#6D5DF6] hover:underline"
                  >
                    <FileText size={12} />
                    {m.fileName || 'Unduh File'}
                  </a>
                )}
                {m.videoUrl && (
                  <a
                    href={m.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-red-500 hover:underline"
                  >
                    <Youtube size={12} />
                    Video
                  </a>
                )}
                <span className="ml-auto text-xs text-gray-400">{formatDate(m.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Materi' : 'Tambah Materi Baru'}
      >
        <div className="space-y-4">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Judul Materi *</label>
            <input
              className="input-field"
              value={form.judul}
              onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
              placeholder="Contoh: Pengantar Pemrograman Python"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Kategori / Topik</label>
            <select
              className="input-field"
              value={form.kategori}
              onChange={(e) => setForm((f) => ({ ...f, kategori: e.target.value }))}
            >
              {KATEGORI_OPTIONS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Deskripsi</label>
            <textarea
              className="input-field resize-none"
              rows={3}
              value={form.deskripsi}
              onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
              placeholder="Deskripsi singkat materi ini..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Link Video YouTube (opsional)</label>
            <div className="relative">
              <Youtube size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input-field pl-9"
                value={form.videoUrl}
                onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">
              Upload File (PDF/Gambar) {editingId && '— kosongkan jika tidak diganti'}
            </label>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#DDD6FE] rounded-xl p-5 cursor-pointer hover:bg-[#F5F3FF] transition-colors">
              <Upload size={22} className="text-[#6D5DF6]" />
              <span className="text-sm text-gray-500">
                {file ? file.name : 'Klik untuk memilih file'}
              </span>
              <span className="text-xs text-gray-400">PDF, PNG, JPG, GIF (maks 10MB)</span>
              <input
                type="file"
                className="sr-only"
                accept=".pdf,.png,.jpg,.jpeg,.gif"
                onChange={(e) => setFile(e.target.files[0] ?? null)}
              />
            </label>
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="mt-2">
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
                <p className="text-xs text-gray-400 mt-1">{uploadProgress}% terupload</p>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              className="btn-secondary flex-1 justify-center"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Batal
            </button>
            <button
              className="btn-primary flex-1 justify-center"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader size={15} className="animate-spin" />
                  Menyimpan...
                </>
              ) : editingId ? 'Simpan Perubahan' : 'Tambah Materi'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Hapus Materi">
        <p className="text-gray-600 mb-6">
          Yakin ingin menghapus materi <strong>"{deleteModal?.judul}"</strong>? Tindakan ini tidak
          dapat dibatalkan.
        </p>
        <div className="flex gap-3">
          <button className="btn-secondary flex-1 justify-center" onClick={() => setDeleteModal(null)}>
            Batal
          </button>
          <button className="btn-danger flex-1 justify-center" onClick={() => handleDelete(deleteModal)}>
            <Trash2 size={15} />
            Hapus
          </button>
        </div>
      </Modal>
    </AppLayout>
  );
}
