import { Link, useNavigate } from 'react-router-dom';
import { Pencil, Eye, LayoutDashboard, LogOut, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export function AdminEditBar() {
  const { isAuthenticated, admin, logout } = useAuth();
  const { isEditMode, toggleEditMode, previewDrafts, togglePreviewDrafts } = useSite();
  const toast = useToast();
  const navigate = useNavigate();

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out of administrator session');
    navigate('/');
  };

  return (
    <div className="bg-obsidian/95 backdrop-blur-md text-white border-b border-white/10 sticky top-0 z-50">
      <div className="container-editorial py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            CMS ADMIN
          </span>
          <span className="text-white/65 hidden sm:inline">{admin?.email}</span>
          {isEditMode && (
            <span className="px-2.5 py-0.5 rounded-full bg-cobalt/25 border border-cobalt/60 text-blue-200 font-sans text-[11px] font-medium">
              Inline Edit Active — Click any highlighted block
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleEditMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition-colors ${
              isEditMode
                ? 'bg-cobalt text-white hover:bg-cobaltHover'
                : 'bg-white text-obsidian hover:bg-structural'
            }`}
          >
            {isEditMode ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
            <span>{isEditMode ? 'Done Editing' : 'EDIT WEBSITE'}</span>
          </button>

          <button
            type="button"
            onClick={togglePreviewDrafts}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${
              previewDrafts
                ? 'border-ochre bg-ochre/20 text-amber-200'
                : 'border-white/20 text-white/80 hover:text-white hover:border-white/40'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{previewDrafts ? 'Drafts: ON' : 'Preview Drafts'}</span>
          </button>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 text-white/90 hover:bg-white/10"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Admin Dashboard</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
