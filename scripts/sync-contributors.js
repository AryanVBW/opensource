#!/usr/bin/env node

// Incrementally sync contributor PR data into Supabase
// 1) For each username, fetch the latest stored PR timestamp from Supabase
// 2) Query GitHub for PRs created after that timestamp and append only the new ones
// 3) Update contributor stats and PR list without reloading previously stored PRs

require('dotenv').config();
const fs = require('fs');
const path = require('path');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_KEY = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.NEXT_PUBLIC_GITHUB_TOKEN;

const STATUS_COLORS = {
  open: '#00C853',
  closed: '#D50000',
  merged: '#6A1B9A',
};

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing Supabase configuration. Set SUPABASE_URL and either SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY');
  process.exit(1);
}

if (!GITHUB_TOKEN) {
  console.error('Missing GitHub token. Set GITHUB_TOKEN');
  process.exit(1);
}

const USERNAMES_PATH = path.join(__dirname, 'contributor_usernames.json');

// Helpers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Basic GitHub login pattern (1-39 chars, alnum + hyphen, cannot start with hyphen)
const GITHUB_LOGIN_RE = /^[a-z\d](?:[a-z\d-]{0,38})$/i;
function normalizeLogin(raw) {
  if (!raw) return '';
  const s = String(raw).trim().replace(/^@+/, '');
  return s;
}
function isLikelyValidGitHubLogin(raw) {
  const s = normalizeLogin(raw);
  return GITHUB_LOGIN_RE.test(s);
}

async function fetchIncrementalPRsForUser(login, sinceCreatedAt) {
  const endpoint = 'https://api.github.com/graphql';
  const perPage = 100;
  let hasNextPage = true;
  let cursor = null;
  const prs = [];
  const sinceTimestamp = sinceCreatedAt ? new Date(sinceCreatedAt).getTime() : null;
  const stopAtExistingHistory = Number.isFinite(sinceTimestamp);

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
          totalCount
        }
      }
    }
  `;

  let attempts = 0;
  let reachedExistingHistory = false;

  while (hasNextPage && !reachedExistingHistory) {
    attempts++;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GITHUB_TOKEN}`,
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
        if (stopAtExistingHistory && Number.isFinite(sinceTimestamp) && Number.isFinite(createdTimestamp) && createdTimestamp <= sinceTimestamp) {
          reachedExistingHistory = true;
          break;
        }

        const merged = !!pr.mergedAt;
        const status = merged ? 'merged' : (pr.state?.toLowerCase() === 'open' ? 'open' : 'closed');
        prs.push({
          number: pr.number,
          title: pr.title,
          url: pr.url,
          status,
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
          status_color: STATUS_COLORS[status],
        });
      }

      hasNextPage = !reachedExistingHistory && data.pageInfo?.hasNextPage;
      cursor = hasNextPage ? data.pageInfo?.endCursor : null;

      // small delay between pages to be nice to the API
      if (hasNextPage) {
        await sleep(300);
      }
    } catch (err) {
      if (attempts <= 3) {
        const backoff = Math.min(2000 * attempts, 15000);
        console.warn(`[${login}] Fetch page failed (attempt ${attempts}). Retrying in ${backoff}ms...`, err.message);
        await sleep(backoff);
        continue;
      }
      console.error(`[${login}] Failed to fetch PRs after ${attempts} attempts. Skipping user.`);
      break;
    }
  }

  return prs;
}

