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
  Tabs,
  Tab,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  IconButton,
} from '@mui/material';
import FolderIcon from '@mui/icons-material/Folder';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import CodeIcon from '@mui/icons-material/Code';
import GitHubIcon from '@mui/icons-material/GitHub';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import StorageIcon from '@mui/icons-material/Storage';
import WebIcon from '@mui/icons-material/Web';
import ApiIcon from '@mui/icons-material/Api';
import SecurityIcon from '@mui/icons-material/Security';
import DataObjectIcon from '@mui/icons-material/DataObject';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import TerminalIcon from '@mui/icons-material/Terminal';
import DescriptionIcon from '@mui/icons-material/Description';
import SettingsIcon from '@mui/icons-material/Settings';
import CloudIcon from '@mui/icons-material/Cloud';
import PsychologyIcon from '@mui/icons-material/Psychology';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import LayersIcon from '@mui/icons-material/Layers';

// Dynamic import for background effects
const PixelBlast = dynamic(() => import('@/components/PixelBlast'), {
  ssr: false,
  loading: () => null,
});

interface FileNode {
  name: string;
  type: 'file' | 'folder';
  description?: string;
  children?: FileNode[];
  icon?: typeof FolderIcon;
  highlight?: boolean;
}

const PROJECT_STRUCTURE: FileNode[] = [
  {
    name: 'src/',
    type: 'folder',
    description: 'Main source code directory',
    icon: CodeIcon,
    children: [
      {
        name: 'app/',
        type: 'folder',
        description: 'Next.js App Router pages and API routes',
        icon: WebIcon,
        highlight: true,
        children: [
          { name: '(home)/', type: 'folder', description: 'Landing page with route group' },
          { name: 'ideas/', type: 'folder', description: 'GSoC project ideas page', highlight: true },
          { name: 'contributors-guide/', type: 'folder', description: 'Contributor documentation' },
          { name: 'gsoc/', type: 'folder', description: 'GSoC overview page' },
          { name: 'projects/', type: 'folder', description: 'Project source code explorer' },
          { name: 'docs/', type: 'folder', description: 'Fumadocs documentation pages' },
          { name: 'contributors/', type: 'folder', description: 'Contributor rankings and profiles' },
          { name: 'admin/', type: 'folder', description: 'Admin dashboard (role-protected)' },
          { name: 'mentor/', type: 'folder', description: 'Mentor PR review interface' },
          { name: 'api/', type: 'folder', description: 'API routes', icon: ApiIcon },
          { name: 'auth/', type: 'folder', description: 'Authentication pages' },
        ],
      },
      {
        name: 'components/',
        type: 'folder',
        description: 'Reusable React components',
        icon: LayersIcon,
        children: [
          { name: 'PixelBlast.tsx', type: 'file', description: 'Animated pixel background effect' },
          { name: 'LaserFlow.tsx', type: 'file', description: 'Laser beam visual effects' },
          { name: 'GitHubGlobe.tsx', type: 'file', description: 'Interactive 3D globe' },
          { name: 'LogoCarousel.tsx', type: 'file', description: 'Logo scrolling component' },
          { name: 'ui/', type: 'folder', description: 'UI primitives and animations' },
        ],
      },
      {
        name: 'lib/',
        type: 'folder',
        description: 'Core utilities and configurations',
        icon: SettingsIcon,
        children: [
          { name: 'supabase.ts', type: 'file', description: 'Supabase server client' },
          { name: 'supabaseClient.ts', type: 'file', description: 'Supabase browser client' },
          { name: 'github-api.ts', type: 'file', description: 'GitHub API wrapper' },
          { name: 'database.types.ts', type: 'file', description: 'Generated Supabase types' },
          { name: 'tracked-repositories.ts', type: 'file', description: 'Tracked GitHub repos list' },
        ],
      },
    ],
  },
  {
    name: 'backend/',
    type: 'folder',
    description: 'Express API server (TypeScript)',
    icon: StorageIcon,
    children: [
      { name: 'src/', type: 'folder', description: 'Backend source code' },
      { name: 'package.json', type: 'file', description: 'Backend dependencies' },
    ],
  },
  {
    name: 'scripts/',
    type: 'folder',
    description: 'Data sync and utility scripts',
    icon: TerminalIcon,
    children: [
      { name: 'sync-issues.js', type: 'file', description: 'Sync GitHub issues to Supabase' },
      { name: 'sync-contributors.js', type: 'file', description: 'Sync contributors with rankings' },
      { name: '*.sql', type: 'file', description: 'SQL migration files' },
    ],
  },
  {
    name: 'content/',
    type: 'folder',
    description: 'MDX documentation content',
    icon: DescriptionIcon,
    children: [
      { name: 'docs/', type: 'folder', description: 'Fumadocs MDX files' },
    ],
  },
  {
    name: 'docs/',
    type: 'folder',
    description: 'Project documentation',
    icon: DescriptionIcon,
  },
  {
    name: 'public/',
    type: 'folder',
    description: 'Static assets',
    icon: FolderIcon,
  },
];

