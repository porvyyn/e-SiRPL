import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import {
  ref,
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
  Loader,
  Search,
} from 'lucide-react';
const Youtube = Play;
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/dateUtils';
import { uploadFileWithFallback } from '../../utils/storageUtils';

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
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [activeCategory, setActiveCategory] = useState('SEMUA');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q) setSearch(q);
  }, [searchParams]);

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
    if (!currentUser) return setError('Sesi login tidak ditemukan. Silakan masuk ulang.');
    setSaving(true);
    setError('');
    setUploadProgress(0);

    try {
      let fileUrl = editingId
        ? (materiList.find((m) => m.id === editingId)?.fileUrl ?? '')
        : '';
      let fileName = editingId
        ? (materiList.find((m) => m.id === editingId)?.fileName ?? '')
        : '';

      if (file) {
        const uploaded = await uploadFileWithFallback(
          storage,
          `materi/${currentUser.uid}/${Date.now()}_${file.name}`,
          file,
          setUploadProgress
        );
        fileUrl = uploaded.url;
        fileName = uploaded.name;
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
      setFile(null);
      setUploadProgress(0);
    } catch (err) {
      console.error('Error simpan materi:', err);
      if (err?.code === 'permission-denied') {
        setError('Akses ditolak Firestore. Pastikan akun ini terdaftar dengan role guru.');
      } else {
        setError(err?.message || 'Gagal menyimpan materi. Coba lagi.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(materi) {
    try {
      if (materi.fileUrl && materi.fileUrl.startsWith('http')) {
        try {
          const fileRef = ref(storage, materi.fileUrl);
          await deleteObject(fileRef);
        } catch {
          // ignore storage cleanup failure
        }
      }
      await deleteDoc(doc(db, 'materi', materi.id));
    } catch (err) {
      console.error(err);
    }
    setDeleteModal(null);
  }

  const categories = ['SEMUA', ...Array.from(new Set(materiList.map((m) => m.kategori).filter(Boolean)))];
  const filteredMateri = materiList.filter((m) => {
    const matchCat = activeCategory === 'SEMUA' || m.kategori === activeCategory;
    const matchSearch =
      !search.trim() ||
      m.judul?.toLowerCase().includes(search.toLowerCase()) ||
      m.deskripsi?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <AppLayout title="Manajemen Materi">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-sm text-neutral-500">{filteredMateri.length} dari {materiList.length} materi tersedia</p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2 bg-white border border-neutral-200 focus-within:border-[#0A0A0A] rounded-full px-3.5 py-2 w-full sm:w-56 transition">
            <Search size={14} className="text-neutral-400 shrink-0" />
            <input
              type="text"
              placeholder="Cari materi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-xs sm:text-sm text-[#0A0A0A] placeholder-neutral-400 outline-none flex-1 min-w-0"
            />
          </div>
          <button className="btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Tambah Materi
          </button>
        </div>
      </div>

      {materiList.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#0A0A0A] text-[#D9F99D]'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-[#D9F99D]/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : filteredMateri.length === 0 ? (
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
          {filteredMateri.map((m) => (
            <div key={m.id} className="card flex flex-col gap-3">
              {/* Top */}
              <div className="flex items-start justify-between gap-2">
                <div className="w-11 h-11 rounded-2xl bg-[#D9F99D] flex items-center justify-center shrink-0">
                  <BookOpen size={20} className="text-[#0A0A0A]" />
                </div>
                <div className="flex gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    aria-label="Edit materi"
                    className="w-8 h-8 rounded-lg bg-[#F8F8F7] border border-neutral-200 hover:bg-[#D9F99D] flex items-center justify-center text-[#0A0A0A] transition-colors cursor-pointer active:scale-95"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteModal(m)}
                    aria-label="Hapus materi"
                    className="w-8 h-8 rounded-lg bg-[#F8F8F7] border border-neutral-200 hover:bg-[#0A0A0A] hover:text-[#D9F99D] flex items-center justify-center text-[#0A0A0A] transition-colors cursor-pointer active:scale-95"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs bg-[#D9F99D] text-[#0A0A0A] font-semibold px-2.5 py-0.5 rounded-full">
                    {m.kategori}
                  </span>
                </div>
                <h3 className="font-bold text-[#0A0A0A] mb-1 leading-snug">{m.judul}</h3>
                <p className="text-sm text-neutral-500 line-clamp-2">{m.deskripsi}</p>
              </div>

              {/* Footer */}
              <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                {m.fileUrl && (
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={m.fileUrl.startsWith('data:') ? (m.fileName || 'materi') : undefined}
                    className="flex items-center gap-1 text-xs font-semibold text-[#0A0A0A] hover:underline"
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
                    className="flex items-center gap-1 text-xs font-semibold text-[#0A0A0A] hover:underline"
                  >
                    <Youtube size={12} />
                    Video
                  </a>
                )}
                <span className="ml-auto text-xs text-neutral-400">{formatDate(m.createdAt)}</span>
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
            <div className="text-sm text-[#D9F99D] bg-[#0A0A0A] border border-[#0A0A0A] rounded-xl p-3">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">Judul Materi *</label>
            <input
              className="input-field"
              value={form.judul}
              onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
              placeholder="Contoh: Pengantar Pemrograman Python"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">Kategori / Topik</label>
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
            <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">Deskripsi</label>
            <textarea
              className="input-field resize-none"
              rows={3}
              value={form.deskripsi}
              onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
              placeholder="Deskripsi singkat materi ini..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">Link Video YouTube (opsional)</label>
            <div className="relative">
              <Youtube size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                className="input-field pl-9"
                value={form.videoUrl}
                onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">
              Upload File (PDF/Gambar) {editingId && '— kosongkan jika tidak diganti'}
            </label>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-neutral-300 rounded-xl p-5 cursor-pointer hover:bg-[#D9F99D]/25 hover:border-[#0A0A0A] transition-colors">
              <Upload size={22} className="text-[#0A0A0A]" />
              <span className="text-sm text-neutral-600">
                {file ? file.name : 'Klik untuk memilih file'}
              </span>
              <span className="text-xs text-neutral-400">PDF, PNG, JPG, GIF (maks 10MB)</span>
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