async function supabaseFetchContributor(username) {
  const url = `${SUPABASE_URL}/rest/v1/contributor_prs?username=eq.${encodeURIComponent(username.toLowerCase())}&select=*`;
  const res = await fetch(url, {
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
    },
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

function computeStatsFromPRs(prs = []) {
  const stats = { total: prs.length, merged: 0, open: 0, closed: 0 };
  for (const pr of prs) {
    if (pr.status === 'merged') stats.merged += 1;
    else if (pr.status === 'open') stats.open += 1;
    else stats.closed += 1;
  }
  return stats;
}

function getLatestCreatedAt(prs = []) {
  let latest = null;
  for (const pr of prs) {
    if (!pr?.created_at) continue;
    if (!latest || new Date(pr.created_at).getTime() > new Date(latest).getTime()) {
      latest = pr.created_at;
    }
  }
  return latest;
}

function mergePRLists(existing = [], incoming = []) {
  const seen = new Set();
  const combined = [...incoming, ...existing];
  const unique = [];

  for (const pr of combined) {
    const key = (pr?.url || `${pr?.repository?.full_name || ''}#${pr?.number || ''}`).toLowerCase();
    if (key && seen.has(key)) continue;
    seen.add(key);
    unique.push(pr);
  }

  return unique.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

async function supabaseUpsertContributor({ username, stats, pr_list }) {
  const url = `${SUPABASE_URL}/rest/v1/contributor_prs`;

  const payload = [{
    username,
    total_prs: stats.total,
    open_prs: stats.open,
    closed_prs: stats.closed,
    merged_prs: stats.merged,
    pr_list,
    status_colors: STATUS_COLORS,
  }];

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase upsert failed for ${username}: ${res.status} ${res.statusText} - ${text}`);
  }
}

async function main() {
  console.log('Loading usernames...');
  const usernames = JSON.parse(fs.readFileSync(USERNAMES_PATH, 'utf8'));

  if (!SUPABASE_SERVICE_ROLE_KEY) {
    console.warn('[warn] SUPABASE_SERVICE_ROLE_KEY not set. Falling back to anon key. Ensure RLS policies allow anon insert/update on contributor_prs for this sync run.');
  }

  const start = Date.now();
  let processed = 0;

  for (const raw of usernames) {
    const username = String(raw).trim();
    if (!username) continue;

    console.log(`\n[${username}] Fetching PRs...`);
    try {
      // If the username looks invalid for GitHub, skip GitHub calls but still upsert
      // a placeholder so that it appears in the database.
      if (!isLikelyValidGitHubLogin(username)) {
        console.log(`[${username}] Skipping GitHub fetch due to invalid login format. Upserting zero-PR placeholder.`);
        await supabaseUpsertContributor({
          username: username.toLowerCase(),
          stats: { total: 0, merged: 0, open: 0, closed: 0 },
          pr_list: [],
        });
        console.log(`[${username}] Saved (total PRs stored: 0).`);
        processed++;
        await sleep(250);
        continue;
      }
      const existingRow = await supabaseFetchContributor(username);
      const lastCreatedAt = getLatestCreatedAt(existingRow?.pr_list);
      const newPRs = await fetchIncrementalPRsForUser(username, lastCreatedAt);

      if (newPRs.length === 0) {
        if (existingRow) {
          console.log(`[${username}] No new PRs since last sync. Skipping.`);
          continue;
        }
        console.log(`[${username}] No PRs found on GitHub.`);
      } else {
        console.log(`[${username}] New PRs fetched: ${newPRs.length}`);
      }

      const updatedPRList = mergePRLists(existingRow?.pr_list || [], newPRs);
      // Always upsert the contributor row, even if there are zero PRs,
      // so that every username is present in the table.
      const stats = computeStatsFromPRs(updatedPRList);

      console.log(`[${username}] Saving to Supabase...`);
      await supabaseUpsertContributor({
        username: username.toLowerCase(),
        stats,
        pr_list: updatedPRList,
      });
      console.log(`[${username}] Saved (total PRs stored: ${stats.total}).`);

      processed++;
    } catch (err) {
      const msg = (err && err.message) ? String(err.message) : String(err);
      console.error(`[${username}] Error:`, msg);

      // If the GitHub user cannot be resolved (NOT_FOUND) or any error occurs,
      // still upsert a zero-PR row so that the username exists in the database.
      if (/not\s*found|could not resolve to a user/i.test(msg)) {
        try {
          console.log(`[${username}] Upserting zero-PR placeholder due to NOT_FOUND.`);
          await supabaseUpsertContributor({
            username: username.toLowerCase(),
            stats: { total: 0, merged: 0, open: 0, closed: 0 },
            pr_list: [],
          });
          console.log(`[${username}] Saved (total PRs stored: 0).`);
          processed++;
        } catch (upErr) {
          console.error(`[${username}] Failed to upsert placeholder:`, upErr?.message || upErr);
        }
      }
    }

    // polite delay between users
    await sleep(500);
  }

  const secs = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\nDone. Processed ${processed}/${usernames.length} users in ${secs}s.`);
}

main().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});
