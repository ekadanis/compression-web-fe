import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Compression, CreateCompressionPayload } from '../types';

const get = vi.fn();
const post = vi.fn();
const del = vi.fn();

vi.mock('../lib/axios', () => ({
  default: {
    get: (...args: unknown[]) => get(...args),
    post: (...args: unknown[]) => post(...args),
    delete: (...args: unknown[]) => del(...args),
  },
}));

import { compressionsApi } from './compressions';

function makeCompression(overrides: Partial<Compression> = {}): Compression {
  return {
    id: 10,
    file_id: 3,
    format: 'mp4',
    codec: null,
    bitrate: null,
    resolution: null,
    fps: null,
    audio_bitrate: null,
    sample_rate: null,
    channel: null,
    size: 100,
    path: null,
    url: null,
    is_recommended: false,
    status: 'done',
    error_message: null,
    created_at: '',
    updated_at: '',
    ...overrides,
  };
}

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  del.mockReset();
});

describe('compressionsApi CRUD', () => {
  it('create posts the payload', async () => {
    const payload: CreateCompressionPayload = { file_id: 3, format: 'mp4' };
    post.mockResolvedValue({ data: { id: 10 } });
    const result = await compressionsApi.create(payload);
    expect(post).toHaveBeenCalledWith('/compressions', payload);
    expect(result).toEqual({ id: 10 });
  });

  it('listByFile queries by file_id', async () => {
    get.mockResolvedValue({ data: [] });
    await compressionsApi.listByFile(3);
    expect(get).toHaveBeenCalledWith('/compressions', { params: { file_id: 3 } });
  });

  it('get fetches a compression by id', async () => {
    get.mockResolvedValue({ data: { id: 10 } });
    const result = await compressionsApi.get(10);
    expect(get).toHaveBeenCalledWith('/compressions/10');
    expect(result).toEqual({ id: 10 });
  });

  it('delete removes a compression by id', async () => {
    del.mockResolvedValue({ data: {} });
    await compressionsApi.delete(10);
    expect(del).toHaveBeenCalledWith('/compressions/10');
  });

  it('compare queries with file id and ids', async () => {
    get.mockResolvedValue({ data: { original: {}, compressions: [] } });
    await compressionsApi.compare(3, [1, 2]);
    expect(get).toHaveBeenCalledWith('/compressions/compare', {
      params: { file_id: 3, ids: [1, 2] },
    });
  });
});

describe('compressionsApi.download', () => {
  const createObjectURL = vi.fn(() => 'blob:url');
  const revokeObjectURL = vi.fn();
  let clickSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    createObjectURL.mockClear();
    revokeObjectURL.mockClear();
    window.URL.createObjectURL = createObjectURL;
    window.URL.revokeObjectURL = revokeObjectURL;
    clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  it('downloads via a temporary anchor and cleans up', async () => {
    get.mockResolvedValue({
      data: new Blob(['x']),
      headers: { 'content-type': 'video/mp4' },
    });
    const compression = makeCompression({ id: 10, file_id: 3, format: 'mp4' });

    await compressionsApi.download(compression);

    expect(get).toHaveBeenCalledWith('/compressions/10/download', { responseType: 'blob' });
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:url');
    expect(document.querySelector('a')).toBeNull();
  });

  it('names the download using the compression format when present', async () => {
    get.mockResolvedValue({ data: new Blob(['x']), headers: {} });
    let capturedName = '';
    clickSpy.mockImplementation(function (this: HTMLAnchorElement) {
      capturedName = this.download;
    });

    await compressionsApi.download(makeCompression({ id: 10, file_id: 3, format: 'mp4' }));
    expect(capturedName).toBe('compressed_3_10.mp4');
  });

  it('omits the extension when the format is empty', async () => {
    get.mockResolvedValue({ data: new Blob(['x']), headers: {} });
    let capturedName = '';
    clickSpy.mockImplementation(function (this: HTMLAnchorElement) {
      capturedName = this.download;
    });

    await compressionsApi.download(makeCompression({ id: 11, file_id: 4, format: '' }));
    expect(capturedName).toBe('compressed_4_11');
  });
});
