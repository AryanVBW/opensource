'use client';

import { useState } from 'react';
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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert,
  AlertTitle,
} from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CodeIcon from '@mui/icons-material/Code';
import GroupsIcon from '@mui/icons-material/Groups';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import SchoolIcon from '@mui/icons-material/School';
import AssignmentIcon from '@mui/icons-material/Assignment';
import BuildIcon from '@mui/icons-material/Build';
import ChatIcon from '@mui/icons-material/Chat';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TimelineIcon from '@mui/icons-material/Timeline';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import DescriptionIcon from '@mui/icons-material/Description';
import EmailIcon from '@mui/icons-material/Email';
import ForumIcon from '@mui/icons-material/Forum';
import ArticleIcon from '@mui/icons-material/Article';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import WarningIcon from '@mui/icons-material/Warning';
import StarIcon from '@mui/icons-material/Star';
import SmartToyIcon from '@mui/icons-material/SmartToy';

// Dynamic import for background effects
const PixelBlast = dynamic(() => import('@/components/PixelBlast'), {
  ssr: false,
  loading: () => null,
});

const GETTING_STARTED_STEPS = [
  {
    label: 'Explore the Project',
    description: 'Familiarize yourself with RepoSage by reading the documentation, exploring the codebase, and understanding our mission to build AI-powered tools for open source.',
    icon: SchoolIcon,
    details: [
      'Read through the project documentation at /docs',
      'Explore the source code on GitHub',
      'Run the project locally to understand how it works',
      'Join our community channels to introduce yourself',
    ],
  },
  {
    label: 'Set Up Development Environment',
    description: 'Configure your local development environment with all the necessary tools and dependencies.',
    icon: BuildIcon,
    details: [
      'Fork the repository to your GitHub account',
      'Clone your fork locally',
      'Install Node.js 18+ and npm/yarn',
      'Copy .env.example to .env.local and configure',
      'Run npm install and npm run dev',
    ],
  },
  {
    label: 'Find a Good First Issue',
    description: 'Start with beginner-friendly issues labeled "good first issue" to learn our codebase and development workflow.',
    icon: AssignmentIcon,
    details: [
      'Browse issues labeled "good first issue" on GitHub',
      'Ask questions in the issue comments if unclear',
      'Claim the issue by commenting that you want to work on it',
      'Wait for maintainer confirmation before starting',
    ],
  },
  {
    label: 'Make Your First Contribution',
    description: 'Submit your first pull request following our contribution guidelines.',
    icon: CodeIcon,
    details: [
      'Create a new branch for your changes',
      'Write clean, well-documented code',
      'Add tests for new functionality',
      'Submit a PR with a clear description',
      'Respond to review feedback promptly',
    ],
  },
  {
    label: 'Engage with the Community',
    description: 'Build relationships with mentors and other contributors by actively participating in discussions.',
    icon: GroupsIcon,
    details: [
      'Participate in code reviews',
      'Help other contributors with their questions',
      'Share your progress and learnings',
      'Attend community meetings if available',
    ],
  },
  {
    label: 'Prepare Your GSoC Proposal',
    description: 'Draft a compelling proposal that demonstrates your understanding of the project and your implementation plan.',
    icon: DescriptionIcon,
    details: [
      'Select a project idea from our ideas page',
      'Research the topic thoroughly',
      'Create a detailed timeline with milestones',
      'Get feedback from mentors on your draft',
      'Submit before the deadline',
    ],
  },
];

