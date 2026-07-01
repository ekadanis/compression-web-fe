import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { filesApi } from '../api/files';
import { formatBytes } from '../lib/utils';

type MediaType = 'audio' | 'video';

interface UploadPageProps {
  mediaType: MediaType;
}

const MEDIA_CONFIG: Record<MediaType, { allowed: string[]; accept: string; title: string; subtitle: string; icon: string; button: string }> = {
  video: {
    allowed: ['mp4', 'mkv', 'avi', 'mov'],
    accept: 'video/*,.mkv',
    title: 'Upload Video',
    subtitle: 'Supported: MP4, MKV, AVI, MOV',
    icon: '🎬',
    button: '⬆️ Upload Video',
  },
  audio: {
    allowed: ['mp3', 'wav', 'aac', 'ogg', 'm4a'],
    accept: 'audio/*,.aac,.ogg,.m4a',
    title: 'Upload Audio',
    subtitle: 'Supported: MP3, WAV, AAC, OGG, M4A',
    icon: '🎵',
    button: '⬆️ Upload Audio',
  },
};

export function UploadPage({ mediaType }: UploadPageProps) {
  const [file, setFile] = useState<globalThis.File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadStartedAtRef = useRef<number | null>(null);
  const navigate = useNavigate();
  const config = MEDIA_CONFIG[mediaType];

  const validate = (f: globalThis.File): string => {
    const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
    if (!config.allowed.includes(ext)) return `File type .${ext} is not supported for ${mediaType} upload.`;
    if (f.size > 512 * 1024 * 1024 * 1024) return 'File exceeds 512 MB limit.';
    return '';
  };

  const pick = (f: globalThis.File) => {
    const err = validate(f);
    if (err) { setError(err); return; }
    setError('');
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) pick(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    uploadStartedAtRef.current = Date.now();
    setUploading(true); setProgress(0); setRemainingSeconds(null); setError('');
    try {
      const uploaded = await filesApi.upload(file, ({ percent, loaded, total }) => {
        setProgress(Math.min(100, Math.max(0, percent)));

        const startedAt = uploadStartedAtRef.current;
        if (!startedAt || loaded <= 0 || total <= loaded) {
          setRemainingSeconds(null);
          return;
        }

        const elapsedSeconds = (Date.now() - startedAt) / 1000;
        const bytesPerSecond = loaded / elapsedSeconds;
        if (elapsedSeconds < 1 || bytesPerSecond <= 0) {
          setRemainingSeconds(null);
          return;
        }

        setRemainingSeconds(Math.ceil((total - loaded) / bytesPerSecond));
      });
      navigate(`/files/${uploaded.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Upload failed.');
    } finally {
      setUploading(false);
      uploadStartedAtRef.current = null;
    }
  };

  const estimateText = getUploadEstimateText(progress, remainingSeconds);

  return (
    <AppLayout>
      <div className="fade-in" style={{ maxWidth: 620 }}>
        <h1 className="page-title">{config.title}</h1>
        <p className="page-subtitle">{config.subtitle}</p>

        {/* Dropzone */}
        <div
          className={`dropzone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          style={{ marginBottom: 24 }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={config.accept}
            style={{ display: 'none' }}
            onChange={e => { const f = e.target.files?.[0]; if (f) pick(f); }}
          />

          {file ? (
            <div>
              <div style={{ fontSize: 48, marginBottom: 12 }}>
                {config.icon}
              </div>
              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                {file.name}
              </p>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                {formatBytes(file.size)} · Click to change
              </p>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: 48, marginBottom: 12 }}>☁️</p>
              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                Drag & drop your {mediaType} file here
              </p>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>
                or click to browse
              </p>
              <span className="btn-secondary" style={{ display: 'inline-flex' }}>
                Browse Files
              </span>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#fca5a5', marginBottom: 16,
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Upload progress */}
        {uploading && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Uploading…</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#c4b5fd' }}>{progress}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
            <p style={{ marginTop: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
              {estimateText}
            </p>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            className="btn-primary"
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? <><span className="spinner" /> Uploading…</> : config.button}
          </button>
          <button className="btn-secondary" onClick={() => navigate('/')}>Cancel</button>
        </div>
      </div>
    </AppLayout>
  );
}

function getUploadEstimateText(progress: number, remainingSeconds: number | null): string {
  if (progress >= 99) {
    return 'Hampir selesai...';
  }

  if (remainingSeconds === null) {
    return 'Menghitung estimasi selesai...';
  }

  return `Estimasi selesai dalam ${formatRemainingTime(remainingSeconds)}`;
}

function formatRemainingTime(seconds: number): string {
  if (seconds <= 1) {
    return 'kurang dari 1 detik';
  }

  if (seconds < 60) {
    return `${seconds} detik`;
  }

  const minutes = Math.floor(seconds / 60);
  const restSeconds = seconds % 60;

  if (restSeconds === 0) {
    return `${minutes} menit`;
  }

  return `${minutes} menit ${restSeconds} detik`;
}
