import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderGit2,
  Cpu,
  Briefcase,
  Award,
  Trophy,
  BookOpen,
  Mail,
  Layers,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import { adminApi } from '../../services/api.js';
import { GooeyLoader } from '../../components/ui/GooeyLoader.jsx';

export function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getOverview()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center">
        <GooeyLoader size="sm" label="Loading CMS overview..." />
      </div>
    );
  }

  const counts = data?.counts || {};
  const revisions = data?.recentRevisions || [];

  const stats = [
    {
      label: 'Projects',
      value: counts.projectsCount ?? 0,
      to: '/admin/projects',
      icon: FolderGit2,
      tint: 'bg-blue-50 text-cobalt border-blue-200/70',
    },
    {
      label: 'Technical Skills',
      value: counts.skillsCount ?? 0,
      to: '/admin/skills',
      icon: Cpu,
      tint: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
    },
    {
      label: 'Enquiries (Unread)',
      value: `${counts.totalEnquiries ?? 0} (${counts.unreadEnquiries ?? 0})`,
      to: '/admin/enquiries',
      icon: Mail,
      tint: 'bg-emerald-50 text-emerald border-emerald/25',
    },
    {
      label: 'Published Sections',
      value: `${counts.publishedSections ?? 0} / ${counts.totalSections ?? 0}`,
      to: '/admin/settings',
      icon: Layers,
      tint: 'bg-sky-50 text-sky-600 border-sky-200/70',
    },
    {
      label: 'Experience',
      value: counts.experienceCount ?? 0,
      to: '/admin/experience',
      icon: Briefcase,
      tint: 'bg-amber-50 text-amber-700 border-amber-200/70',
    },
    {
      label: 'Certifications',
      value: counts.certificationsCount ?? 0,
      to: '/admin/certifications',
      icon: Award,
      tint: 'bg-violet-50 text-violet-600 border-violet-200/70',
    },
    {
      label: 'Achievements',
      value: counts.achievementsCount ?? 0,
      to: '/admin/achievements',
      icon: Trophy,
      tint: 'bg-teal-50 text-teal-700 border-teal-200/70',
    },
    {
      label: 'Blog Articles',
      value: counts.articlesCount ?? 0,
      to: '/admin/blog',
      icon: BookOpen,
      tint: 'bg-rose-50 text-rose-600 border-rose-200/70',
    },
  ];

  const actionBadgeClass = (action = '') => {
    const a = action.toUpperCase();
    if (a === 'CREATE') return 'bg-emerald-50 text-emerald border-emerald/25';
    if (a === 'DELETE') return 'bg-red-50 text-crimson border-crimson/25';
    return 'bg-blue-50 text-cobalt border-blue-200/70';
  };

  return (
    <div className="space-y-8">
      {/* Overview Header Banner */}
      <div className="rounded-[24px] bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="eyebrow-label">CMS OVERVIEW</p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            Portfolio Database Summary
          </h1>
          <p className="text-sm text-muted">
            Live record counts and recent content updates synchronized with PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link to="/admin/projects" className="arch-btn-primary text-xs py-2 px-4">
            <span>Manage Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/admin/enquiries" className="arch-btn-secondary text-xs py-2 px-4">
            <span>View Enquiries</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="group rounded-[22px] bg-white border border-slate-200/80 p-5 shadow-xs hover:shadow-bento hover:-translate-y-0.5 hover:border-cobalt/35 transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`w-9 h-9 rounded-xl border flex items-center justify-center ${stat.tint}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-cobalt transition-colors" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted">{stat.label}</p>
                <p className="font-display text-2xl font-semibold text-ink mt-1">{stat.value}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Content Revisions */}
      <section className="rounded-[24px] bg-white border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cobalt" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Recent Content Revisions
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-[11px] text-muted">
            {revisions.length} latest
          </span>
        </div>

        {revisions.length === 0 ? (
          <p className="text-sm text-muted py-4">No revisions recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {revisions.map((rev) => (
              <div
                key={rev.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase rounded-full border ${actionBadgeClass(
                        rev.action
                      )}`}
                    >
                      {rev.action}
                    </span>
                    <span className="font-mono text-xs font-medium text-cobalt">
                      {rev.entityType}
                    </span>
                  </div>
                  <p className="text-ink/90 text-sm">{rev.summary || rev.entityId}</p>
                </div>
                <div className="text-right font-mono text-[11px] text-muted shrink-0">
                  <p>{new Date(rev.createdAt).toLocaleString()}</p>
                  {rev.admin?.email && <p className="text-slate-400">{rev.admin.email}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
