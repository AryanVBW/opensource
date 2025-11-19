'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Stack,
  LinearProgress,
  IconButton,
  Tooltip,
  Button,
  Divider,
  Link as MuiLink,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';
import GitHubIcon from '@mui/icons-material/GitHub';
import MergeIcon from '@mui/icons-material/MergeType';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import StarIcon from '@mui/icons-material/Star';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CodeIcon from '@mui/icons-material/Code';
import FolderIcon from '@mui/icons-material/Folder';
import CategoryIcon from '@mui/icons-material/Category';
import Link from 'next/link';

// Dynamic import for PixelBlast (client-side only)
const PixelBlast = dynamic(() => import('@/components/PixelBlast'), {
  ssr: false,
  loading: () => null,
});

interface PR {
  id: number;
  number: number;
  title: string;
  html_url: string;
  state: 'open' | 'closed';
  merged: boolean;
  merged_at: string | null;
  created_at: string;
  repository: {
    name: string;
    full_name: string;
    html_url: string;
  };
  labels: Array<{
    name: string;
    color: string;
  }>;
  mentorRating?: {
    avgRating: number | null;
    reviewCount: number;
  } | null;
  isPremium?: boolean;
}

interface UserData {
  user: {
    login: string;
    name: string;
    avatar_url: string;
    html_url: string;
    bio: string;
    company: string;
    location: string;
    twitter_username: string;
    public_repos: number;
    followers: number;
    following: number;
  };
  stats: {
    total: number;
    merged: number;
    open: number;
    closed: number;
    repositories: string[];
    categories: Record<string, number>;
  };
  repositoryStats: Array<{
    name: string;
    fullName: string;
    url: string;
    total: number;
    merged: number;
    open: number;
    closed: number;
  }>;
  prs: PR[];
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const formatNumber = (num: number): string => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
};

const getBadges = (stats: UserData['stats']) => {
  const badges = [];

  if (stats.total >= 100) {
    badges.push({ label: 'Century Contributor', icon: '🏆', color: '#FFD700' });
  } else if (stats.total >= 50) {
    badges.push({ label: 'Half Century', icon: '⭐', color: '#C0C0C0' });
  } else if (stats.total >= 25) {
    badges.push({ label: 'Quarter Century', icon: '🌟', color: '#CD7F32' });
  }

  if (stats.merged >= 50) {
    badges.push({ label: 'Merge Master', icon: '🔀', color: '#06D6A0' });
  } else if (stats.merged >= 25) {
    badges.push({ label: 'Merger', icon: '✅', color: '#04AA7D' });
  }

  if (stats.repositories.length >= 20) {
    badges.push({ label: 'Polyglot', icon: '🌐', color: '#FF6B35' });
  } else if (stats.repositories.length >= 10) {
    badges.push({ label: 'Multi-Repo', icon: '📚', color: '#F97316' });
  }

  const mergeRate = stats.total > 0 ? (stats.merged / stats.total) * 100 : 0;
  if (mergeRate >= 80 && stats.merged >= 10) {
    badges.push({ label: 'High Merge Rate', icon: '💯', color: '#004E89' });
  }

  return badges;
};

const getRankBadge = (total: number) => {
  if (total >= 100) return { label: 'Legendary', color: '#FFD700', icon: <EmojiEventsIcon /> };
  if (total >= 50) return { label: 'Expert', color: '#C0C0C0', icon: <WorkspacePremiumIcon /> };
  if (total >= 25) return { label: 'Advanced', color: '#CD7F32', icon: <StarIcon /> };
  if (total >= 10) return { label: 'Intermediate', color: '#FF6B35', icon: <TrendingUpIcon /> };
  return { label: 'Beginner', color: '#06D6A0', icon: <CodeIcon /> };
};

