import './global.css';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { ProgressTracker } from '@/components/ProgressTracker';

const inter = Inter({
  subsets: ['latin'],
});

export const metadata = {
  title: {
    default: 'Hacktoberfest 2025 - AryanVBW | Open Source Contribution Guide',
    template: '%s | AryanVBW Hacktoberfest 2025',
  },
  description: 'Complete guide to contributing to AryanVBW open source projects during Hacktoberfest 2025. Browse repositories, find beginner-friendly issues, and make your first contribution. Join the AryanVBW community and learn GitHub, Git, and open source development.',
  keywords: [
    'aryanvbw',
    'AryanVBW',
    'hacktoberfest',
    'hacktoberfest 2025',
    'open source',
    'github',
    'contributions',
    'beginner-friendly',
    'programming',
    'first contribution',
    'git tutorial',
    'github tutorial',
    'open source projects',
    'aryanvbw github',
    'aryanvbw repositories',
    'contribute to open source',
    'good first issue',
    'beginner projects',
  ],
  authors: [{ name: 'AryanVBW', url: 'https://github.com/AryanVBW' }],
  creator: 'AryanVBW',
  publisher: 'AryanVBW',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Hacktoberfest 2025 - AryanVBW | Open Source Contribution Guide',
    description: 'Complete guide to contributing to AryanVBW open source projects. Browse repositories, find beginner-friendly issues, and make your first contribution.',
    type: 'website',
    locale: 'en_US',
    siteName: 'AryanVBW Hacktoberfest 2025',
    url: 'https://github.com/AryanVBW',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hacktoberfest 2025 - AryanVBW',
    description: 'Complete guide to contributing to AryanVBW open source projects',
    creator: '@AryanVBW',
  },
  alternates: {
    canonical: 'https://github.com/AryanVBW',
  },
  category: 'technology',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider
          search={{
            enabled: true,
            hotKey: [
              {
                key: 'k',
                display: 'K',
                modifier: 'cmd',
              },
            ],
          }}
          theme={{
            enabled: true,
            defaultTheme: 'system',
          }}
        >
          {children}
          <ProgressTracker />
        </RootProvider>
      </body>
    </html>
  );
}
