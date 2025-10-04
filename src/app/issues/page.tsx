'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { formatRelativeTime } from '@/lib/github-api';
import BugReportIcon from '@mui/icons-material/BugReport';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import FolderIcon from '@mui/icons-material/Folder';
import Chip from '@mui/material/Chip';
import ErrorBoundary from '@/components/ErrorBoundary';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Dynamic import for PixelBlast (client-side only)
const PixelBlast = dynamic(() => import('@/components/PixelBlast'), {
  ssr: false,
  loading: () => null,
});

// Supabase Issue Type
interface SupabaseIssue {
  id: number;
  github_id: number;
  repository_id: number;
  number: number;
  title: string;
  body: string | null;
  state: string;
  html_url: string;
  labels: any[];
  author_login: string | null;
  author_avatar_url: string | null;
  author_html_url: string | null;
  comments_count: number | null;
  difficulty_level: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  repository?: {
    name: string;
    full_name: string;
    language: string | null;
  };
}

// Fetch issues from Supabase
async function fetchIssuesFromSupabase(): Promise<SupabaseIssue[]> {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase credentials not configured');
  }

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/issues?select=*,repository:repositories(name,full_name,language)&order=created_at.desc`,
    {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch issues: ${response.statusText}`);
  }

  return response.json();
}

