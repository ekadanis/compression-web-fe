import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthGuard, GuestGuard } from './AuthGuard';

const useAuth = vi.fn();

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => useAuth(),
}));

beforeEach(() => {
  useAuth.mockReset();
});

function renderAt(ui: React.ReactNode, initial = '/protected') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route path="/protected" element={ui} />
        <Route path="/login" element={<div>login page</div>} />
        <Route path="/" element={<div>home page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AuthGuard', () => {
  it('renders children when a token is present', () => {
    useAuth.mockReturnValue({ token: 'tok' });
    renderAt(<AuthGuard><div>secret</div></AuthGuard>);
    expect(screen.getByText('secret')).toBeInTheDocument();
  });

  it('redirects to /login when there is no token', () => {
    useAuth.mockReturnValue({ token: null });
    renderAt(<AuthGuard><div>secret</div></AuthGuard>);
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
    expect(screen.getByText('login page')).toBeInTheDocument();
  });
});

describe('GuestGuard', () => {
  it('renders children when there is no token', () => {
    useAuth.mockReturnValue({ token: null });
    renderAt(<GuestGuard><div>public</div></GuestGuard>);
    expect(screen.getByText('public')).toBeInTheDocument();
  });

  it('redirects to home when a token is present', () => {
    useAuth.mockReturnValue({ token: 'tok' });
    renderAt(<GuestGuard><div>public</div></GuestGuard>);
    expect(screen.queryByText('public')).not.toBeInTheDocument();
    expect(screen.getByText('home page')).toBeInTheDocument();
  });
});
