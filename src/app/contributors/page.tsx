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
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BusinessIcon from '@mui/icons-material/Business';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import StarIcon from '@mui/icons-material/Star';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';

// Dynamic import for PixelBlast (client-side only)
const PixelBlast = dynamic(() => import('@/components/PixelBlast'), {
  ssr: false,
  loading: () => null,
});

// Supabase types
interface ContributorWithProjects {
  id: number;
  github_id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  email: string | null;
  twitter_username: string | null;
  linkedin_url: string | null;
  total_contributions: number;
  total_commits: number;
  total_prs: number;
  total_issues: number;
  total_reviews: number;
  rank: number;
  badges: any;
  created_at: string;
  updated_at: string;
}

// Fetch contributors from Supabase
async function fetchContributorsFromSupabase(): Promise<ContributorWithProjects[]> {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase credentials not configured');
  }

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/contributors?select=*&order=total_contributions.desc`,
    {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch contributors: ${response.statusText}`);
  }

  return response.json();
}

// Helper function to check if contributor should be excluded from Hall of Fame
const isExcludedFromHallOfFame = (contributor: ContributorWithProjects): boolean => {
  const login = contributor.login?.toLowerCase() || '';
  
  // Exclude AryanVBW (owner account)
  if (login === 'aryanvbw') return true;
  
  // Exclude bot accounts
  const botPatterns = [
    'bot', '[bot]', 'github-actions', 'dependabot', 'imgbot', 'imgbotapp',
    'renovate', 'greenkeeper', 'snyk-bot', 'codecov', 'allcontributors'
  ];
  
  return botPatterns.some(pattern => login.includes(pattern));
};

// Helper functions
const formatNumber = (num: number | null | undefined): string => {
  if (!num) return '0';
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
};

const getRankColor = (rank: number): string => {
  if (rank === 1) return '#FFD700'; // Gold
  if (rank === 2) return '#C0C0C0'; // Silver
  if (rank === 3) return '#CD7F32'; // Bronze
  if (rank <= 10) return '#FF6B35'; // Orange
  if (rank <= 20) return '#004E89'; // Blue
  return '#06D6A0'; // Green
};

const getRankIcon = (rank: number) => {
  if (rank === 1) return <EmojiEventsIcon sx={{ fontSize: 16, color: '#FFD700' }} />;
  if (rank === 2) return <WorkspacePremiumIcon sx={{ fontSize: 16, color: '#C0C0C0' }} />;
  if (rank === 3) return <StarIcon sx={{ fontSize: 16, color: '#CD7F32' }} />;
  return null;
};

