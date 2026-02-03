import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { CelebrationIcon } from '@/components/CelebrationIcon';

/**
 * Shared layout configurations
 *
 * you can customise layouts individually from:
 * Home Layout: app/(home)/layout.tsx
 * Docs Layout: app/docs/layout.tsx
 */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <>
          <CelebrationIcon size={28} color="#FF6B35" className="mr-1" />
          <span className="font-bold">Open Source Guide</span>
        </>
      ),
    },
    links: [
      {
        text: 'Documentation',
        url: '/docs',
        active: 'nested-url',
      },
      {
        text: 'GSoC 2025',
        url: '/gsoc',
      },
      {
        text: 'Ideas',
        url: '/ideas',
      },
      {
        text: 'Projects',
        url: '/projects',
      },
      {
        text: 'Contributors',
        url: '/contributors',
      },
      {
        text: 'Guide',
        url: '/contributors-guide',
      },
    ],
    githubUrl: 'https://github.com/AryanVBW',
  };
}
