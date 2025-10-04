/**
 * Supabase client configuration and utility functions
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface Repository {
  id?: number;
  github_id: number;
  name: string;
  full_name: string;
  description?: string;
  html_url: string;
  owner_login: string;
  owner_avatar_url?: string;
  language?: string;
  topics?: string[];
  stars_count?: number;
  forks_count?: number;
  open_issues_count?: number;
  is_private?: boolean;
  created_at: string;
  updated_at: string;
  pushed_at?: string;
  synced_at?: string;
}

export interface Issue {
  id?: number;
  github_id: number;
  repository_id: number;
  number: number;
  title: string;
  body?: string;
  state: string;
  html_url: string;
  labels?: any[];
  author_login?: string;
  author_avatar_url?: string;
  author_html_url?: string;
  comments_count?: number;
  difficulty_level?: string;
  created_at: string;
  updated_at: string;
  closed_at?: string;
  synced_at?: string;
}

export interface Contributor {
  id?: number;
  github_id: number;
  login: string;
  name?: string;
  avatar_url?: string;
  html_url?: string;
  bio?: string;
  company?: string;
  location?: string;
  email?: string;
  blog?: string;
  twitter_username?: string;
  linkedin_url?: string;
  portfolio_url?: string;
  education?: string;
  public_repos?: number;
  public_gists?: number;
  followers?: number;
  following?: number;
  total_contributions?: number;
  total_commits?: number;
  total_lines_added?: number;
  total_lines_deleted?: number;
  rank?: number;
  badges?: any[];
  created_at: string;
  updated_at: string;
  synced_at?: string;
}

export interface Contribution {
  id?: number;
  contributor_id: number;
  repository_id: number;
  commits_count?: number;
  lines_added?: number;
  lines_deleted?: number;
  first_contribution_at?: string;
  last_contribution_at?: string;
  synced_at?: string;
}

/**
 * Get Supabase configuration from environment variables
 */
export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Supabase configuration is missing. Please set SUPABASE_URL and SUPABASE_ANON_KEY environment variables.');
  }

  return { url, anonKey };
}

/**
 * Make a request to Supabase REST API
 */
async function supabaseRequest<T>(
  endpoint: string,
  method: string = 'GET',
  body?: any
): Promise<T> {
  const config = getSupabaseConfig();
  const url = `${config.url}/rest/v1/${endpoint}`;

  const headers: Record<string, string> = {
    'apikey': config.anonKey,
    'Authorization': `Bearer ${config.anonKey}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  };

  const options: RequestInit = {
    method,
    headers,
  };

  if (body && (method === 'POST' || method === 'PATCH' || method === 'PUT')) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Supabase request failed: ${response.status} - ${error}`);
  }

  if (response.status === 204) {
    return [] as T;
  }

  return response.json();
}

/**
 * Upsert a repository
 */
export async function upsertRepository(repo: Repository): Promise<Repository> {
  const endpoint = `repositories?github_id=eq.${repo.github_id}`;
  const existing = await supabaseRequest<Repository[]>(endpoint, 'GET');

  if (existing && existing.length > 0) {
    // Update existing
    const updateEndpoint = `repositories?github_id=eq.${repo.github_id}`;
    const updated = await supabaseRequest<Repository[]>(updateEndpoint, 'PATCH', repo);
    return updated[0];
  } else {
    // Insert new
    const inserted = await supabaseRequest<Repository[]>('repositories', 'POST', repo);
    return inserted[0];
  }
}

/**
 * Upsert an issue
 */
export async function upsertIssue(issue: Issue): Promise<Issue> {
  const endpoint = `issues?github_id=eq.${issue.github_id}`;
  const existing = await supabaseRequest<Issue[]>(endpoint, 'GET');

  if (existing && existing.length > 0) {
    // Update existing
    const updateEndpoint = `issues?github_id=eq.${issue.github_id}`;
    const updated = await supabaseRequest<Issue[]>(updateEndpoint, 'PATCH', issue);
    return updated[0];
  } else {
    // Insert new
    const inserted = await supabaseRequest<Issue[]>('issues', 'POST', issue);
    return inserted[0];
  }
}

/**
 * Upsert a contributor
 */
export async function upsertContributor(contributor: Contributor): Promise<Contributor> {
  const endpoint = `contributors?github_id=eq.${contributor.github_id}`;
  const existing = await supabaseRequest<Contributor[]>(endpoint, 'GET');

  if (existing && existing.length > 0) {
    // Update existing
    const updateEndpoint = `contributors?github_id=eq.${contributor.github_id}`;
    const updated = await supabaseRequest<Contributor[]>(updateEndpoint, 'PATCH', contributor);
    return updated[0];
  } else {
    // Insert new
    const inserted = await supabaseRequest<Contributor[]>('contributors', 'POST', contributor);
    return inserted[0];
  }
}

/**
 * Upsert a contribution
 */
export async function upsertContribution(contribution: Contribution): Promise<Contribution> {
  const endpoint = `contributions?contributor_id=eq.${contribution.contributor_id}&repository_id=eq.${contribution.repository_id}`;
  const existing = await supabaseRequest<Contribution[]>(endpoint, 'GET');

  if (existing && existing.length > 0) {
    // Update existing
    const updateEndpoint = `contributions?contributor_id=eq.${contribution.contributor_id}&repository_id=eq.${contribution.repository_id}`;
    const updated = await supabaseRequest<Contribution[]>(updateEndpoint, 'PATCH', contribution);
    return updated[0];
  } else {
    // Insert new
    const inserted = await supabaseRequest<Contribution[]>('contributions', 'POST', contribution);
    return inserted[0];
  }
}

/**
 * Get all repositories
 */
export async function getRepositories(): Promise<Repository[]> {
  return supabaseRequest<Repository[]>('repositories?order=updated_at.desc');
}

/**
 * Get all issues with optional filters
 */
export async function getIssues(filters?: {
  state?: string;
  repository_id?: number;
  difficulty_level?: string;
}): Promise<Issue[]> {
  let endpoint = 'issues?order=created_at.desc';

  if (filters?.state) {
    endpoint += `&state=eq.${filters.state}`;
  }
  if (filters?.repository_id) {
    endpoint += `&repository_id=eq.${filters.repository_id}`;
  }
  if (filters?.difficulty_level) {
    endpoint += `&difficulty_level=eq.${filters.difficulty_level}`;
  }

  return supabaseRequest<Issue[]>(endpoint);
}

/**
 * Get all contributors ordered by rank
 */
export async function getContributors(): Promise<Contributor[]> {
  return supabaseRequest<Contributor[]>('contributors?order=total_contributions.desc');
}

/**
 * Get contributions for a specific contributor
 */
export async function getContributorContributions(contributorId: number): Promise<Contribution[]> {
  return supabaseRequest<Contribution[]>(`contributions?contributor_id=eq.${contributorId}`);
}

