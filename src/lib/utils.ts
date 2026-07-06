/** Format bytes to human-readable string */
export function formatBytes(bytes: number | null | undefined, decimals = 1): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

/** Format seconds to mm:ss or hh:mm:ss */
export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Format date to locale string */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/** Get file type icon emoji */
export function fileTypeIcon(type: string): string {
  return type === 'audio' ? '🎵' : '🎬';
}

/** Combine class names conditionally */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Shared status → badge-class mapping used across FileCard, CompressionCard, FileDetailPage */
export const STATUS_BADGE_CLASS: Record<string, string> = {
  uploaded: 'badge-uploaded',
  processing: 'badge-processing',
  done: 'badge-done',
  failed: 'badge-failed',
};

/** Shared dark input style for form fields (YouTube, SoundCloud pages, etc.) */
export const darkInputStyle: React.CSSProperties = {
  border: '1px solid var(--border)',
  background: '#151522',
  color: 'var(--text-primary)',
  borderRadius: 12,
  padding: '12px 14px 12px 18px',
  outline: 'none',
  width: '100%',
  appearance: 'none',
  WebkitAppearance: 'none',
  MozAppearance: 'none',
};

/** Returns the current local datetime string for use as a `min` value on datetime-local inputs. */
export function getMinDateTimeLocal(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}
