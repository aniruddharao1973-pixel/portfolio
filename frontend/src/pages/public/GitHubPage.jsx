import { useEffect, useState } from 'react';
import { Github, Star, GitFork, ExternalLink, AlertCircle, RefreshCw } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { githubApi } from '../../services/api.js';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { GooeyLoader } from '../../components/ui/GooeyLoader.jsx';

export function GitHubPage() {
  const { getBlock, updateBlockState } = usePageContent('github');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const eyebrow = getBlock('header', 'eyebrow', 'OPEN SOURCE & CODE');
  const heading = getBlock('header', 'heading', 'GitHub & Development Activity');
  const subtitle = getBlock('header', 'subtitle', '');

  const loadGitHub = () => {
    setLoading(true);
    setError(null);
    githubApi
      .getActivity()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message || 'Unable to load GitHub activity'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadGitHub();
  }, []);

  return (
    <div className="container-editorial py-16 space-y-14">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      {loading ? (
        <div className="py-16 flex items-center justify-center">
          <GooeyLoader size="sm" label="Loading GitHub activity..." />
        </div>
      ) : error ? (
        <div className="bento-tile p-10 max-w-xl mx-auto text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-crimson mx-auto" />
          <p className="text-sm text-ink font-medium">{error}</p>
          <button type="button" onClick={loadGitHub} className="arch-btn-secondary text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : !data?.configured ? (
        <div className="bento-tile p-12 max-w-2xl mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mx-auto text-ink shadow-sm">
            <Github className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-ink">
            GitHub Integration Not Configured Yet
          </h2>
          <p className="text-base text-muted">
            Set your GitHub username in <strong>Admin Dashboard → Website Settings</strong> to
            display live public repositories, language breakdown, and recent activity.
          </p>
        </div>
      ) : data.error || !data.profile ? (
        <div className="bento-tile p-10 max-w-xl mx-auto text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-ochre mx-auto" />
          <p className="text-sm text-ink">
            {data.error || `Unable to retrieve GitHub data for "${data.username}".`}
          </p>
          <a
            href={`https://github.com/${data.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="arch-btn-secondary text-xs"
          >
            View @{data.username} on GitHub <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="bento-tile p-7 sm:p-8 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src={data.profile.avatarUrl}
                alt={data.profile.login}
                className="w-16 h-16 rounded-2xl border border-black/[0.06] object-cover"
              />
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {data.profile.name}
                </h2>
                <p className="font-mono text-xs text-cobalt">@{data.profile.login}</p>
                {data.profile.bio && (
                  <p className="text-sm text-muted mt-1 max-w-xl">{data.profile.bio}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="eyebrow-label">Public Repos</p>
                <p className="font-display text-2xl font-semibold text-ink">
                  {data.profile.publicRepos}
                </p>
              </div>
              <div>
                <p className="eyebrow-label">Followers</p>
                <p className="font-display text-2xl font-semibold text-ink">
                  {data.profile.followers}
                </p>
              </div>
              <a
                href={data.profile.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="arch-btn-primary text-xs"
              >
                Open GitHub <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 arch-card p-7 space-y-4">
              <h3 className="font-display text-lg font-semibold text-ink">
                Programming Language Distribution
              </h3>
              {data.languageDistribution?.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.languageDistribution.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
                      <XAxis dataKey="language" tick={{ fontSize: 12, fill: '#6E6E73' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6E6E73' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0071E3" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-muted">No language statistics available.</p>
              )}
            </div>

            <div className="lg:col-span-5 arch-card p-7 space-y-4">
              <h3 className="font-display text-lg font-semibold text-ink">Recent Public Activity</h3>
              {data.recentActivity?.length > 0 ? (
                <ul className="divide-y divide-black/[0.06] text-sm">
                  {data.recentActivity.slice(0, 8).map((evt) => (
                    <li key={evt.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs text-cobalt">{evt.type}</span>
                        <p className="text-xs text-ink truncate max-w-[240px]">{evt.repoName}</p>
                      </div>
                      <span className="font-mono text-[11px] text-muted shrink-0">
                        {new Date(evt.createdAt).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No recent public GitHub events.</p>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <h3 className="font-display text-2xl font-semibold text-ink">
              Featured &amp; Recent Repositories
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {(data.featuredRepositories?.length
                ? data.featuredRepositories
                : data.repositories
              ).map((repo) => (
                <a
                  key={repo.id}
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bento-tile p-6 flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display font-semibold text-base text-ink group-hover:text-cobalt truncate">
                        {repo.name}
                      </h4>
                      <ExternalLink className="w-3.5 h-3.5 text-muted shrink-0" />
                    </div>
                    <p className="text-sm text-muted line-clamp-2">
                      {repo.description || 'No repository description provided.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono text-muted pt-3 border-t border-black/[0.06]">
                    <span>{repo.language || 'Mixed'}</span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5" /> {repo.stargazersCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3.5 h-3.5" /> {repo.forksCount}
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
