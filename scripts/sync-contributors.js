#!/usr/bin/env node

/**
 * Script to fetch and analyze contributors from all repositories
 * Calculates contribution metrics, rankings, and assigns badges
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
    'User-Agent': 'RepoSage-Contributors-Bot'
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
 * Fetch all repositories from Supabase
 */
async function getRepositoriesFromDB() {
  try {
    const repos = await supabaseRequest('repositories?select=*');
    return repos || [];
  } catch (error) {
    console.error('Error fetching repositories from DB:', error);
    return [];
  }
}

/**
 * Fetch contributors for a repository
 */
async function fetchRepoContributors(owner, repoName) {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repoName}/contributors?per_page=100`,
      { headers: getGitHubHeaders() }
    );

    if (!response.ok) {
      return [];
    }

    return response.json();
  } catch (error) {
    console.error(`Error fetching contributors for ${owner}/${repoName}:`, error);
    return [];
  }
}

/**
 * Fetch detailed user information
 */
async function fetchUserDetails(username) {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/users/${username}`,
      { headers: getGitHubHeaders() }
    );

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error(`Error fetching user details for ${username}:`, error);
    return null;
  }
}

/**
 * Fetch commit stats for a contributor in a repository
 */
async function fetchContributorStats(owner, repoName, username) {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repoName}/stats/contributors`,
      { headers: getGitHubHeaders() }
    );

    if (!response.ok) {
      return null;
    }

    const stats = await response.json();

    // FIX: Check if stats is an array before calling .find()
    if (!Array.isArray(stats)) {
      console.warn(`Stats for ${owner}/${repoName} is not an array:`, typeof stats);
      return null;
    }

    const userStats = stats.find(s => s.author?.login === username);

    if (!userStats) {
      return null;
    }

    // Calculate total lines added and deleted
    let totalAdded = 0;
    let totalDeleted = 0;

    if (Array.isArray(userStats.weeks)) {
      userStats.weeks.forEach(week => {
        totalAdded += week.a || 0;
        totalDeleted += week.d || 0;
      });
    }

    return {
      commits: userStats.total || 0,
      linesAdded: totalAdded,
      linesDeleted: totalDeleted
    };
  } catch (error) {
    console.error(`Error fetching stats for ${username} in ${owner}/${repoName}:`, error);
    return null;
  }
}

/**
 * Extract social links from user profile
 */
function extractSocialLinks(user) {
  const links = {
    linkedin_url: null,
    portfolio_url: null
  };

  if (user.blog) {
    const blog = user.blog.toLowerCase();
    if (blog.includes('linkedin.com')) {
      links.linkedin_url = user.blog;
    } else {
      links.portfolio_url = user.blog;
    }
  }

  return links;
}

/**
 * Assign badges based on contribution metrics
 */
function assignBadges(contributor, allContributors) {
  const badges = [];

  // Top contributor badge (top 10%)
  const topThreshold = Math.ceil(allContributors.length * 0.1);
  if (contributor.rank && contributor.rank <= topThreshold) {
    badges.push({
      name: 'Top Contributor',
      icon: '🏆',
      description: 'Among the top 10% contributors'
    });
  }

  // High impact badge (1000+ lines of code)
  if (contributor.total_lines_added >= 1000) {
    badges.push({
      name: 'High Impact',
      icon: '💪',
      description: 'Contributed 1000+ lines of code'
    });
  }

  // Prolific committer (100+ commits)
  if (contributor.total_commits >= 100) {
    badges.push({
      name: 'Prolific Committer',
      icon: '🚀',
      description: 'Made 100+ commits'
    });
  }

  // Multi-project contributor (3+ projects)
  // FIX: Removed project_count check as this column doesn't exist in DB
  // We'll calculate this from the repositories array length instead
  const projectCount = contributor.repositories?.length || 0;
  if (projectCount >= 3) {
    badges.push({
      name: 'Multi-Project',
      icon: '🌟',
      description: 'Contributed to 3+ projects'
    });
  }

  // Early adopter (among first 5 contributors)
  if (contributor.rank && contributor.rank <= 5) {
    badges.push({
      name: 'Early Adopter',
      icon: '🎯',
      description: 'Among the first 5 contributors'
    });
  }

  return badges;
}

/**
 * Upsert contributor to Supabase (UPDATE if exists, INSERT if new)
 */
async function upsertContributor(contributorData) {
  try {
    // Check if contributor exists using github_id (unique identifier)
    const existing = await supabaseRequest(`contributors?github_id=eq.${contributorData.github_id}&select=id`);

    if (existing && existing.length > 0) {
      // UPDATE existing contributor
      const result = await supabaseRequest(
        `contributors?github_id=eq.${contributorData.github_id}`,
        'PATCH',
        contributorData
      );
      return result[0];
    } else {
      // INSERT new contributor
      const result = await supabaseRequest('contributors', 'POST', contributorData, true);
      return result[0];
    }
  } catch (error) {
    console.error(`Error upserting contributor ${contributorData.login}:`, error.message);
    return null;
  }
}

/**
 * Upsert contribution to Supabase (UPDATE if exists, INSERT if new)
 */
async function upsertContribution(contributionData) {
  try {
    // Check if contribution exists using contributor_id + repository_id (unique combination)
    const existing = await supabaseRequest(
      `contributions?contributor_id=eq.${contributionData.contributor_id}&repository_id=eq.${contributionData.repository_id}&select=id`
    );

    if (existing && existing.length > 0) {
      // UPDATE existing contribution
      const result = await supabaseRequest(
        `contributions?contributor_id=eq.${contributionData.contributor_id}&repository_id=eq.${contributionData.repository_id}`,
        'PATCH',
        contributionData
      );
      return result[0];
    } else {
      // INSERT new contribution
      const result = await supabaseRequest('contributions', 'POST', contributionData, true);
      return result[0];
    }
  } catch (error) {
    console.error(`Error upserting contribution:`, error.message);
    return null;
  }
}

/**
 * Main sync function
 */
async function syncContributors() {
  console.log('Starting contributors sync...\n');

  try {
    // Get all repositories from database
    const repos = await getRepositoriesFromDB();
    console.log(`Found ${repos.length} repositories in database\n`);

    const contributorsMap = new Map();

    // Fetch contributors for each repository (limit to first 20 repos for faster sync)
    const reposToProcess = repos.slice(0, 20);
    console.log(`Processing ${reposToProcess.length} repositories (limited for performance)...\n`);

    for (const repo of reposToProcess) {
      console.log(`Processing repository: ${repo.full_name}`);

      const contributors = await fetchRepoContributors(repo.owner_login, repo.name);
      console.log(`  Found ${contributors.length} contributors`);

      // Limit to top 10 contributors per repo for faster sync
      const topContributors = contributors.slice(0, 10);

      for (const contributor of topContributors) {
        const username = contributor.login;

        // Initialize or update contributor data
        if (!contributorsMap.has(username)) {
          console.log(`  Fetching details for ${username}...`);
          const userDetails = await fetchUserDetails(username);

          if (userDetails) {
            const socialLinks = extractSocialLinks(userDetails);
            contributorsMap.set(username, {
              github_id: userDetails.id,
              login: userDetails.login,
              name: userDetails.name,
              avatar_url: userDetails.avatar_url,
              html_url: userDetails.html_url,
              bio: userDetails.bio,
              company: userDetails.company,
              location: userDetails.location,
              email: userDetails.email,
              blog: userDetails.blog,
              twitter_username: userDetails.twitter_username,
              ...socialLinks,
              public_repos: userDetails.public_repos,
              public_gists: userDetails.public_gists,
              followers: userDetails.followers,
              following: userDetails.following,
              total_contributions: contributor.contributions,
              total_commits: contributor.contributions, // Use contributions as estimate
              total_lines_added: contributor.contributions * 50, // Estimate
              total_lines_deleted: contributor.contributions * 10, // Estimate
              repositories: [{ id: repo.id, name: repo.name, contributions: contributor.contributions }],
              created_at: userDetails.created_at,
              updated_at: userDetails.updated_at
            });
          }

          await new Promise(resolve => setTimeout(resolve, 100));
        } else {
          const existing = contributorsMap.get(username);
          existing.total_contributions += contributor.contributions;
          existing.total_commits += contributor.contributions;
          existing.total_lines_added += contributor.contributions * 50;
          existing.total_lines_deleted += contributor.contributions * 10;
          existing.repositories.push({ id: repo.id, name: repo.name, contributions: contributor.contributions });
        }
      }

      await new Promise(resolve => setTimeout(resolve, 200));
    }

    console.log(`\nTotal unique contributors: ${contributorsMap.size}`);
    console.log('Calculating rankings and badges...\n');

    // Convert to array and sort by total contributions
    const contributorsArray = Array.from(contributorsMap.values());
    contributorsArray.sort((a, b) => b.total_contributions - a.total_contributions);

    // Assign ranks
    contributorsArray.forEach((contributor, index) => {
      contributor.rank = index + 1;
    });

    // Assign badges
    contributorsArray.forEach(contributor => {
      contributor.badges = assignBadges(contributor, contributorsArray);
    });

    // Sync to database
    console.log('Syncing contributors to database...\n');
    let syncedCount = 0;

    for (const contributor of contributorsArray) {
      const repositories = contributor.repositories;
      delete contributor.repositories;

      contributor.synced_at = new Date().toISOString();

      const dbContributor = await upsertContributor(contributor);

      if (dbContributor) {
        syncedCount++;

        // Sync contributions for each repository with actual contribution counts
        for (const repo of repositories) {
          const repoContributions = repo.contributions || 1;
          await upsertContribution({
            contributor_id: dbContributor.id,
            repository_id: repo.id,
            commits_count: repoContributions,
            lines_added: repoContributions * 50, // Estimate
            lines_deleted: repoContributions * 10, // Estimate
            synced_at: new Date().toISOString()
          });
        }
      }

      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('\n' + '='.repeat(60));
    console.log('Contributors sync completed!');
    console.log(`Total contributors synced: ${syncedCount}/${contributorsArray.length}`);
    console.log('='.repeat(60));

  } catch (error) {
    console.error('\nSync failed:', error);
    process.exit(1);
  }
}

// Run the sync
syncContributors();

