/**
 * GitHub API utilities for fetching repository and issue data
 */

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_USERNAME = 'AryanVBW';
const GITHUB_ORGS = ['AryanVBW', 'nst-sdc']; // Organizations to fetch from
const GITHUB_TOKEN = process.env.NEXT_PUBLIC_GITHUB_TOKEN || process.env.GITHUB_TOKEN;

// Cache duration in milliseconds (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;

/**
 * Get headers for GitHub API requests
 */
function getGitHubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github.v3+json',
  };
  
  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }
  
  return headers;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<any>>();

/**
 * Check if cached data is still valid
 */
function isCacheValid<T>(entry: CacheEntry<T> | undefined): boolean {
  if (!entry) return false;
  return Date.now() - entry.timestamp < CACHE_DURATION;
}

/**
 * Get data from cache or fetch from API
 */
async function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = cache.get(key);
  
  if (isCacheValid(cached)) {
    return cached.data;
  }

  const data = await fetcher();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}

/**
 * GitHub API types
 */
export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  size: number;
  default_branch: string;
  visibility: string;
}

export interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  state: 'open' | 'closed';
  labels: Array<{
    id: number;
    name: string;
    color: string;
    description: string | null;
  }>;
  created_at: string;
  updated_at: string;
  repository_url: string;
  repository?: {
    name: string;
    full_name: string;
    owner: {
      login: string;
    };
  };
  user: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
}

export interface RepositoryStats {
  totalStars: number;
  totalForks: number;
  totalIssues: number;
  totalRepositories: number;
  languages: Record<string, number>;
}

/**
 * Fetch all repositories for the user
 */
export async function fetchUserRepositories(): Promise<GitHubRepository[]> {
  return fetchWithCache(`repos-${GITHUB_USERNAME}`, async () => {
    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
        {
          headers: getGitHubHeaders(),
          next: { revalidate: 300 }, // Revalidate every 5 minutes
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || response.statusText || 'Unknown error';
        
        if (response.status === 403) {
          console.warn(`GitHub API rate limit exceeded for user repositories`);
          return [];
        }
        
        console.error(`GitHub API error (${response.status}): ${errorMessage}`);
        return [];
      }

      return response.json();
    } catch (error) {
      console.error(`Error fetching user repositories:`, error);
      return [];
    }
  });
}

/**
 * Fetch a specific repository
 */
export async function fetchRepository(
  repoName: string
): Promise<GitHubRepository | null> {
  return fetchWithCache(`repo-${repoName}`, async () => {
    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/repos/${GITHUB_USERNAME}/${repoName}`,
        {
          headers: getGitHubHeaders(),
          next: { revalidate: 300 },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || response.statusText || 'Unknown error';
        
        if (response.status === 403) {
          console.warn(`GitHub API rate limit exceeded for repository ${repoName}`);
          return null;
        }
        
        console.error(`GitHub API error (${response.status}): ${errorMessage}`);
        return null;
      }

      return response.json();
    } catch (error) {
      console.error(`Error fetching repository ${repoName}:`, error);
      return null;
    }
  });
}

/**
 * Fetch issues for a specific repository
 */
export async function fetchRepositoryIssues(
  repoName: string,
  state: 'open' | 'closed' | 'all' = 'open'
): Promise<GitHubIssue[]> {
  return fetchWithCache(`issues-${repoName}-${state}`, async () => {
    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/repos/${GITHUB_USERNAME}/${repoName}/issues?state=${state}&per_page=100`,
        {
          headers: getGitHubHeaders(),
          next: { revalidate: 300 },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || response.statusText || 'Unknown error';
        
        if (response.status === 403) {
          console.warn(`GitHub API rate limit exceeded for ${repoName} issues`);
          return [];
        }
        
        console.error(`GitHub API error (${response.status}): ${errorMessage}`);
        return [];
      }

      return response.json();
    } catch (error) {
      console.error(`Error fetching issues for ${repoName}:`, error);
      return [];
    }
  });
}

/**
 * Fetch repositories from an organization
 */