function IssuesPageContent() {
  const [issues, setIssues] = useState<SupabaseIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<'all' | 'open' | 'closed'>('open');

  useEffect(() => {
    async function loadIssues() {
      try {
        setLoading(true);
        const allIssues = await fetchIssuesFromSupabase();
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

  const filteredIssues = issues.filter((issue) => {
    // Filter by state
    if (stateFilter !== 'all' && issue.state !== stateFilter) {
      return false;
    }

    // Filter by difficulty
    if (difficulty !== 'all') {
      if (issue.difficulty_level !== difficulty) {
        // Also check labels for difficulty
        const labels = issue.labels.map((l: any) => l.name?.toLowerCase() || '');
        const difficultyKeywords = {
          beginner: ['good first issue', 'beginner', 'easy', 'documentation'],
          intermediate: ['intermediate', 'medium', 'enhancement', 'feature'],
          advanced: ['advanced', 'hard', 'complex', 'architecture']
        };
        const keywords = difficultyKeywords[difficulty] || [];
        if (!labels.some((l: string) => keywords.some(k => l.includes(k)))) {
          return false;
        }
      }
    }

    // Filter by language (based on repository language)
    if (languageFilter !== 'all') {
      const repoLanguage = issue.repository?.language?.toLowerCase() || '';
      if (!repoLanguage.includes(languageFilter.toLowerCase())) {
        return false;
      }
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        issue.title.toLowerCase().includes(query) ||
        issue.body?.toLowerCase().includes(query) ||
        issue.labels.some((label: any) => label.name?.toLowerCase().includes(query))
      );
    }

    return true;
  });

  const getDifficultyIcon = (issue: SupabaseIssue) => {
    const difficulty = issue.difficulty_level;

    if (difficulty === 'beginner') {
      return <CheckCircleIcon sx={{ fontSize: 20, color: '#06D6A0' }} />;
    }
    if (difficulty === 'intermediate') {
      return <StarIcon sx={{ fontSize: 20, color: '#FFD60A' }} />;
    }
    if (difficulty === 'advanced') {
      return <EmojiEventsIcon sx={{ fontSize: 20, color: '#EF476F' }} />;
    }

    return <BugReportIcon sx={{ fontSize: 20, color: '#004E89' }} />;
  };

  const getDifficultyColor = (issue: SupabaseIssue): string => {
    const difficulty = issue.difficulty_level;

    if (difficulty === 'beginner') {
      return '#06D6A0';
    }
    if (difficulty === 'intermediate') {
      return '#FFD60A';
    }
    if (difficulty === 'advanced') {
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
        message="We couldn't fetch the issues. Please try again."
        error={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const beginnerIssues = issues.filter(i => i.difficulty_level === 'beginner');
  const intermediateIssues = issues.filter(i => i.difficulty_level === 'intermediate');
  const advancedIssues = issues.filter(i => i.difficulty_level === 'advanced');
  const openIssues = issues.filter(i => i.state === 'open');
  const closedIssues = issues.filter(i => i.state === 'closed');

  return (
    <>
      {/* Animated Background */}
      <PixelBlast
        color="#FF6B35"
        pixelSize={4}
        patternDensity={0.8}
        rippleSpeed={0.5}
        edgeFade={0.3}
        enableRipples={true}
        rippleIntensityScale={2.0}
        rippleThickness={0.15}
      />

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 bg-clip-text text-transparent animate-gradient">
            🐛 Open Source Issues
          </h1>
          <p className="text-xl text-muted-foreground">
            {openIssues.length} open issues • {closedIssues.length} closed issues • {issues.length} total
          </p>
        </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-green-500/20 transition-all duration-300">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircleIcon sx={{ color: '#06D6A0', fontSize: 28 }} />
            <span className="text-sm font-semibold text-green-400">Beginner</span>
          </div>
          <div className="text-3xl font-bold text-green-400">{beginnerIssues.length}</div>
        </div>
        <div className="p-6 rounded-xl bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-yellow-500/20 transition-all duration-300">
          <div className="flex items-center gap-2 mb-3">
            <StarIcon sx={{ color: '#FFD60A', fontSize: 28 }} />
            <span className="text-sm font-semibold text-yellow-400">Intermediate</span>
          </div>
          <div className="text-3xl font-bold text-yellow-400">{intermediateIssues.length}</div>
        </div>
        <div className="p-6 rounded-xl bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/20 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-red-500/20 transition-all duration-300">
          <div className="flex items-center gap-2 mb-3">
            <EmojiEventsIcon sx={{ color: '#EF476F', fontSize: 28 }} />
            <span className="text-sm font-semibold text-red-400">Advanced</span>
          </div>
          <div className="text-3xl font-bold text-red-400">{advancedIssues.length}</div>
        </div>
        <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300">
          <div className="flex items-center gap-2 mb-3">
            <BugReportIcon sx={{ color: '#004E89', fontSize: 28 }} />
            <span className="text-sm font-semibold text-blue-400">Total</span>
          </div>
          <div className="text-3xl font-bold text-blue-400">{issues.length}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div>
          <label className="block text-sm font-semibold mb-2 text-orange-400">🔍 Search Issues</label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, description, or labels..."
            className="w-full px-4 py-3 rounded-lg border border-orange-500/30 bg-card/50 backdrop-blur-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-blue-400">📊 Filter by State</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value as any)}
            className="w-full px-4 py-3 rounded-lg border border-blue-500/30 bg-card/50 backdrop-blur-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          >
            <option value="all">All States ({issues.length})</option>
            <option value="open">Open ({openIssues.length})</option>
            <option value="closed">Closed ({closedIssues.length})</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-green-400">⚡ Filter by Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as any)}
            className="w-full px-4 py-3 rounded-lg border border-green-500/30 bg-card/50 backdrop-blur-sm focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner ({beginnerIssues.length})</option>
            <option value="intermediate">Intermediate ({intermediateIssues.length})</option>
            <option value="advanced">Advanced ({advancedIssues.length})</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-purple-400">💻 Filter by Language</label>
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-purple-500/30 bg-card/50 backdrop-blur-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
          >
            <option value="all">All Languages</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="shell">Shell</option>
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
            <div className="p-6 rounded-xl bg-card/40 backdrop-blur-md border border-orange-500/20 hover:border-orange-500 hover:bg-card/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-orange-500/10">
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
                    <div className="prose prose-sm max-w-none line-clamp-2 mb-3 text-muted-foreground">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {issue.body.substring(0, 200) + (issue.body.length > 200 ? '...' : '')}
                      </ReactMarkdown>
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
                {issue.author_login && (
                  <div className="flex items-center gap-1">
                    <PersonIcon sx={{ fontSize: 14 }} />
                    <span>{issue.author_login}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <AccessTimeIcon sx={{ fontSize: 14 }} />
                  <span>{formatRelativeTime(issue.created_at)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>#{issue.number}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Chip
                    label={issue.state}
                    size="small"
                    sx={{
                      backgroundColor: issue.state === 'open' ? '#06D6A020' : '#EF476F20',
                      color: issue.state === 'open' ? '#06D6A0' : '#EF476F',
                      fontSize: 10,
                      height: 20,
                    }}
                  />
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
    </>
  );
}

export default function IssuesPage() {
  return (
    <ErrorBoundary>
      <IssuesPageContent />
    </ErrorBoundary>
  );
}
