import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Lock,
  Mail,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Layers,
  Pencil,
  Database,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const STUDIO_FEATURES = [
  {
    icon: Pencil,
    title: 'Visual Inline CMS',
    desc: 'Edit headings, biographies, and sections live on the public portfolio.',
  },
  {
    icon: Database,
    title: 'PostgreSQL + Prisma Sync',
    desc: 'Manage projects, consolidated skills, enquiries, and revision history.',
  },
  {
    icon: ShieldCheck,
    title: 'HTTP-Only JWT Security',
    desc: 'Protected admin sessions with Zod schema validation and XSS sanitization.',
  },
];

export function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="min-h-screen page-surface-skills flex flex-col justify-center p-5 sm:p-8 lg:p-12">
      <div className="w-full max-w-5xl mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 border border-black/[0.06] text-xs font-medium text-muted hover:text-cobalt shadow-sm transition-colors w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 rounded-[32px] bg-white/85 backdrop-blur-xl border border-white/90 shadow-[0_24px_70px_-24px_rgba(15,23,42,0.18)] overflow-hidden"
        >
          {/* Left Studio Brand Panel */}
          <div className="lg:col-span-5 relative bg-gradient-to-br from-[#F4F7FC] via-[#EDF3FC] to-[#E8F1FD] p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-black/[0.06] flex flex-col justify-between gap-8 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-70"
              style={{
                background:
                  'radial-gradient(circle, rgba(0,113,227,0.18) 0%, rgba(79,70,229,0.08) 50%, rgba(255,255,255,0) 75%)',
              }}
            />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-2xl bg-ink text-white flex items-center justify-center shadow-sm">
                  <Layers className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cobalt font-semibold">
                    Portfolio CMS Studio
                  </p>
                  <p className="font-display font-semibold text-base text-ink">
                    Control Workspace
                  </p>
                </div>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-[-0.03em] leading-tight">
                Manage your engineering portfolio in real time.
              </h2>

              <p className="text-sm text-muted leading-relaxed">
                Update projects, technical skills, enquiries, and page blocks directly from a
                unified database-backed studio.
              </p>
            </div>

            <div className="relative z-10 space-y-3">
              {STUDIO_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/80 border border-white shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
                  >
                    <span className="w-8 h-8 rounded-xl bg-cobalt/10 text-cobalt flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink">{feat.title}</p>
                      <p className="text-[11.5px] text-muted leading-snug mt-0.5">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sign-In Form Panel */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-12 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto space-y-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cobalt/[0.08] border border-cobalt/15 text-[11px] font-semibold uppercase tracking-wider text-cobalt">
                  <Lock className="w-3 h-3" /> Secure Access
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                  Administrator Sign In
                </h1>
                <p className="text-sm text-muted">
                  Enter your administrator credentials to access the CMS dashboard.
                </p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="p-3.5 bg-red-50 border border-crimson/25 rounded-2xl text-xs sm:text-sm font-medium text-crimson"
                >
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-email" className="eyebrow-label block">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="arch-input pl-10"
                      placeholder="admin@portfolio.local"
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="admin-password" className="eyebrow-label block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="arch-input pl-10 pr-10"
                      placeholder="••••••••••••"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-ink transition-colors p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={loading}
                  className="arch-btn-primary w-full py-3 mt-2 shadow-[0_10px_24px_-8px_rgba(0,113,227,0.55)]"
                >
                  <span>{loading ? 'Signing In...' : 'Sign In to CMS'}</span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </motion.button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
