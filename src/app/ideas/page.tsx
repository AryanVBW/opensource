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
  IconButton,
  Collapse,
  Avatar,
  TextField,
  InputAdornment,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Divider,
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PsychologyIcon from '@mui/icons-material/Psychology';
import SecurityIcon from '@mui/icons-material/Security';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import SpeedIcon from '@mui/icons-material/Speed';
import StorageIcon from '@mui/icons-material/Storage';
import CodeIcon from '@mui/icons-material/Code';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import GitHubIcon from '@mui/icons-material/GitHub';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import MemoryIcon from '@mui/icons-material/Memory';
import HubIcon from '@mui/icons-material/Hub';
import DataObjectIcon from '@mui/icons-material/DataObject';
import BoltIcon from '@mui/icons-material/Bolt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import BuildIcon from '@mui/icons-material/Build';

// Dynamic import for background effects
const PixelBlast = dynamic(() => import('@/components/PixelBlast'), {
  ssr: false,
  loading: () => null,
});

// Project size configuration based on GSoC guidelines
const PROJECT_SIZES = {
  small: { label: 'Small', hours: '~90 hours', color: '#06D6A0', description: 'Good for getting started' },
  medium: { label: 'Medium', hours: '~175 hours', color: '#FFD60A', description: 'Standard project scope' },
  large: { label: 'Large', hours: '~350 hours', color: '#FF6B35', description: 'Comprehensive project' },
};

// Difficulty levels
const DIFFICULTY_LEVELS = {
  beginner: { label: 'Beginner Friendly', color: '#06D6A0' },
  intermediate: { label: 'Intermediate', color: '#FFD60A' },
  advanced: { label: 'Advanced', color: '#FF6B35' },
};

// Technology categories
const TECH_CATEGORIES = {
  ai: { label: 'AI/ML', icon: SmartToyIcon, color: '#8B5CF6' },
  security: { label: 'Security', icon: SecurityIcon, color: '#EF4444' },
  infrastructure: { label: 'Infrastructure', icon: StorageIcon, color: '#3B82F6' },
  frontend: { label: 'Frontend', icon: CodeIcon, color: '#EC4899' },
  backend: { label: 'Backend', icon: DataObjectIcon, color: '#10B981' },
};

interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  size: 'small' | 'medium' | 'large';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  categories: (keyof typeof TECH_CATEGORIES)[];
  technologies: string[];
  skills: string[];
  goals: string[];
  mentors: string[];
  expectedOutcome: string;
  potentialMentors?: string;
  resources?: string[];
  icon: typeof SmartToyIcon;
  featured?: boolean;
}

