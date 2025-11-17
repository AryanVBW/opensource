import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';

interface RepositoryInfo {
  name?: string | null;
  full_name?: string | null;
  url?: string | null;
  owner?: string | null;
}

interface PullRequestItem {
  number: number;
  title: string;
  url: string;
  status: 'open' | 'closed' | 'merged';
  status_color: string;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  merged_at: string | null;
  repository: RepositoryInfo;
}

interface ContributorRow {
  username: string;
  total_prs: number;
  merged_prs: number;
  open_prs: number;
  closed_prs: number;
  pr_list: PullRequestItem[];
}

const STATUS_COLORS = {
  open: '#00C853',
  closed: '#D50000',
  merged: '#6A1B9A',
} as const;

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 300;

async function loadEnv() {
  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const SUPABASE_KEY = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.NEXT_PUBLIC_GITHUB_TOKEN;

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Supabase credentials missing. Provide SUPABASE_URL and service role or anon key.');
  }

  if (!GITHUB_TOKEN) {
    throw new Error('GITHUB_TOKEN missing.');
  }

  return { SUPABASE_URL, SUPABASE_KEY, GITHUB_TOKEN };
}

async function loadUsernames(): Promise<string[]> {
  const usernamesPath = path.join(process.cwd(), 'scripts', 'contributor_usernames.json');
  const raw = await fs.readFile(usernamesPath, 'utf8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error('contributor_usernames.json must be an array of usernames.');
  }

  return parsed
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter(Boolean);
}

async function fetchIncrementalPRsForUser(
  login: string,
  sinceCreatedAt: string | null,
  githubToken: string,
): Promise<PullRequestItem[]> {
  const endpoint = 'https://api.github.com/graphql';
  const perPage = 100;
  let hasNextPage = true;
  let cursor: string | null = null;
  const prs: PullRequestItem[] = [];
  const sinceTimestamp = sinceCreatedAt ? new Date(sinceCreatedAt).getTime() : null;
  const stopAtExistingHistory = Number.isFinite(sinceTimestamp ?? NaN);
  const query = `
    query($login: String!, $first: Int!, $after: String) {
      user(login: $login) {
        pullRequests(first: $first, after: $after, orderBy: { field: CREATED_AT, direction: DESC }) {
          nodes {
            number
            title
            url
            state
            createdAt
            updatedAt
            closedAt
            mergedAt
            repository {
              name
              nameWithOwner
              url
              owner { login }
            }
          }
          pageInfo { hasNextPage endCursor }
        }
      }
    }
  `;

  let attempts = 0;
  let reachedExistingHistory = false;

  while (hasNextPage && !reachedExistingHistory) {
    attempts += 1;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${githubToken}`,
        },
        body: JSON.stringify({
          query,
          variables: { login, first: perPage, after: cursor },
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`GitHub GraphQL error: ${res.status} ${res.statusText} - ${text}`);
      }

      const json = await res.json();
      if (json.errors) {
        throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
      }

      const data = json.data?.user?.pullRequests;
      if (!data) break;

      for (const pr of data.nodes || []) {
        const createdTimestamp = new Date(pr.createdAt).getTime();
        if (
          stopAtExistingHistory &&
          Number.isFinite(sinceTimestamp) &&
          Number.isFinite(createdTimestamp) &&
          sinceTimestamp !== null &&
          createdTimestamp <= sinceTimestamp
        ) {
          reachedExistingHistory = true;
          break;
        }

        const merged = Boolean(pr.mergedAt);
        const status = merged ? 'merged' : pr.state?.toLowerCase() === 'open' ? 'open' : 'closed';
        prs.push({
          number: pr.number,
          title: pr.title,
          url: pr.url,
          status,
          status_color: STATUS_COLORS[status],
          created_at: pr.createdAt,
          updated_at: pr.updatedAt,
          closed_at: pr.closedAt,
          merged_at: pr.mergedAt,
          repository: {
            name: pr.repository?.name || null,
            full_name: pr.repository?.nameWithOwner || null,
            url: pr.repository?.url || null,
            owner: pr.repository?.owner?.login || null,
          },
        });
      }

      hasNextPage = !reachedExistingHistory && Boolean(data.pageInfo?.hasNextPage);
      cursor = hasNextPage ? data.pageInfo?.endCursor ?? null : null;

      if (hasNextPage) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
    } catch (error) {
      if (attempts <= 3) {
        const backoff = Math.min(2000 * attempts, 15000);
        console.warn(`[${login}] Fetch page failed (attempt ${attempts}). Retrying in ${backoff}ms...`, error);
        await new Promise((resolve) => setTimeout(resolve, backoff));
        continue;
      }

      console.error(`[${login}] Failed to fetch PRs after ${attempts} attempts. Skipping user.`);
      break;
    }
  }

  return prs;
}

async function supabaseFetchContributor(
  username: string,
  supabaseUrl: string,
  supabaseKey: string,
): Promise<ContributorRow | null> {
  const url = `${supabaseUrl}/rest/v1/contributor_prs?username=eq.${encodeURIComponent(username.toLowerCase())}&select=*`;
  const res = await fetch(url, {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase fetch failed for ${username}: ${res.status} ${res.statusText} - ${text}`);
  }

  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const row = rows[0];
  row.pr_list = Array.isArray(row.pr_list) ? row.pr_list : [];
  return row;
}

