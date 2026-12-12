/**
 * Unified Firestore helpers — otomatis pakai demo shim atau Firebase asli.
 * Gunakan fungsi-fungsi ini di semua halaman sebagai pengganti import langsung.
 */
import { IS_DEMO_MODE, db } from '../config/firebase';
import {
  collection, query, getDocs, addDoc, updateDoc, deleteDoc,
  doc, setDoc, where, orderBy, serverTimestamp as fbServerTimestamp,
} from 'firebase/firestore';
import {
  demoGetDocs, demoAddDoc, demoUpdateDoc, demoDeleteDoc, demoSetDoc,
} from '../demo/demoFirestore';

/** serverTimestamp — returns demo-compatible value in demo mode */
export function serverTimestamp() {
  if (IS_DEMO_MODE) return { toDate: () => new Date() };
  return fbServerTimestamp();
}

/**
 * queryDocs(collectionName, filters)
 * filters: [{ field, op, value }]  — only '==' supported in demo mode
 */
export async function queryDocs(collectionName, filters = []) {
  if (IS_DEMO_MODE) {
    return demoGetDocs(collectionName, filters);
  }
  const constraints = filters.map(({ field, op, value }) => where(field, op, value));
  const snap = await getDocs(query(collection(db, collectionName), ...constraints));
  return {
    docs: snap.docs.map((d) => ({ id: d.id, data: () => ({ id: d.id, ...d.data() }) })),
    size: snap.size,
  };
}

/** addDocument — adds to collection, returns { id } */
export async function addDocument(collectionName, data) {
  if (IS_DEMO_MODE) return demoAddDoc(collectionName, data);
  const ref = await addDoc(collection(db, collectionName), { ...data, createdAt: fbServerTimestamp() });
  return { id: ref.id };
}

/** updateDocument — merges data into existing doc */
export async function updateDocument(collectionName, id, data) {
  if (IS_DEMO_MODE) { demoUpdateDoc(collectionName, id, data); return; }
  await updateDoc(doc(db, collectionName, id), data);
}

/** deleteDocument */
export async function deleteDocument(collectionName, id) {
  if (IS_DEMO_MODE) { demoDeleteDoc(collectionName, id); return; }
  await deleteDoc(doc(db, collectionName, id));
}

/** setDocument — creates or merges */
export async function setDocument(collectionName, id, data, options = {}) {
  if (IS_DEMO_MODE) { demoSetDoc(collectionName, id, data, options); return; }
  await setDoc(doc(db, collectionName, id), data, options);
}