// Comprehensive GSoC Project Ideas
const PROJECT_IDEAS: ProjectIdea[] = [
  {
    id: 'ai-agent-orchestration',
    title: 'Multi-Agent AI Orchestration System',
    description: 'Design and implement a sophisticated multi-agent AI system that enables autonomous collaboration between specialized AI agents. This system will feature dynamic task delegation, agent communication protocols, and intelligent workflow management for complex problem-solving scenarios.',
    size: 'large',
    difficulty: 'advanced',
    categories: ['ai', 'infrastructure'],
    technologies: ['TypeScript', 'Python', 'LangChain', 'OpenAI API', 'Redis', 'PostgreSQL', 'WebSockets'],
    skills: ['AI/ML fundamentals', 'Distributed systems', 'API design', 'Real-time communication'],
    goals: [
      'Design agent communication protocol and message passing system',
      'Implement agent registry with capability discovery',
      'Create task decomposition and delegation engine',
      'Build monitoring dashboard for agent interactions',
      'Develop conflict resolution and consensus mechanisms',
      'Implement agent memory and context sharing',
    ],
    mentors: ['AI Systems Lead', 'Backend Architecture Lead'],
    expectedOutcome: 'A production-ready multi-agent framework that can orchestrate 10+ specialized agents for complex tasks with real-time monitoring and fault tolerance.',
    resources: ['LangGraph Documentation', 'Multi-Agent Systems: A Survey', 'OpenAI Function Calling Guide'],
    icon: HubIcon,
    featured: true,
  },
  {
    id: 'offline-ai-layer',
    title: 'Hybrid Offline AI Layer (SLM + LLM)',
    description: 'Build a hybrid AI inference layer that intelligently routes requests between local Small Language Models (SLM) and cloud-based Large Language Models (LLM). This ensures privacy-first processing with secure reasoning capabilities, automatic fallback mechanisms, and optimized performance.',
    size: 'large',
    difficulty: 'advanced',
    categories: ['ai', 'security'],
    technologies: ['Python', 'Ollama', 'llama.cpp', 'ONNX Runtime', 'FastAPI', 'TypeScript', 'WebWorkers'],
    skills: ['ML model optimization', 'Edge computing', 'API design', 'Performance tuning'],
    goals: [
      'Implement local SLM inference engine using Ollama/llama.cpp',
      'Design intelligent routing logic based on query complexity',
      'Create secure data classification system for PII detection',
      'Build model quantization and optimization pipeline',
      'Implement seamless fallback to cloud LLM when needed',
      'Develop offline-first caching and sync mechanisms',
    ],
    mentors: ['ML Infrastructure Lead', 'Security Engineer'],
    expectedOutcome: 'A privacy-preserving AI system that processes 70% of requests locally with sub-100ms latency while seamlessly falling back to cloud for complex queries.',
    resources: ['Ollama Documentation', 'llama.cpp Quantization Guide', 'ONNX Runtime Optimization'],
    icon: CloudOffIcon,
    featured: true,
  },
  {
    id: 'ai-workflow-engine',
    title: 'Visual AI Workflow Automation Engine',
    description: 'Create a no-code/low-code visual workflow builder for AI-powered automation. Users can drag-and-drop AI components, define triggers, and create complex automation pipelines. Includes version control, rollback capabilities, and execution monitoring.',
    size: 'large',
    difficulty: 'intermediate',
    categories: ['ai', 'frontend', 'backend'],
    technologies: ['React', 'TypeScript', 'React Flow', 'Node.js', 'PostgreSQL', 'Redis', 'Bull Queue'],
    skills: ['React/TypeScript', 'Graph algorithms', 'Queue systems', 'UI/UX design'],
    goals: [
      'Build visual workflow editor with React Flow',
      'Implement workflow execution engine with Bull Queue',
      'Create AI node library (LLM, Vision, Audio, etc.)',
      'Design version control system for workflows',
      'Build real-time execution monitoring dashboard',
      'Implement conditional branching and error handling',
    ],
    mentors: ['Frontend Lead', 'DevOps Engineer'],
    expectedOutcome: 'A visual workflow platform where users can create and deploy AI automation pipelines in minutes, with full observability and version control.',
    resources: ['React Flow Documentation', 'Bull Queue Guide', 'n8n Architecture Overview'],
    icon: AccountTreeIcon,
    featured: true,
  },
  {
    id: 'secure-reasoning-pipeline',
    title: 'Secure AI Reasoning Pipeline with Guardrails',
    description: 'Implement a comprehensive AI safety and security layer that validates, sanitizes, and monitors all AI interactions. Includes prompt injection detection, output filtering, bias detection, and compliance logging for enterprise deployments.',
    size: 'medium',
    difficulty: 'advanced',
    categories: ['ai', 'security'],
    technologies: ['Python', 'TypeScript', 'NeMo Guardrails', 'Presidio', 'PostgreSQL', 'Prometheus'],
    skills: ['NLP', 'Security best practices', 'Logging/monitoring', 'Compliance knowledge'],
    goals: [
      'Implement prompt injection detection and prevention',
      'Build PII detection and redaction pipeline using Presidio',
      'Create output validation with configurable rules',
      'Design audit logging for compliance (SOC2, GDPR)',
      'Implement rate limiting and abuse detection',
      'Build bias detection and fairness metrics dashboard',
    ],
    mentors: ['Security Lead', 'AI Ethics Researcher'],
    expectedOutcome: 'A plug-and-play security middleware that protects AI applications from common attacks while ensuring compliance and fairness.',
    resources: ['NeMo Guardrails Docs', 'OWASP AI Security Guide', 'Presidio Documentation'],
    icon: SecurityIcon,
  },
  {
    id: 'intelligent-code-reviewer',
    title: 'AI-Powered Code Review Assistant',
    description: 'Build an intelligent code review system that analyzes pull requests, suggests improvements, detects potential bugs, and ensures code quality standards. Integrates with GitHub/GitLab and learns from project-specific patterns.',
    size: 'medium',
    difficulty: 'intermediate',
    categories: ['ai', 'infrastructure'],
    technologies: ['TypeScript', 'Python', 'GitHub API', 'Tree-sitter', 'OpenAI API', 'PostgreSQL'],
    skills: ['AST parsing', 'GitHub integrations', 'Code analysis', 'ML fine-tuning'],
    goals: [
      'Build GitHub/GitLab webhook integration',
      'Implement AST-based code analysis using Tree-sitter',
      'Create intelligent comment generation system',
      'Design learning pipeline from merged PRs',
      'Build customizable rule engine for code standards',
      'Implement auto-fix suggestions for common issues',
    ],
    mentors: ['DevTools Lead', 'ML Engineer'],
    expectedOutcome: 'A GitHub App that provides intelligent code review comments, reducing review time by 50% while catching more issues.',
    resources: ['Tree-sitter Documentation', 'GitHub Apps Guide', 'CodeBERT Paper'],
    icon: CodeIcon,
  },
  {
    id: 'context-aware-embeddings',
    title: 'Context-Aware Embedding & RAG System',
    description: 'Design an advanced Retrieval-Augmented Generation (RAG) system with context-aware embeddings, hybrid search capabilities, and intelligent chunking strategies for accurate document retrieval and question answering.',
    size: 'medium',
    difficulty: 'intermediate',
    categories: ['ai', 'backend'],
    technologies: ['Python', 'LangChain', 'Pinecone/Weaviate', 'PostgreSQL', 'FastAPI', 'Sentence Transformers'],
    skills: ['Vector databases', 'NLP', 'Information retrieval', 'API design'],
    goals: [
      'Implement intelligent document chunking strategies',
      'Build hybrid search (semantic + keyword) system',
      'Create context-aware re-ranking pipeline',
      'Design multi-modal embedding support (text, images)',
      'Implement query expansion and reformulation',
      'Build evaluation pipeline with ground truth datasets',
    ],
    mentors: ['ML Engineer', 'Data Engineer'],
    expectedOutcome: 'A production-ready RAG system achieving 90%+ retrieval accuracy with sub-second query latency.',
    resources: ['LangChain RAG Guide', 'Pinecone Best Practices', 'MTEB Benchmark'],
    icon: PsychologyIcon,
  },
  {
    id: 'real-time-ai-inference',
    title: 'Real-Time AI Inference Optimization',
    description: 'Optimize AI model inference for real-time applications through techniques like model quantization, batching, caching, and speculative decoding. Focus on reducing latency while maintaining accuracy.',
    size: 'medium',
    difficulty: 'advanced',
    categories: ['ai', 'infrastructure'],
    technologies: ['Python', 'CUDA', 'TensorRT', 'vLLM', 'Triton Inference Server', 'Redis'],
    skills: ['GPU programming', 'ML optimization', 'Systems programming', 'Benchmarking'],
    goals: [
      'Implement model quantization pipeline (INT8, INT4)',
      'Build dynamic batching system for inference',
      'Create speculative decoding implementation',
      'Design KV-cache optimization strategies',
      'Implement request scheduling and prioritization',
      'Build comprehensive benchmarking suite',
    ],
    mentors: ['ML Infrastructure Lead', 'GPU Engineer'],
    expectedOutcome: 'Achieve 3x inference speedup with <5% accuracy loss, documented with comprehensive benchmarks.',
    resources: ['vLLM Paper', 'TensorRT Optimization Guide', 'Flash Attention Paper'],
    icon: SpeedIcon,
  },
  {
    id: 'ai-memory-system',
    title: 'Long-Term AI Memory & Knowledge Graph',
    description: 'Implement a persistent memory system for AI agents that enables long-term context retention, relationship tracking, and knowledge graph construction from conversations and interactions.',
    size: 'medium',
    difficulty: 'intermediate',
    categories: ['ai', 'backend'],
    technologies: ['Python', 'Neo4j', 'LangChain', 'PostgreSQL', 'FastAPI', 'Sentence Transformers'],
    skills: ['Graph databases', 'NLP', 'Knowledge representation', 'API design'],
    goals: [
      'Design memory schema for episodic and semantic memory',
      'Implement automatic entity extraction and linking',
      'Build knowledge graph from conversation history',
      'Create memory consolidation and forgetting mechanisms',
      'Design context retrieval with relevance scoring',
      'Implement memory visualization dashboard',
    ],
    mentors: ['AI Research Lead', 'Database Engineer'],
    expectedOutcome: 'A memory system that enables AI agents to recall relevant context from 10,000+ past interactions with 95%+ precision.',
    resources: ['Neo4j Graph Algorithms', 'MemGPT Paper', 'Entity Linking Survey'],
    icon: MemoryIcon,
  },
  {
    id: 'federated-ai-learning',
    title: 'Privacy-Preserving Federated Learning',
    description: 'Build a federated learning infrastructure that enables model training across distributed data sources without centralizing sensitive data. Implements differential privacy and secure aggregation.',
    size: 'large',
    difficulty: 'advanced',
    categories: ['ai', 'security'],
    technologies: ['Python', 'PySyft', 'TensorFlow Federated', 'gRPC', 'Docker', 'Kubernetes'],
    skills: ['Federated learning', 'Cryptography', 'Distributed systems', 'Privacy engineering'],
    goals: [
      'Implement federated averaging algorithm',
      'Build secure aggregation protocol',
      'Add differential privacy mechanisms',
      'Create client SDK for edge devices',
      'Design model versioning and deployment pipeline',
      'Build monitoring dashboard for training progress',
    ],
    mentors: ['ML Research Lead', 'Cryptography Expert'],
    expectedOutcome: 'A federated learning platform enabling privacy-preserving model training across 100+ distributed nodes.',
    resources: ['TensorFlow Federated Guide', 'PySyft Documentation', 'Differential Privacy Paper'],
    icon: SecurityIcon,
  },
  {
    id: 'ai-observability-platform',
    title: 'AI/LLM Observability & Tracing Platform',
    description: 'Create a comprehensive observability platform for AI applications with request tracing, cost tracking, latency monitoring, and quality metrics. Provides insights for debugging and optimization.',
    size: 'medium',
    difficulty: 'intermediate',
    categories: ['ai', 'infrastructure'],
    technologies: ['TypeScript', 'OpenTelemetry', 'ClickHouse', 'Grafana', 'React', 'PostgreSQL'],
    skills: ['Observability', 'Data visualization', 'API design', 'Performance analysis'],
    goals: [
      'Implement OpenTelemetry-based request tracing',
      'Build cost tracking and token usage analytics',
      'Create latency breakdown visualization',
      'Design quality metrics (hallucination detection, coherence)',
      'Implement alerting and anomaly detection',
      'Build comparison tools for A/B testing prompts',
    ],
    mentors: ['Platform Engineer', 'Data Analyst'],
    expectedOutcome: 'An observability platform providing full visibility into AI application performance with actionable insights.',
    resources: ['OpenTelemetry Docs', 'LangSmith Architecture', 'ClickHouse Best Practices'],
    icon: VisibilityIcon,
  },
  {
    id: 'ai-testing-framework',
    title: 'AI/LLM Testing & Evaluation Framework',
    description: 'Build a comprehensive testing framework for AI applications with automated evaluation, regression testing, prompt versioning, and benchmark suites for consistent quality assurance.',
    size: 'small',
    difficulty: 'intermediate',
    categories: ['ai', 'infrastructure'],
    technologies: ['Python', 'TypeScript', 'pytest', 'Jest', 'PostgreSQL', 'GitHub Actions'],
    skills: ['Testing methodologies', 'CI/CD', 'NLP evaluation', 'API design'],
    goals: [
      'Design evaluation metrics for LLM outputs',
      'Implement prompt regression testing system',
      'Create benchmark suite with standard datasets',
      'Build automated test generation from examples',
      'Implement A/B testing infrastructure',
      'Create CI/CD integration for continuous evaluation',
    ],
    mentors: ['QA Lead', 'ML Engineer'],
    expectedOutcome: 'A testing framework that catches 95% of prompt regressions before production deployment.',
    resources: ['DeepEval Documentation', 'HELM Benchmark', 'LLM Evaluation Survey'],
    icon: BuildIcon,
  },
  {
    id: 'natural-language-api',
    title: 'Natural Language to API Gateway',
    description: 'Create a system that translates natural language commands into structured API calls, enabling users to interact with complex systems using plain English. Includes intent parsing, parameter extraction, and execution.',
    size: 'small',
    difficulty: 'beginner',
    categories: ['ai', 'frontend'],
    technologies: ['TypeScript', 'OpenAI API', 'React', 'Node.js', 'PostgreSQL'],
    skills: ['NLP basics', 'API design', 'React', 'Prompt engineering'],
    goals: [
      'Implement natural language intent classification',
      'Build parameter extraction pipeline',
      'Create API schema registry and matching',
      'Design conversation context management',
      'Implement confirmation and clarification flows',
      'Build user-friendly chat interface',
    ],
    mentors: ['Frontend Lead', 'NLP Engineer'],
    expectedOutcome: 'A chat interface that accurately translates 85%+ of natural language queries into correct API calls.',
    resources: ['Function Calling Guide', 'NL2Code Survey', 'React Chat UI Libraries'],
    icon: AutoFixHighIcon,
  },
  {
    id: 'contributor-matching',
    title: 'AI-Powered Contributor-Issue Matching',
    description: 'Build an intelligent system that matches open source contributors with suitable issues based on their skills, experience, and interests. Uses ML to analyze past contributions and predict good matches.',
    size: 'small',
    difficulty: 'beginner',
    categories: ['ai', 'backend'],
    technologies: ['Python', 'TypeScript', 'GitHub API', 'PostgreSQL', 'Sentence Transformers'],
    skills: ['GitHub API', 'Basic ML', 'API design', 'Database design'],
    goals: [
      'Build contributor profile from GitHub activity',
      'Implement issue embedding and similarity search',
      'Create skill extraction from commit history',
      'Design recommendation ranking algorithm',
      'Build API for integration with existing systems',
      'Implement feedback loop for improving matches',
    ],
    mentors: ['Backend Lead', 'ML Engineer'],
    expectedOutcome: 'A matching system that increases first-time contributor success rate by 40%.',
    resources: ['GitHub API Documentation', 'Recommendation Systems Survey', 'Sentence Transformers'],
    icon: PersonIcon,
  },
  {
    id: 'documentation-generator',
    title: 'AI Documentation Generator & Updater',
    description: 'Create a tool that automatically generates and keeps documentation up-to-date by analyzing code changes, extracting docstrings, and generating human-readable documentation with examples.',
    size: 'small',
    difficulty: 'beginner',
    categories: ['ai', 'infrastructure'],
    technologies: ['TypeScript', 'Python', 'Tree-sitter', 'OpenAI API', 'GitHub Actions', 'MDX'],
    skills: ['AST parsing', 'Documentation tools', 'GitHub Actions', 'Technical writing'],
    goals: [
      'Implement code analysis using Tree-sitter',
      'Build docstring extraction and enhancement',
      'Create change detection and diff analysis',
      'Generate usage examples from test files',
      'Build GitHub Action for automated updates',
      'Design interactive documentation preview',
    ],
    mentors: ['Developer Experience Lead', 'Technical Writer'],
    expectedOutcome: 'A documentation tool that keeps docs 90%+ in sync with code changes automatically.',
    resources: ['Tree-sitter Documentation', 'Sphinx/MkDocs Guides', 'Technical Writing Best Practices'],
    icon: DataObjectIcon,
  },
  {
    id: 'prompt-versioning',
    title: 'Prompt Engineering & Versioning Platform',
    description: 'Build a collaborative platform for prompt engineering with version control, A/B testing, performance analytics, and team collaboration features. Think "GitHub for prompts".',
    size: 'small',
    difficulty: 'beginner',
    categories: ['ai', 'frontend'],
    technologies: ['TypeScript', 'React', 'PostgreSQL', 'Redis', 'OpenAI API'],
    skills: ['React', 'Database design', 'Version control concepts', 'UI/UX'],
    goals: [
      'Build prompt editor with syntax highlighting',
      'Implement version control with branching',
      'Create A/B testing infrastructure',
      'Design analytics dashboard for prompt performance',
      'Build team collaboration features',
      'Implement prompt templates and variables',
    ],
    mentors: ['Frontend Lead', 'Product Manager'],
    expectedOutcome: 'A platform that enables teams to iterate on prompts 3x faster with full version history and analytics.',
    resources: ['PromptLayer Architecture', 'Git Internals', 'React Query Documentation'],
    icon: BoltIcon,
  },
];

