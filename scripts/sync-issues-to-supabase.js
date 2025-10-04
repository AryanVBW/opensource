#!/usr/bin/env node

/**
 * Enhanced script to fetch GitHub issues and sync to Supabase
 * Fetches all issues from AryanVBW repositories with complete metadata
 */

// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_USER = 'AryanVBW';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!GITHUB_TOKEN) {
  console.error('Error: GITHUB_TOKEN environment variable is required');
  console.error('Please set it in .env.local file');
  process.exit(1);
}

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Error: SUPABASE_URL and SUPABASE_ANON_KEY environment variables are required');
  console.error('Please set them in .env.local file');
  process.exit(1);
}

/**
 * Get headers for GitHub API requests
 */
function getGitHubHeaders() {
  return {
    'Accept': 'application/vnd.github.v3+json',
    'Authorization': `Bearer ${GITHUB_TOKEN}`,
    'User-Agent': 'RepoSage-Sync-Bot'
  };
}

/**
 * Get headers for Supabase API requests
 */
function getSupabaseHeaders(preferUpsert = false) {
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json'
  };

  if (preferUpsert) {
    headers['Prefer'] = 'return=representation,resolution=merge-duplicates';
  } else {
    headers['Prefer'] = 'return=representation';
  }

  return headers;
}

/**
 * Make a request to Supabase
 */
async function supabaseRequest(endpoint, method = 'GET', body = null, preferUpsert = false) {
  const url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
  const options = {
    method,
    headers: getSupabaseHeaders(preferUpsert)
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
    return null;
  }

  return response.json();
}

/**
 * Fetch all repositories for a user
 */
