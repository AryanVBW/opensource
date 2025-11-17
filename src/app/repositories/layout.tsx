import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Repositories',
  description: 'Explore all AryanVBW open source repositories. Find projects in various programming languages, check their activity, and start contributing to Hacktoberfest 2025!',
  openGraph: {
    title: 'Repositories - Hacktoberfest 2025 | AryanVBW',
    description: 'Browse all AryanVBW open source projects. Find the perfect repository to contribute to during Hacktoberfest 2025!',
    url: '/repositories',
    siteName: 'RepoSage Docs',
    type: 'website',
  },
};

export default function RepositoriesLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