export default function IdeasPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sizeFilter, setSizeFilter] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<string | null>(null);

  const toggleExpanded = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Filter projects based on search and filters
  const filteredProjects = PROJECT_IDEAS.filter((project) => {
    const matchesSearch =
      searchQuery === '' ||
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.technologies.some((tech) => tech.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSize = sizeFilter === null || project.size === sizeFilter;
    const matchesCategory = categoryFilter === null || project.categories.includes(categoryFilter as keyof typeof TECH_CATEGORIES);
    const matchesDifficulty = difficultyFilter === null || project.difficulty === difficultyFilter;

    return matchesSearch && matchesSize && matchesCategory && matchesDifficulty;
  });

  // Group projects by size
  const featuredProjects = filteredProjects.filter((p) => p.featured);
  const otherProjects = filteredProjects.filter((p) => !p.featured);

  return (
    <>
      {/* Animated Background */}
      <PixelBlast
        color="#8B5CF6"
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
                background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)',
              }}
            >
              <SmartToyIcon sx={{ fontSize: 48, color: 'white' }} />
            </Box>
          </Box>
          <Typography
            variant="h2"
            fontWeight="bold"
            mb={2}
            sx={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 50%, #EC4899 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'gradient 3s ease infinite',
              backgroundSize: '200% 200%',
            }}
          >
            GSoC 2025 Project Ideas
          </Typography>
          <Typography variant="h5" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 800, mx: 'auto', mb: 3 }}>
            Explore our AI-focused project ideas for Google Summer of Code 2025.
            Build the future of intelligent systems, automation, and secure AI.
          </Typography>

          {/* Stats */}
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" gap={2} mb={4}>
            <Chip
              icon={<RocketLaunchIcon />}
              label={`${PROJECT_IDEAS.length} Projects`}
              sx={{
                background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                color: 'white',
                fontWeight: 'bold',
                px: 2,
                py: 3,
              }}
            />
            <Chip
              icon={<AccessTimeIcon />}
              label="90-350 Hours"
              sx={{
                background: 'linear-gradient(135deg, #FFD60A, #FFA500)',
                color: '#000',
                fontWeight: 'bold',
                px: 2,
                py: 3,
              }}
            />
            <Chip
              icon={<SchoolIcon />}
              label="All Skill Levels"
              sx={{
                background: 'linear-gradient(135deg, #06D6A0, #04AA7D)',
                color: 'white',
                fontWeight: 'bold',
                px: 2,
                py: 3,
              }}
            />
          </Stack>

          {/* Quick Links */}
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" gap={2}>
            <Link href="/contributors-guide" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                startIcon={<PersonIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                  '&:hover': { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
                }}
              >
                Contributor Guide
              </Button>
            </Link>
            <Link href="https://github.com/AryanVBW/RepoSage" target="_blank" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                startIcon={<GitHubIcon />}
                sx={{
                  borderColor: '#8B5CF6',
                  color: '#8B5CF6',
                  '&:hover': { borderColor: '#6366F1', background: 'rgba(139, 92, 246, 0.1)' },
                }}
              >
                View Source Code
              </Button>
            </Link>
          </Stack>
        </Box>

        {/* Filters Section */}
        <Box
          sx={{
            mb: 6,
            p: 3,
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(10px)',
            borderRadius: 3,
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }}
        >
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
            <TextField
              placeholder="Search projects, technologies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              sx={{
                minWidth: 300,
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(255, 255, 255, 0.05)',
                  '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover fieldset': { borderColor: '#8B5CF6' },
                  '&.Mui-focused fieldset': { borderColor: '#8B5CF6' },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                  </InputAdornment>
                ),
              }}
            />

            <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }} />

            <Stack direction="row" spacing={1} alignItems="center">
              <FilterListIcon sx={{ color: 'rgba(255, 255, 255, 0.5)' }} />
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>Size:</Typography>
              <ToggleButtonGroup
                value={sizeFilter}
                exclusive
                onChange={(_, value) => setSizeFilter(value)}
                size="small"
              >
                {Object.entries(PROJECT_SIZES).map(([key, { label, color }]) => (
                  <ToggleButton
                    key={key}
                    value={key}
                    sx={{
                      color: 'rgba(255, 255, 255, 0.7)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      '&.Mui-selected': {
                        background: `${color}30`,
                        color: color,
                        borderColor: color,
                      },
                    }}
                  >
                    {label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>Difficulty:</Typography>
              <ToggleButtonGroup
                value={difficultyFilter}
                exclusive
                onChange={(_, value) => setDifficultyFilter(value)}
                size="small"
              >
                {Object.entries(DIFFICULTY_LEVELS).map(([key, { label, color }]) => (
                  <ToggleButton
                    key={key}
                    value={key}
                    sx={{
                      color: 'rgba(255, 255, 255, 0.7)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      '&.Mui-selected': {
                        background: `${color}30`,
                        color: color,
                        borderColor: color,
                      },
                    }}
                  >
                    {label.split(' ')[0]}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Stack>
          </Stack>
        </Box>

        {/* Featured Projects */}
        {featuredProjects.length > 0 && (
          <Box mb={8}>
            <Typography
              variant="h4"
              fontWeight="bold"
              mb={4}
              sx={{
                background: 'linear-gradient(135deg, #FFD60A 0%, #FFA500 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <RocketLaunchIcon sx={{ color: '#FFD60A' }} /> Featured Projects
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={4}>
              {featuredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  expanded={expandedId === project.id}
                  onToggle={() => toggleExpanded(project.id)}
                  featured
                />
              ))}
            </Box>
          </Box>
        )}

        {/* All Projects */}
        <Box mb={8}>
          <Typography
            variant="h4"
            fontWeight="bold"
            mb={4}
            sx={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            All Project Ideas ({filteredProjects.length})
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={4}>
            {otherProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                expanded={expandedId === project.id}
                onToggle={() => toggleExpanded(project.id)}
              />
            ))}
          </Box>
        </Box>

        {/* Application Guide CTA */}
        <Box
          sx={{
            mt: 8,
            p: 6,
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(99, 102, 241, 0.2))',
            borderRadius: 4,
            border: '2px solid rgba(139, 92, 246, 0.3)',
            textAlign: 'center',
          }}
        >
          <Typography variant="h4" fontWeight="bold" mb={2} sx={{ color: 'white' }}>
            Ready to Apply?
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 600, mx: 'auto', mb: 4 }}>
            Check out our contributor guide to learn how to get started, set up your development environment,
            and submit a successful GSoC proposal.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Link href="/contributors-guide" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<PersonIcon />}
                sx={{
                  background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' },
                }}
              >
                Contributor Guide
              </Button>
            </Link>
            <Link href="/docs" style={{ textDecoration: 'none' }}>
              <Button
                variant="outlined"
                size="large"
                startIcon={<SchoolIcon />}
                sx={{
                  borderColor: '#8B5CF6',
                  color: 'white',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  '&:hover': { borderColor: '#6366F1', background: 'rgba(139, 92, 246, 0.1)' },
                }}
              >
                Read Documentation
              </Button>
            </Link>
          </Stack>
        </Box>
      </Box>
    </>
  );
}

