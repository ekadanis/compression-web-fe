import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AuthLayout } from '../components/AuthLayout';
import { AlertBanner } from '../components/AlertBanner';

export function RegisterPage() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handle = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err: any) {
      const msgs = err.response?.data?.errors;
      setError(msgs ? Object.values(msgs).flat().join(' ') : 'Registration failed.');
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Start compressing your media files"
      footer={
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#c4b5fd', fontWeight: 600, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      }
    >
      <div className="glass-card" style={{ padding: 32 }}>
        <AlertBanner message={error} />
        <form onSubmit={handleSubmit}>
          {[
            { id: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
            { id: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
            { id: 'password', label: 'Password', type: 'password', placeholder: '8+ characters' },
          ].map(({ id, label, type, placeholder }) => (
            <div key={id} style={{ marginBottom: 18 }}>
              <label className="form-label">{label}</label>
              <input
                id={id}
                type={type}
                className="form-input"
                placeholder={placeholder}
                value={form[id as keyof typeof form]}
                onChange={handle(id)}
                required
              />
            </div>
          ))}
          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 6 }} disabled={isLoading}>
            {isLoading ? <span className="spinner" /> : '🚀 Create Account'}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
