import { useState, useEffect, useMemo } from 'react';
import {
  collection,
  query,
  doc,
  setDoc,
  serverTimestamp,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';
import {
  BookOpen,
  Search,
  ChevronRight,
  X,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/dateUtils';

export default function SiswaMateri() {
  const { currentUser } = useAuth();
  const { data: materiList, loading } = useCollection('materi', [
    orderBy('createdAt', 'desc'),
  ]);

  const [progresMap, setProgresMap] = useState({});
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('SEMUA');
  const [marking, setMarking] = useState(null);
  const [selectedMateri, setSelectedMateri] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    fetchProgres();
  }, [currentUser, materiList]);

  async function fetchProgres() {
    if (!currentUser || materiList.length === 0) return;
    const snap = await getDocs(
      query(collection(db, 'progres_materi'), where('siswaId', '==', currentUser.uid))
    );
    const map = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      map[data.materiId] = { id: d.id, ...data };
    });
    setProgresMap(map);
  }

  async function handleTandaiSelesai(materi) {
    if (marking || !currentUser) return;
    setMarking(materi.id);
    try {
      const progresId = `${currentUser.uid}_${materi.id}`;
      const existing = progresMap[materi.id];

      if (existing?.selesai) {
        await setDoc(
          doc(db, 'progres_materi', progresId),
          {
            siswaId: currentUser.uid,
            materiId: materi.id,
            selesai: false,
            progres: 50,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setProgresMap((p) => ({
          ...p,
          [materi.id]: { ...existing, selesai: false, progres: 50 },
        }));
      } else {
        await setDoc(
          doc(db, 'progres_materi', progresId),
          {
            siswaId: currentUser.uid,
            materiId: materi.id,
            selesai: true,
            progres: 100,
            completedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setProgresMap((p) => ({
          ...p,
          [materi.id]: { ...(existing ?? {}), selesai: true, progres: 100 },
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMarking(null);
    }
  }

  async function handleBukaMateri(materi) {
    setSelectedMateri(materi);
    if (!currentUser) return;

    const existing = progresMap[materi.id];
    if (!existing?.selesai && (existing?.progres ?? 0) < 50) {
      const progresId = `${currentUser.uid}_${materi.id}`;
      try {
        await setDoc(
          doc(db, 'progres_materi', progresId),
          {
            siswaId: currentUser.uid,
            materiId: materi.id,
            selesai: false,
            progres: 50,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setProgresMap((p) => ({
          ...p,
          [materi.id]: { ...(existing ?? {}), selesai: false, progres: 50 },
        }));
      } catch (err) {
        console.error(err);
      }
    }
  }

  const filterTabs = useMemo(() => {
    const base = ['SEMUA', 'PEMROGRAMAN WEB', 'UI/UX', 'BELUM SELESAI'];
    const extraCategories = materiList
      .map((m) => m.kategori?.trim().toUpperCase())
      .filter(Boolean);
    return Array.from(new Set([...base, ...extraCategories]));
  }, [materiList]);

  const filtered = useMemo(() => {
    return materiList.filter((m) => {
      const matchSearch =
        !search.trim() ||
        m.judul?.toLowerCase().includes(search.toLowerCase()) ||
        m.kategori?.toLowerCase().includes(search.toLowerCase()) ||
        m.deskripsi?.toLowerCase().includes(search.toLowerCase());

      if (!matchSearch) return false;

      const isDone = Boolean(progresMap[m.id]?.selesai);
      const kat = (m.kategori || '').trim().toUpperCase();

      if (activeFilter === 'SEMUA') return true;
      if (activeFilter === 'BELUM SELESAI') return !isDone;
      return kat === activeFilter;
    });
  }, [materiList, search, activeFilter, progresMap]);

  return (
    <AppLayout title="Materi">
      <div className="space-y-6 font-sans text-neutral-900">
        {/* Bar Filter & Pencarian */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {filterTabs.map((tab) => {
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`px-4 py-2 rounded-full text-[11px] font-bold tracking-wider uppercase whitespace-nowrap transition cursor-pointer ${active
                      ? 'bg-[#0A0A0A] text-white'
                      : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
                    }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 bg-white border border-neutral-200 rounded-full px-4 py-2 w-full sm:w-64">
            <Search size={15} className="text-neutral-400 shrink-0" />
            <input
              type="text"
              placeholder="Cari materi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-xs sm:text-sm text-neutral-800 placeholder-neutral-400 outline-none flex-1 min-w-0"
            />
          </div>
        </div>

        {/* Daftar Materi */}
        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <div className="rounded-[24px] bg-white border border-neutral-200 p-8">
            <EmptyState
              title="Belum ada materi"
              subtitle="Materi pembelajaran akan muncul di sini setelah guru menambahkannya"
              icon={BookOpen}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((m, idx) => {
              const prog = progresMap[m.id];
              const selesai = Boolean(prog?.selesai);
              const pct = selesai ? 100 : (prog?.progres ?? 0);

              let statusLabel = 'BELUM MULAI';
              let actionLabel = 'MULAI BELAJAR';
              let isLimeCard = false;

              if (selesai) {
                statusLabel = 'SELESAI';
                actionLabel = 'BUKA MATERI';
              } else if (pct > 0) {
                statusLabel = 'LANJUTKAN';
                actionLabel = 'BUKA MATERI';
                isLimeCard = true;
              } else if (idx === 2 && !m.fileUrl && !m.videoUrl) {
                statusLabel = 'BARU';
              }

              const metaInfo = [
                m.tipe || (m.fileUrl ? 'PDF' : m.videoUrl ? 'VIDEO' : 'MATERI'),
                m.durasi || m.kategori || 'PEMBELAJARAN',
              ]
                .filter(Boolean)
                .join(' · ')
                .toUpperCase();

              return (
                <div
                  key={m.id}
                  className={`rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition ${isLimeCard
                      ? 'bg-[#A3E635] text-neutral-950 border border-[#84CC16]'
                      : 'bg-white text-neutral-900 border border-neutral-200/90'
                    }`}
                >
                  {/* Top Bar: Nomor & Badge Status */}
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span
                        className={`text-xs font-mono font-bold tracking-wider ${isLimeCard ? 'text-neutral-900/80' : 'text-neutral-400'
                          }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest uppercase ${isLimeCard
                            ? 'bg-neutral-950/15 text-neutral-950'
                            : selesai
                              ? 'bg-neutral-950 text-white'
                              : 'bg-[#ECFCCB] text-[#3F6212]'
                          }`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    {/* Icon Buku */}
                    <div className="mb-4">
                      <BookOpen
                        size={26}
                        strokeWidth={1.75}
                        className={isLimeCard ? 'text-neutral-950' : 'text-neutral-900'}
                      />
                    </div>

                    {/* Judul & Meta */}
                    <h3 className="text-xl font-bold tracking-tight leading-snug">
                      {m.judul}
                    </h3>
                    <p
                      className={`text-[11px] font-bold tracking-wider uppercase mt-1.5 ${isLimeCard ? 'text-neutral-900/75' : 'text-neutral-400'
                        }`}
                    >
                      {metaInfo}
                    </p>
                  </div>

                  {/* Progress Bar & Tombol Aksi */}
                  <div className="space-y-4">
                    <div
                      className={`w-full h-1.5 rounded-full overflow-hidden ${isLimeCard ? 'bg-neutral-950/20' : 'bg-neutral-200'
                        }`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${isLimeCard ? 'bg-neutral-950' : 'bg-[#84CC16]'
                          }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBukaMateri(m)}
                      className={`w-full rounded-xl py-3.5 px-5 flex items-center justify-between text-xs font-extrabold tracking-wider uppercase transition cursor-pointer ${isLimeCard
                          ? 'bg-[#B9F154] hover:bg-[#C7F772] text-neutral-950 border border-neutral-950/15'
                          : 'bg-[#F8F8F7] hover:bg-neutral-100 text-neutral-900 border border-neutral-200'
                        }`}
                    >
                      <span>{actionLabel}</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Detail Materi */}
      {selectedMateri && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-[26px] bg-white border border-neutral-200 p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#ECFCCB] text-[#3F6212] text-[10px] font-bold uppercase tracking-wider mb-2">
                  {selectedMateri.kategori || 'Materi'}
                </span>
                <h3 className="text-xl font-bold text-neutral-900">
                  {selectedMateri.judul}
                </h3>
                {selectedMateri.createdAt && (
                  <p className="text-xs text-neutral-400 mt-1">
                    Dibuat: {formatDate(selectedMateri.createdAt)}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedMateri(null)}
                className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
              {selectedMateri.deskripsi || 'Tidak ada deskripsi tambahan.'}
            </p>

            {selectedMateri.videoUrl && getYouTubeId(selectedMateri.videoUrl) && (
              <div className="rounded-2xl overflow-hidden aspect-video bg-neutral-100">
                <iframe
                  src={`https://www.youtube.com/embed/${getYouTubeId(selectedMateri.videoUrl)}`}
                  className="w-full h-full"
                  title={selectedMateri.judul}
                  allowFullScreen
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-neutral-100">
              {selectedMateri.fileUrl && (
                <a
                  href={selectedMateri.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold"
                >
                  <ExternalLink size={14} />
                  Buka File
                </a>
              )}

              {selectedMateri.videoUrl && (
                <a
                  href={selectedMateri.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold"
                >
                  <ExternalLink size={14} />
                  Tonton Video
                </a>
              )}

              <button
                type="button"
                onClick={() => handleTandaiSelesai(selectedMateri)}
                disabled={marking === selectedMateri.id}
                className="ml-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A0A0A] hover:bg-neutral-800 text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 size={14} />
                {progresMap[selectedMateri.id]?.selesai
                  ? 'Tandai Belum Selesai'
                  : 'Tandai Selesai'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function getYouTubeId(url) {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}