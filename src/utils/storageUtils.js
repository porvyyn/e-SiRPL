import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

const FIRESTORE_FALLBACK_MAX_BYTES = 700 * 1024; // ~700 KB safe under 1 MB Firestore doc limit

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Gagal membaca file lokal.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Upload file ke Firebase Storage dengan fallback Data URL untuk file <= 700 KB
 * apabila Storage belum diaktifkan atau ditolak oleh rules.
 */
export async function uploadFileWithFallback(storage, path, file, onProgress) {
  if (!file) return { url: '', name: '' };

  try {
    const storageRef = ref(storage, path);
    const url = await new Promise((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, file);
      let settled = false;
      let lastBytes = 0;

      // Jika dalam 8 detik tidak ada progress sama sekali, hentikan agar tidak menggantung
      const stallTimer = setTimeout(() => {
        if (!settled && lastBytes === 0) {
          settled = true;
          try {
            task.cancel();
          } catch {
            // ignore cancel error
          }
          reject(Object.assign(new Error('Upload timeout'), { code: 'storage/timeout' }));
        }
      }, 8000);

      task.on(
        'state_changed',
        (snap) => {
          lastBytes = snap.bytesTransferred;
          if (snap.totalBytes > 0 && onProgress) {
            onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
          }
        },
        (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(stallTimer);
          reject(err);
        },
        async () => {
          if (settled) return;
          settled = true;
          clearTimeout(stallTimer);
          try {
            const downloadUrl = await getDownloadURL(task.snapshot.ref);
            resolve(downloadUrl);
          } catch (err) {
            reject(err);
          }
        }
      );
    });

    return { url, name: file.name };
  } catch (err) {
    if (file.size <= FIRESTORE_FALLBACK_MAX_BYTES) {
      if (onProgress) onProgress(100);
      const dataUrl = await readFileAsDataUrl(file);
      return { url: dataUrl, name: file.name };
    }
    const code = err?.code || 'storage/error';
    throw Object.assign(
      new Error(`Upload file gagal (${code}). Gunakan file maksimal 700 KB atau simpan tanpa file.`),
      { code }
    );
  }
}
