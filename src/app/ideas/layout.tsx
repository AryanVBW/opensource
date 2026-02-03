import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GSoC 2025 Project Ideas | RepoSage',
  description: 'Explore 15+ AI-focused project ideas for Google Summer of Code 2025. Build multi-agent systems, offline AI, workflow automation, and secure reasoning pipelines.',
  keywords: ['GSoC', 'Google Summer of Code', 'AI projects', 'open source', 'machine learning', 'LLM', 'multi-agent', 'workflow automation'],
  openGraph: {
    title: 'GSoC 2025 Project Ideas | RepoSage',
    description: 'AI-focused project ideas for Google Summer of Code 2025. Multi-agent systems, offline AI, workflow automation, and more.',
    url: '/ideas',
    type: 'website',
    images: ['/logos/logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GSoC 2025 Project Ideas | RepoSage',
    description: 'AI-focused project ideas for Google Summer of Code 2025.',
  },
};

export default function IdeasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