const ARCHITECTURE_LAYERS = [
  {
    name: 'Presentation Layer',
    description: 'Next.js App Router with React 19, MUI components, and Tailwind CSS',
    color: '#3B82F6',
    icon: WebIcon,
    technologies: ['Next.js 15', 'React 19', 'MUI v7', 'Tailwind CSS v4', 'Three.js'],
  },
  {
    name: 'API Layer',
    description: 'Next.js API routes and Express backend for data operations',
    color: '#8B5CF6',
    icon: ApiIcon,
    technologies: ['Next.js API Routes', 'Express.js', 'TypeScript', 'REST API'],
  },
  {
    name: 'Business Logic',
    description: 'Core utilities, GitHub API integration, and data transformations',
    color: '#06D6A0',
    icon: DataObjectIcon,
    technologies: ['GitHub API', 'Data Sync Scripts', 'Caching Layer', 'Type Safety'],
  },
  {
    name: 'Data Layer',
    description: 'Supabase PostgreSQL database with Row Level Security',
    color: '#FFD60A',
    icon: StorageIcon,
    technologies: ['Supabase', 'PostgreSQL', 'Row Level Security', 'Real-time Subscriptions'],
  },
  {
    name: 'Authentication',
    description: 'Supabase Auth with GitHub OAuth and role-based access',
    color: '#EF4444',
    icon: SecurityIcon,
    technologies: ['Supabase Auth', 'GitHub OAuth', 'JWT Tokens', 'Role-based Access'],
  },
  {
    name: 'AI/ML Layer (Planned)',
    description: 'AI-powered features including multi-agent systems and secure reasoning',
    color: '#EC4899',
    icon: PsychologyIcon,
    technologies: ['LangChain', 'OpenAI API', 'Vector DB', 'SLM/LLM Hybrid'],
  },
];

const AI_COMPONENTS = [
  {
    name: 'Multi-Agent Orchestration',
    description: 'System for coordinating multiple AI agents to work on complex tasks collaboratively',
    status: 'gsoc-project',
    color: '#8B5CF6',
    path: 'src/lib/ai/agents/',
  },
  {
    name: 'Offline AI Layer (SLM + LLM)',
    description: 'Hybrid system routing between local SLM and cloud LLM for privacy-preserving AI',
    status: 'gsoc-project',
    color: '#06D6A0',
    path: 'src/lib/ai/inference/',
  },
  {
    name: 'Workflow Automation Engine',
    description: 'Visual workflow builder for creating AI-powered automation pipelines',
    status: 'gsoc-project',
    color: '#3B82F6',
    path: 'src/lib/ai/workflows/',
  },
  {
    name: 'Secure Reasoning Pipeline',
    description: 'Guardrails, prompt injection detection, and compliance logging',
    status: 'gsoc-project',
    color: '#EF4444',
    path: 'src/lib/ai/security/',
  },
  {
    name: 'RAG System',
    description: 'Context-aware retrieval-augmented generation with hybrid search',
    status: 'gsoc-project',
    color: '#FFD60A',
    path: 'src/lib/ai/rag/',
  },
  {
    name: 'AI Memory System',
    description: 'Long-term memory and knowledge graph for persistent AI context',
    status: 'gsoc-project',
    color: '#EC4899',
    path: 'src/lib/ai/memory/',
  },
];

