import '@/app/global.css';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { ProgressTracker } from '@/components/ProgressTracker';

const inter = Inter({
  subsets: ['latin'],
});

export const metadata = {
  title: {
    default: 'Hacktoberfest 2025 - AryanVBW',
    template: '%s | Hacktoberfest 2025',
  },
  description: 'Complete guide to contributing to open source during Hacktoberfest 2025. 14 repositories, 58 issues, beginner-friendly.',
  keywords: ['hacktoberfest', 'open source', 'github', 'contributions', 'beginner-friendly', 'programming'],
  authors: [{ name: 'AryanVBW', url: 'https://github.com/AryanVBW' }],
  openGraph: {
    title: 'Hacktoberfest 2025 - AryanVBW',
    description: 'Complete guide to contributing to open source',
    type: 'website',
    locale: 'en_US',
    siteName: 'Hacktoberfest 2025',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hacktoberfest 2025 - AryanVBW',
    description: 'Complete guide to contributing to open source',
  },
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
