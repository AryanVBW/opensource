/**
 * GitHub API utilities for fetching repository and issue data
 */

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_USERNAME = 'AryanVBW';
const GITHUB_ORGS = ['AryanVBW', 'nst-sdc']; // Organizations to fetch from
const GITHUB_TOKEN = process.env.NEXT_PUBLIC_GITHUB_TOKEN || process.env.GITHUB_TOKEN;

// Cache duration in milliseconds (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;

// Rate limiting configuration
const MIN_REQUEST_DELAY = 1000; // 1 second between requests
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 2000; // 2 seconds
const MAX_RETRY_DELAY = 60000; // 60 seconds

// Request queue to prevent abuse detection
let lastRequestTime = 0;
let requestQueue: Promise<any> = Promise.resolve();

/**
 * Sleep for a specified duration
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Ensure minimum delay between requests
 */
async function enforceRateLimit(): Promise<void> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < MIN_REQUEST_DELAY) {
    await sleep(MIN_REQUEST_DELAY - timeSinceLastRequest);
  }

  lastRequestTime = Date.now();
}

/**
 * Fetch with exponential backoff retry logic
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retryCount = 0
): Promise<Response> {
  try {
    // Enforce rate limiting
    await enforceRateLimit();

    const response = await fetch(url, options);

    // Handle rate limiting (429) and abuse detection (403)
    if (response.status === 429 || response.status === 403) {
      if (retryCount < MAX_RETRIES) {
        const retryAfter = response.headers.get('Retry-After');
        const delay = retryAfter
          ? parseInt(retryAfter) * 1000
          : Math.min(INITIAL_RETRY_DELAY * Math.pow(2, retryCount), MAX_RETRY_DELAY);

        console.warn(
          `Rate limit hit (${response.status}). Retrying in ${delay}ms (attempt ${retryCount + 1}/${MAX_RETRIES})`
        );

        await sleep(delay);
        return fetchWithRetry(url, options, retryCount + 1);
      }
    }

    return response;
  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      const delay = Math.min(INITIAL_RETRY_DELAY * Math.pow(2, retryCount), MAX_RETRY_DELAY);
      console.warn(`Request failed. Retrying in ${delay}ms (attempt ${retryCount + 1}/${MAX_RETRIES})`);
      await sleep(delay);
      return fetchWithRetry(url, options, retryCount + 1);
    }
    throw error;
  }
}

/**
 * Queue requests to prevent parallel abuse
 */
