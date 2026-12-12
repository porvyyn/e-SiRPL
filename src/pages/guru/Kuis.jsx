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
  CheckSquare,
  Star,
  Search,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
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
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q) setSearch(q);
  }, [searchParams]);

  // For nilai modal
  const [jawabanList, setJawabanList] = useState([]);
  const [loadingJawaban, setLoadingJawaban] = useState(false);
  const [nilaiInput, setNilaiInput] = useState({});
  const [feedbackInput, setFeedbackInput] = useState({});
  const [savingNilai, setSavingNilai] = useState(null);
  const [expandedJawaban, setExpandedJawaban] = useState({});
  const [editingNilaiId, setEditingNilaiId] = useState(null);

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

  function getJawabanSummary(kuisSoal = [], jawabanObj = {}) {
    const total = kuisSoal.length;
    if (total === 0) return { benar: 0, total: 0, saranNilai: 0 };
    let benar = 0;
    kuisSoal.forEach((s, idx) => {
      const key = s.id ?? idx;
      if (jawabanObj?.[key] === s.kunciJawaban) benar += 1;
    });
    return {
      benar,
      total,
      saranNilai: Math.round((benar / total) * 100),
    };
  }

  async function openNilai(k) {
    const soalList = k.soal ?? [];
    setNilaiModal({ kuisId: k.id, kuisJudul: k.judul, soal: soalList });
    setEditingNilaiId(null);
    setLoadingJawaban(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'jawaban_kuis'), where('kuisId', '==', k.id))
      );
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setJawabanList(list);
      const ni = {};
      const fi = {};
      const exp = {};
      list.forEach((j) => {
        const { saranNilai } = getJawabanSummary(soalList, j.jawaban);
        ni[j.id] = j.nilai != null ? String(j.nilai) : soalList.length > 0 ? String(saranNilai) : '';
        fi[j.id] = j.feedback ?? '';
        exp[j.id] = j.status !== 'dinilai';
      });
      setNilaiInput(ni);
      setFeedbackInput(fi);
      setExpandedJawaban(exp);
    } catch (err) {
      console.error('Gagal memuat jawaban kuis:', err);
    } finally {
      setLoadingJawaban(false);
    }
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
      const parsedNilai = Math.min(100, Math.max(0, Number(nilaiInput[jawabanId])));
      await updateDoc(doc(db, 'jawaban_kuis', jawabanId), {
        nilai: parsedNilai,
        feedback: feedbackInput[jawabanId] ?? '',
        status: 'dinilai',
      });
      setJawabanList((list) =>
        list.map((j) =>
          j.id === jawabanId
            ? { ...j, nilai: parsedNilai, feedback: feedbackInput[jawabanId] ?? '', status: 'dinilai' }
            : j
        )
      );
      setEditingNilaiId(null);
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

  const filteredKuis = kuisList.filter(
    (k) =>
      !search.trim() ||
      k.judul?.toLowerCase().includes(search.toLowerCase()) ||
      k.deskripsi?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout title="Manajemen Kuis">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <p className="text-sm text-neutral-500">{filteredKuis.length} dari {kuisList.length} kuis tersedia</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2 bg-white border border-neutral-200 focus-within:border-[#0A0A0A] rounded-full px-3.5 py-2 w-full sm:w-56 transition">
            <Search size={14} className="text-neutral-400 shrink-0" />
            <input
              type="text"
              placeholder="Cari kuis..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-xs sm:text-sm text-[#0A0A0A] placeholder-neutral-400 outline-none flex-1 min-w-0"
            />
          </div>
          <button className="btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Buat Kuis
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filteredKuis.length === 0 ? (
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
          {filteredKuis.map((k) => (
            <div key={k.id} className="card flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-2xl bg-[#D9F99D] flex items-center justify-center shrink-0">
                  <ClipboardList size={20} className="text-[#0A0A0A]" />
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(k)}
                    aria-label="Edit kuis"
                    className="w-8 h-8 rounded-lg bg-[#F8F8F7] border border-neutral-200 hover:bg-[#D9F99D] flex items-center justify-center text-[#0A0A0A] transition-colors cursor-pointer active:scale-95"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteModal(k)}
                    aria-label="Hapus kuis"
                    className="w-8 h-8 rounded-lg bg-[#F8F8F7] border border-neutral-200 hover:bg-[#0A0A0A] hover:text-[#D9F99D] flex items-center justify-center text-[#0A0A0A] transition-colors cursor-pointer active:scale-95"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[#0A0A0A] mb-1">{k.judul}</h3>
                <p className="text-sm text-neutral-500 line-clamp-2">{k.deskripsi}</p>
              </div>

              <div className="flex items-center gap-3 text-sm text-neutral-500">
                <span className="flex items-center gap-1">
                  <Clock size={13} />
                  {k.durasiMenit} menit
                </span>
                <span className="flex items-center gap-1">
                  <CheckSquare size={13} />
                  {k.soal?.length ?? 0} soal
                </span>
              </div>

              <div className="pt-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => openNilai(k)}
                  className="btn-secondary w-full justify-center text-sm"
                >
                  <Star size={14} />
                  Lihat & Koreksi Jawaban
                </button>
              </div>

              <p className="text-xs text-neutral-400">{formatDate(k.createdAt)}</p>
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
            <div className="text-sm text-[#D9F99D] bg-[#0A0A0A] border border-[#0A0A0A] rounded-xl p-3">{error}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">Judul Kuis *</label>
              <input
                className="input-field"
                value={form.judul}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                placeholder="Judul kuis..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">Durasi (menit) *</label>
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
            <label className="block text-sm font-medium text-[#0A0A0A] mb-1.5">Deskripsi</label>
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
              <label className="text-sm font-medium text-[#0A0A0A]">Daftar Soal ({form.soal.length})</label>
              <button className="btn-secondary text-sm py-1.5 px-3" onClick={addSoal}>
                <Plus size={14} /> Tambah Soal
              </button>
            </div>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {form.soal.map((s, idx) => (
                <div key={idx} className="border border-neutral-200 bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-[#0A0A0A]">Soal {idx + 1}</span>
                    {form.soal.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSoal(idx)}
                        className="text-neutral-500 hover:text-[#0A0A0A] text-xs font-semibold cursor-pointer"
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
                        <span className="w-5 h-5 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-xs font-bold flex items-center justify-center shrink-0">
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
                    <label className="text-sm text-neutral-500">Kunci Jawaban:</label>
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
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            {jawabanList.map((j) => {
              const soalList = nilaiModal?.soal ?? [];
              const { benar, total, saranNilai } = getJawabanSummary(soalList, j.jawaban);
              const isExpanded = Boolean(expandedJawaban[j.id]);
              const isEditing = editingNilaiId === j.id || j.status !== 'dinilai';

              return (
                <div key={j.id} className="border border-neutral-200 bg-white rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#0A0A0A]">{j.siswaNama}</p>
                      <p className="text-xs text-neutral-400">Dikumpul: {formatDate(j.submittedAt)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {total > 0 && (
                        <span className="px-2.5 py-1 rounded-full bg-[#D9F99D] text-[#0A0A0A] text-xs font-bold">
                          Benar {benar}/{total} · Saran {saranNilai}
                        </span>
                      )}
                      <Badge status={j.status} />
                    </div>
                  </div>

                  {/* Tombol Toggle Rincian Jawaban Siswa */}
                  {total > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedJawaban((prev) => ({ ...prev, [j.id]: !prev[j.id] }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A0A0A] bg-[#F8F8F7] hover:bg-[#D9F99D]/60 border border-neutral-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        <span>{isExpanded ? 'Sembunyikan Hasil Jawaban' : 'Lihat Hasil Jawaban Siswa'}</span>
                      </button>

                      {isExpanded && (
                        <div className="mt-3 space-y-2.5 bg-[#F8F8F7] border border-neutral-200/80 rounded-xl p-3 max-h-64 overflow-y-auto">
                          {soalList.map((s, idx) => {
                            const key = s.id ?? idx;
                            const siswaAns = j.jawaban?.[key];
                            const isCorrect = siswaAns === s.kunciJawaban;
                            const siswaText = siswaAns ? s.opsi?.[siswaAns] : null;
                            const kunciText = s.opsi?.[s.kunciJawaban];

                            return (
                              <div
                                key={key}
                                className="bg-white border border-neutral-200/80 rounded-xl p-3 text-xs space-y-1.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-semibold text-[#0A0A0A] leading-snug">
                                    {idx + 1}. {s.pertanyaan}
                                  </p>
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold shrink-0 ${
                                      isCorrect
                                        ? 'bg-[#D9F99D] text-[#0A0A0A]'
                                        : 'bg-[#0A0A0A] text-[#F8F8F7]'
                                    }`}
                                  >
                                    {isCorrect ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                                    {isCorrect ? 'Benar' : 'Salah'}
                                  </span>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-[11px]">
                                  <span className="text-neutral-700">
                                    Jawaban siswa:{' '}
                                    <strong className="text-[#0A0A0A]">
                                      {siswaAns ? `${siswaAns}. ${siswaText ?? ''}` : 'Tidak dijawab'}
                                    </strong>
                                  </span>
                                  {!isCorrect && (
                                    <span className="text-neutral-500">
                                      Kunci:{' '}
                                      <strong className="text-[#0A0A0A]">
                                        {s.kunciJawaban}. {kunciText ?? ''}
                                      </strong>
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {!isEditing ? (
                    <div className="flex items-center justify-between gap-2 text-sm pt-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#D9F99D] text-[#0A0A0A] font-bold text-lg">{j.nilai}</span>
                        <span className="text-neutral-400">/100</span>
                        {j.feedback && <span className="text-neutral-600 ml-2 text-xs">"{j.feedback}"</span>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingNilaiId(j.id)}
                        className="text-xs font-semibold text-[#0A0A0A] hover:underline cursor-pointer"
                      >
                        Ubah Nilai
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        placeholder="Nilai (0-100)"
                        className="input-field w-full sm:w-32 text-sm"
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
                        type="button"
                        className="btn-primary text-sm py-2 px-4 shrink-0 justify-center"
                        onClick={() => handleSaveNilai(j.id)}
                        disabled={savingNilai === j.id || nilaiInput[j.id] === '' || nilaiInput[j.id] == null}
                      >
                        {savingNilai === j.id ? <Loader size={14} className="animate-spin" /> : 'Simpan Nilai'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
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
