'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  fetchOrgRepositories,
  categorizeRepositories,
  sortRepositories,
  type GitHubRepository,
} from '@/lib/github-api';
import StarIcon from '@mui/icons-material/Star';
import ForkRightIcon from '@mui/icons-material/ForkRight';
import BugReportIcon from '@mui/icons-material/BugReport';
import CodeIcon from '@mui/icons-material/Code';
import UpdateIcon from '@mui/icons-material/Update';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import ErrorBoundary from '@/components/ErrorBoundary';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';

function RepositoriesPageContent() {
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'stars' | 'updated' | 'name' | 'issues'>('stars');
  const [filter, setFilter] = useState<'all' | 'highStar' | 'mediumStar' | 'growing' | 'new'>('all');

  useEffect(() => {
    async function loadRepositories() {
      try {
        setLoading(true);
        // Fetch from AryanVBW organization
        const repos = await fetchOrgRepositories('AryanVBW');
        setRepositories(repos);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load repositories');
      } finally {
        setLoading(false);
      }
    }

    loadRepositories();
  }, []);

  const categorized = categorizeRepositories(repositories);
  const filteredRepos = filter === 'all' ? repositories : categorized[filter];
  const sortedRepos = sortRepositories(filteredRepos, sortBy);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading repositories..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        fullScreen
        title="Failed to Load Repositories"
        message="We couldn't fetch the repositories from GitHub. Please try again."
        error={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-orange-500 to-blue-500 bg-clip-text text-transparent">
          Open Source Repositories
        </h1>
        <p className="text-lg text-muted-foreground">
          Explore {repositories.length} repositories ready for your contributions
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 rounded-lg bg-card border hover:border-orange-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <StarIcon sx={{ color: '#FFD60A' }} />
            <span className="text-sm text-muted-foreground">Total Stars</span>
          </div>
          <div className="text-2xl font-bold">
            {repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0)}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-card border hover:border-blue-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <ForkRightIcon sx={{ color: '#004E89' }} />
            <span className="text-sm text-muted-foreground">Total Forks</span>
          </div>
          <div className="text-2xl font-bold">
            {repositories.reduce((sum, repo) => sum + repo.forks_count, 0)}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-card border hover:border-green-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <BugReportIcon sx={{ color: '#06D6A0' }} />
            <span className="text-sm text-muted-foreground">Open Issues</span>
          </div>
          <div className="text-2xl font-bold">
            {repositories.reduce((sum, repo) => sum + repo.open_issues_count, 0)}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-card border hover:border-purple-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <CodeIcon sx={{ color: '#7C3AED' }} />
            <span className="text-sm text-muted-foreground">Repositories</span>
          </div>
          <div className="text-2xl font-bold">{repositories.length}</div>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Filter by Category</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="w-full px-4 py-2 rounded-lg border bg-card"
          >
            <option value="all">All Repositories ({repositories.length})</option>
            <option value="highStar">High Stars (100+) ({categorized.highStar.length})</option>
            <option value="mediumStar">Medium Stars (50-99) ({categorized.mediumStar.length})</option>
            <option value="growing">Growing (25-49) ({categorized.growing.length})</option>
            <option value="new">New (&lt;25) ({categorized.new.length})</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Sort by</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full px-4 py-2 rounded-lg border bg-card"
          >
            <option value="stars">Most Stars</option>
            <option value="updated">Recently Updated</option>
            <option value="issues">Most Issues</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Repository Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedRepos.map((repo) => (
          <Link
            key={repo.id}
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group"
          >
            <div className="p-6 rounded-lg bg-card border hover:border-orange-500 transition-all duration-300 hover:scale-105 h-full flex flex-col">
              {/* Repository Name */}
              <h3 className="text-xl font-bold mb-2 group-hover:text-orange-500 transition-colors">
                {repo.name}
              </h3>

              {/* Description */}
              <p className="text-sm text-muted-foreground mb-4 flex-1 line-clamp-3">
                {repo.description || 'No description available'}
              </p>

              {/* Stats */}
              <div className="flex items-center gap-4 mb-4 text-sm">
                <div className="flex items-center gap-1">
                  <StarIcon sx={{ fontSize: 16, color: '#FFD60A' }} />
                  <span>{repo.stargazers_count}</span>
                </div>
                <div className="flex items-center gap-1">
                  <ForkRightIcon sx={{ fontSize: 16, color: '#004E89' }} />
                  <span>{repo.forks_count}</span>
                </div>
                <div className="flex items-center gap-1">
                  <BugReportIcon sx={{ fontSize: 16, color: '#06D6A0' }} />
                  <span>{repo.open_issues_count}</span>
                </div>
              </div>

              {/* Language and Updated */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                {repo.language && (
                  <div className="flex items-center gap-1">
                    <CodeIcon sx={{ fontSize: 14 }} />
                    <span>{repo.language}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <UpdateIcon sx={{ fontSize: 14 }} />
                  <span>Updated {new Date(repo.updated_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Topics */}
              {repo.topics && repo.topics.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {repo.topics.slice(0, 3).map((topic) => (
                    <span
                      key={topic}
                      className="px-2 py-1 text-xs rounded-full bg-orange-500/10 text-orange-500"
                    >
                      {topic}
                    </span>
                  ))}
                  {repo.topics.length > 3 && (
                    <span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">
                      +{repo.topics.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {sortedRepos.length === 0 && (
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground">No repositories found with the selected filters.</p>
        </div>
      )}
    </div>
  );
}

export default function RepositoriesPage() {
  return (
    <ErrorBoundary>
      <RepositoriesPageContent />
    </ErrorBoundary>
  );
}