async function queueRequest<T>(fn: () => Promise<T>): Promise<T> {
  const currentRequest = requestQueue.then(fn);
  requestQueue = currentRequest.catch(() => { }); // Prevent queue from breaking on errors
  return currentRequest;
}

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
    return queueRequest(async () => {
      try {
        const response = await fetchWithRetry(
          `${GITHUB_API_BASE}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`,
          {
            headers: getGitHubHeaders(),
            next: { revalidate: 300 }, // Revalidate every 5 minutes
          }
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || response.statusText || 'Unknown error';

          if (response.status === 403 || response.status === 429) {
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
    return queueRequest(async () => {
      try {
        const response = await fetchWithRetry(
          `${GITHUB_API_BASE}/orgs/${org}/repos?per_page=100&sort=updated`,
          {
            headers: getGitHubHeaders(),
            next: { revalidate: 300 },
          }
        );

        if (!response.ok) {
          // If org fetch fails, try as user
          const userResponse = await fetchWithRetry(
            `${GITHUB_API_BASE}/users/${org}/repos?per_page=100&sort=updated`,
            {
              headers: getGitHubHeaders(),
              next: { revalidate: 300 },
            }
          );

          if (!userResponse.ok) {
            const errorData = await userResponse.json().catch(() => ({}));
            const errorMessage = errorData.message || userResponse.statusText || 'Unknown error';

            if (userResponse.status === 403 || userResponse.status === 429) {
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
    return queueRequest(async () => {
      try {
        const response = await fetchWithRetry(
          `${GITHUB_API_BASE}/repos/${owner}/${repoName}/issues?state=${state}&per_page=100`,
          {
            headers: getGitHubHeaders(),
            next: { revalidate: 300 },
          }
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || response.statusText || 'Unknown error';

          if (response.status === 403 || response.status === 429) {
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
  });
}

/**
 * Fetch all open issues across all repositories from multiple organizations
 */
export async function fetchAllOpenIssues(): Promise<GitHubIssue[]> {
  return fetchWithCache(`all-issues-multi-org`, async () => {
    const allIssues: GitHubIssue[] = [];

    // Fetch from all organizations sequentially to avoid rate limiting
    for (const org of GITHUB_ORGS) {
      try {
        const repos = await fetchOrgRepositories(org);

        // Fetch issues sequentially with delays to avoid abuse detection
        for (const repo of repos) {
          try {
            const issues = await fetchRepoIssuesWithOwner(org, repo.name, 'open');
            allIssues.push(...issues);

            // Small delay between repository fetches
            await sleep(500);
          } catch (error) {
            console.error(`Error fetching issues from ${org}/${repo.name}:`, error);
          }
        }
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

/**
 * GitHub Pull Request types
 */
export interface GitHubPullRequest {
  id: number;
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  state: 'open' | 'closed';
  merged: boolean;
  merged_at: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  user: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  labels: Array<{
    id: number;
    name: string;
    color: string;
    description: string | null;
  }>;
  repository: {
    name: string;
    full_name: string;
    owner: {
      login: string;
    };
    html_url: string;
  };
  additions?: number;
  deletions?: number;
  changed_files?: number;
}

export interface PRStats {
  total: number;
  merged: number;
  open: number;
  closed: number;
  repositories: string[];
  categories: Record<string, number>;
  recentPRs: GitHubPullRequest[];
}

/**
 * Fetch pull requests for a user from a specific repository
 */
export async function fetchUserPRsFromRepo(
  username: string,
  owner: string,
  repo: string
): Promise<GitHubPullRequest[]> {
  const cacheKey = `prs-${username}-${owner}-${repo}`;

  return fetchWithCache(cacheKey, async () => {
    return queueRequest(async () => {
      try {
        // Search for PRs by this user in this repository
        const searchQuery = `repo:${owner}/${repo} type:pr author:${username}`;
        const response = await fetchWithRetry(
          `${GITHUB_API_BASE}/search/issues?q=${encodeURIComponent(searchQuery)}&per_page=100&sort=created&order=desc`,
          {
            headers: getGitHubHeaders(),
            next: { revalidate: 300 },
          }
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          if (response.status === 403 || response.status === 429) {
            console.warn(`GitHub API rate limit exceeded for ${owner}/${repo}`);
            return [];
          }

          console.error(`GitHub API error (${response.status}): ${errorData.message || response.statusText}`);
          return [];
        }

        const data = await response.json();
        const prs = data.items || [];

        // Enhance PRs with repository information and merged status
        return prs.map((pr: any) => ({
          id: pr.id,
          number: pr.number,
          title: pr.title,
          body: pr.body,
          html_url: pr.html_url,
          state: pr.state,
          merged: pr.pull_request?.merged_at != null,
          merged_at: pr.pull_request?.merged_at || null,
          created_at: pr.created_at,
          updated_at: pr.updated_at,
          closed_at: pr.closed_at,
          user: pr.user,
          labels: pr.labels,
          repository: {
            name: repo,
            full_name: `${owner}/${repo}`,
            owner: { login: owner },
            html_url: `https://github.com/${owner}/${repo}`,
          },
        }));
      } catch (error) {
        console.error(`Error fetching PRs for ${username} from ${owner}/${repo}:`, error);
        return [];
      }
    });
  });
}

/**
 * Fetch all pull requests for a user across multiple repositories
 */
export async function fetchUserPRsAcrossRepos(
  username: string,
  repositories: Array<{ owner: string; repo: string; name: string; category?: string }>
): Promise<{ prs: GitHubPullRequest[]; stats: PRStats }> {
  const cacheKey = `all-prs-${username}`;

  return fetchWithCache(cacheKey, async () => {
    const allPRs: GitHubPullRequest[] = [];
    const repoSet = new Set<string>();
    const categoryCount: Record<string, number> = {};

    // Fetch PRs from each repository with delays to avoid rate limiting
    for (const { owner, repo, name, category } of repositories) {
      try {
        const prs = await fetchUserPRsFromRepo(username, owner, repo);

        if (prs.length > 0) {
          allPRs.push(...prs);
          repoSet.add(`${owner}/${repo}`);

          if (category) {
            categoryCount[category] = (categoryCount[category] || 0) + prs.length;
          }
        }

        // Delay between repository fetches to avoid abuse detection
        await sleep(800);
      } catch (error) {
        console.error(`Error fetching PRs from ${owner}/${repo}:`, error);
      }
    }

    // Sort by created date (newest first)
    allPRs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    // Calculate statistics
    const merged = allPRs.filter(pr => pr.merged).length;
    const open = allPRs.filter(pr => pr.state === 'open' && !pr.merged).length;
    const closed = allPRs.filter(pr => pr.state === 'closed' && !pr.merged).length;

    const stats: PRStats = {
      total: allPRs.length,
      merged,
      open,
      closed,
      repositories: Array.from(repoSet),
      categories: categoryCount,
      recentPRs: allPRs.slice(0, 10),
    };

    return { prs: allPRs, stats };
  });
}

/**
 * Fetch detailed information about a single PR
 */
export async function fetchPRDetails(
  owner: string,
  repo: string,
  prNumber: number
): Promise<GitHubPullRequest | null> {
  const cacheKey = `pr-${owner}-${repo}-${prNumber}`;

  return fetchWithCache(cacheKey, async () => {
    try {
      const response = await fetchWithRetry(
        `${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls/${prNumber}`,
        {
          headers: getGitHubHeaders(),
          next: { revalidate: 300 },
        }
      );

      if (!response.ok) {
        return null;
      }

      const pr = await response.json();

      return {
        id: pr.id,
        number: pr.number,
        title: pr.title,
        body: pr.body,
        html_url: pr.html_url,
        state: pr.state,
        merged: pr.merged,
        merged_at: pr.merged_at,
        created_at: pr.created_at,
        updated_at: pr.updated_at,
        closed_at: pr.closed_at,
        user: pr.user,
        labels: pr.labels,
        additions: pr.additions,
        deletions: pr.deletions,
        changed_files: pr.changed_files,
        repository: {
          name: repo,
          full_name: `${owner}/${repo}`,
          owner: { login: owner },
          html_url: `https://github.com/${owner}/${repo}`,
        },
      };
    } catch (error) {
      console.error(`Error fetching PR details for ${owner}/${repo}#${prNumber}:`, error);
      return null;
    }
  });
}

/**
 * Fetch all pull requests for a user globally (across all of GitHub)
 * This is useful for finding PRs in repositories we don't explicitly track
 */
export async function fetchUserGlobalPRs(
  username: string
): Promise<GitHubPullRequest[]> {
  const cacheKey = `global-prs-${username}`;

  return fetchWithCache(cacheKey, async () => {
    return queueRequest(async () => {
      try {
        // Search for all PRs by this user
        // We need to handle pagination since a user might have many PRs
        let allPRs: any[] = [];
        let page = 1;
        const perPage = 100;

        while (true) {
          const searchQuery = `author:${username} type:pr`;
          const response = await fetchWithRetry(
            `${GITHUB_API_BASE}/search/issues?q=${encodeURIComponent(searchQuery)}&per_page=${perPage}&page=${page}&sort=created&order=desc`,
            {
              headers: getGitHubHeaders(),
              next: { revalidate: 300 },
            }
          );

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));

            if (response.status === 403 || response.status === 429) {
              console.warn(`GitHub API rate limit exceeded for global PR search`);
              break;
            }

            console.error(`GitHub API error (${response.status}): ${errorData.message || response.statusText}`);
            break;
          }

          const data = await response.json();
          const items = data.items || [];

          if (items.length === 0) {
            break;
          }

          allPRs = [...allPRs, ...items];

          // If we got fewer items than perPage, we've reached the end
          if (items.length < perPage) {
            break;
          }

          // Safety break to prevent infinite loops or excessive fetching
          if (page >= 10) { // Limit to 1000 PRs for now
            console.warn(`Reached page limit for ${username}'s PRs`);
            break;
          }

          page++;
          // Small delay to be nice to the API
          await sleep(500);
        }

        // Transform to GitHubPullRequest format
        return allPRs.map((pr: any) => ({
          id: pr.id,
          number: pr.number,
          title: pr.title,
          body: pr.body,
          html_url: pr.html_url,
          state: pr.state,
          merged: pr.pull_request?.merged_at != null, // Note: search API doesn't always return merged_at in the item
          merged_at: pr.pull_request?.merged_at || null,
          created_at: pr.created_at,
          updated_at: pr.updated_at,
          closed_at: pr.closed_at,
          user: pr.user,
          labels: pr.labels,
          repository: {
            name: pr.repository_url.split('/').pop() || '',
            full_name: pr.repository_url.replace('https://api.github.com/repos/', ''),
            owner: { login: pr.repository_url.split('/').slice(-2)[0] || '' },
            html_url: pr.html_url.split('/pull/')[0],
          },
        }));
      } catch (error) {
        console.error(`Error fetching global PRs for ${username}:`, error);
        return [];
      }
    });
  });
}

/**
 * Get user profile information from GitHub
 */
export async function fetchGitHubUser(username: string): Promise<any> {
  const cacheKey = `user-${username}`;

  return fetchWithCache(cacheKey, async () => {
    try {
      const response = await fetchWithRetry(
        `${GITHUB_API_BASE}/users/${username}`,
        {
          headers: getGitHubHeaders(),
          next: { revalidate: 300 },
        }
      );

      if (!response.ok) {
        return null;
      }

      return response.json();
    } catch (error) {
      console.error(`Error fetching GitHub user ${username}:`, error);
      return null;
    }
  });
}

