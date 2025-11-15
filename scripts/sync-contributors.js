#!/usr/bin/env node
/* eslint-disable no-console */

// Sync contributor PR data into Supabase
// 1) Purge old rows from public.contributor_prs
// 2) For each username, fetch all PRs across GitHub via GraphQL
// 3) Compute counts and store PR list + color-coded statuses

require('dotenv').config();
const fs = require('fs');
const path = require('path');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_KEY = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.NEXT_PUBLIC_GITHUB_TOKEN;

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

async function fetchAllPRsForUser(login) {
  const endpoint = 'https://api.github.com/graphql';
  const perPage = 100;
  let hasNextPage = true;
  let cursor = null;
  const prs = [];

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
  while (hasNextPage) {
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
          status_color: status === 'open' ? '#00C853' : (status === 'merged' ? '#6A1B9A' : '#D50000'),
        });
      }

      hasNextPage = data.pageInfo?.hasNextPage;
      cursor = data.pageInfo?.endCursor;

      // small delay between pages to be nice to the API
      await sleep(300);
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

  // Compute stats
  const total = prs.length;
  const merged = prs.filter((p) => p.status === 'merged').length;
  const open = prs.filter((p) => p.status === 'open').length;
  const closed = prs.filter((p) => p.status === 'closed').length;

  return { prs, stats: { total, merged, open, closed } };
}

async function supabaseDeleteAllContributorPRs() {
  const url = `${SUPABASE_URL}/rest/v1/contributor_prs?id=gt.0`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Prefer': 'return=minimal',
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase delete failed: ${res.status} ${res.statusText} - ${text}`);
  }
}

async function supabaseUpsertContributor({ username, stats, prs }) {
  const url = `${SUPABASE_URL}/rest/v1/contributor_prs`;
  const status_colors = {
    open: '#00C853',
    closed: '#D50000',
    merged: '#6A1B9A',
  };

  const payload = [{
    username,
    total_prs: stats.total,
    open_prs: stats.open,
    closed_prs: stats.closed,
    merged_prs: stats.merged,
    pr_list: prs,
    status_colors,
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

  console.log(`Purging existing contributor_prs rows...`);
  await supabaseDeleteAllContributorPRs();
  console.log('Purge completed.');

  const start = Date.now();
  let processed = 0;

  for (const raw of usernames) {
    const username = String(raw).trim();
    if (!username) continue;

    console.log(`\n[${username}] Fetching PRs...`);
    try {
      const { prs, stats } = await fetchAllPRsForUser(username);
      console.log(`[${username}] PRs: total=${stats.total}, merged=${stats.merged}, open=${stats.open}, closed=${stats.closed}`);

      console.log(`[${username}] Saving to Supabase...`);
      await supabaseUpsertContributor({ username: username.toLowerCase(), stats, prs });
      console.log(`[${username}] Saved.`);

      processed++;
    } catch (err) {
      console.error(`[${username}] Error:`, err.message);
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
