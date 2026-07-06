import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

interface Handlers {
  request?: (config: InternalAxiosRequestConfig) => InternalAxiosRequestConfig;
  responseSuccess?: <T>(res: T) => T;
  responseError?: (error: unknown) => unknown;
}

const handlers: Handlers = {};

const instance = {
  interceptors: {
    request: {
      use: vi.fn((fn: Handlers['request']) => {
        handlers.request = fn;
      }),
    },
    response: {
      use: vi.fn((success: Handlers['responseSuccess'], error: Handlers['responseError']) => {
        handlers.responseSuccess = success;
        handlers.responseError = error;
      }),
    },
  },
};

const create = vi.fn(() => instance);

vi.mock('axios', () => ({
  default: { create: (...args: unknown[]) => create(...args) },
}));

// Import after the mock is registered so the interceptors are wired to our stub.
await import('./axios');

function makeConfig(): InternalAxiosRequestConfig {
  return { headers: {} } as InternalAxiosRequestConfig;
}

describe('axios instance setup', () => {
  it('creates an axios instance and registers both interceptors', () => {
    expect(create).toHaveBeenCalledTimes(1);
    expect(instance.interceptors.request.use).toHaveBeenCalledTimes(1);
    expect(instance.interceptors.response.use).toHaveBeenCalledTimes(1);
  });
});

describe('request interceptor', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('attaches a bearer token when one is stored', () => {
    localStorage.setItem('auth_token', 'abc123');
    const config = handlers.request!(makeConfig());
    expect(config.headers.Authorization).toBe('Bearer abc123');
  });

  it('leaves the Authorization header unset when there is no token', () => {
    const config = handlers.request!(makeConfig());
    expect(config.headers.Authorization).toBeUndefined();
  });
});

describe('response interceptor', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    localStorage.clear();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, href: '' },
    });
  });

  it('passes successful responses through untouched', () => {
    const res = { data: 'ok' };
    expect(handlers.responseSuccess!(res)).toBe(res);
  });

  it('clears auth and redirects to /login on a 401', async () => {
    localStorage.setItem('auth_token', 'abc123');
    localStorage.setItem('auth_user', '{"id":1}');
    const error = { response: { status: 401 } } as AxiosError;

    await expect(handlers.responseError!(error)).rejects.toBe(error);
    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(localStorage.getItem('auth_user')).toBeNull();
    expect(window.location.href).toBe('/login');
  });

  it('does not clear auth or redirect on non-401 errors', async () => {
    localStorage.setItem('auth_token', 'abc123');
    const error = { response: { status: 500 } } as AxiosError;

    await expect(handlers.responseError!(error)).rejects.toBe(error);
    expect(localStorage.getItem('auth_token')).toBe('abc123');
    expect(window.location.href).toBe('');
  });
});
