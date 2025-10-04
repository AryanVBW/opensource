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
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CodeIcon from '@mui/icons-material/Code';
import { CanvasRevealEffect } from '@/components/ui/canvas-reveal-effect';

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
                animation: 'gradient 3s ease infinite',
                backgroundSize: '200% 200%',
                '@keyframes gradient': {
                  '0%': { backgroundPosition: '0% 50%' },
                  '50%': { backgroundPosition: '100% 50%' },
                  '100%': { backgroundPosition: '0% 50%' },
                },
              }}
            >
              🏆 Top Contributors Podium 🏆
            </Typography>
            <Box display="flex" gap={4} justifyContent="center" alignItems="flex-end" flexWrap="wrap">
              {/* 2nd Place */}
              {topContributors[1] && (
                <Box flex="1" minWidth="320px" maxWidth="420px">
                  <Card
                    elevation={20}
                    sx={{
                      height: 420,
                      background: 'linear-gradient(135deg, #E8E8E8 0%, #C0C0C0 50%, #A8A8A8 100%)',
                      border: '5px solid #C0C0C0',
                      borderRadius: 4,
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0 15px 50px rgba(192, 192, 192, 0.5), 0 0 30px rgba(192, 192, 192, 0.3)',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: -3,
                        left: -3,
                        right: -3,
                        bottom: -3,
                        background: 'linear-gradient(45deg, #C0C0C0, #E8E8E8, #C0C0C0)',
                        borderRadius: 4,
                        zIndex: -1,
                        opacity: 0,
                        transition: 'opacity 0.5s',
                      },
                      '&:hover': {
                        transform: 'translateY(-20px) scale(1.05)',
                        boxShadow: '0 30px 70px rgba(192, 192, 192, 0.7), 0 0 50px rgba(192, 192, 192, 0.5)',
                        border: '5px solid #E8E8E8',
                        '&::before': {
                          opacity: 1,
                        },
                      },
                      '@keyframes silverShine': {
                        '0%': { backgroundPosition: '0% 50%' },
                        '50%': { backgroundPosition: '100% 50%' },
                        '100%': { backgroundPosition: '0% 50%' },
                      },
                      animation: 'silverShine 4s ease infinite',
                      backgroundSize: '200% 200%',
                    }}
                  >
                    {/* Canvas Reveal Effect */}
                    <Box sx={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                      <CanvasRevealEffect
                        animationSpeed={0.3}
                        containerClassName="bg-transparent"
                        colors={[[192, 192, 192], [232, 232, 232]]}
                        dotSize={2}
                        showGradient={false}
                      />
                    </Box>
                    <CardContent sx={{ textAlign: 'center', pt: 2, pb: 2, position: 'relative', zIndex: 1 }}>
                      {/* Rank Badge */}
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #C0C0C0, #E8E8E8)',
                          border: '3px solid #C0C0C0',
                          mb: 2,
                          boxShadow: '0 4px 12px rgba(192, 192, 192, 0.5)',
                        }}
                      >
                        <WorkspacePremiumIcon sx={{ fontSize: 24, color: '#808080' }} />
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Box
                          sx={{
                            position: 'relative',
                            display: 'inline-block',
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              inset: -6,
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #C0C0C0, #E8E8E8)',
                              animation: 'pulse 2s ease-in-out infinite',
                              '@keyframes pulse': {
                                '0%, 100%': { transform: 'scale(1)', opacity: 0.5 },
                                '50%': { transform: 'scale(1.1)', opacity: 0.8 },
                              },
                            },
                          }}
                        >
                          <Avatar
                            src={topContributors[1].avatar_url}
                            alt={topContributors[1].name || topContributors[1].login}
                            sx={{
                              width: 80,
                              height: 80,
                              border: '3px solid #C0C0C0',
                              boxShadow: '0 8px 20px rgba(192, 192, 192, 0.6)',
                              position: 'relative',
                              zIndex: 1,
                              transition: 'all 0.3s',
                              '&:hover': {
                                transform: 'scale(1.1)',
                                boxShadow: '0 12px 30px rgba(192, 192, 192, 0.8)',
                              },
                            }}
                          />
                        </Box>
                      </Box>

                      <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a1a1a', mb: 0.5, fontSize: '1.1rem' }}>
                        {topContributors[1].name || topContributors[1].login}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 2 }}>
                        @{topContributors[1].login}
                      </Typography>

                      <Box
                        sx={{
                          mt: 2,
                          p: 1.5,
                          background: 'rgba(255, 255, 255, 0.3)',
                          borderRadius: 2,
                          backdropFilter: 'blur(10px)',
                        }}
                      >
                        <Typography variant="h4" fontWeight="bold" sx={{
                          background: 'linear-gradient(135deg, #C0C0C0, #808080)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          fontSize: '1.8rem',
                        }}>
                          {formatNumber(topContributors[1].total_contributions)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#4a4a4a', fontWeight: 700, letterSpacing: 0.5, fontSize: '0.7rem' }}>
                          CONTRIBUTIONS
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              )}

              {/* 1st Place */}
              {topContributors[0] && (
                <Box flex="1" minWidth="340px" maxWidth="440px">
                  <Card
                    elevation={24}
                    sx={{
                      height: 480,
                      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
                      border: '6px solid #FFD700',
                      borderRadius: 4,
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0 20px 60px rgba(255, 215, 0, 0.6), 0 0 40px rgba(255, 215, 0, 0.4)',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: -4,
                        left: -4,
                        right: -4,
                        bottom: -4,
                        background: 'linear-gradient(45deg, #FFD700, #FFA500, #FFD700)',
                        borderRadius: 4,
                        zIndex: -1,
                        opacity: 0,
                        transition: 'opacity 0.5s',
                      },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.3), transparent 70%)',
                        borderRadius: 4,
                        pointerEvents: 'none',
                        zIndex: 2,
                      },
                      '&:hover': {
                        transform: 'translateY(-25px) scale(1.08)',
                        boxShadow: '0 40px 90px rgba(255, 215, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.6)',
                        border: '6px solid #FFA500',
                        '&::before': {
                          opacity: 1,
                        },
                      },
                      '@keyframes goldShine': {
                        '0%': { backgroundPosition: '0% 50%' },
                        '50%': { backgroundPosition: '100% 50%' },
                        '100%': { backgroundPosition: '0% 50%' },
                      },
                      animation: 'goldShine 3s ease infinite',
                      backgroundSize: '200% 200%',
                    }}
                  >
                    {/* Canvas Reveal Effect */}
                    <Box sx={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                      <CanvasRevealEffect
                        animationSpeed={0.4}
                        containerClassName="bg-transparent"
                        colors={[[255, 215, 0], [255, 165, 0]]}
                        dotSize={2}
                        showGradient={false}
                      />
                    </Box>
                    <CardContent sx={{ textAlign: 'center', pt: 2, pb: 2, position: 'relative', zIndex: 3 }}>
                      {/* Rank Badge */}
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 50,
                          height: 50,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                          border: '4px solid #FFD700',
                          mb: 2,
                          boxShadow: '0 6px 16px rgba(255, 215, 0, 0.6)',
                        }}
                      >
                        <EmojiEventsIcon sx={{ fontSize: 28, color: '#8B4513' }} />
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Box
                          sx={{
                            position: 'relative',
                            display: 'inline-block',
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              inset: -8,
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                              animation: 'championPulse 2s ease-in-out infinite',
                              '@keyframes championPulse': {
                                '0%, 100%': { transform: 'scale(1)', opacity: 0.6 },
                                '50%': { transform: 'scale(1.1)', opacity: 1 },
                              },
                            },
                          }}
                        >
                          <Avatar
                            src={topContributors[0].avatar_url}
                            alt={topContributors[0].name || topContributors[0].login}
                            sx={{
                              width: 100,
                              height: 100,
                              border: '4px solid #FFD700',
                              boxShadow: '0 10px 30px rgba(255, 215, 0, 0.8)',
                              position: 'relative',
                              zIndex: 1,
                              transition: 'all 0.3s',
                              '&:hover': {
                                transform: 'scale(1.1)',
                                boxShadow: '0 15px 40px rgba(255, 215, 0, 1)',
                              },
                            }}
                          />
                        </Box>
                      </Box>

                      <Typography variant="h5" fontWeight="bold" sx={{
                        color: '#1a1a1a',
                        mb: 0.5,
                        fontSize: '1.3rem',
                      }}>
                        {topContributors[0].name || topContributors[0].login}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 2 }}>
                        @{topContributors[0].login}
                      </Typography>

                      <Box
                        sx={{
                          mt: 2,
                          p: 2,
                          background: 'rgba(255, 255, 255, 0.4)',
                          borderRadius: 2,
                          backdropFilter: 'blur(10px)',
                          border: '2px solid rgba(255, 215, 0, 0.5)',
                        }}
                      >
                        <Typography variant="h3" fontWeight="bold" sx={{
                          background: 'linear-gradient(135deg, #8B4513, #FFD700)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          fontSize: '2rem',
                        }}>
                          {formatNumber(topContributors[0].total_contributions)}
                        </Typography>
                        <Typography variant="caption" sx={{
                          color: '#2a2a2a',
                          fontWeight: 800,
                          letterSpacing: 1,
                          fontSize: '0.75rem',
                        }}>
                          CONTRIBUTIONS
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              )}

              {/* 3rd Place */}
              {topContributors[2] && (
                <Box flex="1" minWidth="320px" maxWidth="420px">
                  <Card
                    elevation={20}
                    sx={{
                      height: 400,
                      background: 'linear-gradient(135deg, #E8A87C 0%, #CD7F32 50%, #B8732D 100%)',
                      border: '5px solid #CD7F32',
                      borderRadius: 4,
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: '0 15px 50px rgba(205, 127, 50, 0.5), 0 0 30px rgba(205, 127, 50, 0.3)',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: -3,
                        left: -3,
                        right: -3,
                        bottom: -3,
                        background: 'linear-gradient(45deg, #CD7F32, #E8A87C, #CD7F32)',
                        borderRadius: 4,
                        zIndex: -1,
                        opacity: 0,
                        transition: 'opacity 0.5s',
                      },
                      '&:hover': {
                        transform: 'translateY(-20px) scale(1.05)',
                        boxShadow: '0 30px 70px rgba(205, 127, 50, 0.7), 0 0 50px rgba(205, 127, 50, 0.5)',
                        border: '5px solid #E8A87C',
                        '&::before': {
                          opacity: 1,
                        },
                      },
                      '@keyframes bronzeShine': {
                        '0%': { backgroundPosition: '0% 50%' },
                        '50%': { backgroundPosition: '100% 50%' },
                        '100%': { backgroundPosition: '0% 50%' },
                      },
                      animation: 'bronzeShine 4s ease infinite',
                      backgroundSize: '200% 200%',
                    }}
                  >
                    {/* Canvas Reveal Effect */}
                    <Box sx={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                      <CanvasRevealEffect
                        animationSpeed={0.3}
                        containerClassName="bg-transparent"
                        colors={[[205, 127, 50], [232, 168, 124]]}
                        dotSize={2}
                        showGradient={false}
                      />
                    </Box>
                    <CardContent sx={{ textAlign: 'center', pt: 2, pb: 2, position: 'relative', zIndex: 1 }}>
                      {/* Rank Badge */}
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #CD7F32, #E8A87C)',
                          border: '3px solid #CD7F32',
                          mb: 2,
                          boxShadow: '0 4px 12px rgba(205, 127, 50, 0.5)',
                        }}
                      >
                        <StarIcon sx={{ fontSize: 24, color: '#8B5A2B' }} />
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Box
                          sx={{
                            position: 'relative',
                            display: 'inline-block',
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              inset: -6,
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #CD7F32, #E8A87C)',
                              animation: 'pulse 2s ease-in-out infinite',
                              '@keyframes pulse': {
                                '0%, 100%': { transform: 'scale(1)', opacity: 0.5 },
                                '50%': { transform: 'scale(1.1)', opacity: 0.8 },
                              },
                            },
                          }}
                        >
                          <Avatar
                            src={topContributors[2].avatar_url}
                            alt={topContributors[2].name || topContributors[2].login}
                            sx={{
                              width: 80,
                              height: 80,
                              border: '3px solid #CD7F32',
                              boxShadow: '0 8px 20px rgba(205, 127, 50, 0.6)',
                              position: 'relative',
                              zIndex: 1,
                              transition: 'all 0.3s',
                              '&:hover': {
                                transform: 'scale(1.1)',
                                boxShadow: '0 12px 30px rgba(205, 127, 50, 0.8)',
                              },
                            }}
                          />
                        </Box>
                      </Box>

                      <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a1a1a', mb: 0.5, fontSize: '1.1rem' }}>
                        {topContributors[2].name || topContributors[2].login}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 2 }}>
                        @{topContributors[2].login}
                      </Typography>

                      <Box
                        sx={{
                          mt: 2,
                          p: 1.5,
                          background: 'rgba(255, 255, 255, 0.3)',
                          borderRadius: 2,
                          backdropFilter: 'blur(10px)',
                        }}
                      >
                        <Typography variant="h4" fontWeight="bold" sx={{
                          background: 'linear-gradient(135deg, #CD7F32, #8B5A2B)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          fontSize: '1.8rem',
                        }}>
                          {formatNumber(topContributors[2].total_contributions)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#4a4a4a', fontWeight: 700, letterSpacing: 0.5, fontSize: '0.7rem' }}>
                          CONTRIBUTIONS
                        </Typography>
                      </Box>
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
            {contributors
              .filter(c => !isExcludedFromHallOfFame(c))
              .filter((_contributor, index) => index >= 3) // Exclude top 3 contributors (they're in the podium)
              .map((contributor) => (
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

                    {/* Stats - Enhanced */}
                    <Stack spacing={2.5} mb={3}>
                      <Box
                        sx={{
                          p: 2,
                          background: `linear-gradient(135deg, ${getRankColor(contributor.rank)}15, ${getRankColor(contributor.rank)}05)`,
                          borderRadius: 2,
                          border: `1px solid ${getRankColor(contributor.rank)}30`,
                          transition: 'all 0.3s',
                          '&:hover': {
                            background: `linear-gradient(135deg, ${getRankColor(contributor.rank)}25, ${getRankColor(contributor.rank)}10)`,
                            transform: 'translateY(-2px)',
                            boxShadow: `0 4px 12px ${getRankColor(contributor.rank)}20`,
                          },
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                          <Stack direction="row" alignItems="center" gap={1}>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                background: `${getRankColor(contributor.rank)}20`,
                                animation: 'iconPulse 2s ease-in-out infinite',
                                '@keyframes iconPulse': {
                                  '0%, 100%': { transform: 'scale(1)' },
                                  '50%': { transform: 'scale(1.1)' },
                                },
                              }}
                            >
                              <TrendingUpIcon sx={{ fontSize: 20, color: getRankColor(contributor.rank) }} />
                            </Box>
                            <Typography variant="body2" fontWeight="700" sx={{ color: 'rgba(255, 255, 255, 0.95)', letterSpacing: 0.5 }}>
                              Contributions
                            </Typography>
                          </Stack>
                          <Box
                            sx={{
                              px: 1.5,
                              py: 0.5,
                              background: getRankColor(contributor.rank),
                              borderRadius: 2,
                              boxShadow: `0 2px 8px ${getRankColor(contributor.rank)}40`,
                            }}
                          >
                            <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                              {formatNumber(contributor.total_contributions)}
                            </Typography>
                          </Box>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(((contributor.total_contributions || 0) / Math.max(...contributors.map(c => c.total_contributions || 0))) * 100, 100)}
                          sx={{
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)',
                            '& .MuiLinearProgress-bar': {
                              background: `linear-gradient(90deg, ${getRankColor(contributor.rank)}, ${getRankColor(contributor.rank)}CC, ${getRankColor(contributor.rank)}80)`,
                              borderRadius: 5,
                              boxShadow: `0 0 10px ${getRankColor(contributor.rank)}60`,
                              transition: 'all 0.3s',
                            },
                          }}
                        />
                      </Box>

                      <Box
                        sx={{
                          p: 2,
                          background: 'linear-gradient(135deg, rgba(6, 214, 160, 0.15), rgba(6, 214, 160, 0.05))',
                          borderRadius: 2,
                          border: '1px solid rgba(6, 214, 160, 0.3)',
                          transition: 'all 0.3s',
                          '&:hover': {
                            background: 'linear-gradient(135deg, rgba(6, 214, 160, 0.25), rgba(6, 214, 160, 0.1))',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 12px rgba(6, 214, 160, 0.2)',
                          },
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                          <Stack direction="row" alignItems="center" gap={1}>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                background: 'rgba(6, 214, 160, 0.2)',
                                animation: 'iconBounce 2s ease-in-out infinite',
                                '@keyframes iconBounce': {
                                  '0%, 100%': { transform: 'translateY(0px)' },
                                  '50%': { transform: 'translateY(-3px)' },
                                },
                              }}
                            >
                              <CodeIcon sx={{ fontSize: 20, color: '#06D6A0' }} />
                            </Box>
                            <Typography variant="body2" fontWeight="700" sx={{ color: 'rgba(255, 255, 255, 0.95)', letterSpacing: 0.5 }}>
                              Commits
                            </Typography>
                          </Stack>
                          <Box
                            sx={{
                              px: 1.5,
                              py: 0.5,
                              background: '#06D6A0',
                              borderRadius: 2,
                              boxShadow: '0 2px 8px rgba(6, 214, 160, 0.4)',
                            }}
                          >
                            <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                              {formatNumber(contributor.total_commits)}
                            </Typography>
                          </Box>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(((contributor.total_commits || 0) / Math.max(...contributors.map(c => c.total_commits || 0))) * 100, 100)}
                          sx={{
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)',
                            '& .MuiLinearProgress-bar': {
                              background: 'linear-gradient(90deg, #06D6A0, #04D9A5, #04AA7D)',
                              borderRadius: 5,
                              boxShadow: '0 0 10px rgba(6, 214, 160, 0.6)',
                              transition: 'all 0.3s',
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

                    {/* Social Links - Enhanced */}
                    <Box
                      sx={{
                        mt: 2,
                        pt: 2.5,
                        borderTop: `2px solid ${getRankColor(contributor.rank)}30`,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          textAlign: 'center',
                          mb: 1.5,
                          color: 'rgba(255, 255, 255, 0.7)',
                          fontWeight: 600,
                          letterSpacing: 1,
                          textTransform: 'uppercase',
                        }}
                      >
                        Connect
                      </Typography>
                      <Stack direction="row" spacing={1.5} justifyContent="center">
                        {contributor.html_url && (
                          <Tooltip title="GitHub Profile" arrow>
                            <IconButton
                              component="a"
                              href={contributor.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{
                                width: 44,
                                height: 44,
                                color: 'rgba(255, 255, 255, 0.9)',
                                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05))',
                                backdropFilter: 'blur(10px)',
                                border: '2px solid rgba(255, 255, 255, 0.2)',
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                '&:hover': {
                                  background: `linear-gradient(135deg, ${getRankColor(contributor.rank)}, ${getRankColor(contributor.rank)}CC)`,
                                  color: 'white',
                                  transform: 'translateY(-4px) scale(1.1)',
                                  boxShadow: `0 8px 20px ${getRankColor(contributor.rank)}50`,
                                  border: `2px solid ${getRankColor(contributor.rank)}`,
                                },
                                '&:active': {
                                  transform: 'translateY(-2px) scale(1.05)',
                                },
                              }}
                            >
                              <GitHubIcon sx={{ fontSize: 22 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                        {contributor.linkedin_url && (
                          <Tooltip title="LinkedIn Profile" arrow>
                            <IconButton
                              component="a"
                              href={contributor.linkedin_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{
                                width: 44,
                                height: 44,
                                color: 'rgba(255, 255, 255, 0.9)',
                                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05))',
                                backdropFilter: 'blur(10px)',
                                border: '2px solid rgba(255, 255, 255, 0.2)',
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                '&:hover': {
                                  background: 'linear-gradient(135deg, #0077B5, #005885)',
                                  color: 'white',
                                  transform: 'translateY(-4px) scale(1.1)',
                                  boxShadow: '0 8px 20px rgba(0, 119, 181, 0.5)',
                                  border: '2px solid #0077B5',
                                },
                                '&:active': {
                                  transform: 'translateY(-2px) scale(1.05)',
                                },
                              }}
                            >
                              <LinkedInIcon sx={{ fontSize: 22 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                        {contributor.twitter_username && (
                          <Tooltip title="Twitter Profile" arrow>
                            <IconButton
                              component="a"
                              href={`https://twitter.com/${contributor.twitter_username}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{
                                width: 44,
                                height: 44,
                                color: 'rgba(255, 255, 255, 0.9)',
                                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05))',
                                backdropFilter: 'blur(10px)',
                                border: '2px solid rgba(255, 255, 255, 0.2)',
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                '&:hover': {
                                  background: 'linear-gradient(135deg, #1DA1F2, #0C85D0)',
                                  color: 'white',
                                  transform: 'translateY(-4px) scale(1.1)',
                                  boxShadow: '0 8px 20px rgba(29, 161, 242, 0.5)',
                                  border: '2px solid #1DA1F2',
                                },
                                '&:active': {
                                  transform: 'translateY(-2px) scale(1.05)',
                                },
                              }}
                            >
                              <TwitterIcon sx={{ fontSize: 22 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </Box>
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
