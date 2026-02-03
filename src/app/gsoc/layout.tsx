import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Google Summer of Code 2025 | RepoSage',
  description: 'Join RepoSage for GSoC 2025! Work on cutting-edge AI projects including multi-agent systems, offline AI, workflow automation, and secure reasoning.',
  keywords: ['GSoC 2025', 'Google Summer of Code', 'RepoSage', 'AI projects', 'open source', 'mentorship', 'stipend'],
  openGraph: {
    title: 'Google Summer of Code 2025 | RepoSage',
    description: 'Build the future of AI-powered developer tools with RepoSage in GSoC 2025.',
    url: '/gsoc',
    type: 'website',
    images: ['/logos/logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Google Summer of Code 2025 | RepoSage',
    description: 'Join us for GSoC 2025 and work on AI-powered projects.',
  },
};

export default function GSoCLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
