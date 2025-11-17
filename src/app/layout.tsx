import './global.css';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Inter } from 'next/font/google';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ProgressTracker } from '@/components/ProgressTracker';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap', // Optimize font loading
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://aryanvbw.github.io/RepoSage-docs'),
  title: {
    default: 'RepoSage Docs – Open Source Contribution Guide',
    template: '%s | RepoSage Docs',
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
    title: 'RepoSage Docs – Open Source Contribution Guide',
    description: 'Complete guide to contributing to AryanVBW open source projects. Browse repositories, find beginner-friendly issues, and make your first contribution.',
    type: 'website',
    locale: 'en_US',
    siteName: 'RepoSage Docs',
    url: '/',
    images: ['/logos/logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RepoSage Docs – Open Source Contribution Guide',
    description: 'Complete guide to contributing to AryanVBW open source projects',
    creator: '@AryanVBW',
    images: ['/logos/logo.png'],
  },
  alternates: {
    canonical: '/',
  },
  category: 'technology',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <head>
        {/* Resource hints for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.github.com" />

        {/* Preload critical assets */}
        <link rel="preload" as="style" href="/_next/static/css/app/layout.css" />

        {/* PWA manifest */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FF6B35" />

        {/* Apple touch icon */}
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider
          search={{
            enabled: true,
          }}
          theme={{
            enabled: true,
            defaultTheme: 'dark',
          }}
        >
          {children}
          <ProgressTracker />
        </RootProvider>

        {/* Service Worker Registration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {
                    // Service worker registration failed silently
                  });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
