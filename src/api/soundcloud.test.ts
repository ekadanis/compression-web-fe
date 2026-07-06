import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CreateSoundCloudUploadPayload } from '../types';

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

import { soundcloudApi } from './soundcloud';

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  del.mockReset();
});

describe('soundcloudApi', () => {
  it('account gets the connected account', async () => {
    get.mockResolvedValue({ data: { connected: false, account: null } });
    const result = await soundcloudApi.account();
    expect(get).toHaveBeenCalledWith('/soundcloud/account');
    expect(result).toEqual({ connected: false, account: null });
  });

  it('authRedirect gets the oauth url', async () => {
    get.mockResolvedValue({ data: { url: 'https://oauth' } });
    const result = await soundcloudApi.authRedirect();
    expect(get).toHaveBeenCalledWith('/soundcloud/auth/redirect');
    expect(result).toEqual({ url: 'https://oauth' });
  });

  it('disconnect posts to the disconnect endpoint', async () => {
    post.mockResolvedValue({ data: { message: 'ok' } });
    const result = await soundcloudApi.disconnect();
    expect(post).toHaveBeenCalledWith('/soundcloud/auth/disconnect');
    expect(result).toEqual({ message: 'ok' });
  });

  it('sources lists available sources', async () => {
    get.mockResolvedValue({ data: { sources: [] } });
    const result = await soundcloudApi.sources();
    expect(get).toHaveBeenCalledWith('/soundcloud/sources');
    expect(result).toEqual({ sources: [] });
  });

  it('uploads lists uploads', async () => {
    get.mockResolvedValue({ data: [{ id: 2 }] });
    const result = await soundcloudApi.uploads();
    expect(get).toHaveBeenCalledWith('/soundcloud/uploads');
    expect(result).toEqual([{ id: 2 }]);
  });

  it('createUpload posts the payload', async () => {
    const payload = {
      source_type: 'file',
      source_id: 1,
      title: 'T',
      sharing: 'public',
      schedule_mode: 'now',
    } as CreateSoundCloudUploadPayload;
    post.mockResolvedValue({ data: { id: 9 } });

    const result = await soundcloudApi.createUpload(payload);

    expect(post).toHaveBeenCalledWith('/soundcloud/uploads', payload);
    expect(result).toEqual({ id: 9 });
  });

  it('cancelUpload deletes the upload by id', async () => {
    del.mockResolvedValue({ data: { message: 'cancelled' } });
    const result = await soundcloudApi.cancelUpload(3);
    expect(del).toHaveBeenCalledWith('/soundcloud/uploads/3');
    expect(result).toEqual({ message: 'cancelled' });
  });
});
