import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Open Issues',
  description: 'Browse all open issues from AryanVBW repositories. Find beginner-friendly issues, filter by difficulty and programming language, and start contributing to open source today!',
  openGraph: {
    title: 'Open Issues - Hacktoberfest 2025 | AryanVBW',
    description: 'Discover beginner-friendly issues across all AryanVBW repositories. Filter by difficulty, language, and start your open source journey!',
    url: '/issues',
    siteName: 'RepoSage Docs',
    type: 'website',
  },
};

export default function IssuesLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

