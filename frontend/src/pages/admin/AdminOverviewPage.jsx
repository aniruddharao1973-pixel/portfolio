import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api.js';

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
    return <p className="text-sm text-muted">Loading CMS overview...</p>;
  }

  const counts = data?.counts || {};
  const revisions = data?.recentRevisions || [];

  const stats = [
    { label: 'Published Sections', value: `${counts.publishedSections ?? 0} / ${counts.totalSections ?? 0}`, to: '/admin/settings' },
    { label: 'Experience Records', value: counts.experienceCount ?? 0, to: '/admin/experience' },
    { label: 'Technical Skills', value: counts.skillsCount ?? 0, to: '/admin/skills' },
    { label: 'Projects', value: counts.projectsCount ?? 0, to: '/admin/projects' },
    { label: 'Certifications', value: counts.certificationsCount ?? 0, to: '/admin/certifications' },
    { label: 'Achievements', value: counts.achievementsCount ?? 0, to: '/admin/achievements' },
    { label: 'Blog Articles', value: counts.articlesCount ?? 0, to: '/admin/blog' },
    { label: 'Enquiries (Unread)', value: `${counts.totalEnquiries ?? 0} (${counts.unreadEnquiries ?? 0})`, to: '/admin/enquiries' },
  ];

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-black/[0.06]">
        <p className="eyebrow-label">CMS OVERVIEW</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1">
          Portfolio Database Summary
        </h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="bento-tile p-5"
          >
            <p className="eyebrow-label">{stat.label}</p>
            <p className="font-display text-2xl font-semibold text-ink mt-2">{stat.value}</p>
          </Link>
        ))}
      </div>

      <section className="arch-card p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
          <h2 className="font-display text-lg font-semibold text-ink">Recent Content Revisions</h2>
          <span className="font-mono text-xs text-muted">{revisions.length} latest entries</span>
        </div>

        {revisions.length === 0 ? (
          <p className="text-sm text-muted">No revisions recorded yet.</p>
        ) : (
          <div className="divide-y divide-black/[0.06]">
            {revisions.map((rev) => (
              <div key={rev.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase bg-structural rounded-full">
                      {rev.action}
                    </span>
                    <span className="font-mono text-xs text-cobalt">{rev.entityType}</span>
                  </div>
                  <p className="text-ink">{rev.summary || rev.entityId}</p>
                </div>
                <div className="text-right font-mono text-xs text-muted">
                  <p>{new Date(rev.createdAt).toLocaleString()}</p>
                  {rev.admin?.email && <p>{rev.admin.email}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
