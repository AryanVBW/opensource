import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contributor Guide | RepoSage GSoC 2025',
  description: 'Complete guide for contributing to RepoSage and applying for GSoC 2025. Setup instructions, proposal writing tips, and FAQ.',
  keywords: ['GSoC', 'contributor guide', 'open source contribution', 'how to contribute', 'proposal writing', 'development setup'],
  openGraph: {
    title: 'Contributor Guide | RepoSage GSoC 2025',
    description: 'Everything you need to start contributing and apply for GSoC 2025.',
    url: '/contributors-guide',
    type: 'website',
    images: ['/logos/logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contributor Guide | RepoSage GSoC 2025',
    description: 'Complete guide for GSoC 2025 contributors.',
  },
};

export default function ContributorsGuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
