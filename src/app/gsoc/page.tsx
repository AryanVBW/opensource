'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Button,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import SecurityIcon from '@mui/icons-material/Security';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import SpeedIcon from '@mui/icons-material/Speed';
import CodeIcon from '@mui/icons-material/Code';
import GitHubIcon from '@mui/icons-material/GitHub';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import GroupsIcon from '@mui/icons-material/Groups';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import SchoolIcon from '@mui/icons-material/School';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TimelineIcon from '@mui/icons-material/Timeline';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import PublicIcon from '@mui/icons-material/Public';
import StarIcon from '@mui/icons-material/Star';
import HubIcon from '@mui/icons-material/Hub';
import PsychologyIcon from '@mui/icons-material/Psychology';
import MemoryIcon from '@mui/icons-material/Memory';

// Dynamic import for background effects
const PixelBlast = dynamic(() => import('@/components/PixelBlast'), {
  ssr: false,
  loading: () => null,
});

const GSOC_BENEFITS = [
  {
    icon: MonetizationOnIcon,
    title: 'Stipend',
    description: 'Receive a stipend of $1,500-$6,600 depending on project size and location.',
    color: '#06D6A0',
  },
  {
    icon: CodeIcon,
    title: 'Real-World Experience',
    description: 'Work on production code that impacts thousands of users worldwide.',
    color: '#3B82F6',
  },
  {
    icon: GroupsIcon,
    title: 'Mentorship',
    description: 'Get guidance from experienced developers throughout your project.',
    color: '#8B5CF6',
  },
  {
    icon: PublicIcon,
    title: 'Global Recognition',
    description: 'Join a prestigious community of past GSoC contributors.',
    color: '#EC4899',
  },
  {
    icon: StarIcon,
    title: 'Career Boost',
    description: 'Enhance your resume with meaningful open source contributions.',
    color: '#FFD60A',
  },
  {
    icon: SchoolIcon,
    title: 'Learning',
    description: 'Develop new skills working on cutting-edge AI technologies.',
    color: '#FF6B35',
  },
];

const GSOC_TIMELINE = [
  {
    phase: 'Organization Announcement',
    date: 'February 2025',
    description: 'Accepted organizations are announced. Explore our project ideas!',
    status: 'upcoming',
  },
  {
    phase: 'Contributor Application',
    date: 'March - April 2025',
    description: 'Submit your proposal for your chosen project.',
    status: 'upcoming',
  },
  {
    phase: 'Accepted Contributors Announced',
    date: 'May 2025',
    description: 'Find out if your proposal was accepted.',
    status: 'upcoming',
  },
  {
    phase: 'Community Bonding',
    date: 'May 2025',
    description: 'Get to know your mentors and the community before coding begins.',
    status: 'upcoming',
  },
  {
    phase: 'Coding Period',
    date: 'May - August 2025',
    description: '12 weeks of focused development with mentor support.',
    status: 'upcoming',
  },
  {
    phase: 'Final Evaluation',
    date: 'August 2025',
    description: 'Submit your final work and complete the program.',
    status: 'upcoming',
  },
];

const PROJECT_HIGHLIGHTS = [
  {
    id: 'ai-agent',
    title: 'Multi-Agent AI System',
    description: 'Build an orchestration system for autonomous AI agents that collaborate on complex tasks.',
    icon: HubIcon,
    size: 'Large (350h)',
    color: '#8B5CF6',
  },
  {
    id: 'offline-ai',
    title: 'Offline AI Layer',
    description: 'Create a hybrid SLM+LLM system for privacy-preserving, secure AI reasoning.',
    icon: CloudOffIcon,
    size: 'Large (350h)',
    color: '#06D6A0',
  },
  {
    id: 'workflow-engine',
    title: 'AI Workflow Engine',
    description: 'Develop a visual workflow builder for AI-powered automation.',
    icon: AccountTreeIcon,
    size: 'Large (350h)',
    color: '#3B82F6',
  },
  {
    id: 'secure-reasoning',
    title: 'Secure AI Pipeline',
    description: 'Implement guardrails and safety layers for enterprise AI deployments.',
    icon: SecurityIcon,
    size: 'Medium (175h)',
    color: '#EF4444',
  },
  {
    id: 'rag-system',
    title: 'Advanced RAG System',
    description: 'Build a context-aware retrieval system with hybrid search.',
    icon: PsychologyIcon,
    size: 'Medium (175h)',
    color: '#EC4899',
  },
  {
    id: 'ai-memory',
    title: 'AI Memory System',
    description: 'Create long-term memory and knowledge graph for AI agents.',
    icon: MemoryIcon,
    size: 'Medium (175h)',
    color: '#FFD60A',
  },
];

