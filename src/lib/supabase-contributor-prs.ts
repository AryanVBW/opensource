import fs from 'node:fs';
import path from 'node:path';

export interface PullRequestItem {
  number: number;
  title: string;
  url: string;
  status: 'open' | 'closed' | 'merged';
  status_color?: string;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  merged_at: string | null;
  repository?: {
    name?: string | null;
    full_name?: string | null;
    url?: string | null;
    owner?: string | null;
  };
  isPremiumRepo?: boolean;
  mentorRating?: {
    avgRating: number | null;
    reviewCount: number;
    spamFlags: number;
  };
}

export interface ContributorPRAggregate {
  username: string;
  total_prs: number;
  open_prs: number;
  closed_prs: number;
  merged_prs: number;
  pr_list: PullRequestItem[];
  status_colors?: { open: string; closed: string; merged: string };
}

let premiumRepoCache: Set<string> | null = null;

export function normalizeRepoSlug(raw?: string | null): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (!value) return null;

  const lower = value.toLowerCase();
  if (lower.startsWith('https://') || lower.startsWith('http://')) {
    value = value.replace(/^https?:\/\/(www\.)?/i, '');
  }

  value = value
    .replace(/^github\.com\//i, '')
    .replace(/^api\.github\.com\/repos\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/$/, '');

  if (!value.includes('/') && raw.includes('/')) {
    return value.toLowerCase();
  }

  return value.toLowerCase();
}

export function getPremiumRepoSet(): Set<string> {
  if (premiumRepoCache) return premiumRepoCache;

  try {
    const csvPath = path.join(process.cwd(), 'AP-nst.csv');
    const raw = fs.readFileSync(csvPath, 'utf8');
    const lines = raw.split(/\r?\n/).slice(1); // drop header
    const set = new Set<string>();
    for (const line of lines) {
      if (!line.trim()) continue;
      const [, url = ''] = line.split(',');
      const slug = normalizeRepoSlug(url);
      if (slug) set.add(slug);
    }
    premiumRepoCache = set;
  } catch (error) {
    console.warn('[ContributorPRs] Unable to load premium repo list', error);
    premiumRepoCache = new Set();
  }

  return premiumRepoCache;
}

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!url || !key) throw new Error('Supabase credentials not configured');
  return { url, key };
}

export async function fetchPRContributors(): Promise<Pick<ContributorPRAggregate, 'username' | 'total_prs' | 'open_prs' | 'closed_prs' | 'merged_prs'>[]> {
  const { url, key } = getSupabaseEnv();
  const res = await fetch(
    `${url}/rest/v1/contributor_prs?select=username,total_prs,open_prs,closed_prs,merged_prs&order=total_prs.desc`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 300 },
    }
  );
  if (!res.ok) throw new Error(`Failed to fetch contributor_prs: ${res.status} ${res.statusText}`);
  return res.json();
}

export async function fetchContributorPRAggregate(username: string): Promise<ContributorPRAggregate | null> {
  const { url, key } = getSupabaseEnv();
  const normalizedUsername = username.trim().toLowerCase();
  const res = await fetch(
    `${url}/rest/v1/contributor_prs?username=eq.${encodeURIComponent(normalizedUsername)}&select=*`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 120 },
    }
  );
  if (!res.ok) throw new Error(`Failed to fetch contributor_prs row: ${res.status} ${res.statusText}`);
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const row = rows[0];
  // Ensure pr_list is an array and sort by created_at desc
  const pr_list: PullRequestItem[] = Array.isArray(row.pr_list) ? row.pr_list : [];
  pr_list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const premiumRepos = getPremiumRepoSet();

  // Fetch mentor ratings for this contributor's PRs
  const ratingsMap = await fetchPRReviewSummariesForContributor(username);

  const enrichedList = pr_list.map((pr) => {
    const slug = normalizeRepoSlug(pr.repository?.full_name || pr.repository?.url);
    const prKey = slug ? `${slug}#${pr.number}` : null;
    const ratingInfo = prKey ? ratingsMap[prKey] : null;
    const isPremiumRepo = pr.isPremiumRepo ?? (slug ? premiumRepos.has(slug) : undefined);

    return {
      ...pr,
      isPremiumRepo,
      mentorRating: ratingInfo ? {
        avgRating: ratingInfo.avg_rating,
        reviewCount: ratingInfo.review_count,
        spamFlags: ratingInfo.spam_count,
      } : undefined,
    };
  });
  return { ...row, pr_list: enrichedList } as ContributorPRAggregate;
}

export interface PRReviewSummary {
  assignment_id: number;
  avg_rating: number | null;
  review_count: number;
  spam_count: number;
}

export type PRReviewSummaryMap = Record<string, PRReviewSummary>;

export async function fetchPRReviewSummariesForContributor(
  username: string,
): Promise<PRReviewSummaryMap> {
  const { url, key } = getSupabaseEnv();
  const encodedUsername = encodeURIComponent(username.toLowerCase());

  const res = await fetch(
    `${url}/rest/v1/pr_review_assignments?contributor_username=eq.${encodedUsername}&select=id,repo_slug,pr_number,pr_reviews(rating,is_spam)`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 120 },
    },
  );

  if (!res.ok) {
    throw new Error(
      `Failed to fetch PR review assignments for ${username}: ${res.status} ${res.statusText}`,
    );
  }

  const rows: any[] = await res.json();
  const summaries: PRReviewSummaryMap = {};

  for (const row of rows) {
    const reviews: { rating: number; is_spam: boolean }[] = Array.isArray(row.pr_reviews)
      ? row.pr_reviews
      : [];

    if (reviews.length === 0) continue;

    const review_count = reviews.length;
    const spam_count = reviews.filter((r) => r.is_spam).length;
    const avg_rating =
      reviews.reduce((sum, r) => sum + (typeof r.rating === 'number' ? r.rating : 0), 0) /
      review_count;

    const keyId = `${row.repo_slug}#${row.pr_number}`;
    summaries[keyId] = {
      assignment_id: row.id,
      avg_rating: Number.isNaN(avg_rating) ? null : avg_rating,
      review_count,
      spam_count,
    };
  }

  return summaries;
}
