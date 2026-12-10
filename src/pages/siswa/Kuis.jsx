import { useState, useEffect, useRef } from 'react';
import {
  collection,
  query,
  orderBy,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ClipboardList,
  Clock,
  CheckCircle,
  Play,
  AlertCircle,
} from 'lucide-react';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useCollection } from '../../hooks/useFirestore';
import AppLayout from '../../components/layout/AppLayout';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function SiswaKuis() {
  const { currentUser, userProfile } = useAuth();
  const { data: kuisList, loading } = useCollection('kuis', [orderBy('createdAt', 'desc')]);
  const [jawabanMap, setJawabanMap] = useState({});
  const [loadingMap, setLoadingMap] = useState(false);

  // Quiz state
  const [activeKuis, setActiveKuis] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!currentUser || kuisList.length === 0) return;
    fetchJawaban();
  }, [currentUser, kuisList]);

  async function fetchJawaban() {
    setLoadingMap(true);
    const snap = await getDocs(
      query(collection(db, 'jawaban_kuis'), where('siswaId', '==', currentUser.uid))
    );
    const map = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      map[data.kuisId] = { id: d.id, ...data };
    });
    setJawabanMap(map);
    setLoadingMap(false);
  }

  function startKuis(kuis) {
    setActiveKuis(kuis);
    setAnswers({});
    setSubmitted(false);
    setTimeLeft(kuis.durasiMenit * 60);
  }

  useEffect(() => {
    if (!activeKuis || submitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKuis, submitted]);

  async function handleSubmit(autoSubmit = false) {
    if (submitting) return;
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'jawaban_kuis'), {
        kuisId: activeKuis.id,
        siswaId: currentUser.uid,
        siswaNama: userProfile?.nama ?? 'Siswa',
        jawaban: answers,
        status: 'menunggu_koreksi',
        nilai: null,
        feedback: '',
        submittedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setJawabanMap((m) => ({
        ...m,
        [activeKuis.id]: { kuisId: activeKuis.id, status: 'menunggu_koreksi' },
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  const isUrgent = timeLeft < 60;

  return (
    <AppLayout title="Kuis">
      {loading || loadingMap ? (
        <LoadingSpinner />
      ) : kuisList.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Belum ada kuis"
            subtitle="Kuis dari guru akan muncul di sini"
            icon={ClipboardList}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {kuisList.map((k) => {
            const jawaban = jawabanMap[k.id];
            return (
              <div key={k.id} className="card flex flex-col gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] flex items-center justify-center">
                  <ClipboardList size={20} className="text-[#6D5DF6]" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#1e1b4b] mb-1">{k.judul}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{k.deskripsi}</p>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1"><Clock size={13} />{k.durasiMenit} menit</span>
                  <span>{k.soal?.length ?? 0} soal</span>
                </div>
                <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  {jawaban ? (
                    <div className="flex flex-col gap-1">
                      <Badge status={jawaban.status} />
                      {jawaban.nilai != null && (
                        <span className="text-lg font-bold text-[#6D5DF6]">{jawaban.nilai} / 100</span>
                      )}
                      {jawaban.feedback && (
                        <p className="text-xs text-gray-400 italic">"{jawaban.feedback}"</p>
                      )}
                    </div>
                  ) : (
                    <button className="btn-primary text-sm" onClick={() => startKuis(k)}>
                      <Play size={14} />
                      Mulai Kuis
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Active Quiz Modal */}
      {activeKuis && (
        <div className="fixed inset-0 bg-[#EDE9FE] z-50 overflow-y-auto">
          <div className="max-w-2xl mx-auto p-4 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#1e1b4b]">{activeKuis.judul}</h2>
                <p className="text-sm text-gray-500">{activeKuis.soal.length} soal</p>
              </div>
              {!submitted && (
                <div
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold text-lg ${
                    isUrgent ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-[#EDE9FE] text-[#6D5DF6]'
                  }`}
                >
                  <Clock size={18} />
                  {formatTime(timeLeft)}
                </div>
              )}
            </div>

            {submitted ? (
              <div className="card flex flex-col items-center gap-4 py-12">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle size={32} className="text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-[#1e1b4b]">Kuis Dikumpulkan!</h3>
                <p className="text-gray-500 text-center">
                  Jawabanmu sudah diterima. Tunggu koreksi dari guru.
                </p>
                <button
                  className="btn-primary"
                  onClick={() => setActiveKuis(null)}
                >
                  Kembali ke Daftar Kuis
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-5 mb-6">
                  {activeKuis.soal.map((soal, idx) => (
                    <div key={soal.id ?? idx} className="card">
                      <p className="font-semibold text-[#1e1b4b] mb-4">
                        {idx + 1}. {soal.pertanyaan}
                      </p>
                      <div className="space-y-2">
                        {Object.entries(soal.opsi).map(([key, text]) => (
                          <label
                            key={key}
                            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border-2 transition-colors ${
                              answers[soal.id ?? idx] === key
                                ? 'border-[#6D5DF6] bg-[#EDE9FE]'
                                : 'border-gray-200 hover:border-[#DDD6FE]'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`soal-${soal.id ?? idx}`}
                              value={key}
                              checked={answers[soal.id ?? idx] === key}
                              onChange={() =>
                                setAnswers((a) => ({ ...a, [soal.id ?? idx]: key }))
                              }
                              className="sr-only"
                            />
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                answers[soal.id ?? idx] === key
                                  ? 'bg-[#6D5DF6] text-white'
                                  : 'bg-gray-200 text-gray-500'
                              }`}
                            >
                              {key}
                            </span>
                            <span className="text-sm text-[#1e1b4b]">{text}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    className="btn-secondary flex-1 justify-center"
                    onClick={() => {
                      clearInterval(timerRef.current);
                      setActiveKuis(null);
                    }}
                  >
                    Batalkan
                  </button>
                  <button
                    className="btn-primary flex-1 justify-center"
                    onClick={() => handleSubmit(false)}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Mengumpulkan...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={16} />
                        Kumpulkan Jawaban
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