export default function GSoCPage() {
  return (
    <>
      {/* Animated Background */}
      <PixelBlast
        color="#4285F4"
        pixelSize={4}
        patternDensity={0.8}
        rippleSpeed={0.5}
        edgeFade={0.3}
        enableRipples={true}
        rippleIntensityScale={2.0}
        rippleThickness={0.15}
      />

      <Box sx={{ position: 'relative', zIndex: 1, minHeight: '100vh', py: 6, px: 3 }}>
        {/* Hero Section */}
        <Box mb={8} textAlign="center">
          {/* Google Colors Logo */}
          <Box display="flex" justifyContent="center" mb={4} gap={1}>
            {['#4285F4', '#EA4335', '#FBBC04', '#34A853'].map((color, index) => (
              <Box
                key={index}
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: color,
                  animation: `bounce 1s ease-in-out ${index * 0.1}s infinite`,
                  '@keyframes bounce': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-8px)' },
                  },
                }}
              />
            ))}
          </Box>

          <Typography
            variant="h2"
            fontWeight="bold"
            mb={2}
            sx={{
              background: 'linear-gradient(135deg, #4285F4 0%, #EA4335 25%, #FBBC04 50%, #34A853 75%, #4285F4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'gradient 4s ease infinite',
              backgroundSize: '300% 300%',
              '@keyframes gradient': {
                '0%': { backgroundPosition: '0% 50%' },
                '50%': { backgroundPosition: '100% 50%' },
                '100%': { backgroundPosition: '0% 50%' },
              },
            }}
          >
            Google Summer of Code 2025
          </Typography>

          <Typography
            variant="h4"
            mb={2}
            sx={{
              background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            with RepoSage
          </Typography>

          <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 800, mx: 'auto', mb: 4 }}>
            Join us in building the future of AI-powered developer tools.
            Work on cutting-edge projects in multi-agent systems, secure AI reasoning,
            and workflow automation.
          </Typography>

          {/* Quick Stats */}
          <Stack direction="row" spacing={3} justifyContent="center" flexWrap="wrap" gap={2} mb={4}>
            <Card
              sx={{
                background: 'rgba(66, 133, 244, 0.15)',
                border: '1px solid rgba(66, 133, 244, 0.3)',
                borderRadius: 2,
                px: 3,
                py: 2,
              }}
            >
              <Typography variant="h4" fontWeight="bold" sx={{ color: '#4285F4' }}>
                15+
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                Project Ideas
              </Typography>
            </Card>
            <Card
              sx={{
                background: 'rgba(234, 67, 53, 0.15)',
                border: '1px solid rgba(234, 67, 53, 0.3)',
                borderRadius: 2,
                px: 3,
                py: 2,
              }}
            >
              <Typography variant="h4" fontWeight="bold" sx={{ color: '#EA4335' }}>
                AI/ML
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                Primary Focus
              </Typography>
            </Card>
            <Card
              sx={{
                background: 'rgba(251, 188, 4, 0.15)',
                border: '1px solid rgba(251, 188, 4, 0.3)',
                borderRadius: 2,
                px: 3,
                py: 2,
              }}
            >
              <Typography variant="h4" fontWeight="bold" sx={{ color: '#FBBC04' }}>
                90-350h
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                Project Sizes
              </Typography>
            </Card>
            <Card
              sx={{
                background: 'rgba(52, 168, 83, 0.15)',
                border: '1px solid rgba(52, 168, 83, 0.3)',
                borderRadius: 2,
                px: 3,
                py: 2,
              }}
            >
              <Typography variant="h4" fontWeight="bold" sx={{ color: '#34A853' }}>
                All Levels
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                Skill Levels
              </Typography>
            </Card>
          </Stack>

          {/* CTA Buttons */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Link href="/ideas" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<SmartToyIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #4285F4, #1a73e8)',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { background: 'linear-gradient(135deg, #1a73e8, #4285F4)' },
                }}
              >
                View Project Ideas
              </Button>
            </Link>
            <Link href="/contributors-guide" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                size="large"
                startIcon={<GroupsIcon />}
                sx={{
                  borderColor: '#34A853',
                  color: '#34A853',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { borderColor: '#2d9249', background: 'rgba(52, 168, 83, 0.1)' },
                }}
              >
                Contributor Guide
              </Button>
            </Link>
          </Stack>
        </Box>

        {/* What is GSoC */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.1), rgba(52, 168, 83, 0.1))',
              border: '1px solid rgba(66, 133, 244, 0.3)',
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 5 }}>
              <Typography variant="h4" fontWeight="bold" mb={3} sx={{ color: 'white' }}>
                What is Google Summer of Code?
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.8, mb: 3 }}>
                Google Summer of Code (GSoC) is a global, online program focused on bringing new contributors
                into open source software development. Contributors work with an open source organization on
                a 12+ week programming project under the guidance of mentors.
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.8 }}>
                RepoSage is applying to be a GSoC 2025 mentoring organization. We're focusing on
                <strong style={{ color: '#8B5CF6' }}> AI/ML and security</strong> projects - two of Google's
                strategic focus areas for 2025. Our projects range from beginner-friendly to advanced,
                covering multi-agent systems, offline AI, workflow automation, and secure AI reasoning.
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Benefits */}
        <Box sx={{ maxWidth: 1100, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            textAlign="center"
            sx={{
              background: 'linear-gradient(135deg, #4285F4, #34A853)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Why Participate in GSoC with RepoSage?
          </Typography>

          <Box display="flex" flexWrap="wrap" gap={3} justifyContent="center">
            {GSOC_BENEFITS.map((benefit) => {
              const BenefitIcon = benefit.icon;
              return (
                <Box key={benefit.title} flex="1" minWidth="300px" maxWidth="350px">
                  <Card
                    sx={{
                      height: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(10px)',
                      border: `1px solid ${benefit.color}30`,
                      borderRadius: 3,
                      transition: 'all 0.3s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 12px 24px ${benefit.color}20`,
                        border: `1px solid ${benefit.color}60`,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 4, textAlign: 'center' }}>
                      <Box
                        sx={{
                          width: 60,
                          height: 60,
                          borderRadius: '50%',
                          background: `${benefit.color}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mx: 'auto',
                          mb: 2,
                        }}
                      >
                        <BenefitIcon sx={{ fontSize: 32, color: benefit.color }} />
                      </Box>
                      <Typography variant="h6" fontWeight="bold" mb={1} sx={{ color: 'white' }}>
                        {benefit.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                        {benefit.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Featured Projects */}
        <Box sx={{ maxWidth: 1100, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={2}
            textAlign="center"
            sx={{
              background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Featured Project Ideas
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)' }} textAlign="center" mb={4}>
            A preview of our most exciting AI projects. View all 15+ ideas on our Ideas page.
          </Typography>

          <Box display="flex" flexWrap="wrap" gap={3} justifyContent="center">
            {PROJECT_HIGHLIGHTS.map((project) => {
              const ProjectIcon = project.icon;
              return (
                <Box key={project.id} flex="1" minWidth="320px" maxWidth="360px">
                  <Card
                    sx={{
                      height: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(10px)',
                      border: `1px solid ${project.color}30`,
                      borderRadius: 3,
                      transition: 'all 0.3s',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 12px 24px ${project.color}20`,
                        border: `1px solid ${project.color}60`,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                        <Box
                          sx={{
                            p: 1,
                            borderRadius: 2,
                            background: `${project.color}20`,
                          }}
                        >
                          <ProjectIcon sx={{ fontSize: 28, color: project.color }} />
                        </Box>
                        <Chip
                          label={project.size}
                          size="small"
                          sx={{
                            background: `${project.color}20`,
                            color: project.color,
                            fontWeight: 'bold',
                          }}
                        />
                      </Stack>
                      <Typography variant="h6" fontWeight="bold" mb={1} sx={{ color: 'white' }}>
                        {project.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                        {project.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              );
            })}
          </Box>

          <Box textAlign="center" mt={4}>
            <Link href="/ideas" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<RocketLaunchIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                  px: 4,
                  '&:hover': { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
                }}
              >
                View All Project Ideas
              </Button>
            </Link>
          </Box>
        </Box>

        {/* Timeline */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            textAlign="center"
            sx={{
              background: 'linear-gradient(135deg, #FFD60A, #FFA500)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <CalendarMonthIcon sx={{ color: '#FFD60A' }} />
            GSoC 2025 Timeline
          </Typography>

          <Box sx={{ position: 'relative' }}>
            {/* Timeline line */}
            <Box
              sx={{
                position: 'absolute',
                left: { xs: 20, md: '50%' },
                transform: { md: 'translateX(-50%)' },
                top: 0,
                bottom: 0,
                width: 3,
                background: 'linear-gradient(180deg, #4285F4, #EA4335, #FBBC04, #34A853)',
                borderRadius: 2,
              }}
            />

            {GSOC_TIMELINE.map((item, index) => (
              <Box
                key={item.phase}
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'row', md: index % 2 === 0 ? 'row' : 'row-reverse' },
                  mb: 4,
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                    display: { xs: 'none', md: 'block' },
                  }}
                />
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: ['#4285F4', '#EA4335', '#FBBC04', '#34A853', '#8B5CF6', '#EC4899'][index % 6],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    zIndex: 1,
                    flexShrink: 0,
                    mx: { xs: 0, md: 2 },
                    mr: { xs: 2, md: 2 },
                  }}
                >
                  <TimelineIcon sx={{ fontSize: 20, color: 'white' }} />
                </Box>
                <Box flex={1}>
                  <Card
                    sx={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: 2,
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle2" sx={{ color: '#FFD60A', mb: 0.5 }}>
                        {item.date}
                      </Typography>
                      <Typography variant="h6" fontWeight="bold" mb={1} sx={{ color: 'white' }}>
                        {item.phase}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                        {item.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* How to Apply */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            textAlign="center"
            sx={{
              background: 'linear-gradient(135deg, #06D6A0, #04AA7D)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            How to Apply
          </Typography>

          <Card
            sx={{
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(6, 214, 160, 0.3)',
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <List>
                {[
                  { step: 1, title: 'Explore our project ideas', description: 'Browse the Ideas page and find a project that excites you.' },
                  { step: 2, title: 'Set up your development environment', description: 'Follow our Contributor Guide to get started.' },
                  { step: 3, title: 'Make a contribution', description: 'Submit at least one PR to demonstrate your skills.' },
                  { step: 4, title: 'Engage with mentors', description: 'Discuss your chosen project and get feedback.' },
                  { step: 5, title: 'Write your proposal', description: 'Draft a detailed proposal using our template.' },
                  { step: 6, title: 'Submit before deadline', description: 'Submit your proposal on the GSoC website.' },
                ].map((item) => (
                  <ListItem key={item.step} sx={{ py: 2 }}>
                    <ListItemIcon>
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          background: 'linear-gradient(135deg, #06D6A0, #04AA7D)',
                        }}
                      >
                        <Typography variant="body2" fontWeight="bold">
                          {item.step}
                        </Typography>
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={item.title}
                      secondary={item.description}
                      primaryTypographyProps={{ fontWeight: 'bold', color: 'white' }}
                      secondaryTypographyProps={{ color: 'text.secondary' }}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>

        {/* Final CTA */}
        <Box
          sx={{
            maxWidth: 900,
            mx: 'auto',
            p: 6,
            background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.2), rgba(52, 168, 83, 0.2))',
            borderRadius: 4,
            border: '2px solid rgba(66, 133, 244, 0.3)',
            textAlign: 'center',
          }}
        >
          <Typography variant="h4" fontWeight="bold" mb={2} sx={{ color: 'white' }}>
            Ready to Join GSoC 2025?
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 600, mx: 'auto', mb: 4 }}>
            Start your journey today by exploring our project ideas and setting up your development environment.
            The earlier you start, the better your chances of acceptance!
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Link href="/ideas" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<SmartToyIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #4285F4, #1a73e8)',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { background: 'linear-gradient(135deg, #1a73e8, #4285F4)' },
                }}
              >
                Explore Project Ideas
              </Button>
            </Link>
            <Link href="/contributors-guide" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                size="large"
                startIcon={<SchoolIcon />}
                sx={{
                  borderColor: '#34A853',
                  color: 'white',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { borderColor: '#2d9249', background: 'rgba(52, 168, 83, 0.1)' },
                }}
              >
                Read Contributor Guide
              </Button>
            </Link>
          </Stack>
        </Box>
      </Box>
    </>
  );
}