export default function ContributorProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const [username, setUsername] = useState<string>('');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'merged' | 'open' | 'closed'>('all');

  // Get username from params
  useEffect(() => {
    params.then(p => setUsername(p.username));
  }, [params]);

  const loadUserData = async () => {
    if (!username) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/contributors/${username}/prs`);

      if (!response.ok) {
        throw new Error('Failed to fetch contributor data');
      }

      const data = await response.json();
      setUserData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contributor data');
      console.error('Error loading contributor data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username) {
      loadUserData();
    }
  }, [username]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Stack spacing={2} alignItems="center">
          <Typography variant="h5" sx={{ color: 'white' }}>Loading contributor profile...</Typography>
          {username && (
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              Fetching data for @{username}
            </Typography>
          )}
        </Stack>
      </Box>
    );
  }

  if (error || !userData) {
    return (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="100vh" gap={2}>
        <Typography variant="h5" color="error">Error loading profile</Typography>
        <Typography color="text.secondary">{error}</Typography>
        <Stack direction="row" spacing={2}>
          <Button
            component={Link}
            href="/contributors"
            startIcon={<ArrowBackIcon />}
          >
            Back to Contributors
          </Button>
          <Button variant="outlined" onClick={loadUserData} startIcon={<RefreshIcon />}>
            Retry
          </Button>
        </Stack>
      </Box>
    );
  }

  const { user, stats, repositoryStats, prs } = userData;
  const badges = getBadges(stats);
  const rankBadge = getRankBadge(stats.total);

  const mergedPRs = prs.filter(pr => pr.merged);
  const openPRs = prs.filter(pr => pr.state === 'open' && !pr.merged);
  const closedPRs = prs.filter(pr => pr.state === 'closed' && !pr.merged);

  const displayedPRs =
    activeFilter === 'all'
      ? prs
      : activeFilter === 'merged'
        ? mergedPRs
        : activeFilter === 'open'
          ? openPRs
          : closedPRs;

  const filterConfigs: Array<{ key: 'all' | 'merged' | 'open' | 'closed'; label: string; count: number; color: string }> = [
    { key: 'all', label: 'All', count: prs.length, color: '#FF6B35' },
    { key: 'merged', label: 'Merged', count: stats.merged, color: '#06D6A0' },
    { key: 'open', label: 'Open', count: stats.open, color: '#004E89' },
    { key: 'closed', label: 'Closed', count: stats.closed, color: '#DC267F' },
  ];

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

      <Box sx={{ position: 'relative', zIndex: 1, minHeight: '100vh', py: 4, px: 3 }}>
        {/* Back Button */}
        <Box mb={3}>
          <Button
            component={Link}
            href="/contributors"
            startIcon={<ArrowBackIcon />}
            sx={{
              color: 'rgba(255, 255, 255, 0.9)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Back to Contributors
          </Button>
        </Box>

        {/* Profile Header */}
        <Card
          elevation={10}
          sx={{
            mb: 4,
            background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.1), rgba(0, 78, 137, 0.1))',
            backdropFilter: 'blur(20px)',
            border: '2px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 4,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
              <Box>
                <Avatar
                  src={user.avatar_url}
                  alt={user.name || user.login}
                  sx={{
                    width: 150,
                    height: 150,
                    border: `5px solid ${rankBadge.color}`,
                    boxShadow: `0 10px 30px ${rankBadge.color}60`,
                  }}
                />
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="h3" fontWeight="bold" sx={{ color: 'white', mb: 1 }}>
                      {user.name || user.login}
                    </Typography>
                    <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                      @{user.login}
                    </Typography>
                  </Box>

                  {user.bio && (
                    <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)' }}>
                      {user.bio}
                    </Typography>
                  )}

                  <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                    {user.company && (
                      <Chip
                        label={user.company}
                        size="small"
                        sx={{
                          background: 'rgba(255, 255, 255, 0.15)',
                          color: 'white',
                        }}
                      />
                    )}
                    {user.location && (
                      <Chip
                        label={user.location}
                        size="small"
                        sx={{
                          background: 'rgba(255, 255, 255, 0.15)',
                          color: 'white',
                        }}
                      />
                    )}
                    <Chip
                      label={`${formatNumber(user.followers)} followers`}
                      size="small"
                      sx={{
                        background: 'rgba(255, 255, 255, 0.15)',
                        color: 'white',
                      }}
                    />
                    <Chip
                      label={`${formatNumber(user.public_repos)} repositories`}
                      size="small"
                      sx={{
                        background: 'rgba(255, 255, 255, 0.15)',
                        color: 'white',
                      }}
                    />
                  </Stack>

                  <Stack direction="row" spacing={2}>
                    <Button
                      component="a"
                      href={user.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      startIcon={<GitHubIcon />}
                      variant="contained"
                      sx={{
                        background: 'linear-gradient(135deg, #FF6B35, #F97316)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #F97316, #FF6B35)',
                        },
                      }}
                    >
                      View GitHub Profile
                    </Button>
                    <IconButton
                      onClick={loadUserData}
                      sx={{
                        background: 'rgba(255, 255, 255, 0.15)',
                        color: 'white',
                        '&:hover': {
                          background: 'rgba(255, 255, 255, 0.25)',
                        },
                      }}
                    >
                      <RefreshIcon />
                    </IconButton>
                  </Stack>
                </Stack>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Rank Badge */}
        <Box mb={4} textAlign="center">
          <Card
            elevation={8}
            sx={{
              display: 'inline-block',
              background: `linear-gradient(135deg, ${rankBadge.color}30, ${rankBadge.color}10)`,
              border: `3px solid ${rankBadge.color}`,
              backdropFilter: 'blur(10px)',
              px: 4,
              py: 2,
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ color: rankBadge.color, fontSize: 40 }}>
                {rankBadge.icon}
              </Box>
              <Box>
                <Typography variant="h4" fontWeight="bold" sx={{ color: rankBadge.color }}>
                  {rankBadge.label}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  Contributor Level
                </Typography>
              </Box>
            </Stack>
          </Card>
        </Box>

        {/* Badges */}
        {badges.length > 0 && (
          <Box mb={4}>
            <Typography variant="h5" fontWeight="bold" mb={2} sx={{ color: 'white', textAlign: 'center' }}>
              🏅 Achievement Badges
            </Typography>
            <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" gap={2}>
              {badges.map((badge, index) => (
                <Card
                  key={index}
                  elevation={6}
                  sx={{
                    background: `linear-gradient(135deg, ${badge.color}30, ${badge.color}10)`,
                    border: `2px solid ${badge.color}`,
                    backdropFilter: 'blur(10px)',
                    px: 3,
                    py: 1.5,
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Typography variant="h5">{badge.icon}</Typography>
                    <Typography variant="body1" fontWeight="bold" sx={{ color: 'white' }}>
                      {badge.label}
                    </Typography>
                  </Stack>
                </Card>
              ))}
            </Stack>
          </Box>
        )}

        {/* Statistics Cards */}
        <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: '200px' }}>
            <Card
              elevation={6}
              sx={{
                background: 'linear-gradient(135deg, #FF6B3530, #FF6B3510)',
                border: '2px solid #FF6B35',
                backdropFilter: 'blur(10px)',
              }}
            >
              <CardContent>
                <Stack spacing={1} alignItems="center">
                  <TrendingUpIcon sx={{ fontSize: 40, color: '#FF6B35' }} />
                  <Typography variant="h3" fontWeight="bold" sx={{ color: '#FF6B35' }}>
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Total PRs
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: '200px' }}>
            <Card
              elevation={6}
              sx={{
                background: 'linear-gradient(135deg, #06D6A030, #06D6A010)',
                border: '2px solid #06D6A0',
                backdropFilter: 'blur(10px)',
              }}
            >
              <CardContent>
                <Stack spacing={1} alignItems="center">
                  <CheckCircleIcon sx={{ fontSize: 40, color: '#06D6A0' }} />
                  <Typography variant="h3" fontWeight="bold" sx={{ color: '#06D6A0' }}>
                    {stats.merged}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Merged PRs
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: '200px' }}>
            <Card
              elevation={6}
              sx={{
                background: 'linear-gradient(135deg, #004E8930, #004E8910)',
                border: '2px solid #004E89',
                backdropFilter: 'blur(10px)',
              }}
            >
              <CardContent>
                <Stack spacing={1} alignItems="center">
                  <OpenInNewIcon sx={{ fontSize: 40, color: '#004E89' }} />
                  <Typography variant="h3" fontWeight="bold" sx={{ color: '#004E89' }}>
                    {stats.open}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Open PRs
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ flex: '1 1 calc(25% - 18px)', minWidth: '200px' }}>
            <Card
              elevation={6}
              sx={{
                background: 'linear-gradient(135deg, #DC267F30, #DC267F10)',
                border: '2px solid #DC267F',
                backdropFilter: 'blur(10px)',
              }}
            >
              <CardContent>
                <Stack spacing={1} alignItems="center">
                  <CloseIcon sx={{ fontSize: 40, color: '#DC267F' }} />
                  <Typography variant="h3" fontWeight="bold" sx={{ color: '#DC267F' }}>
                    {stats.closed}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Closed PRs
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Repository Stats */}
        {repositoryStats.length > 0 && (
          <Box mb={4}>
            <Typography variant="h5" fontWeight="bold" mb={2} sx={{ color: 'white' }}>
              📊 Contributions by Repository
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {repositoryStats.slice(0, 12).map((repo, index) => (
                <Box key={index} sx={{ flex: '1 1 calc(33.333% - 11px)', minWidth: '280px' }}>
                  <Card
                    elevation={4}
                    component="a"
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      textDecoration: 'none',
                      transition: 'all 0.3s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 8px 24px rgba(255, 107, 53, 0.3)',
                        border: '1px solid #FF6B35',
                      },
                    }}
                  >
                    <CardContent>
                      <Stack spacing={1.5}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <FolderIcon sx={{ color: '#FF6B35' }} />
                          <Typography
                            variant="body1"
                            fontWeight="bold"
                            sx={{
                              color: 'white',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {repo.name}
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.5}>
                          <Chip
                            label={`${repo.total} total`}
                            size="small"
                            sx={{
                              background: 'rgba(255, 107, 53, 0.2)',
                              color: '#FF6B35',
                              fontSize: '0.7rem',
                            }}
                          />
                          <Chip
                            label={`${repo.merged} merged`}
                            size="small"
                            sx={{
                              background: 'rgba(6, 214, 160, 0.2)',
                              color: '#06D6A0',
                              fontSize: '0.7rem',
                            }}
                          />
                          {repo.open > 0 && (
                            <Chip
                              label={`${repo.open} open`}
                              size="small"
                              sx={{
                                background: 'rgba(0, 78, 137, 0.2)',
                                color: '#004E89',
                                fontSize: '0.7rem',
                              }}
                            />
                          )}
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                </Box>
              ))}
            </Box>
            {repositoryStats.length > 12 && (
              <Box mt={2} textAlign="center">
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                  + {repositoryStats.length - 12} more repositories
                </Typography>
              </Box>
            )}
          </Box>
        )}

        {/* Pull Requests List */}
        <Box>
          <Typography variant="h5" fontWeight="bold" mb={2} sx={{ color: 'white' }}>
            🔀 Pull Requests
          </Typography>

          <Card
            elevation={6}
            sx={{
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              gap={1}
              sx={{
                borderBottom: 1,
                borderColor: 'rgba(255, 255, 255, 0.2)',
                p: 2,
                pt: 2,
              }}
            >
              {filterConfigs.map((filter) => (
                <Chip
                  key={filter.key}
                  clickable
                  onClick={() => setActiveFilter(filter.key)}
                  label={`${filter.label} (${filter.count})`}
                  sx={{
                    background:
                      activeFilter === filter.key ? `${filter.color}20` : 'rgba(255, 255, 255, 0.08)',
                    border: `1px solid ${activeFilter === filter.key ? filter.color : 'rgba(255, 255, 255, 0.2)'}`,
                    color: activeFilter === filter.key ? filter.color : 'rgba(255, 255, 255, 0.7)',
                    fontWeight: activeFilter === filter.key ? 'bold' : 500,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: filter.color,
                      color: filter.color,
                    },
                  }}
                />
              ))}
            </Stack>

            <Box sx={{ maxHeight: '600px', overflowY: 'auto', p: 2 }}>
              {displayedPRs.length === 0 ? (
                <Box py={4} textAlign="center">
                  <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                    No pull requests in this category
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {displayedPRs.map((pr) => (
                    <Card
                      key={pr.id}
                      component="a"
                      href={pr.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      elevation={2}
                      sx={{
                        background: pr.merged
                          ? 'rgba(6, 214, 160, 0.1)'
                          : pr.state === 'open'
                            ? 'rgba(0, 78, 137, 0.1)'
                            : 'rgba(220, 38, 127, 0.1)',
                        border: `1px solid ${pr.merged ? '#06D6A0' : pr.state === 'open' ? '#004E89' : '#DC267F'
                          }40`,
                        textDecoration: 'none',
                        transition: 'all 0.3s',
                        '&:hover': {
                          transform: 'translateX(8px)',
                          boxShadow: `0 4px 16px ${pr.merged ? '#06D6A0' : pr.state === 'open' ? '#004E89' : '#DC267F'
                            }40`,
                        },
                      }}
                    >
                      <CardContent>
                        <Stack spacing={1}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            {pr.merged ? (
                              <CheckCircleIcon sx={{ color: '#06D6A0', fontSize: 20 }} />
                            ) : pr.state === 'open' ? (
                              <OpenInNewIcon sx={{ color: '#004E89', fontSize: 20 }} />
                            ) : (
                              <CloseIcon sx={{ color: '#DC267F', fontSize: 20 }} />
                            )}
                            <Typography variant="body1" fontWeight="bold" sx={{ color: 'white', flex: 1 }}>
                              {pr.title}
                            </Typography>
                            <Chip
                              label={pr.merged ? 'Merged' : pr.state === 'open' ? 'Open' : 'Closed'}
                              size="small"
                              sx={{
                                background: pr.merged ? '#06D6A0' : pr.state === 'open' ? '#004E89' : '#DC267F',
                                color: 'white',
                                fontWeight: 'bold',
                              }}
                            />
                          </Stack>

                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                              {pr.repository.full_name} #{pr.number}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                              •
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                              {formatDate(pr.created_at)}
                            </Typography>
                            {pr.isPremium && (
                              <>
                                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                  •
                                </Typography>
                                <Chip
                                  icon={<WorkspacePremiumIcon sx={{ fontSize: 12 }} />}
                                  label="Premium"
                                  size="small"
                                  sx={{
                                    height: 18,
                                    background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                                    color: '#000',
                                    fontSize: '0.65rem',
                                    fontWeight: 'bold',
                                    '& .MuiChip-icon': {
                                      color: '#000',
                                    },
                                  }}
                                />
                              </>
                            )}
                            {pr.mentorRating && pr.mentorRating.reviewCount > 0 && (
                              <>
                                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                  •
                                </Typography>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <StarIcon sx={{ fontSize: 14, color: '#FFD700' }} />
                                  <Typography variant="caption" fontWeight="bold" sx={{ color: '#FFD700' }}>
                                    {pr.mentorRating.avgRating ? pr.mentorRating.avgRating.toFixed(1) : 'Pending'}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                                    ({pr.mentorRating.reviewCount} {pr.mentorRating.reviewCount === 1 ? 'review' : 'reviews'})
                                  </Typography>
                                </Stack>
                              </>
                            )}
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              )}
            </Box>
          </Card>
        </Box>
      </Box>
    </>
  );
}
