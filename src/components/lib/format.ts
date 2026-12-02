/**
 * Format amount in poisha → BDT currency string.
 * 100 poisha = ৳1
 */
export const formatBDT = (poisha: number) =>
  `৳${(poisha / 100).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/**
 * Format a date → "Nov 08, 2025"
 */
export const formatDate = (d: string | Date) =>
  new Date(d).toLocaleDateString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });

/**
 * Format a date → "Nov 08, 2025, 02:30 PM"
 */
export const formatDateTime = (d: string | Date) =>
  new Date(d).toLocaleString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

/**
 * Relative time — "just now", "5m ago", "2h ago", "3d ago"
 */
export const relativeTime = (d: string | Date) => {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(d);
};