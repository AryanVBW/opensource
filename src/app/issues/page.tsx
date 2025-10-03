'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  fetchAllOpenIssues,
  filterIssuesByDifficulty,
  formatRelativeTime,
  type GitHubIssue,
} from '@/lib/github-api';
import BugReportIcon from '@mui/icons-material/BugReport';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import FolderIcon from '@mui/icons-material/Folder';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import ErrorBoundary from '@/components/ErrorBoundary';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import MarkdownRenderer from '@/components/MarkdownRenderer';

function IssuesPageContent() {
  const [issues, setIssues] = useState<GitHubIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');

  useEffect(() => {
    async function loadIssues() {
      try {
        setLoading(true);
        const allIssues = await fetchAllOpenIssues();
        setIssues(allIssues);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load issues');
      } finally {
        setLoading(false);
      }
    }

    loadIssues();
  }, []);

  // Get unique languages from issues
  const languages = Array.from(
    new Set(
      issues
        .map((issue) => issue.repository?.name)
        .filter(Boolean)
        .map((repoName) => {
          // Extract language from repository (you might want to enhance this)
          const repo = issues.find((i) => i.repository?.name === repoName)?.repository;
          return repo ? null : null; // We'll get this from the repository API
        })
        .filter(Boolean)
    )
  );

  const filteredIssues = issues.filter((issue) => {
    // Filter by difficulty
    if (difficulty !== 'all') {
      const difficultyFiltered = filterIssuesByDifficulty([issue], difficulty);
      if (difficultyFiltered.length === 0) return false;
    }

    // Filter by language (based on labels or repository)
    if (languageFilter !== 'all') {
      const hasLanguageLabel = issue.labels.some((label) =>
        label.name.toLowerCase().includes(languageFilter.toLowerCase())
      );
      if (!hasLanguageLabel) return false;
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        issue.title.toLowerCase().includes(query) ||
        issue.body?.toLowerCase().includes(query) ||
        issue.labels.some((label) => label.name.toLowerCase().includes(query))
      );
    }

    return true;
  });

  const getDifficultyIcon = (issue: GitHubIssue) => {
    const labels = issue.labels.map((l) => l.name.toLowerCase());
    
    if (labels.some((l) => ['good first issue', 'beginner', 'easy'].includes(l))) {
      return <CheckCircleIcon sx={{ fontSize: 20, color: '#06D6A0' }} />;
    }
    if (labels.some((l) => ['intermediate', 'medium'].includes(l))) {
      return <StarIcon sx={{ fontSize: 20, color: '#FFD60A' }} />;
    }
    if (labels.some((l) => ['advanced', 'hard', 'complex'].includes(l))) {
      return <EmojiEventsIcon sx={{ fontSize: 20, color: '#EF476F' }} />;
    }
    
    return <BugReportIcon sx={{ fontSize: 20, color: '#004E89' }} />;
  };

  const getDifficultyColor = (issue: GitHubIssue): string => {
    const labels = issue.labels.map((l) => l.name.toLowerCase());
    
    if (labels.some((l) => ['good first issue', 'beginner', 'easy'].includes(l))) {
      return '#06D6A0';
    }
    if (labels.some((l) => ['intermediate', 'medium'].includes(l))) {
      return '#FFD60A';
    }
    if (labels.some((l) => ['advanced', 'hard', 'complex'].includes(l))) {
      return '#EF476F';
    }
    
    return '#004E89';
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading issues..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        fullScreen
        title="Failed to Load Issues"
        message="We couldn't fetch the issues from GitHub. Please try again."
        error={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const beginnerIssues = filterIssuesByDifficulty(issues, 'beginner');
  const intermediateIssues = filterIssuesByDifficulty(issues, 'intermediate');
  const advancedIssues = filterIssuesByDifficulty(issues, 'advanced');

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-orange-500 to-blue-500 bg-clip-text text-transparent">
          Open Issues
        </h1>
        <p className="text-lg text-muted-foreground">
          {issues.length} open issues ready for contribution
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 rounded-lg bg-card border hover:border-green-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircleIcon sx={{ color: '#06D6A0' }} />
            <span className="text-sm text-muted-foreground">Beginner</span>
          </div>
          <div className="text-2xl font-bold">{beginnerIssues.length}</div>
        </div>
        <div className="p-4 rounded-lg bg-card border hover:border-yellow-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <StarIcon sx={{ color: '#FFD60A' }} />
            <span className="text-sm text-muted-foreground">Intermediate</span>
          </div>
          <div className="text-2xl font-bold">{intermediateIssues.length}</div>
        </div>
        <div className="p-4 rounded-lg bg-card border hover:border-red-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <EmojiEventsIcon sx={{ color: '#EF476F' }} />
            <span className="text-sm text-muted-foreground">Advanced</span>
          </div>
          <div className="text-2xl font-bold">{advancedIssues.length}</div>
        </div>
        <div className="p-4 rounded-lg bg-card border hover:border-blue-500 transition-all">
          <div className="flex items-center gap-2 mb-2">
            <BugReportIcon sx={{ color: '#004E89' }} />
            <span className="text-sm text-muted-foreground">Total</span>
          </div>
          <div className="text-2xl font-bold">{issues.length}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium mb-2">Search Issues</label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, description, or labels..."
            className="w-full px-4 py-2 rounded-lg border bg-card"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Filter by Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as any)}
            className="w-full px-4 py-2 rounded-lg border bg-card"
          >
            <option value="all">All Issues ({issues.length})</option>
            <option value="beginner">Beginner ({beginnerIssues.length})</option>
            <option value="intermediate">Intermediate ({intermediateIssues.length})</option>
            <option value="advanced">Advanced ({advancedIssues.length})</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Filter by Language</label>
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border bg-card"
          >
            <option value="all">All Languages</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="c++">C++</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
            <option value="shell">Shell</option>
            <option value="html">HTML/CSS</option>
            <option value="documentation">Documentation</option>
          </select>
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        {filteredIssues.map((issue) => (
          <Link
            key={issue.id}
            href={issue.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className="p-6 rounded-lg bg-card border hover:border-orange-500 transition-all duration-300 hover:scale-[1.02]">
              {/* Issue Header */}
              <div className="flex items-start gap-4 mb-3">
                <div className="mt-1">{getDifficultyIcon(issue)}</div>
                <div className="flex-1">
                  {/* Repository Badge */}
                  {issue.repository && (
                    <div className="flex items-center gap-2 mb-2">
                      <Chip
                        icon={<FolderIcon sx={{ fontSize: 14 }} />}
                        label={issue.repository.full_name}
                        size="small"
                        sx={{
                          backgroundColor: '#004E8920',
                          color: '#004E89',
                          borderColor: '#004E89',
                          border: '1px solid',
                          fontWeight: 600,
                        }}
                      />
                    </div>
                  )}
                  <h3 className="text-lg font-bold mb-2 group-hover:text-orange-500 transition-colors">
                    {issue.title}
                  </h3>
                  {issue.body && (
                    <div className="line-clamp-2 mb-3">
                      <MarkdownRenderer
                        content={issue.body}
                        truncate={true}
                        maxLines={2}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Labels */}
              {issue.labels.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {issue.labels.slice(0, 5).map((label) => (
                    <Chip
                      key={label.id}
                      label={label.name}
                      size="small"
                      sx={{
                        backgroundColor: `#${label.color}20`,
                        color: `#${label.color}`,
                        borderColor: `#${label.color}`,
                        border: '1px solid',
                      }}
                    />
                  ))}
                  {issue.labels.length > 5 && (
                    <Chip
                      label={`+${issue.labels.length - 5}`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </div>
              )}

              {/* Issue Meta */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <PersonIcon sx={{ fontSize: 14 }} />
                  <span>{issue.user.login}</span>
                </div>
                <div className="flex items-center gap-1">
                  <AccessTimeIcon sx={{ fontSize: 14 }} />
                  <span>{formatRelativeTime(issue.created_at)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>#{issue.number}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filteredIssues.length === 0 && (
        <div className="text-center py-12">
          <BugReportIcon sx={{ fontSize: 60, color: '#004E89', mb: 2 }} />
          <p className="text-lg text-muted-foreground">No issues found with the selected filters.</p>
        </div>
      )}
    </div>
  );
}

export default function IssuesPage() {
  return (
    <ErrorBoundary>
      <IssuesPageContent />
    </ErrorBoundary>
  );
}
