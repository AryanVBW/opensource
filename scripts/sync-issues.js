#!/usr/bin/env node

/**
 * Script to fetch and sync GitHub issues from all repositories
 * This script is run by the GitHub Actions workflow
 */

const fs = require('fs');
const path = require('path');

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_ORGS = ['AryanVBW', 'nst-sdc'];
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'data');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'issues.json');

/**
 * Get headers for GitHub API requests
 */
function getHeaders() {
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'Hacktoberfest-Docs-Bot'
  };
  
  if (GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${GITHUB_TOKEN}`;
  }
  
  return headers;
}

/**
 * Fetch repositories from an organization
 */
async function fetchOrgRepositories(org) {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/orgs/${org}/repos?per_page=100&sort=updated`,
      { headers: getHeaders() }
    );

    if (!response.ok) {
      // Try as user if org fails
      const userResponse = await fetch(
        `${GITHUB_API_BASE}/users/${org}/repos?per_page=100&sort=updated`,
        { headers: getHeaders() }
      );

      if (!userResponse.ok) {
        console.error(`Failed to fetch repos for ${org}: ${userResponse.status}`);
        return [];
      }

      return userResponse.json();
    }

    return response.json();
  } catch (error) {
    console.error(`Error fetching repositories for ${org}:`, error);
    return [];
  }
}

/**
 * Fetch issues for a repository
 */
async function fetchRepoIssues(owner, repoName) {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repoName}/issues?state=open&per_page=100`,
      { headers: getHeaders() }
    );

    if (!response.ok) {
      console.error(`Failed to fetch issues for ${owner}/${repoName}: ${response.status}`);
      return [];
    }

    const issues = await response.json();

    // Filter out pull requests and add repository info
    return issues
      .filter(issue => !issue.pull_request)
      .map(issue => ({
        id: issue.id,
        number: issue.number,
        title: issue.title,
        body: issue.body,
        html_url: issue.html_url,
        state: issue.state,
        labels: issue.labels.map(label => ({
          id: label.id,
          name: label.name,
          color: label.color,
          description: label.description
        })),
        created_at: issue.created_at,
        updated_at: issue.updated_at,
        repository_url: issue.repository_url,
        repository: {
          name: repoName,
          full_name: `${owner}/${repoName}`,
          owner: { login: owner }
        },
        user: {
          login: issue.user.login,
          avatar_url: issue.user.avatar_url,
          html_url: issue.user.html_url
        }
      }));
  } catch (error) {
    console.error(`Error fetching issues for ${owner}/${repoName}:`, error);
    return [];
  }
}

/**
 * Fetch all open issues from all organizations
 */
async function fetchAllIssues() {
  console.log('Fetching issues from organizations:', GITHUB_ORGS.join(', '));
  
  const allIssues = [];

  for (const org of GITHUB_ORGS) {
    console.log(`\nFetching repositories for ${org}...`);
    const repos = await fetchOrgRepositories(org);
    console.log(`Found ${repos.length} repositories`);

    for (const repo of repos) {
      console.log(`  Fetching issues from ${repo.name}...`);
      const issues = await fetchRepoIssues(org, repo.name);
      
      if (issues.length > 0) {
        console.log(`    Found ${issues.length} open issues`);
        allIssues.push(...issues);
      }
      
      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  // Sort by created date (newest first)
  allIssues.sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return allIssues;
}

/**
 * Categorize issues by difficulty
 */
function categorizeIssues(issues) {
  const categories = {
    beginner: [],
    intermediate: [],
    advanced: [],
    uncategorized: []
  };

  const difficultyLabels = {
    beginner: ['good first issue', 'beginner', 'easy', 'documentation'],
    intermediate: ['intermediate', 'medium', 'enhancement', 'feature'],
    advanced: ['advanced', 'hard', 'complex', 'architecture']
  };

  issues.forEach(issue => {
    const labels = issue.labels.map(l => l.name.toLowerCase());
    let categorized = false;

    for (const [difficulty, keywords] of Object.entries(difficultyLabels)) {
      if (labels.some(label => keywords.some(keyword => label.includes(keyword)))) {
        categories[difficulty].push(issue);
        categorized = true;
        break;
      }
    }

    if (!categorized) {
      categories.uncategorized.push(issue);
    }
  });

  return categories;
}

/**
 * Extract languages from issues
 */
function extractLanguages(issues) {
  const languages = new Set();
  
  issues.forEach(issue => {
    issue.labels.forEach(label => {
      const name = label.name.toLowerCase();
      const knownLanguages = [
        'javascript', 'typescript', 'python', 'java', 'c++', 'cpp',
        'go', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'shell',
        'html', 'css', 'sql', 'r', 'dart', 'scala', 'haskell'
      ];
      
      knownLanguages.forEach(lang => {
        if (name.includes(lang)) {
          languages.add(lang);
        }
      });
    });
  });
  
  return Array.from(languages).sort();
}

/**
 * Main function
 */
async function main() {
  try {
    console.log('Starting issue sync...\n');
    
    // Fetch all issues
    const issues = await fetchAllIssues();
    console.log(`\nTotal issues fetched: ${issues.length}`);

    // Categorize issues
    const categories = categorizeIssues(issues);
    console.log('\nIssues by difficulty:');
    console.log(`  Beginner: ${categories.beginner.length}`);
    console.log(`  Intermediate: ${categories.intermediate.length}`);
    console.log(`  Advanced: ${categories.advanced.length}`);
    console.log(`  Uncategorized: ${categories.uncategorized.length}`);

    // Extract languages
    const languages = extractLanguages(issues);
    console.log(`\nLanguages found: ${languages.join(', ')}`);

    // Prepare output data
    const outputData = {
      lastUpdated: new Date().toISOString(),
      totalIssues: issues.length,
      categories,
      languages,
      issues
    };

    // Ensure output directory exists
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    // Write to file
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(outputData, null, 2));
    console.log(`\nIssues synced successfully to ${OUTPUT_FILE}`);
    
    // Also create a summary file
    const summaryFile = path.join(OUTPUT_DIR, 'issues-summary.json');
    const summary = {
      lastUpdated: outputData.lastUpdated,
      totalIssues: outputData.totalIssues,
      byDifficulty: {
        beginner: categories.beginner.length,
        intermediate: categories.intermediate.length,
        advanced: categories.advanced.length,
        uncategorized: categories.uncategorized.length
      },
      languages: outputData.languages
    };
    fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
    console.log(`Summary written to ${summaryFile}`);

  } catch (error) {
    console.error('Error syncing issues:', error);
    process.exit(1);
  }
}

// Run the script
main();

