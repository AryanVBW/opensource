'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Chip,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Stack,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  BugReport as BugReportIcon,
  CheckCircle as CheckCircleIcon,
  Star as StarIcon,
  EmojiEvents as EmojiEventsIcon,
  AccessTime as AccessTimeIcon,
  Person as PersonIcon,
  Folder as FolderIcon,
  OpenInNew as OpenInNewIcon,
  FilterList as FilterListIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { getIssues, getRepositories, type Issue, type Repository } from '@/lib/supabase';

export default function SupabaseIssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [repositoryFilter, setRepositoryFilter] = useState<string>('all');

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [issuesData, reposData] = await Promise.all([
        getIssues(),
        getRepositories()
      ]);
      
      setIssues(issuesData);
      setRepositories(reposData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter issues
  const filteredIssues = issues.filter((issue) => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        issue.title.toLowerCase().includes(query) ||
        issue.body?.toLowerCase().includes(query) ||
        (issue.labels as any[])?.some((label: any) => 
          label.name?.toLowerCase().includes(query)
        );
      if (!matchesSearch) return false;
    }

    // State filter
    if (stateFilter !== 'all' && issue.state !== stateFilter) {
      return false;
    }

    // Difficulty filter
    if (difficultyFilter !== 'all' && issue.difficulty_level !== difficultyFilter) {
      return false;
    }

    // Repository filter
    if (repositoryFilter !== 'all' && issue.repository_id !== parseInt(repositoryFilter)) {
      return false;
    }

    return true;
  });

  // Calculate stats
  const openIssues = issues.filter(i => i.state === 'open').length;
  const closedIssues = issues.filter(i => i.state === 'closed').length;
  const beginnerIssues = issues.filter(i => i.difficulty_level === 'beginner').length;
  const intermediateIssues = issues.filter(i => i.difficulty_level === 'intermediate').length;
  const advancedIssues = issues.filter(i => i.difficulty_level === 'advanced').length;

  const getDifficultyIcon = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner':
        return <CheckCircleIcon sx={{ color: '#06D6A0' }} />;
      case 'intermediate':
        return <StarIcon sx={{ color: '#FFD60A' }} />;
      case 'advanced':
        return <EmojiEventsIcon sx={{ color: '#EF476F' }} />;
      default:
        return <BugReportIcon sx={{ color: '#004E89' }} />;
    }
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner': return '#06D6A0';
      case 'intermediate': return '#FFD60A';
      case 'advanced': return '#EF476F';
      default: return '#004E89';
    }
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const getRepositoryName = (repoId: number) => {
    const repo = repositories.find(r => r.id === repoId);
    return repo?.full_name || 'Unknown';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <Stack alignItems="center" spacing={2}>
          <CircularProgress size={60} />
          <Typography variant="h6" color="text.secondary">
            Loading issues from Supabase...
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Alert 
          severity="error" 
          action={
            <IconButton color="inherit" size="small" onClick={loadData}>
              <RefreshIcon />
            </IconButton>
          }
        >
          <Typography variant="h6">Failed to Load Issues</Typography>
          <Typography variant="body2">{error}</Typography>
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      {/* Header */}
      <Box mb={6}>
        <Typography 
          variant="h3" 
          component="h1" 
          fontWeight="bold" 
          mb={2}
          sx={{
            background: 'linear-gradient(90deg, #FF6B35 0%, #004E89 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          GitHub Issues Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary">
          {issues.length} total issues from {repositories.length} repositories
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Box display="flex" flexWrap="wrap" gap={3} mb={6}>
        <Box flex="1" minWidth="150px">
          <Card sx={{ height: '100%', borderLeft: '4px solid #06D6A0' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                <CheckCircleIcon sx={{ color: '#06D6A0' }} />
                <Typography variant="body2" color="text.secondary">Beginner</Typography>
              </Stack>
              <Typography variant="h4" fontWeight="bold">{beginnerIssues}</Typography>
            </CardContent>
          </Card>
        </Box>
        <Box flex="1" minWidth="150px">
          <Card sx={{ height: '100%', borderLeft: '4px solid #FFD60A' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                <StarIcon sx={{ color: '#FFD60A' }} />
                <Typography variant="body2" color="text.secondary">Intermediate</Typography>
              </Stack>
              <Typography variant="h4" fontWeight="bold">{intermediateIssues}</Typography>
            </CardContent>
          </Card>
        </Box>
        <Box flex="1" minWidth="150px">
          <Card sx={{ height: '100%', borderLeft: '4px solid #EF476F' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                <EmojiEventsIcon sx={{ color: '#EF476F' }} />
                <Typography variant="body2" color="text.secondary">Advanced</Typography>
              </Stack>
              <Typography variant="h4" fontWeight="bold">{advancedIssues}</Typography>
            </CardContent>
          </Card>
        </Box>
        <Box flex="1" minWidth="150px">
          <Card sx={{ height: '100%', borderLeft: '4px solid #06D6A0' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                <CheckCircleIcon sx={{ color: '#06D6A0' }} />
                <Typography variant="body2" color="text.secondary">Open</Typography>
              </Stack>
              <Typography variant="h4" fontWeight="bold">{openIssues}</Typography>
            </CardContent>
          </Card>
        </Box>
        <Box flex="1" minWidth="150px">
          <Card sx={{ height: '100%', borderLeft: '4px solid #6C757D' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                <CheckCircleIcon sx={{ color: '#6C757D' }} />
                <Typography variant="body2" color="text.secondary">Closed</Typography>
              </Stack>
              <Typography variant="h4" fontWeight="bold">{closedIssues}</Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Filters */}
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <Stack direction="row" alignItems="center" spacing={2} mb={3}>
          <FilterListIcon />
          <Typography variant="h6">Filters</Typography>
          <Box flexGrow={1} />
          <Tooltip title="Refresh data">
            <IconButton onClick={loadData} color="primary">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Stack>
        
        <Box display="flex" flexWrap="wrap" gap={3}>
          <Box flex="1" minWidth="200px">
            <TextField
              fullWidth
              label="Search Issues"
              variant="outlined"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description..."
            />
          </Box>
          <Box flex="1" minWidth="200px">
            <FormControl fullWidth>
              <InputLabel>State</InputLabel>
              <Select
                value={stateFilter}
                label="State"
                onChange={(e) => setStateFilter(e.target.value)}
              >
                <MenuItem value="all">All States ({issues.length})</MenuItem>
                <MenuItem value="open">Open ({openIssues})</MenuItem>
                <MenuItem value="closed">Closed ({closedIssues})</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box flex="1" minWidth="200px">
            <FormControl fullWidth>
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={difficultyFilter}
                label="Difficulty"
                onChange={(e) => setDifficultyFilter(e.target.value)}
              >
                <MenuItem value="all">All Difficulties</MenuItem>
                <MenuItem value="beginner">Beginner ({beginnerIssues})</MenuItem>
                <MenuItem value="intermediate">Intermediate ({intermediateIssues})</MenuItem>
                <MenuItem value="advanced">Advanced ({advancedIssues})</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box flex="1" minWidth="200px">
            <FormControl fullWidth>
              <InputLabel>Repository</InputLabel>
              <Select
                value={repositoryFilter}
                label="Repository"
                onChange={(e) => setRepositoryFilter(e.target.value)}
              >
                <MenuItem value="all">All Repositories</MenuItem>
                {repositories.map((repo) => (
                  <MenuItem key={repo.id} value={repo.id?.toString()}>
                    {repo.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Paper>

      {/* Issues List */}
      <Stack spacing={3}>
        {filteredIssues.map((issue) => (
          <Card 
            key={issue.id}
            sx={{
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 6,
                borderColor: getDifficultyColor(issue.difficulty_level),
              },
              borderLeft: `4px solid ${getDifficultyColor(issue.difficulty_level)}`,
            }}
          >
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Box mt={0.5}>
                  {getDifficultyIcon(issue.difficulty_level)}
                </Box>
                
                <Box flexGrow={1}>
                  {/* Repository Badge */}
                  <Chip
                    icon={<FolderIcon />}
                    label={getRepositoryName(issue.repository_id)}
                    size="small"
                    sx={{ mb: 1 }}
                  />
                  
                  {/* Title */}
                  <Typography variant="h6" fontWeight="bold" mb={1}>
                    {issue.title}
                  </Typography>
                  
                  {/* Body Preview */}
                  {issue.body && (
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      mb={2}
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {issue.body}
                    </Typography>
                  )}
                  
                  {/* Labels */}
                  {issue.labels && (issue.labels as any[]).length > 0 && (
                    <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
                      {(issue.labels as any[]).slice(0, 5).map((label: any, idx: number) => (
                        <Chip
                          key={idx}
                          label={label.name}
                          size="small"
                          sx={{
                            backgroundColor: `#${label.color}20`,
                            color: `#${label.color}`,
                            border: `1px solid #${label.color}`,
                          }}
                        />
                      ))}
                    </Stack>
                  )}
                  
                  {/* Meta Information */}
                  <Stack direction="row" spacing={3} alignItems="center">
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <PersonIcon fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {issue.author_login}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <AccessTimeIcon fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {formatRelativeTime(issue.created_at)}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      #{issue.number}
                    </Typography>
                    <Chip 
                      label={issue.state} 
                      size="small" 
                      color={issue.state === 'open' ? 'success' : 'default'}
                    />
                  </Stack>
                </Box>
                
                <Tooltip title="Open in GitHub">
                  <IconButton
                    component="a"
                    href={issue.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    color="primary"
                  >
                    <OpenInNewIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>

      {filteredIssues.length === 0 && (
        <Paper sx={{ p: 8, textAlign: 'center' }}>
          <BugReportIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No issues found with the selected filters
          </Typography>
        </Paper>
      )}
    </Container>
  );
}