const FAQ_ITEMS = [
  {
    question: 'What programming languages are used in the project?',
    answer: 'RepoSage primarily uses TypeScript for both frontend (Next.js, React) and backend development. Python is used for ML/AI components and data processing scripts. Familiarity with JavaScript/TypeScript is essential, while Python knowledge is helpful for AI-related projects.',
  },
  {
    question: 'Do I need prior AI/ML experience?',
    answer: 'It depends on the project! We have projects for all skill levels. Some projects like "AI-Powered Contributor-Issue Matching" are beginner-friendly and teach AI concepts along the way. Advanced projects like "Multi-Agent AI Orchestration" require prior ML experience. Check the difficulty level on each project.',
  },
  {
    question: 'How many hours per week should I commit during GSoC?',
    answer: 'GSoC expects contributors to commit approximately 175-350 hours over the program duration. For a medium project (~175 hours), this means roughly 15-20 hours per week. For large projects (~350 hours), expect 30-35 hours per week. Make sure this fits your schedule.',
  },
  {
    question: 'Can I propose my own project idea?',
    answer: 'Absolutely! We welcome original ideas that align with our mission. If you have a unique project idea, discuss it with mentors early in the application process. Make sure it fits the project scope (90-350 hours) and contributes meaningfully to the ecosystem.',
  },
  {
    question: 'How should I communicate with mentors?',
    answer: 'Primary communication happens through GitHub issues and pull request discussions. For quick questions, join our Discord/Slack community. Email mentors for sensitive or detailed discussions. Always be respectful of timezone differences and response times.',
  },
  {
    question: 'What makes a strong GSoC proposal?',
    answer: 'A strong proposal includes: clear understanding of the problem, detailed technical approach, realistic timeline with milestones, evidence of prior contributions to the project, awareness of potential challenges, and backup plans. Show that you\'ve done your homework!',
  },
  {
    question: 'When should I start preparing for GSoC?',
    answer: 'Start 2-3 months before the application period opens. This gives you time to understand the project, make contributions, build relationships with mentors, and refine your proposal. Early contributors have a significant advantage.',
  },
  {
    question: 'What if I get stuck during the project?',
    answer: 'Getting stuck is normal! Communicate early with your mentor, document what you\'ve tried, and ask specific questions. Break down problems into smaller parts. The community is here to help - don\'t struggle in silence.',
  },
];

const PROPOSAL_SECTIONS = [
  {
    title: 'Personal Information',
    items: [
      'Full name and contact details',
      'University/Institution and program',
      'GitHub profile and portfolio links',
      'Timezone and availability during GSoC',
    ],
  },
  {
    title: 'Project Understanding',
    items: [
      'What problem does this project solve?',
      'Who will benefit from this implementation?',
      'How does it fit into the larger ecosystem?',
      'What alternatives have you considered?',
    ],
  },
  {
    title: 'Technical Approach',
    items: [
      'Detailed implementation plan with architecture diagrams',
      'Technologies and libraries you\'ll use',
      'How you\'ll handle edge cases and errors',
      'Testing strategy and quality assurance',
    ],
  },
  {
    title: 'Timeline & Milestones',
    items: [
      'Week-by-week breakdown of tasks',
      'Specific, measurable deliverables for each phase',
      'Buffer time for unexpected challenges',
      'Evaluation checkpoints aligned with GSoC schedule',
    ],
  },
  {
    title: 'About You',
    items: [
      'Relevant experience and past projects',
      'Why you\'re interested in this specific project',
      'Your contributions to the project (if any)',
      'Other commitments during GSoC period',
    ],
  },
];

