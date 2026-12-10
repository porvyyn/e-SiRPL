/**
 * Format a Firestore Timestamp or Date to locale string.
 */
export function formatDate(ts) {
  if (!ts) return '-';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateTime(ts) {
  if (!ts) return '-';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns a human-friendly "time remaining" label.
 */
export function timeRemaining(deadline) {
  if (!deadline) return null;
  const now = new Date();
  const target = deadline.toDate ? deadline.toDate() : new Date(deadline);
  const diff = target - now;

  if (diff <= 0) return 'Sudah lewat';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 0) return `${days} hari lagi`;
  if (hours > 0) return `${hours} jam lagi`;
  return 'Kurang dari 1 jam';
}

/**
 * Check if deadline has passed.
 */
export function isDeadlinePassed(deadline) {
  if (!deadline) return false;
  const target = deadline.toDate ? deadline.toDate() : new Date(deadline);
  return target < new Date();
}
