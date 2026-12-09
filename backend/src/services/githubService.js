import { env } from '../config/env.js';

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();

function buildHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Portfolio-CMS-Server/1.0',
  };
  if (env.githubToken) {
    headers.Authorization = `Bearer ${env.githubToken}`;
  }
  return headers;
}

async function fetchGitHubJson(url) {
  const response = await fetch(url, { headers: buildHeaders() });
  if (!response.ok) {
    const error = new Error(`GitHub API error (${response.status})`);
    error.statusCode = response.status;
    throw error;
  }
  return response.json();
}

export async function getGitHubActivity(username) {
  const cleanUsername = (username || '').trim();
  if (!cleanUsername) {
    return {
      configured: false,
      username: '',
      profile: null,
      repositories: [],
      featuredRepositories: [],
      languageDistribution: [],
      recentActivity: [],
    };
  }

  const cacheKey = cleanUsername.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const [profile, repos, events] = await Promise.all([
    fetchGitHubJson(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}`),
    fetchGitHubJson(
      `https://api.github.com/users/${encodeURIComponent(cleanUsername)}/repos?per_page=100&sort=updated&type=owner`
    ),
    fetchGitHubJson(
      `https://api.github.com/users/${encodeURIComponent(cleanUsername)}/events/public?per_page=20`
    ).catch(() => []),
  ]);

  const nonForkRepos = Array.isArray(repos) ? repos.filter((r) => !r.fork) : [];
  const languageCounts = new Map();

  for (const repo of nonForkRepos) {
    if (repo.language) {
      languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + 1);
    }
  }

  const totalWithLang = Array.from(languageCounts.values()).reduce((sum, n) => sum + n, 0);
  const languageDistribution = Array.from(languageCounts.entries())
    .map(([language, count]) => ({
      language,
      count,
      percentage: totalWithLang > 0 ? Math.round((count / totalWithLang) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const mappedRepos = nonForkRepos.map((repo) => ({
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description || '',
    htmlUrl: repo.html_url,
    homepage: repo.homepage || '',
    language: repo.language || null,
    stargazersCount: repo.stargazers_count || 0,
    forksCount: repo.forks_count || 0,
    openIssuesCount: repo.open_issues_count || 0,
    topics: Array.isArray(repo.topics) ? repo.topics : [],
    updatedAt: repo.updated_at,
    pushedAt: repo.pushed_at,
  }));

  const featuredRepositories = [...mappedRepos]
    .sort((a, b) => b.stargazersCount - a.stargazersCount || new Date(b.pushedAt) - new Date(a.pushedAt))
    .slice(0, 6);

  const recentActivity = (Array.isArray(events) ? events : []).slice(0, 12).map((evt) => ({
    id: evt.id,
    type: evt.type,
    repoName: evt.repo?.name || '',
    createdAt: evt.created_at,
  }));

  const payload = {
    configured: true,
    username: cleanUsername,
    fetchedAt: new Date().toISOString(),
    profile: {
      login: profile.login,
      name: profile.name || profile.login,
      avatarUrl: profile.avatar_url,
      bio: profile.bio || '',
      htmlUrl: profile.html_url,
      publicRepos: profile.public_repos ?? 0,
      followers: profile.followers ?? 0,
      following: profile.following ?? 0,
      location: profile.location || '',
      company: profile.company || '',
      createdAt: profile.created_at,
    },
    repositories: mappedRepos.slice(0, 24),
    featuredRepositories,
    languageDistribution,
    recentActivity,
  };

  cache.set(cacheKey, { timestamp: Date.now(), data: payload });
  return payload;
}

export function clearGitHubCache(username) {
  if (username) {
    cache.delete(username.trim().toLowerCase());
  } else {
    cache.clear();
  }
}
