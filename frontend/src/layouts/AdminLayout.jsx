import { useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  User,
  Briefcase,
  Cpu,
  FolderGit2,
  GraduationCap,
  Award,
  Trophy,
  BookOpen,
  Compass,
  Mail,
  Image as ImageIcon,
  FileText,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Pencil,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { GooeyLoader } from '../components/ui/GooeyLoader.jsx';

const NAV_GROUPS = [
  {
    title: 'Workspace',
    items: [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/profile', label: 'Profile & About', icon: User },
    ],
  },
  {
    title: 'Portfolio Content',
    items: [
      { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
      { to: '/admin/skills', label: 'Technical Skills', icon: Cpu },
      { to: '/admin/experience', label: 'Experience', icon: Briefcase },
      { to: '/admin/education', label: 'Education', icon: GraduationCap },
      { to: '/admin/certifications', label: 'Certifications', icon: Award },
      { to: '/admin/achievements', label: 'Achievements', icon: Trophy },
      { to: '/admin/blog', label: 'Blog & Insights', icon: BookOpen },
      { to: '/admin/hobbies', label: 'Hobbies', icon: Compass },
    ],
  },
  {
    title: 'Inbox & Assets',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', icon: Mail },
      { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
      { to: '/admin/resume', label: 'Resume Manager', icon: FileText },
      { to: '/admin/settings', label: 'Site & SEO Settings', icon: Settings },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <GooeyLoader size="md" label="Verifying administrator session..." />
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const { setIsEditMode } = useSite();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeNav = useMemo(() => {
    const exact = ALL_NAV_ITEMS.find((item) => item.to === pathname);
    if (exact) return exact;
    return (
      ALL_NAV_ITEMS.find((item) => item.to !== '/admin' && pathname.startsWith(item.to)) ||
      ALL_NAV_ITEMS[0]
    );
  }, [pathname]);

  const adminInitials = useMemo(() => {
    const src = admin?.name || admin?.email || 'AD';
    return src
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join('');
  }, [admin]);

  const handleOpenVisualEditor = () => {
    setIsEditMode(true);
    navigate('/');
  };

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out');
    navigate('/admin/login');
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      {/* Sidebar Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
        <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-ink text-white flex items-center justify-center shadow-sm shrink-0">
            <Layers className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="font-display font-semibold text-sm text-ink truncate">Portfolio CMS</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-cobalt">Studio</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-ink"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 no-scrollbar">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {group.title}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                      isActive
                        ? 'bg-[#EFF6FF] text-cobalt font-semibold border border-[#BFDBFE]/80 shadow-[0_2px_8px_rgba(0,113,227,0.08)]'
                        : 'text-slate-600 border border-transparent hover:text-ink hover:bg-slate-50'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? 'bg-cobalt text-white shadow-sm'
                            : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-cobalt'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Profile & Logout Card */}
      <div className="p-3.5 border-t border-slate-100 bg-slate-50/70 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-cobalt/10 text-cobalt font-display font-semibold text-xs flex items-center justify-center shrink-0">
              {adminInitials}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink truncate">
                {admin?.name || 'Administrator'}
              </p>
              <p className="text-[10.5px] text-muted truncate">{admin?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-crimson hover:bg-red-50 transition-colors shrink-0"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-ink flex">
      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
            >
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-68 xl:w-72 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Right Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Frosted SaaS Top Header (All Viewports) */}
        <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-ink transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <p className="hidden sm:block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Portfolio CMS / {activeNav.label}
              </p>
              <h2 className="font-display font-semibold text-base sm:text-lg text-ink truncate leading-tight">
                {activeNav.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald/20 font-mono text-[10.5px] font-medium text-emerald">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse" />
              PostgreSQL Live
            </span>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-cobalt/40 text-xs font-medium text-ink hover:text-cobalt shadow-xs transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>

            <button
              type="button"
              onClick={handleOpenVisualEditor}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-ink hover:bg-cobalt text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Website</span>
            </button>
          </div>
        </header>

        {/* Full-Width Admin Page Content */}
        <main className="flex-1 p-4 sm:p-7 lg:p-9 max-w-[1440px] w-full mx-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
