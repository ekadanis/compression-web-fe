import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CreateYoutubeUploadPayload } from '../types';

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

import { youtubeApi } from './youtube';

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  del.mockReset();
});

describe('youtubeApi', () => {
  it('account gets the connected account', async () => {
    get.mockResolvedValue({ data: { connected: true, account: null } });
    const result = await youtubeApi.account();
    expect(get).toHaveBeenCalledWith('/youtube/account');
    expect(result).toEqual({ connected: true, account: null });
  });

  it('authRedirect gets the oauth url', async () => {
    get.mockResolvedValue({ data: { url: 'https://oauth' } });
    const result = await youtubeApi.authRedirect();
    expect(get).toHaveBeenCalledWith('/youtube/auth/redirect');
    expect(result).toEqual({ url: 'https://oauth' });
  });

  it('disconnect posts to the disconnect endpoint', async () => {
    post.mockResolvedValue({ data: { message: 'ok' } });
    const result = await youtubeApi.disconnect();
    expect(post).toHaveBeenCalledWith('/youtube/auth/disconnect');
    expect(result).toEqual({ message: 'ok' });
  });

  it('sources lists available sources', async () => {
    get.mockResolvedValue({ data: { sources: [] } });
    const result = await youtubeApi.sources();
    expect(get).toHaveBeenCalledWith('/youtube/sources');
    expect(result).toEqual({ sources: [] });
  });

  it('uploads lists uploads', async () => {
    get.mockResolvedValue({ data: [{ id: 1 }] });
    const result = await youtubeApi.uploads();
    expect(get).toHaveBeenCalledWith('/youtube/uploads');
    expect(result).toEqual([{ id: 1 }]);
  });

  it('createUpload posts the payload', async () => {
    const payload = {
      source_type: 'file',
      source_id: 1,
      title: 'T',
      visibility: 'private',
      schedule_mode: 'now',
    } as CreateYoutubeUploadPayload;
    post.mockResolvedValue({ data: { id: 5 } });

    const result = await youtubeApi.createUpload(payload);

    expect(post).toHaveBeenCalledWith('/youtube/uploads', payload);
    expect(result).toEqual({ id: 5 });
  });

  it('cancelUpload deletes the upload by id', async () => {
    del.mockResolvedValue({ data: { message: 'cancelled' } });
    const result = await youtubeApi.cancelUpload(7);
    expect(del).toHaveBeenCalledWith('/youtube/uploads/7');
    expect(result).toEqual({ message: 'cancelled' });
  });
});
