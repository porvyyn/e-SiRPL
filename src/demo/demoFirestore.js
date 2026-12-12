/**
 * Demo Firestore shims — mengembalikan data dummy saat IS_DEMO_MODE = true.
 * Fungsi ini memiliki signature yang sama dengan fungsi Firestore asli
 * sehingga bisa digunakan sebagai drop-in replacement.
 */
import {
  DEMO_MATERI,
  DEMO_KUIS,
  DEMO_TUGAS,
  DEMO_JAWABAN_KUIS,
  DEMO_PENGUMPULAN_TUGAS,
  DEMO_PROGRES_MATERI,
  DEMO_ALL_SISWA,
  DEMO_NILAI_REKAP,
} from './demoData';

// In-memory mutable stores (reset on page refresh, as expected for demo)
const stores = {
  materi: [...DEMO_MATERI],
  kuis: [...DEMO_KUIS],
  tugas: [...DEMO_TUGAS],
  jawaban_kuis: [...DEMO_JAWABAN_KUIS],
  pengumpulan_tugas: [...DEMO_PENGUMPULAN_TUGAS],
  progres_materi: [...DEMO_PROGRES_MATERI],
  users: [...DEMO_ALL_SISWA],
};

// ── getDocs shim ──────────────────────────────────────────────────────────────
export function demoGetDocs(collectionName, filters = []) {
  let docs = [...(stores[collectionName] ?? [])];

  filters.forEach(({ field, op, value }) => {
    if (op === '==') docs = docs.filter((d) => d[field] === value);
  });

  return {
    docs: docs.map((d) => ({ id: d.id, data: () => d })),
    size: docs.length,
  };
}

// ── addDoc shim ───────────────────────────────────────────────────────────────
export function demoAddDoc(collectionName, data) {
  const id = `demo-${collectionName}-${Date.now()}`;
  const newDoc = { id, ...data };
  if (!stores[collectionName]) stores[collectionName] = [];
  stores[collectionName].push(newDoc);
  return { id };
}

// ── updateDoc shim ────────────────────────────────────────────────────────────
export function demoUpdateDoc(collectionName, id, data) {
  if (!stores[collectionName]) return;
  const idx = stores[collectionName].findIndex((d) => d.id === id);
  if (idx !== -1) {
    stores[collectionName][idx] = { ...stores[collectionName][idx], ...data };
  }
}

// ── deleteDoc shim ────────────────────────────────────────────────────────────
export function demoDeleteDoc(collectionName, id) {
  if (!stores[collectionName]) return;
  stores[collectionName] = stores[collectionName].filter((d) => d.id !== id);
}

// ── setDoc shim ───────────────────────────────────────────────────────────────
export function demoSetDoc(collectionName, id, data, options = {}) {
  if (!stores[collectionName]) stores[collectionName] = [];
  const idx = stores[collectionName].findIndex((d) => d.id === id);
  if (idx !== -1) {
    stores[collectionName][idx] = options.merge
      ? { ...stores[collectionName][idx], ...data }
      : { id, ...data };
  } else {
    stores[collectionName].push({ id, ...data });
  }
}

// ── Nilai rekap helper ────────────────────────────────────────────────────────
export function getDemoNilaiRekap() {
  return DEMO_NILAI_REKAP;
}
