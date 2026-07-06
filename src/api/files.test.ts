import { describe, it, expect, vi, beforeEach } from 'vitest';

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

import { filesApi } from './files';

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  del.mockReset();
});

describe('filesApi.list', () => {
  it('defaults to page 1 with no other params', async () => {
    get.mockResolvedValue({ data: { data: [], total: 0 } });
    await filesApi.list();
    expect(get).toHaveBeenCalledWith('/files', { params: { page: 1 } });
  });

  it('merges caller params over the default page', async () => {
    get.mockResolvedValue({ data: { data: [] } });
    await filesApi.list({ page: 3, type: 'audio', search: 'x' });
    expect(get).toHaveBeenCalledWith('/files', {
      params: { page: 3, type: 'audio', search: 'x' },
    });
  });
});

describe('filesApi.get', () => {
  it('fetches a single file by id', async () => {
    get.mockResolvedValue({ data: { id: 4 } });
    const result = await filesApi.get(4);
    expect(get).toHaveBeenCalledWith('/files/4');
    expect(result).toEqual({ id: 4 });
  });
});

describe('filesApi.delete', () => {
  it('deletes a file by id', async () => {
    del.mockResolvedValue({ data: { message: 'deleted' } });
    const result = await filesApi.delete(4);
    expect(del).toHaveBeenCalledWith('/files/4');
    expect(result).toEqual({ message: 'deleted' });
  });
});

describe('filesApi.upload', () => {
  it('posts multipart form data', async () => {
    post.mockResolvedValue({ data: { id: 1 } });
    const file = new File(['content'], 'clip.mp4', { type: 'video/mp4' });

    const result = await filesApi.upload(file);

    expect(result).toEqual({ id: 1 });
    const [url, form, config] = post.mock.calls[0];
    expect(url).toBe('/files');
    expect(form).toBeInstanceOf(FormData);
    expect((form as FormData).get('file')).toBe(file);
    expect((config as { headers: Record<string, string> }).headers['Content-Type']).toBe(
      'multipart/form-data',
    );
  });

  it('reports upload progress as a rounded percentage', async () => {
    post.mockResolvedValue({ data: { id: 1 } });
    const file = new File(['content'], 'clip.mp4', { type: 'video/mp4' });
    const onProgress = vi.fn();

    await filesApi.upload(file, onProgress);

    const config = post.mock.calls[0][2] as {
      onUploadProgress: (e: { loaded: number; total: number }) => void;
    };
    config.onUploadProgress({ loaded: 50, total: 200 });

    expect(onProgress).toHaveBeenCalledWith({ percent: 25, loaded: 50, total: 200 });
  });

  it('does not invoke the progress callback when total is unknown', async () => {
    post.mockResolvedValue({ data: { id: 1 } });
    const file = new File(['content'], 'clip.mp4', { type: 'video/mp4' });
    const onProgress = vi.fn();

    await filesApi.upload(file, onProgress);

    const config = post.mock.calls[0][2] as {
      onUploadProgress: (e: { loaded: number; total?: number }) => void;
    };
    config.onUploadProgress({ loaded: 50, total: 0 });

    expect(onProgress).not.toHaveBeenCalled();
  });
});