export default function ContributorsPage() {
  const [contributors, setContributors] = useState<ContributorWithProjects[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContributors = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchContributorsFromSupabase();
      
      // Add rank to contributors
      const rankedContributors = data.map((contributor, index) => ({
        ...contributor,
        rank: index + 1,
      }));
      
      setContributors(rankedContributors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contributors');
      console.error('Error loading contributors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContributors();
  }, []);

  // Filter for Hall of Fame (top 3, excluding bots and owner)
  const eligibleForHallOfFame = contributors.filter(c => !isExcludedFromHallOfFame(c));
  const topContributors = eligibleForHallOfFame.slice(0, 3);

  // Calculate stats
  const totalContributions = contributors.reduce((sum, c) => sum + (c.total_contributions || 0), 0);
  const totalCommits = contributors.reduce((sum, c) => sum + (c.total_commits || 0), 0);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Typography variant="h5">Loading contributors...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight="100vh" gap={2}>
        <Typography variant="h5" color="error">Error loading contributors</Typography>
        <Typography color="text.secondary">{error}</Typography>
        <Button variant="contained" onClick={loadContributors} startIcon={<RefreshIcon />}>
          Retry
        </Button>
      </Box>
    );
  }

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

      <Box sx={{ position: 'relative', zIndex: 1, minHeight: '100vh', py: 6, px: 3 }}>
        {/* Header */}
        <Box mb={6} textAlign="center">
          <Typography
            variant="h2"
            fontWeight="bold"
            mb={2}
            sx={{
              background: 'linear-gradient(135deg, #FF6B35 0%, #F97316 50%, #FFA500 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'gradient 3s ease infinite',
              backgroundSize: '200% 200%',
            }}
          >
            🌟 Contributors Hall of Fame 🌟
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" gap={2}>
            <Chip
              label={`${contributors.filter(c => !isExcludedFromHallOfFame(c)).length} Contributors`}
              sx={{
                background: 'linear-gradient(135deg, #FF6B35, #F97316)',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '1rem',
                px: 2,
                py: 3,
              }}
            />
            <Chip
              label={`${formatNumber(totalCommits)} Total Commits`}
              sx={{
                background: 'linear-gradient(135deg, #004E89, #0066CC)',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '1rem',
                px: 2,
                py: 3,
              }}
            />
            <IconButton
              onClick={loadContributors}
              sx={{
                background: 'linear-gradient(135deg, #06D6A0, #04AA7D)',
                color: 'white',
                '&:hover': {
                  background: 'linear-gradient(135deg, #04AA7D, #06D6A0)',
                  transform: 'rotate(180deg)',
                },
                transition: 'all 0.5s',
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Stack>
        </Box>

        {/* Top 3 Contributors - Podium Style */}
        {topContributors.length > 0 && (
          <Box mb={8}>
            <Typography
              variant="h3"
              fontWeight="bold"
              mb={6}
              textAlign="center"
              sx={{
                background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              🏆 Top Contributors Podium 🏆
            </Typography>
            <Box display="flex" gap={4} justifyContent="center" alignItems="flex-end" flexWrap="wrap">
              {/* 2nd Place */}
              {topContributors[1] && (
                <Box flex="1" minWidth="300px" maxWidth="400px">
                  <Card
                    elevation={12}
                    sx={{
                      height: 380,
                      background: 'linear-gradient(135deg, #C0C0C0 0%, #E8E8E8 100%)',
                      border: '4px solid #C0C0C0',
                      position: 'relative',
                      overflow: 'visible',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        transform: 'translateY(-12px) scale(1.02)',
                        boxShadow: '0 20px 40px rgba(192, 192, 192, 0.4)',
                      },
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', pt: 4 }}>
                      <Typography variant="h4" fontWeight="bold" mb={2}>🥈</Typography>
                      <Avatar
                        src={topContributors[1].avatar_url}
                        alt={topContributors[1].name || topContributors[1].login}
                        sx={{ width: 100, height: 100, mx: 'auto', mb: 2, border: '4px solid #C0C0C0' }}
                      />
                      <Typography variant="h6" fontWeight="bold">{topContributors[1].name || topContributors[1].login}</Typography>
                      <Typography variant="body2" color="text.secondary" mb={2}>@{topContributors[1].login}</Typography>
                      <Typography variant="h4" fontWeight="bold" color="#C0C0C0">
                        {formatNumber(topContributors[1].total_contributions)} contributions
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              )}

              {/* 1st Place */}
              {topContributors[0] && (
                <Box flex="1" minWidth="300px" maxWidth="400px">
                  <Card
                    elevation={16}
                    sx={{
                      height: 420,
                      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                      border: '4px solid #FFD700',
                      position: 'relative',
                      overflow: 'visible',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        transform: 'translateY(-12px) scale(1.02)',
                        boxShadow: '0 20px 40px rgba(255, 215, 0, 0.5)',
                      },
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', pt: 4 }}>
                      <Typography variant="h3" fontWeight="bold" mb={2}>👑</Typography>
                      <Avatar
                        src={topContributors[0].avatar_url}
                        alt={topContributors[0].name || topContributors[0].login}
                        sx={{ width: 120, height: 120, mx: 'auto', mb: 2, border: '4px solid #FFD700' }}
                      />
                      <Typography variant="h5" fontWeight="bold">{topContributors[0].name || topContributors[0].login}</Typography>
                      <Typography variant="body2" color="text.secondary" mb={2}>@{topContributors[0].login}</Typography>
                      <Typography variant="h3" fontWeight="bold" color="#FFD700">
                        {formatNumber(topContributors[0].total_contributions)} contributions
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              )}

              {/* 3rd Place */}
              {topContributors[2] && (
                <Box flex="1" minWidth="300px" maxWidth="400px">
                  <Card
                    elevation={12}
                    sx={{
                      height: 360,
                      background: 'linear-gradient(135deg, #CD7F32 0%, #E8A87C 100%)',
                      border: '4px solid #CD7F32',
                      position: 'relative',
                      overflow: 'visible',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        transform: 'translateY(-12px) scale(1.02)',
                        boxShadow: '0 20px 40px rgba(205, 127, 50, 0.4)',
                      },
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center', pt: 4 }}>
                      <Typography variant="h4" fontWeight="bold" mb={2}>🥉</Typography>
                      <Avatar
                        src={topContributors[2].avatar_url}
                        alt={topContributors[2].name || topContributors[2].login}
                        sx={{ width: 100, height: 100, mx: 'auto', mb: 2, border: '4px solid #CD7F32' }}
                      />
                      <Typography variant="h6" fontWeight="bold">{topContributors[2].name || topContributors[2].login}</Typography>
                      <Typography variant="body2" color="text.secondary" mb={2}>@{topContributors[2].login}</Typography>
                      <Typography variant="h4" fontWeight="bold" color="#CD7F32">
                        {formatNumber(topContributors[2].total_contributions)} contributions
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* All Contributors Grid */}
        <Box mb={4}>
          <Typography variant="h4" fontWeight="bold" mb={4} textAlign="center" sx={{ color: 'rgba(255, 255, 255, 0.95)' }}>
            All Contributors
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={3} justifyContent="center">
            {contributors.filter(c => !isExcludedFromHallOfFame(c)).map((contributor) => (
              <Box flex="1" minWidth="280px" maxWidth="380px" key={contributor.id}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    border: `2px solid ${getRankColor(contributor.rank)}40`,
                    borderRadius: 3,
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: `linear-gradient(90deg, ${getRankColor(contributor.rank)}, ${getRankColor(contributor.rank)}80)`,
                    },
                    '&:hover': {
                      transform: 'translateY(-12px) scale(1.02)',
                      boxShadow: `0 20px 40px ${getRankColor(contributor.rank)}30`,
                      border: `2px solid ${getRankColor(contributor.rank)}`,
                      background: 'rgba(255, 255, 255, 0.08)',
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    {/* Rank Badge */}
                    {contributor.rank && (
                      <Box display="flex" justifyContent="flex-start" alignItems="center" mb={2}>
                        <Chip
                          icon={getRankIcon(contributor.rank) || undefined}
                          label={`Rank #${contributor.rank}`}
                          size="small"
                          sx={{
                            background: `linear-gradient(135deg, ${getRankColor(contributor.rank)}30, ${getRankColor(contributor.rank)}10)`,
                            color: getRankColor(contributor.rank),
                            fontWeight: 'bold',
                            border: `1px solid ${getRankColor(contributor.rank)}50`,
                            backdropFilter: 'blur(5px)',
                            transition: 'all 0.3s',
                            '&:hover': {
                              background: `linear-gradient(135deg, ${getRankColor(contributor.rank)}50, ${getRankColor(contributor.rank)}20)`,
                              transform: 'scale(1.05)',
                            },
                          }}
                        />
                      </Box>
                    )}

                    {/* Avatar and Name */}
                    <Stack alignItems="center" spacing={1.5} mb={3}>
                      <Box
                        sx={{
                          position: 'relative',
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            inset: -4,
                            borderRadius: '50%',
                            padding: '3px',
                            background: `linear-gradient(135deg, ${getRankColor(contributor.rank)}, ${getRankColor(contributor.rank)}80)`,
                            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                            WebkitMaskComposite: 'xor',
                            maskComposite: 'exclude',
                          },
                        }}
                      >
                        <Avatar
                          src={contributor.avatar_url}
                          alt={contributor.name || contributor.login}
                          sx={{
                            width: 90,
                            height: 90,
                            border: `3px solid ${getRankColor(contributor.rank)}`,
                            boxShadow: `0 8px 16px ${getRankColor(contributor.rank)}40`,
                            transition: 'all 0.3s',
                            '&:hover': {
                              transform: 'scale(1.1)',
                              boxShadow: `0 12px 24px ${getRankColor(contributor.rank)}60`,
                            },
                          }}
                        />
                      </Box>
                      <Typography variant="h6" fontWeight="bold" textAlign="center" sx={{ mt: 1, color: 'rgba(255, 255, 255, 0.95)' }}>
                        {contributor.name || contributor.login}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.7, color: 'rgba(255, 255, 255, 0.7)' }}>
                        @{contributor.login}
                      </Typography>
                    </Stack>

                    {/* Bio */}
                    {contributor.bio && (
                      <Typography
                        variant="body2"
                        mb={2.5}
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          minHeight: 40,
                          color: 'rgba(255, 255, 255, 0.8)',
                          lineHeight: 1.5,
                          textAlign: 'center',
                        }}
                      >
                        {contributor.bio}
                      </Typography>
                    )}

                    {/* Stats */}
                    <Stack spacing={2} mb={2.5}>
                      <Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="caption" fontWeight="600" sx={{ color: 'rgba(255, 255, 255, 0.9)', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            💫 Contributions
                          </Typography>
                          <Typography variant="caption" fontWeight="bold" sx={{ color: getRankColor(contributor.rank) }}>
                            {formatNumber(contributor.total_contributions)}
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min((contributor.total_contributions || 0) / 100, 100)}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            '& .MuiLinearProgress-bar': {
                              background: `linear-gradient(90deg, ${getRankColor(contributor.rank)}, ${getRankColor(contributor.rank)}80)`,
                              borderRadius: 4,
                            },
                          }}
                        />
                      </Box>
                      <Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="caption" fontWeight="600" sx={{ color: 'rgba(255, 255, 255, 0.9)', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            🚀 Commits
                          </Typography>
                          <Typography variant="caption" fontWeight="bold" sx={{ color: '#06D6A0' }}>
                            {formatNumber(contributor.total_commits)}
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min((contributor.total_commits || 0) / 50, 100)}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            '& .MuiLinearProgress-bar': {
                              background: 'linear-gradient(90deg, #06D6A0, #04AA7D)',
                              borderRadius: 4,
                            },
                          }}
                        />
                      </Box>
                    </Stack>

                    {/* Additional Info */}
                    <Stack spacing={1} mb={2.5}>
                      {contributor.company && (
                        <Stack direction="row" spacing={1} alignItems="center">
                          <BusinessIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.6)' }} />
                          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.85)', fontWeight: 500 }}>
                            {contributor.company}
                          </Typography>
                        </Stack>
                      )}
                      {contributor.location && (
                        <Stack direction="row" spacing={1} alignItems="center">
                          <LocationOnIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.6)' }} />
                          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.85)', fontWeight: 500 }}>
                            {contributor.location}
                          </Typography>
                        </Stack>
                      )}
                    </Stack>

                    {/* Social Links */}
                    <Stack direction="row" spacing={1} justifyContent="center">
                      {contributor.html_url && (
                        <Tooltip title="GitHub Profile">
                          <IconButton
                            component="a"
                            href={contributor.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            sx={{
                              color: 'rgba(255, 255, 255, 0.8)',
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              '&:hover': {
                                backgroundColor: getRankColor(contributor.rank),
                                color: 'white',
                                transform: 'scale(1.1)',
                              },
                              transition: 'all 0.3s',
                            }}
                          >
                            <GitHubIcon sx={{ fontSize: 20 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                      {contributor.linkedin_url && (
                        <Tooltip title="LinkedIn">
                          <IconButton
                            component="a"
                            href={contributor.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            sx={{
                              color: 'rgba(255, 255, 255, 0.8)',
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              '&:hover': {
                                backgroundColor: '#0077B5',
                                color: 'white',
                                transform: 'scale(1.1)',
                              },
                              transition: 'all 0.3s',
                            }}
                          >
                            <LinkedInIcon sx={{ fontSize: 20 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                      {contributor.twitter_username && (
                        <Tooltip title="Twitter">
                          <IconButton
                            component="a"
                            href={`https://twitter.com/${contributor.twitter_username}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            sx={{
                              color: 'rgba(255, 255, 255, 0.8)',
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              '&:hover': {
                                backgroundColor: '#1DA1F2',
                                color: 'white',
                                transform: 'scale(1.1)',
                              },
                              transition: 'all 0.3s',
                            }}
                          >
                            <TwitterIcon sx={{ fontSize: 20 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </>
  );
}