export default function ContributorsGuidePage() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <>
      {/* Animated Background */}
      <PixelBlast
        color="#06D6A0"
        pixelSize={4}
        patternDensity={0.8}
        rippleSpeed={0.5}
        edgeFade={0.3}
        enableRipples={true}
        rippleIntensityScale={2.0}
        rippleThickness={0.15}
      />

      <Box sx={{ position: 'relative', zIndex: 1, minHeight: '100vh', py: 6, px: 3 }}>
        {/* Header Section */}
        <Box mb={6} textAlign="center">
          <Box display="flex" justifyContent="center" mb={3}>
            <Box
              sx={{
                p: 2,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #06D6A0, #04AA7D)',
                boxShadow: '0 8px 32px rgba(6, 214, 160, 0.4)',
              }}
            >
              <GroupsIcon sx={{ fontSize: 48, color: 'white' }} />
            </Box>
          </Box>
          <Typography
            variant="h2"
            fontWeight="bold"
            mb={2}
            sx={{
              background: 'linear-gradient(135deg, #06D6A0 0%, #04AA7D 50%, #3B82F6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'gradient 3s ease infinite',
              backgroundSize: '200% 200%',
            }}
          >
            Contributor Guide
          </Typography>
          <Typography variant="h5" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 800, mx: 'auto', mb: 4 }}>
            Everything you need to know to contribute to RepoSage and apply for GSoC 2025.
            From setting up your environment to submitting a winning proposal.
          </Typography>

          {/* Quick Links */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Link href="/ideas" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                startIcon={<SmartToyIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                  px: 3,
                  '&:hover': { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
                }}
              >
                Browse Project Ideas
              </Button>
            </Link>
            <Link href="https://github.com/AryanVBW/RepoSage" target="_blank" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                startIcon={<GitHubIcon />}
                sx={{
                  borderColor: '#06D6A0',
                  color: '#06D6A0',
                  px: 3,
                  '&:hover': { borderColor: '#04AA7D', background: 'rgba(6, 214, 160, 0.1)' },
                }}
              >
                View Repository
              </Button>
            </Link>
          </Stack>
        </Box>

        {/* Important Notice */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 6 }}>
          <Alert
            severity="info"
            icon={<TipsAndUpdatesIcon />}
            sx={{
              background: 'rgba(59, 130, 246, 0.15)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              '& .MuiAlert-icon': { color: '#3B82F6' },
            }}
          >
            <AlertTitle sx={{ fontWeight: 'bold' }}>GSoC 2025 Application Tips</AlertTitle>
            Start contributing early! Organizations prefer applicants who have already demonstrated
            their ability to work with the codebase. Make at least 2-3 meaningful contributions before
            the application period opens.
          </Alert>
        </Box>

        {/* Getting Started Steps */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            sx={{
              background: 'linear-gradient(135deg, #06D6A0, #04AA7D)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <RocketLaunchIcon sx={{ color: '#06D6A0' }} />
            Getting Started
          </Typography>

          <Stepper activeStep={activeStep} orientation="vertical">
            {GETTING_STARTED_STEPS.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <Step key={step.label} expanded>
                  <StepLabel
                    StepIconComponent={() => (
                      <Box
                        onClick={() => setActiveStep(index)}
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: index <= activeStep
                            ? 'linear-gradient(135deg, #06D6A0, #04AA7D)'
                            : 'rgba(255, 255, 255, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.3s',
                          '&:hover': {
                            transform: 'scale(1.1)',
                            boxShadow: '0 4px 12px rgba(6, 214, 160, 0.3)',
                          },
                        }}
                      >
                        <StepIcon sx={{ fontSize: 20, color: 'white' }} />
                      </Box>
                    )}
                  >
                    <Typography variant="h6" fontWeight="bold" sx={{ color: 'white', cursor: 'pointer' }} onClick={() => setActiveStep(index)}>
                      {step.label}
                    </Typography>
                  </StepLabel>
                  <StepContent>
                    <Card
                      sx={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(6, 214, 160, 0.2)',
                        borderRadius: 2,
                        mb: 2,
                      }}
                    >
                      <CardContent>
                        <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 2 }}>
                          {step.description}
                        </Typography>
                        <List dense>
                          {step.details.map((detail, idx) => (
                            <ListItem key={idx} sx={{ py: 0.5 }}>
                              <ListItemIcon sx={{ minWidth: 32 }}>
                                <CheckCircleIcon sx={{ fontSize: 18, color: '#06D6A0' }} />
                              </ListItemIcon>
                              <ListItemText
                                primary={detail}
                                primaryTypographyProps={{ variant: 'body2', sx: { color: 'rgba(255, 255, 255, 0.8)' } }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </CardContent>
                    </Card>
                    <Stack direction="row" spacing={2}>
                      <Button
                        disabled={index === 0}
                        onClick={() => setActiveStep(index - 1)}
                        sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                      >
                        Back
                      </Button>
                      <Button
                        variant="contained"
                        onClick={() => setActiveStep(index + 1)}
                        disabled={index === GETTING_STARTED_STEPS.length - 1}
                        sx={{
                          background: 'linear-gradient(135deg, #06D6A0, #04AA7D)',
                          '&:hover': { background: 'linear-gradient(135deg, #04AA7D, #06D6A0)' },
                        }}
                      >
                        {index === GETTING_STARTED_STEPS.length - 1 ? 'Done' : 'Continue'}
                      </Button>
                    </Stack>
                  </StepContent>
                </Step>
              );
            })}
          </Stepper>
        </Box>

        {/* Development Setup */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            sx={{
              background: 'linear-gradient(135deg, #FFD60A, #FFA500)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <BuildIcon sx={{ color: '#FFD60A' }} />
            Development Setup
          </Typography>

          <Card
            sx={{
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 214, 10, 0.2)',
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 4 }}>
              {/* Prerequisites */}
              <Typography variant="h6" fontWeight="bold" mb={2} sx={{ color: '#FFD60A' }}>
                Prerequisites
              </Typography>
              <Stack direction="row" spacing={1} mb={4} flexWrap="wrap" gap={1}>
                {['Node.js 18+', 'npm/yarn', 'Git', 'GitHub Account', 'VS Code (recommended)'].map((prereq) => (
                  <Chip
                    key={prereq}
                    label={prereq}
                    sx={{
                      background: 'rgba(255, 214, 10, 0.15)',
                      color: 'rgba(255, 255, 255, 0.9)',
                      border: '1px solid rgba(255, 214, 10, 0.3)',
                    }}
                  />
                ))}
              </Stack>

              {/* Setup Commands */}
              <Typography variant="h6" fontWeight="bold" mb={2} sx={{ color: '#FFD60A' }}>
                Quick Setup
              </Typography>
              <Box
                sx={{
                  background: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: 2,
                  p: 3,
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  overflow: 'auto',
                }}
              >
                <Box sx={{ color: '#06D6A0' }}># Clone the repository</Box>
                <Box sx={{ color: 'white', mb: 2 }}>git clone https://github.com/AryanVBW/RepoSage.git</Box>

                <Box sx={{ color: '#06D6A0' }}># Navigate to project</Box>
                <Box sx={{ color: 'white', mb: 2 }}>cd RepoSage</Box>

                <Box sx={{ color: '#06D6A0' }}># Install dependencies</Box>
                <Box sx={{ color: 'white', mb: 2 }}>npm install</Box>

                <Box sx={{ color: '#06D6A0' }}># Copy environment file</Box>
                <Box sx={{ color: 'white', mb: 2 }}>cp .env.example .env.local</Box>

                <Box sx={{ color: '#06D6A0' }}># Start development server</Box>
                <Box sx={{ color: 'white' }}>npm run dev</Box>
              </Box>

              <Alert
                severity="warning"
                icon={<WarningIcon />}
                sx={{
                  mt: 3,
                  background: 'rgba(255, 165, 0, 0.15)',
                  border: '1px solid rgba(255, 165, 0, 0.3)',
                  '& .MuiAlert-icon': { color: '#FFA500' },
                }}
              >
                Don't forget to configure your environment variables in <code>.env.local</code>.
                You'll need GitHub token and Supabase credentials. See the README for details.
              </Alert>
            </CardContent>
          </Card>
        </Box>

        {/* Proposal Writing Guide */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            sx={{
              background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <ArticleIcon sx={{ color: '#8B5CF6' }} />
            Writing a Winning Proposal
          </Typography>

          <Box display="flex" flexWrap="wrap" gap={3}>
            {PROPOSAL_SECTIONS.map((section, index) => (
              <Box key={section.title} flex="1" minWidth="280px" maxWidth="420px">
                <Card
                  sx={{
                    height: '100%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                    borderRadius: 2,
                    transition: 'all 0.3s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(139, 92, 246, 0.2)',
                    },
                  }}
                >
                  <CardContent>
                    <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Typography variant="body2" fontWeight="bold" sx={{ color: 'white' }}>
                          {index + 1}
                        </Typography>
                      </Box>
                      <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                        {section.title}
                      </Typography>
                    </Stack>
                    <List dense>
                      {section.items.map((item, idx) => (
                        <ListItem key={idx} sx={{ py: 0.25 }}>
                          <ListItemIcon sx={{ minWidth: 28 }}>
                            <CheckCircleIcon sx={{ fontSize: 16, color: '#8B5CF6' }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={item}
                            primaryTypographyProps={{ variant: 'body2', sx: { color: 'rgba(255, 255, 255, 0.8)' } }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Box>

          {/* Proposal Tips */}
          <Box
            sx={{
              mt: 4,
              p: 4,
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(99, 102, 241, 0.1))',
              borderRadius: 3,
              border: '1px solid rgba(139, 92, 246, 0.3)',
            }}
          >
            <Typography variant="h6" fontWeight="bold" mb={3} sx={{ color: '#8B5CF6', display: 'flex', alignItems: 'center', gap: 1 }}>
              <StarIcon /> Pro Tips for Your Proposal
            </Typography>
            <Stack spacing={2}>
              {[
                'Start early and iterate - get feedback from mentors on multiple drafts',
                'Be specific about deliverables - vague goals are red flags',
                'Show your prior contributions to demonstrate capability',
                'Include a realistic timeline with buffer for unexpected issues',
                'Explain WHY you chose this project - show genuine interest',
                'Discuss potential challenges and how you\'ll handle them',
                'Keep it concise but comprehensive - quality over quantity',
              ].map((tip, index) => (
                <Stack key={index} direction="row" spacing={2} alignItems="flex-start">
                  <LightbulbIcon sx={{ fontSize: 20, color: '#FFD60A', mt: 0.3 }} />
                  <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                    {tip}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Box>

        {/* FAQ Section */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            sx={{
              background: 'linear-gradient(135deg, #EC4899, #EF4444)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <ChatIcon sx={{ color: '#EC4899' }} />
            Frequently Asked Questions
          </Typography>

          {FAQ_ITEMS.map((faq, index) => (
            <Accordion
              key={index}
              sx={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(236, 72, 153, 0.2)',
                borderRadius: '8px !important',
                mb: 2,
                '&:before': { display: 'none' },
                '&.Mui-expanded': {
                  border: '1px solid rgba(236, 72, 153, 0.4)',
                  boxShadow: '0 8px 24px rgba(236, 72, 153, 0.15)',
                },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: '#EC4899' }} />}
                sx={{ '&:hover': { background: 'rgba(236, 72, 153, 0.05)' } }}
              >
                <Typography fontWeight="600" sx={{ color: 'white' }}>
                  {faq.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.7 }}>
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>

        {/* Communication Channels */}
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 8 }}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            sx={{
              background: 'linear-gradient(135deg, #3B82F6, #06B6D4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <ForumIcon sx={{ color: '#3B82F6' }} />
            Communication Channels
          </Typography>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            {[
              {
                icon: GitHubIcon,
                title: 'GitHub Issues',
                description: 'Primary channel for bug reports, feature requests, and technical discussions.',
                link: 'https://github.com/AryanVBW/RepoSage/issues',
                color: '#6e5494',
              },
              {
                icon: ForumIcon,
                title: 'Discord Community',
                description: 'Real-time chat with mentors and other contributors. Great for quick questions.',
                link: '#',
                color: '#5865F2',
              },
              {
                icon: EmailIcon,
                title: 'Email',
                description: 'For private or sensitive communications with the maintainers.',
                link: 'mailto:contact@reposage.dev',
                color: '#EA4335',
              },
            ].map((channel) => {
              const ChannelIcon = channel.icon;
              return (
                <Box key={channel.title} flex="1">
                  <Link href={channel.link} target="_blank" style={{ textDecoration: 'none' }}>
                    <Card
                      sx={{
                        height: '100%',
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${channel.color}40`,
                        borderRadius: 2,
                        transition: 'all 0.3s',
                        cursor: 'pointer',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: `0 12px 24px ${channel.color}30`,
                          border: `1px solid ${channel.color}`,
                        },
                      }}
                    >
                      <CardContent sx={{ textAlign: 'center', p: 4 }}>
                        <Box
                          sx={{
                            width: 60,
                            height: 60,
                            borderRadius: '50%',
                            background: `${channel.color}20`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mx: 'auto',
                            mb: 2,
                          }}
                        >
                          <ChannelIcon sx={{ fontSize: 32, color: channel.color }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold" mb={1} sx={{ color: 'white' }}>
                          {channel.title}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                          {channel.description}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Link>
                </Box>
              );
            })}
          </Stack>
        </Box>

        {/* CTA Section */}
        <Box
          sx={{
            maxWidth: 900,
            mx: 'auto',
            p: 6,
            background: 'linear-gradient(135deg, rgba(6, 214, 160, 0.2), rgba(4, 170, 125, 0.2))',
            borderRadius: 4,
            border: '2px solid rgba(6, 214, 160, 0.3)',
            textAlign: 'center',
          }}
        >
          <Typography variant="h4" fontWeight="bold" mb={2} sx={{ color: 'white' }}>
            Ready to Start Contributing?
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 600, mx: 'auto', mb: 4 }}>
            Check out our project ideas, find something that excites you, and start your GSoC journey today!
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Link href="/ideas" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<SmartToyIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
                }}
              >
                Explore Project Ideas
              </Button>
            </Link>
            <Link href="https://github.com/AryanVBW/RepoSage/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22" target="_blank" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                size="large"
                startIcon={<AssignmentIcon />}
                sx={{
                  borderColor: '#06D6A0',
                  color: 'white',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { borderColor: '#04AA7D', background: 'rgba(6, 214, 160, 0.1)' },
                }}
              >
                Find Good First Issues
              </Button>
            </Link>
          </Stack>
        </Box>
      </Box>
    </>
  );
}
