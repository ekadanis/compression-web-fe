import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { renderHook, act, render, screen } from '@testing-library/react';

const login = vi.fn();
const register = vi.fn();
const logout = vi.fn();

vi.mock('../api/auth', () => ({
  authApi: {
    login: (...args: unknown[]) => login(...args),
    register: (...args: unknown[]) => register(...args),
    logout: (...args: unknown[]) => logout(...args),
  },
}));

import { AuthProvider, useAuth } from './AuthContext';

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

beforeEach(() => {
  login.mockReset();
  register.mockReset();
  logout.mockReset();
  localStorage.clear();
});

describe('useAuth guard', () => {
  it('throws when used outside of an AuthProvider', () => {
    function Bare() {
      useAuth();
      return null;
    }
    // Suppress the expected React error boundary logging noise.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Bare />)).toThrow('useAuth must be used within AuthProvider');
    spy.mockRestore();
  });
});

describe('AuthProvider initial state', () => {
  it('hydrates user and token from localStorage', () => {
    localStorage.setItem('auth_token', 'tok');
    localStorage.setItem('auth_user', JSON.stringify({ id: 1, name: 'A' }));

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.token).toBe('tok');
    expect(result.current.user).toEqual({ id: 1, name: 'A' });
    expect(result.current.isLoading).toBe(false);
  });

  it('starts empty when localStorage has nothing', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
  });
});

describe('login', () => {
  it('stores the token and user on success', async () => {
    login.mockResolvedValue({ token: 'tok', user: { id: 2, name: 'B' } });
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('b@c.d', 'pw');
    });

    expect(login).toHaveBeenCalledWith({ email: 'b@c.d', password: 'pw' });
    expect(localStorage.getItem('auth_token')).toBe('tok');
    expect(result.current.token).toBe('tok');
    expect(result.current.user).toEqual({ id: 2, name: 'B' });
    expect(localStorage.getItem('auth_user')).toBe(JSON.stringify({ id: 2, name: 'B' }));
  });

  it('resets loading state even when login rejects', async () => {
    login.mockRejectedValue(new Error('bad creds'));
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await expect(result.current.login('b@c.d', 'pw')).rejects.toThrow('bad creds');
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.token).toBeNull();
  });
});

describe('register', () => {
  it('sends a confirmed password and stores the session', async () => {
    register.mockResolvedValue({ token: 'tok2', user: { id: 3, name: 'C' } });
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.register('C', 'c@d.e', 'pw');
    });

    expect(register).toHaveBeenCalledWith({
      name: 'C',
      email: 'c@d.e',
      password: 'pw',
      password_confirmation: 'pw',
    });
    expect(result.current.token).toBe('tok2');
  });
});

describe('logout', () => {
  it('clears the session after the api call', async () => {
    logout.mockResolvedValue({});
    localStorage.setItem('auth_token', 'tok');
    localStorage.setItem('auth_user', JSON.stringify({ id: 1 }));
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.logout();
    });

    expect(logout).toHaveBeenCalled();
    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('auth_token')).toBeNull();
    expect(localStorage.getItem('auth_user')).toBeNull();
  });

  it('still clears the session when the logout api call fails', async () => {
    logout.mockRejectedValue(new Error('network'));
    localStorage.setItem('auth_token', 'tok');
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.token).toBeNull();
    expect(localStorage.getItem('auth_token')).toBeNull();
  });
});

describe('user persistence effect', () => {
  it('renders provided children', () => {
    render(
      <AuthProvider>
        <span>child content</span>
      </AuthProvider>,
    );
    expect(screen.getByText('child content')).toBeInTheDocument();
  });
});