function FileTree({ nodes, level = 0 }: { nodes: FileNode[]; level?: number }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <List dense sx={{ pl: level * 2 }}>
      {nodes.map((node) => {
        const Icon = node.icon || (node.type === 'folder' ? (expanded[node.name] ? FolderOpenIcon : FolderIcon) : InsertDriveFileIcon);
        const isExpanded = expanded[node.name];

        return (
          <Box key={node.name}>
            <ListItem
              sx={{
                py: 0.5,
                cursor: node.type === 'folder' ? 'pointer' : 'default',
                borderRadius: 1,
                background: node.highlight ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                border: node.highlight ? '1px solid rgba(139, 92, 246, 0.3)' : 'none',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.05)',
                },
              }}
              onClick={() => node.type === 'folder' && node.children && toggle(node.name)}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Icon
                  sx={{
                    fontSize: 20,
                    color: node.type === 'folder' ? '#FFD60A' : '#8B5CF6',
                  }}
                />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: 'monospace',
                        color: node.highlight ? '#8B5CF6' : 'white',
                        fontWeight: node.highlight ? 'bold' : 'normal',
                      }}
                    >
                      {node.name}
                    </Typography>
                    {node.highlight && (
                      <Chip
                        label="GSoC"
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '0.65rem',
                          background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                          color: 'white',
                        }}
                      />
                    )}
                  </Stack>
                }
                secondary={node.description}
                secondaryTypographyProps={{
                  variant: 'caption',
                  color: 'text.secondary',
                }}
              />
              {node.type === 'folder' && node.children && (
                <IconButton size="small">
                  {isExpanded ? (
                    <ExpandLessIcon sx={{ fontSize: 18, color: 'rgba(255, 255, 255, 0.5)' }} />
                  ) : (
                    <ExpandMoreIcon sx={{ fontSize: 18, color: 'rgba(255, 255, 255, 0.5)' }} />
                  )}
                </IconButton>
              )}
            </ListItem>
            {node.children && (
              <Collapse in={isExpanded}>
                <FileTree nodes={node.children} level={level + 1} />
              </Collapse>
            )}
          </Box>
        );
      })}
    </List>
  );
}