function computeStatsFromPRs(prs: PullRequestItem[]) {
  return prs.reduce(
    (acc, pr) => {
      acc.total += 1;
      if (pr.status === 'merged') acc.merged += 1;
      else if (pr.status === 'open') acc.open += 1;
      else acc.closed += 1;
      return acc;
    },
    { total: 0, merged: 0, open: 0, closed: 0 },
  );
}

function getLatestCreatedAt(prs: PullRequestItem[]): string | null {
  return prs.reduce<string | null>((latest, pr) => {
    if (!pr.created_at) return latest;
    if (!latest || new Date(pr.created_at).getTime() > new Date(latest).getTime()) {
      return pr.created_at;
    }
    return latest;
  }, null);
}

function mergePRLists(existing: PullRequestItem[], incoming: PullRequestItem[]) {
  const seen = new Set<string>();
  const combined = [...incoming, ...existing];
  const unique: PullRequestItem[] = [];

  for (const pr of combined) {
    const key = (pr.url || `${pr.repository?.full_name || ''}#${pr.number || ''}`).toLowerCase();
    if (key && seen.has(key)) continue;
    seen.add(key);
    unique.push(pr);
  }

  return unique.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

async function supabaseUpsertContributor(
  payload: ContributorRow,
  supabaseUrl: string,
  supabaseKey: string,
) {
  const res = await fetch(`${supabaseUrl}/rest/v1/contributor_prs`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify([
      {
        username: payload.username,
        total_prs: payload.total_prs,
        open_prs: payload.open_prs,
        closed_prs: payload.closed_prs,
        merged_prs: payload.merged_prs,
        pr_list: payload.pr_list,
        status_colors: STATUS_COLORS,
      },
    ]),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase upsert failed for ${payload.username}: ${res.status} ${res.statusText} - ${text}`);
  }
}

export async function runContributorSync() {
  const usernames = await loadUsernames();
  const { SUPABASE_URL, SUPABASE_KEY, GITHUB_TOKEN } = await loadEnv();

  const stats = {
    processed: 0,
    skipped: 0,
    untouched: 0,
    totalNewPRs: 0,
  };

  const logs: string[] = [];

  for (const raw of usernames) {
    const username = raw.trim();
    if (!username) continue;

    console.log(`[${username}] Fetching PRs...`);
    try {
      const existingRow = await supabaseFetchContributor(username, SUPABASE_URL, SUPABASE_KEY);
      const lastCreatedAt = existingRow ? getLatestCreatedAt(existingRow.pr_list) : null;
      const newPRs = await fetchIncrementalPRsForUser(username, lastCreatedAt, GITHUB_TOKEN);

      if (newPRs.length === 0) {
        if (existingRow) {
          console.log(`[${username}] No new PRs since last sync.`);
          stats.untouched += 1;
          continue;
        }
        console.log(`[${username}] No PRs found on GitHub.`);
      } else {
        console.log(`[${username}] New PRs fetched: ${newPRs.length}`);
      }

      const updatedPRList = mergePRLists(existingRow?.pr_list || [], newPRs);
      if (updatedPRList.length === 0) {
        console.log(`[${username}] Nothing to store.`);
        stats.skipped += 1;
        continue;
      }

      const aggregate = computeStatsFromPRs(updatedPRList);
      await supabaseUpsertContributor(
        {
          username: username.toLowerCase(),
          total_prs: aggregate.total,
          open_prs: aggregate.open,
          closed_prs: aggregate.closed,
          merged_prs: aggregate.merged,
          pr_list: updatedPRList,
        },
        SUPABASE_URL,
        SUPABASE_KEY,
      );

      console.log(`[${username}] Saved (total PRs stored: ${aggregate.total}).`);
      stats.processed += 1;
      stats.totalNewPRs += newPRs.length;
      logs.push(`${username}: total=${aggregate.total}, newPRs=${newPRs.length}`);

      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error: any) {
      console.error(`[${username}] Error`, error);
      logs.push(`${username}: error=${error?.message ?? 'unknown'}`);
    }
  }

  return { stats, logs };
}

async function handleRequest(request: Request) {
  const authHeader = request.headers.get('authorization');
  const expected = process.env.CRON_SECRET;

  if (!expected) {
    console.warn('CRON_SECRET not configured. Refusing to run automatic sync.');
    return NextResponse.json({ error: 'CRON_SECRET not configured on server' }, { status: 500 });
  }

  if (authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const startedAt = Date.now();

  try {
    const result = await runContributorSync();
    const durationMs = Date.now() - startedAt;
    return NextResponse.json({
      ok: true,
      durationMs,
      stats: result.stats,
      sampleLogs: result.logs.slice(0, 25),
    });
  } catch (error: any) {
    console.error('Cron sync failed', error);
    return NextResponse.json({ error: error?.message ?? 'Unknown error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return handleRequest(request);
}

export async function GET(request: Request) {
  // Allow GET for easier cron testing
  return handleRequest(request);
}
