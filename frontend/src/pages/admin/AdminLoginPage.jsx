import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Signed in to Portfolio CMS');
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-structural hero-ambient-glow flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-cobalt"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
        </Link>

        <div className="bg-white border border-black/[0.06] rounded-[28px] shadow-bento-hover p-8 sm:p-10 space-y-6">
          <div className="space-y-3 text-center">
            <div className="w-12 h-12 bg-cobalt/10 text-cobalt rounded-2xl flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-ink tracking-tight">
              Administrator Sign In
            </h1>
            <p className="text-sm text-muted">
              Sign in to manage portfolio content or enable website-wide visual editing.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-red-50 border border-crimson/20 rounded-[14px] text-sm text-crimson">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="eyebrow-label block">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="arch-input"
                placeholder="admin@portfolio.local"
                autoComplete="username"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="eyebrow-label block">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="arch-input"
                placeholder="••••••••••••"
                autoComplete="current-password"
              />
            </div>

            <button type="submit" disabled={loading} className="arch-btn-primary w-full py-3 mt-2">
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