export default function ProjectsPage() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <>
      {/* Animated Background */}
      <PixelBlast
        color="#3B82F6"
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
          <Box display="flex" justifyContent="center" mb={3}>
            <Box
              sx={{
                p: 2,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
                boxShadow: '0 8px 32px rgba(59, 130, 246, 0.4)',
              }}
            >
              <AccountTreeIcon sx={{ fontSize: 48, color: 'white' }} />
            </Box>
          </Box>
          <Typography
            variant="h2"
            fontWeight="bold"
            mb={2}
            sx={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Project Architecture
          </Typography>
          <Typography variant="h5" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 800, mx: 'auto', mb: 4 }}>
            Explore the RepoSage codebase structure, understand the architecture,
            and find where to contribute for GSoC 2025.
          </Typography>

          <Stack direction="row" spacing={2} justifyContent="center">
            <Link href="https://github.com/AryanVBW/RepoSage" target="_blank" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                startIcon={<GitHubIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
                  '&:hover': { background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)' },
                }}
              >
                View on GitHub
              </Button>
            </Link>
            <Link href="/ideas" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                startIcon={<SmartToyIcon />}
                sx={{
                  borderColor: '#8B5CF6',
                  color: '#8B5CF6',
                  '&:hover': { borderColor: '#6366F1', background: 'rgba(139, 92, 246, 0.1)' },
                }}
              >
                GSoC Project Ideas
              </Button>
            </Link>
          </Stack>
        </Box>

        {/* Tabs */}
        <Box sx={{ maxWidth: 1100, mx: 'auto', mb: 4 }}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            centered
            sx={{
              '& .MuiTab-root': {
                color: 'rgba(255, 255, 255, 0.7)',
                '&.Mui-selected': { color: '#3B82F6' },
              },
              '& .MuiTabs-indicator': { background: '#3B82F6' },
            }}
          >
            <Tab label="File Structure" icon={<FolderIcon />} iconPosition="start" />
            <Tab label="Architecture" icon={<LayersIcon />} iconPosition="start" />
            <Tab label="AI Components" icon={<PsychologyIcon />} iconPosition="start" />
          </Tabs>
        </Box>

        {/* Tab Content */}
        <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
          {/* File Structure Tab */}
          {activeTab === 0 && (
            <Card
              sx={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" mb={1} sx={{ color: 'white' }}>
                  Source Code Structure
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 3 }}>
                  Click on folders to expand and explore the codebase. Highlighted items are GSoC project areas.
                </Typography>
                <Box
                  sx={{
                    background: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: 2,
                    p: 2,
                    maxHeight: 600,
                    overflow: 'auto',
                  }}
                >
                  <FileTree nodes={PROJECT_STRUCTURE} />
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Architecture Tab */}
          {activeTab === 1 && (
            <Box>
              <Typography variant="h5" fontWeight="bold" mb={4} textAlign="center" sx={{ color: 'white' }}>
                System Architecture
              </Typography>
              <Stack spacing={3}>
                {ARCHITECTURE_LAYERS.map((layer, index) => {
                  const LayerIcon = layer.icon;
                  return (
                    <Card
                      key={layer.name}
                      sx={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${layer.color}30`,
                        borderRadius: 2,
                        transition: 'all 0.3s',
                        '&:hover': {
                          transform: 'translateX(8px)',
                          boxShadow: `0 8px 24px ${layer.color}20`,
                        },
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
                          <Box
                            sx={{
                              width: 60,
                              height: 60,
                              borderRadius: 2,
                              background: `${layer.color}20`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <LayerIcon sx={{ fontSize: 32, color: layer.color }} />
                          </Box>
                          <Box flex={1}>
                            <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                              <Typography variant="h6" fontWeight="bold" sx={{ color: 'white' }}>
                                {layer.name}
                              </Typography>
                              <Chip
                                label={`Layer ${index + 1}`}
                                size="small"
                                sx={{
                                  background: `${layer.color}20`,
                                  color: layer.color,
                                  fontSize: '0.7rem',
                                }}
                              />
                            </Stack>
                            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 2 }}>
                              {layer.description}
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                              {layer.technologies.map((tech) => (
                                <Chip
                                  key={tech}
                                  label={tech}
                                  size="small"
                                  sx={{
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    color: 'rgba(255, 255, 255, 0.8)',
                                    fontSize: '0.75rem',
                                  }}
                                />
                              ))}
                            </Stack>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}
              </Stack>
            </Box>
          )}

          {/* AI Components Tab */}
          {activeTab === 2 && (
            <Box>
              <Typography variant="h5" fontWeight="bold" mb={2} textAlign="center" sx={{ color: 'white' }}>
                AI/ML Components (GSoC 2025)
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)', textAlign: 'center', mb: 4 }}>
                These are the planned AI components for GSoC 2025 projects. Contributors will implement
                these systems as part of their GSoC work.
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={3} justifyContent="center">
                {AI_COMPONENTS.map((component) => (
                  <Box key={component.name} flex="1" minWidth="340px" maxWidth="500px">
                    <Card
                      sx={{
                        height: '100%',
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${component.color}30`,
                        borderRadius: 2,
                        transition: 'all 0.3s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: `0 12px 24px ${component.color}20`,
                        },
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              background: `${component.color}20`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <PsychologyIcon sx={{ fontSize: 24, color: component.color }} />
                          </Box>
                          <Chip
                            label="GSoC 2025 Project"
                            size="small"
                            sx={{
                              background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                              color: 'white',
                              fontWeight: 'bold',
                            }}
                          />
                        </Stack>
                        <Typography variant="h6" fontWeight="bold" mb={1} sx={{ color: 'white' }}>
                          {component.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 2 }}>
                          {component.description}
                        </Typography>
                        <Box
                          sx={{
                            p: 1.5,
                            background: 'rgba(0, 0, 0, 0.2)',
                            borderRadius: 1,
                            fontFamily: 'monospace',
                            fontSize: '0.8rem',
                            color: '#FFD60A',
                          }}
                        >
                          📁 {component.path}
                        </Box>
                      </CardContent>
                    </Card>
                  </Box>
                ))}
              </Box>

              <Box
                sx={{
                  mt: 6,
                  p: 4,
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(99, 102, 241, 0.15))',
                  borderRadius: 3,
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h6" fontWeight="bold" mb={2} sx={{ color: 'white' }}>
                  Want to Build These AI Systems?
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 3 }}>
                  These components are available as GSoC 2025 project ideas.
                  Check out the full details and apply!
                </Typography>
                <Link href="/ideas" style={{ textDecoration: 'none' }}>
                  <Button
                    variant="contained"
                    startIcon={<SmartToyIcon />}
                    sx={{
                      background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                      '&:hover': { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
                    }}
                  >
                    View GSoC Project Ideas
                  </Button>
                </Link>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
}
