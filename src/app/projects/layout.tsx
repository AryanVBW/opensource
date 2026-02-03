import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Project Architecture | RepoSage',
  description: 'Explore the RepoSage codebase architecture, file structure, and AI components. Find where to contribute for GSoC 2025.',
  keywords: ['RepoSage', 'project architecture', 'source code', 'codebase structure', 'AI components', 'GSoC'],
  openGraph: {
    title: 'Project Architecture | RepoSage',
    description: 'Explore the codebase structure and architecture of RepoSage.',
    url: '/projects',
    type: 'website',
    images: ['/logos/logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Project Architecture | RepoSage',
    description: 'Explore the RepoSage codebase and architecture.',
  },
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
