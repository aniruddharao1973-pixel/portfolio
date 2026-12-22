import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { GooeyLoader } from '../components/ui/GooeyLoader.jsx';

const NAV_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile & About', icon: User },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/skills', label: 'Technical Skills', icon: Cpu },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/achievements', label: 'Achievements', icon: Trophy },
  { to: '/admin/blog', label: 'Blog & Insights', icon: BookOpen },
  { to: '/admin/hobbies', label: 'Hobbies', icon: Compass },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Mail },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { to: '/admin/resume', label: 'Resume Manager', icon: FileText },
  { to: '/admin/settings', label: 'Site & SEO Settings', icon: Settings },
];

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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleOpenVisualEditor = () => {
    setIsEditMode(true);
    navigate('/');
  };

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-white text-ink flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-structural text-ink flex flex-col border-r border-black/[0.06] transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-black/[0.06]">
          <Link to="/admin" className="font-mono text-xs font-semibold uppercase tracking-widest text-ink">
            PORTFOLIO // CMS
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2 rounded-full text-[13px] transition-colors ${
                    isActive
                      ? 'bg-cobalt text-white font-medium shadow-sm'
                      : 'text-muted hover:text-ink hover:bg-black/[0.04]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-black/[0.06] space-y-2 text-xs">
          <button
            type="button"
            onClick={handleOpenVisualEditor}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-ink text-white font-medium rounded-full hover:bg-cobalt transition-colors shadow-sm"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>EDIT WEBSITE</span>
          </button>

          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-black/[0.07] text-ink rounded-full hover:border-cobalt transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Site</span>
          </Link>

          <div className="pt-2 flex items-center justify-between text-muted px-1">
            <span className="truncate max-w-[155px]">{admin?.email}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 hover:text-crimson"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 bg-white">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-black/[0.06] px-4 sm:px-6 flex items-center justify-between gap-3 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-full bg-structural text-ink border border-black/[0.05]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Portfolio CMS
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenVisualEditor}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-ink text-white text-xs font-medium rounded-full hover:bg-cobalt transition-colors shadow-sm"
          >
            <Pencil className="w-3 h-3" />
            <span>Edit Site</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