// Project Card Component
function ProjectCard({
  project,
  expanded,
  onToggle,
  featured = false,
}: {
  project: ProjectIdea;
  expanded: boolean;
  onToggle: () => void;
  featured?: boolean;
}) {
  const Icon = project.icon;
  const sizeConfig = PROJECT_SIZES[project.size];
  const difficultyConfig = DIFFICULTY_LEVELS[project.difficulty];

  return (
    <Box flex="1" minWidth="360px" maxWidth={featured ? '100%' : '580px'}>
      <Card
        elevation={0}
        sx={{
          height: '100%',
          background: featured
            ? 'linear-gradient(135deg, rgba(255, 214, 10, 0.1), rgba(255, 165, 0, 0.05))'
            : 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: featured
            ? '2px solid rgba(255, 214, 10, 0.4)'
            : '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 3,
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: featured
              ? '0 20px 40px rgba(255, 214, 10, 0.2)'
              : '0 20px 40px rgba(139, 92, 246, 0.2)',
            border: featured
              ? '2px solid rgba(255, 214, 10, 0.6)'
              : '1px solid rgba(139, 92, 246, 0.4)',
          },
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Stack direction="row" spacing={2} alignItems="flex-start" mb={3}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${sizeConfig.color}30, ${sizeConfig.color}10)`,
                border: `1px solid ${sizeConfig.color}40`,
              }}
            >
              <Icon sx={{ fontSize: 32, color: sizeConfig.color }} />
            </Box>
            <Box flex={1}>
              <Stack direction="row" spacing={1} mb={1} flexWrap="wrap" gap={0.5}>
                {featured && (
                  <Chip
                    label="Featured"
                    size="small"
                    sx={{
                      background: 'linear-gradient(135deg, #FFD60A, #FFA500)',
                      color: '#000',
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                    }}
                  />
                )}
                <Chip
                  label={sizeConfig.label}
                  size="small"
                  sx={{
                    background: `${sizeConfig.color}20`,
                    color: sizeConfig.color,
                    fontWeight: 'bold',
                    fontSize: '0.7rem',
                  }}
                />
                <Chip
                  label={sizeConfig.hours}
                  size="small"
                  icon={<AccessTimeIcon sx={{ fontSize: 14 }} />}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: '0.7rem',
                  }}
                />
                <Chip
                  label={difficultyConfig.label}
                  size="small"
                  sx={{
                    background: `${difficultyConfig.color}20`,
                    color: difficultyConfig.color,
                    fontWeight: 'bold',
                    fontSize: '0.7rem',
                  }}
                />
              </Stack>
              <Typography variant="h6" fontWeight="bold" sx={{ color: 'white', lineHeight: 1.3 }}>
                {project.title}
              </Typography>
            </Box>
          </Stack>

          {/* Description */}
          <Typography
            variant="body2"
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 3,
              display: '-webkit-box',
              WebkitLineClamp: expanded ? 'unset' : 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.6,
            }}
          >
            {project.description}
          </Typography>

          {/* Categories */}
          <Stack direction="row" spacing={1} mb={3} flexWrap="wrap" gap={0.5}>
            {project.categories.map((cat) => {
              const CatIcon = TECH_CATEGORIES[cat].icon;
              return (
                <Chip
                  key={cat}
                  icon={<CatIcon sx={{ fontSize: 16 }} />}
                  label={TECH_CATEGORIES[cat].label}
                  size="small"
                  sx={{
                    background: `${TECH_CATEGORIES[cat].color}15`,
                    color: TECH_CATEGORIES[cat].color,
                    border: `1px solid ${TECH_CATEGORIES[cat].color}30`,
                    fontSize: '0.75rem',
                  }}
                />
              );
            })}
          </Stack>

          {/* Technologies */}
          <Stack direction="row" spacing={0.5} mb={3} flexWrap="wrap" gap={0.5}>
            {project.technologies.slice(0, expanded ? undefined : 5).map((tech) => (
              <Chip
                key={tech}
                label={tech}
                size="small"
                sx={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '0.7rem',
                  height: 24,
                }}
              />
            ))}
            {!expanded && project.technologies.length > 5 && (
              <Chip
                label={`+${project.technologies.length - 5} more`}
                size="small"
                sx={{
                  background: 'rgba(139, 92, 246, 0.2)',
                  color: '#8B5CF6',
                  fontSize: '0.7rem',
                  height: 24,
                }}
              />
            )}
          </Stack>

          {/* Expanded Content */}
          <Collapse in={expanded}>
            <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

            {/* Skills Required */}
            <Box mb={3}>
              <Typography variant="subtitle2" fontWeight="bold" mb={1.5} sx={{ color: '#8B5CF6' }}>
                Skills Required
              </Typography>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" gap={0.5}>
                {project.skills.map((skill) => (
                  <Chip
                    key={skill}
                    label={skill}
                    size="small"
                    sx={{
                      background: 'rgba(139, 92, 246, 0.15)',
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontSize: '0.75rem',
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Goals */}
            <Box mb={3}>
              <Typography variant="subtitle2" fontWeight="bold" mb={1.5} sx={{ color: '#06D6A0' }}>
                Project Goals
              </Typography>
              <Stack spacing={1}>
                {project.goals.map((goal, index) => (
                  <Stack key={index} direction="row" spacing={1.5} alignItems="flex-start">
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: 'rgba(6, 214, 160, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        mt: 0.3,
                      }}
                    >
                      <Typography variant="caption" sx={{ color: '#06D6A0', fontWeight: 'bold' }}>
                        {index + 1}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                      {goal}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>

            {/* Expected Outcome */}
            <Box mb={3}>
              <Typography variant="subtitle2" fontWeight="bold" mb={1.5} sx={{ color: '#FFD60A' }}>
                Expected Outcome
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.6 }}>
                {project.expectedOutcome}
              </Typography>
            </Box>

            {/* Mentors */}
            <Box mb={3}>
              <Typography variant="subtitle2" fontWeight="bold" mb={1.5} sx={{ color: '#EC4899' }}>
                Mentors
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.5}>
                {project.mentors.map((mentor) => (
                  <Chip
                    key={mentor}
                    avatar={<Avatar sx={{ bgcolor: '#EC4899' }}><PersonIcon sx={{ fontSize: 16 }} /></Avatar>}
                    label={mentor}
                    size="small"
                    sx={{
                      background: 'rgba(236, 72, 153, 0.15)',
                      color: 'rgba(255, 255, 255, 0.9)',
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Resources */}
            {project.resources && (
              <Box>
                <Typography variant="subtitle2" fontWeight="bold" mb={1.5} sx={{ color: '#3B82F6' }}>
                  Resources
                </Typography>
                <Stack spacing={0.5}>
                  {project.resources.map((resource, index) => (
                    <Typography key={index} variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                      • {resource}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            )}
          </Collapse>

          {/* Expand Button */}
          <Box mt={2} display="flex" justifyContent="center">
            <Button
              onClick={onToggle}
              endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              sx={{
                color: '#8B5CF6',
                '&:hover': { background: 'rgba(139, 92, 246, 0.1)' },
              }}
            >
              {expanded ? 'Show Less' : 'Show Details'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
