import { describe, it, expect, vi, beforeEach } from 'vitest';

const post = vi.fn();
const get = vi.fn();

vi.mock('../lib/axios', () => ({
  default: {
    post: (...args: unknown[]) => post(...args),
    get: (...args: unknown[]) => get(...args),
  },
}));

import { authApi } from './auth';

beforeEach(() => {
  post.mockReset();
  get.mockReset();
});

describe('authApi', () => {
  it('register posts credentials and unwraps data', async () => {
    const payload = { name: 'A', email: 'a@b.c', password: 'pw', password_confirmation: 'pw' };
    post.mockResolvedValue({ data: { token: 't', user: { id: 1 } } });

    const result = await authApi.register(payload);

    expect(post).toHaveBeenCalledWith('/auth/register', payload);
    expect(result).toEqual({ token: 't', user: { id: 1 } });
  });

  it('login posts credentials and unwraps data', async () => {
    const payload = { email: 'a@b.c', password: 'pw' };
    post.mockResolvedValue({ data: { token: 't', user: { id: 1 } } });

    const result = await authApi.login(payload);

    expect(post).toHaveBeenCalledWith('/auth/login', payload);
    expect(result).toEqual({ token: 't', user: { id: 1 } });
  });

  it('logout posts to the logout endpoint', async () => {
    post.mockResolvedValue({ data: { message: 'bye' } });

    const result = await authApi.logout();

    expect(post).toHaveBeenCalledWith('/auth/logout');
    expect(result).toEqual({ message: 'bye' });
  });

  it('me gets the current user', async () => {
    get.mockResolvedValue({ data: { id: 1 } });

    const result = await authApi.me();

    expect(get).toHaveBeenCalledWith('/auth/me');
    expect(result).toEqual({ id: 1 });
  });
});
