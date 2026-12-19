import { GITHUB_USERNAME } from '../data/github';
import fallbackData from '../data/githubFallback.json';

export interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
  bio: string;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
}

export interface GitHubProfilePayload {
  user: GitHubUser;
  repos: GitHubRepo[];
  contributions: number[];
  isCached: boolean;
  cacheReason: 'live' | 'session' | 'fallback';
}

interface CachedEntry {
  fetchedAt: number;
  user: GitHubUser;
  repos: GitHubRepo[];
}

const CACHE_TTL_MS = 60 * 60 * 1000;
const STORAGE_KEY = `room-portfolio:github:v3:${GITHUB_USERNAME}`;

function readSessionCache(): CachedEntry | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEntry;
    if (!parsed || typeof parsed.fetchedAt !== 'number' || !parsed.user || !Array.isArray(parsed.repos)) {
      return null;
    }
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSessionCache(entry: CachedEntry) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore sessionStorage quota or privacy mode errors.
  }
}

export function getFallbackGitHubProfile(): GitHubProfilePayload {
  return {
    user: fallbackData.user,
    repos: fallbackData.repos,
    contributions: fallbackData.contributions,
    isCached: true,
    cacheReason: 'fallback',
  };
}

export async function fetchGitHubProfile(): Promise<GitHubProfilePayload> {
  const cached = readSessionCache();
  if (cached) {
    return {
      user: cached.user,
      repos: cached.repos,
      contributions: fallbackData.contributions,
      isCached: true,
      cacheReason: 'session',
    };
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=8`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return getFallbackGitHubProfile();
    }

    const rawUser = (await userRes.json()) as Partial<GitHubUser>;
    const rawRepos = (await reposRes.json()) as Partial<GitHubRepo>[];
    if (!rawUser?.login || !Array.isArray(rawRepos)) {
      return getFallbackGitHubProfile();
    }

    const user: GitHubUser = {
      login: rawUser.login,
      name: rawUser.name || rawUser.login,
      avatar_url: rawUser.avatar_url || fallbackData.user.avatar_url,
      bio: rawUser.bio || fallbackData.user.bio,
      followers: rawUser.followers ?? 0,
      following: rawUser.following ?? 0,
      public_repos: rawUser.public_repos ?? rawRepos.length,
      html_url: rawUser.html_url || `https://github.com/${GITHUB_USERNAME}`,
    };

    const repos: GitHubRepo[] = rawRepos.slice(0, 6).map((repo, index) => ({
      id: repo.id ?? index + 1,
      name: repo.name || `repo-${index + 1}`,
      description: repo.description || 'Repository source on GitHub.',
      language: repo.language || null,
      stargazers_count: repo.stargazers_count ?? 0,
      forks_count: repo.forks_count ?? 0,
      html_url: repo.html_url || user.html_url,
    }));

    writeSessionCache({ fetchedAt: Date.now(), user, repos });

    return {
      user,
      repos,
      contributions: fallbackData.contributions,
      isCached: false,
      cacheReason: 'live',
    };
  } catch {
    return getFallbackGitHubProfile();
  }
}