async function fetchUserRepositories(username) {
  try {
    console.log(`Fetching repositories for ${username}...`);
    const response = await fetch(
      `${GITHUB_API_BASE}/users/${username}/repos?per_page=100&sort=updated&type=public`,
      { headers: getGitHubHeaders() }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch repos: ${response.status}`);
    }

    const repos = await response.json();
    console.log(`Found ${repos.length} repositories`);
    return repos;
  } catch (error) {
    console.error(`Error fetching repositories:`, error);
    return [];
  }
}

/**
 * Fetch issues for a repository (both open and closed)
 */
async function fetchRepoIssues(owner, repoName) {
  try {
    const allIssues = [];
    
    // Fetch open issues
    const openResponse = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repoName}/issues?state=open&per_page=100`,
      { headers: getGitHubHeaders() }
    );

    if (openResponse.ok) {
      const openIssues = await openResponse.json();
      allIssues.push(...openIssues.filter(issue => !issue.pull_request));
    }

    // Fetch closed issues
    const closedResponse = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repoName}/issues?state=closed&per_page=100`,
      { headers: getGitHubHeaders() }
    );

    if (closedResponse.ok) {
      const closedIssues = await closedResponse.json();
      allIssues.push(...closedIssues.filter(issue => !issue.pull_request));
    }

    return allIssues;
  } catch (error) {
    console.error(`Error fetching issues for ${owner}/${repoName}:`, error);
    return [];
  }
}

/**
 * Determine difficulty level from labels
 */
function getDifficultyLevel(labels) {
  const labelNames = labels.map(l => l.name.toLowerCase());
  
  const difficultyMap = {
    'beginner': ['good first issue', 'beginner', 'easy', 'documentation', 'good-first-issue'],
    'intermediate': ['intermediate', 'medium', 'enhancement', 'feature'],
    'advanced': ['advanced', 'hard', 'complex', 'architecture', 'expert']
  };

  for (const [level, keywords] of Object.entries(difficultyMap)) {
    if (labelNames.some(label => keywords.some(keyword => label.includes(keyword)))) {
      return level;
    }
  }

  return null;
}

/**
 * Upsert repository to Supabase (UPDATE if exists, INSERT if new)
 */
async function upsertRepository(repo) {
  const repoData = {
    github_id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    description: repo.description,
    html_url: repo.html_url,
    owner_login: repo.owner.login,
    owner_avatar_url: repo.owner.avatar_url,
    language: repo.language,
    topics: repo.topics || [],
    stars_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    open_issues_count: repo.open_issues_count,
    is_private: repo.private,
    created_at: repo.created_at,
    updated_at: repo.updated_at,
    pushed_at: repo.pushed_at,
    synced_at: new Date().toISOString()
  };

  try {
    // First, check if repository exists
    const existing = await supabaseRequest(`repositories?github_id=eq.${repo.id}&select=id`);

    if (existing && existing.length > 0) {
      // UPDATE existing repository
      const result = await supabaseRequest(
        `repositories?github_id=eq.${repo.id}`,
        'PATCH',
        repoData
      );
      return result[0];
    } else {
      // INSERT new repository
      const result = await supabaseRequest('repositories', 'POST', repoData, true);
      return result[0];
    }
  } catch (error) {
    console.error(`Error upserting repository ${repo.full_name}:`, error.message);
    return null;
  }
}

/**
 * Upsert issue to Supabase (UPDATE if exists, INSERT if new)
 */
async function upsertIssue(issue, repositoryId) {
  const issueData = {
    github_id: issue.id,
    repository_id: repositoryId,
    number: issue.number,
    title: issue.title,
    body: issue.body,
    state: issue.state,
    html_url: issue.html_url,
    labels: issue.labels,
    author_login: issue.user?.login,
    author_avatar_url: issue.user?.avatar_url,
    author_html_url: issue.user?.html_url,
    comments_count: issue.comments,
    difficulty_level: getDifficultyLevel(issue.labels),
    created_at: issue.created_at,
    updated_at: issue.updated_at,
    closed_at: issue.closed_at,
    synced_at: new Date().toISOString()
  };

  try {
    // Check if issue exists using github_id (unique identifier)
    const existing = await supabaseRequest(`issues?github_id=eq.${issue.id}&select=id`);

    if (existing && existing.length > 0) {
      // UPDATE existing issue
      const result = await supabaseRequest(
        `issues?github_id=eq.${issue.id}`,
        'PATCH',
        issueData
      );
      return result[0];
    } else {
      // INSERT new issue
      const result = await supabaseRequest('issues', 'POST', issueData, true);
      return result[0];
    }
  } catch (error) {
    console.error(`Error upserting issue #${issue.number}:`, error.message);
    return null;
  }
}

/**
 * Main sync function
 */
async function syncIssues() {
  console.log('Starting GitHub issues sync to Supabase...\n');
  
  try {
    // Fetch all repositories
    const repos = await fetchUserRepositories(GITHUB_USER);
    
    let totalIssues = 0;
    let syncedRepos = 0;
    let syncedIssues = 0;

    for (const repo of repos) {
      console.log(`\nProcessing repository: ${repo.full_name}`);
      
      // Upsert repository
      const dbRepo = await upsertRepository(repo);
      if (!dbRepo) {
        console.log(`  Skipped repository (upsert failed)`);
        continue;
      }
      syncedRepos++;

      // Fetch and upsert issues
      console.log(`  Fetching issues...`);
      const issues = await fetchRepoIssues(GITHUB_USER, repo.name);
      console.log(`  Found ${issues.length} issues`);
      totalIssues += issues.length;

      for (const issue of issues) {
        const dbIssue = await upsertIssue(issue, dbRepo.id);
        if (dbIssue) {
          syncedIssues++;
        }
        
        // Rate limiting delay
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`  Synced ${issues.length} issues`);
      
      // Delay between repositories
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n' + '='.repeat(60));
    console.log('Sync completed successfully!');
    console.log(`Repositories synced: ${syncedRepos}/${repos.length}`);
    console.log(`Issues synced: ${syncedIssues}/${totalIssues}`);
    console.log('='.repeat(60));

  } catch (error) {
    console.error('\nSync failed:', error);
    process.exit(1);
  }
}

// Run the sync
syncIssues();

