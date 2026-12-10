import { useState } from 'react';
import {
  collection,
  query,
  orderBy,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  where,
  getDocs,
} from 'firebase/firestore';
import {
  BookOpen,
  Download,
  Play,
  CheckCircle,
  Search,
  ExternalLink,
} from 'lucide-react';
const Youtube = Play;
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate } from '../../utils/dateUtils';
import { useEffect } from 'react';

export default function SiswaMateri() {
  const { currentUser } = useAuth();
  const { data: materiList, loading } = useCollection('materi', [orderBy('createdAt', 'desc')]);
  const [progresMap, setProgresMap] = useState({});
  const [search, setSearch] = useState('');
  const [marking, setMarking] = useState(null);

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
    if (marking) return;
    setMarking(materi.id);
    try {
      const progresId = `${currentUser.uid}_${materi.id}`;
      const existing = progresMap[materi.id];

      if (existing?.selesai) {
        // Toggle off
        await setDoc(doc(db, 'progres_materi', progresId), {
          siswaId: currentUser.uid,
          materiId: materi.id,
          selesai: false,
          updatedAt: serverTimestamp(),
        }, { merge: true });
        setProgresMap((p) => ({ ...p, [materi.id]: { ...existing, selesai: false } }));
      } else {
        // Mark done
        await setDoc(doc(db, 'progres_materi', progresId), {
          siswaId: currentUser.uid,
          materiId: materi.id,
          selesai: true,
          completedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
        setProgresMap((p) => ({ ...p, [materi.id]: { ...(existing ?? {}), selesai: true } }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMarking(null);
    }
  }

  const filtered = materiList.filter(
    (m) =>
      m.judul?.toLowerCase().includes(search.toLowerCase()) ||
      m.kategori?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout title="Materi Pembelajaran">
      {/* Search */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2.5 flex-1 max-w-sm shadow-sm">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Cari materi atau topik..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none flex-1"
          />
        </div>
        <span className="text-sm text-gray-400">{filtered.length} materi</span>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Belum ada materi"
            subtitle="Materi pembelajaran akan muncul di sini setelah guru menambahkannya"
            icon={BookOpen}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((m) => {
            const selesai = progresMap[m.id]?.selesai ?? false;
            return (
              <div
                key={m.id}
                className={`card flex flex-col gap-3 relative ${selesai ? 'ring-2 ring-green-300' : ''}`}
              >
                {selesai && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 text-xs text-green-600 font-semibold">
                    <CheckCircle size={14} />
                    Selesai
                  </div>
                )}

                <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] flex items-center justify-center">
                  <BookOpen size={20} className="text-[#6D5DF6]" />
                </div>

                <div>
                  <span className="text-xs bg-[#EDE9FE] text-[#6D5DF6] font-medium px-2 py-0.5 rounded-full">
                    {m.kategori}
                  </span>
                  <h3 className="font-bold text-[#1e1b4b] mt-2 mb-1 leading-snug">{m.judul}</h3>
                  <p className="text-sm text-gray-500 line-clamp-3">{m.deskripsi}</p>
                </div>

                {/* Video Preview */}
                {m.videoUrl && getYouTubeId(m.videoUrl) && (
                  <div className="rounded-xl overflow-hidden aspect-video bg-gray-100">
                    <iframe
                      src={`https://www.youtube.com/embed/${getYouTubeId(m.videoUrl)}`}
                      className="w-full h-full"
                      title={m.judul}
                      allowFullScreen
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100 flex-wrap">
                  {m.fileUrl && (
                    <a
                      href={m.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-medium text-[#6D5DF6] bg-[#EDE9FE] hover:bg-[#DDD6FE] px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Download size={12} />
                      Unduh File
                    </a>
                  )}
                  {m.videoUrl && (
                    <a
                      href={m.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs font-medium text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Youtube size={12} />
                      Tonton
                    </a>
                  )}
                  <button
                    onClick={() => handleTandaiSelesai(m)}
                    disabled={marking === m.id}
                    className={`ml-auto flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                      selesai
                        ? 'bg-green-100 text-green-600 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    <CheckCircle size={12} />
                    {selesai ? 'Tandai Belum' : 'Tandai Selesai'}
                  </button>
                </div>

                <p className="text-xs text-gray-300">{formatDate(m.createdAt)}</p>
              </div>
            );
          })}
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
