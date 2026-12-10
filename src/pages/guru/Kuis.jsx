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
  Plus,
  Edit2,
  Trash2,
  ClipboardList,
  Loader,
  Clock,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Star,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/dateUtils';

const emptySoal = { pertanyaan: '', opsi: { A: '', B: '', C: '', D: '' }, kunciJawaban: 'A' };
const emptyForm = { judul: '', deskripsi: '', durasiMenit: 30, soal: [{ ...emptySoal }] };

export default function GuruKuis() {
  const { currentUser } = useAuth();
  const { data: kuisList, loading } = useCollection('kuis', [orderBy('createdAt', 'desc')]);

  const [modalOpen, setModalOpen] = useState(false);
  const [nilaiModal, setNilaiModal] = useState(null); // { kuisId, kuisJudul }
  const [deleteModal, setDeleteModal] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // For nilai modal
  const [jawabanList, setJawabanList] = useState([]);
  const [loadingJawaban, setLoadingJawaban] = useState(false);
  const [nilaiInput, setNilaiInput] = useState({});
  const [feedbackInput, setFeedbackInput] = useState({});
  const [savingNilai, setSavingNilai] = useState(null);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  }

  function openEdit(k) {
    setEditingId(k.id);
    setForm({
      judul: k.judul,
      deskripsi: k.deskripsi ?? '',
      durasiMenit: k.durasiMenit,
      soal: k.soal ?? [{ ...emptySoal }],
    });
    setError('');
    setModalOpen(true);
  }

  async function openNilai(k) {
    setNilaiModal({ kuisId: k.id, kuisJudul: k.judul });
    setLoadingJawaban(true);
    const snap = await getDocs(
      query(collection(db, 'jawaban_kuis'), where('kuisId', '==', k.id))
    );
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setJawabanList(list);
    const ni = {}, fi = {};
    list.forEach((j) => {
      ni[j.id] = j.nilai ?? '';
      fi[j.id] = j.feedback ?? '';
    });
    setNilaiInput(ni);
    setFeedbackInput(fi);
    setLoadingJawaban(false);
  }

  function addSoal() {
    setForm((f) => ({
      ...f,
      soal: [...f.soal, { ...emptySoal, id: Date.now().toString() }],
    }));
  }

  function removeSoal(idx) {
    setForm((f) => ({ ...f, soal: f.soal.filter((_, i) => i !== idx) }));
  }

  function updateSoal(idx, field, value) {
    setForm((f) => {
      const soal = [...f.soal];
      if (field.startsWith('opsi.')) {
        const key = field.split('.')[1];
        soal[idx] = { ...soal[idx], opsi: { ...soal[idx].opsi, [key]: value } };
      } else {
        soal[idx] = { ...soal[idx], [field]: value };
      }
      return { ...f, soal };
    });
  }

  async function handleSave() {
    if (!form.judul.trim()) return setError('Judul wajib diisi.');
    if (form.soal.length === 0) return setError('Minimal 1 soal harus ditambahkan.');
    for (const [i, s] of form.soal.entries()) {
      if (!s.pertanyaan.trim()) return setError(`Soal nomor ${i + 1} belum diisi.`);
      for (const opt of ['A', 'B', 'C', 'D']) {
        if (!s.opsi[opt].trim()) return setError(`Opsi ${opt} soal ${i + 1} belum diisi.`);
      }
    }

    setSaving(true);
    setError('');
    try {
      const data = {
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        durasiMenit: Number(form.durasiMenit),
        soal: form.soal.map((s, i) => ({
          id: s.id ?? String(i + 1),
          pertanyaan: s.pertanyaan.trim(),
          opsi: s.opsi,
          kunciJawaban: s.kunciJawaban,
        })),
        createdBy: currentUser.uid,
      };

      if (editingId) {
        await updateDoc(doc(db, 'kuis', editingId), data);
      } else {
        await addDoc(collection(db, 'kuis'), { ...data, createdAt: serverTimestamp() });
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      setError('Gagal menyimpan kuis.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveNilai(jawabanId) {
    setSavingNilai(jawabanId);
    try {
      await updateDoc(doc(db, 'jawaban_kuis', jawabanId), {
        nilai: Number(nilaiInput[jawabanId]),
        feedback: feedbackInput[jawabanId] ?? '',
        status: 'dinilai',
      });
      setJawabanList((list) =>
        list.map((j) =>
          j.id === jawabanId
            ? { ...j, nilai: Number(nilaiInput[jawabanId]), feedback: feedbackInput[jawabanId], status: 'dinilai' }
            : j
        )
      );
    } catch (err) {
      console.error(err);
    } finally {
      setSavingNilai(null);
    }
  }

  async function handleDelete(kuis) {
    try {
      await deleteDoc(doc(db, 'kuis', kuis.id));
    } catch (err) {
      console.error(err);
    }
    setDeleteModal(null);
  }

  return (
    <AppLayout title="Manajemen Kuis">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">{kuisList.length} kuis tersedia</p>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} />
          Buat Kuis
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : kuisList.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Belum ada kuis"
            subtitle="Buat kuis pilihan ganda untuk menguji pemahaman siswa"
            icon={ClipboardList}
            action={
              <button className="btn-primary" onClick={openCreate}>
                <Plus size={16} /> Buat Kuis
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {kuisList.map((k) => (
            <div key={k.id} className="card flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] flex items-center justify-center shrink-0">
                  <ClipboardList size={20} className="text-[#6D5DF6]" />
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => openEdit(k)}
                    className="w-8 h-8 rounded-lg bg-[#EDE9FE] hover:bg-[#DDD6FE] flex items-center justify-center text-[#6D5DF6] transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteModal(k)}
                    className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[#1e1b4b] mb-1">{k.judul}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{k.deskripsi}</p>
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock size={13} />
                  {k.durasiMenit} menit
                </span>
                <span className="flex items-center gap-1">
                  <CheckSquare size={13} />
                  {k.soal?.length ?? 0} soal
                </span>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <button
                  onClick={() => openNilai(k)}
                  className="btn-secondary w-full justify-center text-sm"
                >
                  <Star size={14} />
                  Lihat & Koreksi Jawaban
                </button>
              </div>

              <p className="text-xs text-gray-300">{formatDate(k.createdAt)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Kuis' : 'Buat Kuis Baru'}
        size="lg"
      >
        <div className="space-y-4">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Judul Kuis *</label>
              <input
                className="input-field"
                value={form.judul}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                placeholder="Judul kuis..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Durasi (menit) *</label>
              <input
                type="number"
                min={1}
                max={180}
                className="input-field"
                value={form.durasiMenit}
                onChange={(e) => setForm((f) => ({ ...f, durasiMenit: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1e1b4b] mb-1.5">Deskripsi</label>
            <textarea
              className="input-field resize-none"
              rows={2}
              value={form.deskripsi}
              onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
              placeholder="Deskripsi kuis..."
            />
          </div>

          {/* Soal */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-[#1e1b4b]">Daftar Soal ({form.soal.length})</label>
              <button className="btn-secondary text-sm py-1.5 px-3" onClick={addSoal}>
                <Plus size={14} /> Tambah Soal
              </button>
            </div>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {form.soal.map((s, idx) => (
                <div key={idx} className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-[#6D5DF6]">Soal {idx + 1}</span>
                    {form.soal.length > 1 && (
                      <button
                        onClick={() => removeSoal(idx)}
                        className="text-red-400 hover:text-red-600 text-xs"
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  <textarea
                    className="input-field resize-none mb-3"
                    rows={2}
                    value={s.pertanyaan}
                    onChange={(e) => updateSoal(idx, 'pertanyaan', e.target.value)}
                    placeholder="Tulis pertanyaan di sini..."
                  />

                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {['A', 'B', 'C', 'D'].map((opt) => (
                      <div key={opt} className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#EDE9FE] text-[#6D5DF6] text-xs font-bold flex items-center justify-center shrink-0">
                          {opt}
                        </span>
                        <input
                          className="input-field text-sm py-1.5"
                          value={s.opsi[opt]}
                          onChange={(e) => updateSoal(idx, `opsi.${opt}`, e.target.value)}
                          placeholder={`Opsi ${opt}...`}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-500">Kunci Jawaban:</label>
                    <select
                      className="input-field w-24 text-sm py-1.5"
                      value={s.kunciJawaban}
                      onChange={(e) => updateSoal(idx, 'kunciJawaban', e.target.value)}
                    >
                      {['A', 'B', 'C', 'D'].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button className="btn-secondary flex-1 justify-center" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </button>
            <button className="btn-primary flex-1 justify-center" onClick={handleSave} disabled={saving}>
              {saving ? <><Loader size={15} className="animate-spin" /> Menyimpan...</> : editingId ? 'Simpan' : 'Buat Kuis'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Nilai Modal */}
      <Modal
        open={!!nilaiModal}
        onClose={() => setNilaiModal(null)}
        title={`Jawaban: ${nilaiModal?.kuisJudul}`}
        size="lg"
      >
        {loadingJawaban ? (
          <LoadingSpinner />
        ) : jawabanList.length === 0 ? (
          <EmptyState title="Belum ada siswa yang mengerjakan" />
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {jawabanList.map((j) => (
              <div key={j.id} className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-[#1e1b4b]">{j.siswaNama}</p>
                    <p className="text-xs text-gray-400">Dikumpul: {formatDate(j.submittedAt)}</p>
                  </div>
                  <Badge status={j.status} />
                </div>

                {j.status === 'dinilai' ? (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-600 font-bold text-xl">{j.nilai}</span>
                    <span className="text-gray-400">/100</span>
                    {j.feedback && <span className="text-gray-500 ml-2 text-xs">"{j.feedback}"</span>}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2 mt-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="Nilai (0-100)"
                      className="input-field w-32 text-sm"
                      value={nilaiInput[j.id] ?? ''}
                      onChange={(e) => setNilaiInput((n) => ({ ...n, [j.id]: e.target.value }))}
                    />
                    <input
                      placeholder="Catatan koreksi (opsional)"
                      className="input-field flex-1 text-sm"
                      value={feedbackInput[j.id] ?? ''}
                      onChange={(e) => setFeedbackInput((n) => ({ ...n, [j.id]: e.target.value }))}
                    />
                    <button
                      className="btn-primary text-sm py-2 px-4 shrink-0"
                      onClick={() => handleSaveNilai(j.id)}
                      disabled={savingNilai === j.id || !nilaiInput[j.id]}
                    >
                      {savingNilai === j.id ? <Loader size={14} className="animate-spin" /> : 'Simpan Nilai'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Delete Modal */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Hapus Kuis">
        <p className="text-gray-600 mb-6">
          Yakin ingin menghapus kuis <strong>"{deleteModal?.judul}"</strong>?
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
