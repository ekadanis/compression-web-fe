import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { DarkSelect } from '../components/DarkSelect';
import { compressionsApi } from '../api/compressions';
import { filesApi } from '../api/files';
import type { CreateCompressionPayload, File } from '../types';
import { getErrorMessage } from '../lib/utils';

// Config options
const VIDEO_FORMATS = ['mp4', 'mkv', 'avi', 'mov'];
const AUDIO_FORMATS = ['mp3', 'wav', 'aac', 'ogg'];
const VIDEO_CODECS = ['libx264', 'libx265', 'libvpx-vp9', 'copy'];
const AUDIO_CODECS = ['libmp3lame', 'aac', 'libvorbis', 'pcm_s16le', 'copy'];
const RESOLUTIONS = ['1920:1080', '1280:720', '854:480', '640:360'];
const FPS_OPTIONS = ['24', '30', '60'];
const SAMPLE_RATES = ['22050', '44100', '48000'];
const CHANNELS = ['mono', 'stereo'];

const getDefaultForm = (mediaType: 'video' | 'audio') => ({
  format: mediaType === 'video' ? 'mp4' : 'mp3',
  codec: mediaType === 'video' ? 'libx264' : 'libmp3lame',
  bitrate: '2000',
  resolution: '1280:720',
  fps: '30',
  audio_bitrate: '128',
  sample_rate: '44100',
  channel: 'stereo',
  is_recommended: false,
});

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      {children}
    </div>
  );
}

export function CompressionConfigPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileId = Number(id);

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(getDefaultForm('video'));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadFile = async () => {
      setLoading(true);
      try {
        const loadedFile = await filesApi.get(fileId);
        if (cancelled) return;

        setFile(loadedFile);
        setForm(getDefaultForm(loadedFile.type));
      } catch (err: unknown) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'Failed to load file.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadFile();

    return () => { cancelled = true; };
  }, [fileId, navigate]);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));
  const setValue = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      if (!file) return;
      const payload: Record<string, unknown> = { file_id: fileId, format: form.format };
      if (file.type === 'video') {
        payload.codec       = form.codec;
        payload.bitrate     = form.bitrate ? Number(form.bitrate) : undefined;
        payload.resolution  = form.resolution || undefined;
        payload.fps         = form.fps ? Number(form.fps) : undefined;
        payload.audio_bitrate = form.audio_bitrate ? Number(form.audio_bitrate) : undefined;
      } else {
        payload.codec         = form.codec;
        payload.audio_bitrate = form.audio_bitrate ? Number(form.audio_bitrate) : undefined;
        payload.sample_rate   = form.sample_rate ? Number(form.sample_rate) : undefined;
        payload.channel       = form.channel;
      }
      payload.is_recommended = form.is_recommended;
      await compressionsApi.create(payload as unknown as CreateCompressionPayload);
      navigate(`/files/${fileId}`);
    } catch (err: unknown) {
      const resp = (err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } }).response;
      const msgs = resp?.data?.errors;
      setError(msgs ? Object.values(msgs).flat().join(' ') : getErrorMessage(err, 'Failed to start compression.'));
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <AppLayout>
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
        <div className="spinner" style={{ width: 36, height: 36 }} />
      </div>
    </AppLayout>
  );

  if (!file) return (
    <AppLayout>
      <div className="fade-in" style={{ maxWidth: 560 }}>
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#fca5a5', marginBottom: 20 }}>
            {error}
          </div>
        )}
        <button className="btn-secondary" onClick={() => navigate('/')}>Back to Dashboard</button>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="fade-in" style={{ maxWidth: 560 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, fontSize: 13, color: 'var(--text-secondary)' }}>
          <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 0 }}>Dashboard</button>
          <span>/</span>
          <button onClick={() => navigate(`/files/${fileId}`)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 0 }}>File Detail</button>
          <span>/</span>
          <span style={{ color: 'var(--text-primary)' }}>New Compression</span>
        </div>

        <h1 className="page-title">Configure Compression</h1>
        <p className="page-subtitle">Set FFMPEG parameters for this {file.type} compression</p>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#fca5a5', marginBottom: 20 }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              {/* Format */}
              <Field label="Output Format">
                <DarkSelect value={form.format} options={(file.type === 'video' ? VIDEO_FORMATS : AUDIO_FORMATS).map(f => ({ value: f, label: `.${f}` }))} onChange={(newFormat) => {
                  let newCodec = form.codec;
                  if (file.type === 'audio') {
                    if (newFormat === 'mp3') newCodec = 'libmp3lame';
                    if (newFormat === 'aac') newCodec = 'aac';
                    if (newFormat === 'ogg') newCodec = 'libvorbis';
                    if (newFormat === 'wav') newCodec = 'pcm_s16le';
                  }
                  setForm(f => ({ ...f, format: newFormat, codec: newCodec }));
                }} />
              </Field>

              {/* Codec */}
              <Field label="Codec">
                <DarkSelect value={form.codec} options={(file.type === 'video' ? VIDEO_CODECS : AUDIO_CODECS).map(c => ({ value: c, label: c }))} onChange={(value) => setValue('codec', value)} />
              </Field>

              {file.type === 'video' ? (
                <>
                  <Field label="Video Bitrate (kbps)">
                    <input type="number" className="form-input" value={form.bitrate} onChange={set('bitrate')} placeholder="e.g. 2000" min={100} />
                  </Field>
                  <Field label="Resolution">
                    <DarkSelect value={form.resolution} options={[{ value: '', label: 'Keep original' }, ...RESOLUTIONS.map(r => ({ value: r, label: r.replace(':', '×') }))]} onChange={(value) => setValue('resolution', value)} />
                  </Field>
                  <Field label="FPS">
                    <DarkSelect value={form.fps} options={[{ value: '', label: 'Keep original' }, ...FPS_OPTIONS.map(f => ({ value: f, label: `${f} fps` }))]} onChange={(value) => setValue('fps', value)} />
                  </Field>
                  <Field label="Audio Bitrate (kbps)">
                    <input type="number" className="form-input" value={form.audio_bitrate} onChange={set('audio_bitrate')} placeholder="e.g. 128" min={32} />
                  </Field>
                </>
              ) : (
                <>
                  <Field label="Audio Bitrate (kbps)">
                    <input type="number" className="form-input" value={form.audio_bitrate} onChange={set('audio_bitrate')} placeholder="e.g. 128" min={32} />
                  </Field>
                  <Field label="Sample Rate">
                    <DarkSelect value={form.sample_rate} options={SAMPLE_RATES.map(r => ({ value: r, label: `${r} Hz` }))} onChange={(value) => setValue('sample_rate', value)} />
                  </Field>
                  <Field label="Channel">
                    <DarkSelect value={form.channel} options={CHANNELS.map(c => ({ value: c, label: c }))} onChange={(value) => setValue('channel', value)} />
                  </Field>
                </>
              )}
            </div>

            {/* Recommended toggle */}
            <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                id="recommended"
                type="checkbox"
                checked={form.is_recommended}
                onChange={e => setForm(f => ({ ...f, is_recommended: e.target.checked }))}
                style={{ width: 16, height: 16, accentColor: '#7c3aed' }}
              />
              <label htmlFor="recommended" style={{ fontSize: 14, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                ⭐ Mark as recommended compression
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? <><span className="spinner" /> Starting…</> : '🚀 Start Compression'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate(`/files/${fileId}`)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