export async function fetchOrgRepositories(org: string): Promise<GitHubRepository[]> {
  return fetchWithCache(`repos-${org}`, async () => {
    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/orgs/${org}/repos?per_page=100&sort=updated`,
        {
          headers: getGitHubHeaders(),
          next: { revalidate: 300 },
        }
      );

      if (!response.ok) {
        // If org fetch fails, try as user
        const userResponse = await fetch(
          `${GITHUB_API_BASE}/users/${org}/repos?per_page=100&sort=updated`,
          {
            headers: getGitHubHeaders(),
            next: { revalidate: 300 },
          }
        );

        if (!userResponse.ok) {
          const errorData = await userResponse.json().catch(() => ({}));
          const errorMessage = errorData.message || userResponse.statusText || 'Unknown error';
          
          if (userResponse.status === 403) {
            console.warn(`GitHub API rate limit exceeded. Using fallback data.`);
            return []; // Return empty array as fallback
          }
          
          throw new Error(`GitHub API error (${userResponse.status}): ${errorMessage}`);
        }

        return userResponse.json();
      }

      return response.json();
    } catch (error) {
      console.error(`Error fetching repositories for ${org}:`, error);
      // Return empty array as fallback
      return [];
    }
  });
}

/**
 * Fetch issues for a repository with owner
 */
export async function fetchRepoIssuesWithOwner(
  owner: string,
  repoName: string,
  state: 'open' | 'closed' | 'all' = 'open'
): Promise<GitHubIssue[]> {
  return fetchWithCache(`issues-${owner}-${repoName}-${state}`, async () => {
    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/repos/${owner}/${repoName}/issues?state=${state}&per_page=100`,
        {
          headers: getGitHubHeaders(),
          next: { revalidate: 300 },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || response.statusText || 'Unknown error';
        
        if (response.status === 403) {
          console.warn(`GitHub API rate limit exceeded for ${owner}/${repoName}`);
          return [];
        }
        
        console.error(`GitHub API error (${response.status}): ${errorMessage}`);
        return [];
      }

      const issues = await response.json();

      // Filter out pull requests (GitHub API returns PRs as issues)
      return issues.filter((issue: any) => !issue.pull_request).map((issue: any) => ({
        ...issue,
        repository: {
          name: repoName,
          full_name: `${owner}/${repoName}`,
          owner: { login: owner }
        }
      }));
    } catch (error) {
      console.error(`Error fetching issues for ${owner}/${repoName}:`, error);
      return [];
    }
  });
}

/**
 * Fetch all open issues across all repositories from multiple organizations
 */
export async function fetchAllOpenIssues(): Promise<GitHubIssue[]> {
  return fetchWithCache(`all-issues-multi-org`, async () => {
    const allIssues: GitHubIssue[] = [];

    // Fetch from all organizations
    for (const org of GITHUB_ORGS) {
      try {
        const repos = await fetchOrgRepositories(org);
        const issuesPromises = repos.map((repo) =>
          fetchRepoIssuesWithOwner(org, repo.name, 'open').catch(() => [])
        );

        const issuesArrays = await Promise.all(issuesPromises);
        allIssues.push(...issuesArrays.flat());
      } catch (error) {
        console.error(`Error fetching issues from ${org}:`, error);
      }
    }

    // Sort by created date (newest first)
    return allIssues.sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  });
}

/**
 * Calculate repository statistics
 */
export async function calculateRepositoryStats(): Promise<RepositoryStats> {
  return fetchWithCache(`stats-${GITHUB_USERNAME}`, async () => {
    const repos = await fetchUserRepositories();

    const stats: RepositoryStats = {
      totalStars: 0,
      totalForks: 0,
      totalIssues: 0,
      totalRepositories: repos.length,
      languages: {},
    };

    repos.forEach((repo) => {
      stats.totalStars += repo.stargazers_count;
      stats.totalForks += repo.forks_count;
      stats.totalIssues += repo.open_issues_count;

      if (repo.language) {
        stats.languages[repo.language] =
          (stats.languages[repo.language] || 0) + 1;
      }
    });

    return stats;
  });
}

/**
 * Filter issues by difficulty label
 */
export function filterIssuesByDifficulty(
  issues: GitHubIssue[],
  difficulty: 'beginner' | 'intermediate' | 'advanced'
): GitHubIssue[] {
  const difficultyLabels: Record<string, string[]> = {
    beginner: ['good first issue', 'beginner', 'easy', 'documentation'],
    intermediate: ['intermediate', 'medium', 'enhancement', 'feature'],
    advanced: ['advanced', 'hard', 'complex', 'architecture'],
  };

  const labels = difficultyLabels[difficulty];

  return issues.filter((issue) =>
    issue.labels.some((label) =>
      labels.some((diff) => label.name.toLowerCase().includes(diff))
    )
  );
}

/**
 * Sort repositories by criteria
 */
export function sortRepositories(
  repos: GitHubRepository[],
  sortBy: 'stars' | 'updated' | 'name' | 'issues' = 'stars'
): GitHubRepository[] {
  const sorted = [...repos];

  switch (sortBy) {
    case 'stars':
      return sorted.sort((a, b) => b.stargazers_count - a.stargazers_count);
    case 'updated':
      return sorted.sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'issues':
      return sorted.sort((a, b) => b.open_issues_count - a.open_issues_count);
    default:
      return sorted;
  }
}

/**
 * Get repository categories based on stars
 */
export function categorizeRepositories(repos: GitHubRepository[]): {
  highStar: GitHubRepository[];
  mediumStar: GitHubRepository[];
  growing: GitHubRepository[];
  new: GitHubRepository[];
} {
  return {
    highStar: repos.filter((repo) => repo.stargazers_count >= 100),
    mediumStar: repos.filter(
      (repo) => repo.stargazers_count >= 50 && repo.stargazers_count < 100
    ),
    growing: repos.filter(
      (repo) => repo.stargazers_count >= 25 && repo.stargazers_count < 50
    ),
    new: repos.filter((repo) => repo.stargazers_count < 25),
  };
}

/**
 * Format date to relative time
 */
export function formatRelativeTime(date: string): string {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
  if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
  return `${Math.floor(diffInSeconds / 31536000)} years ago`;
}

