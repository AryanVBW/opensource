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
          <span className="font-bold">Hacktoberfest 2025</span>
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
        text: 'Repositories',
        url: '/docs/repositories',
      },
      {
        text: 'Issues',
        url: '/docs/issues',
      },
      {
        text: 'Tutorials',
        url: '/docs/tutorials',
      },
      {
        text: 'GitHub',
        url: 'https://github.com/AryanVBW',
        external: true,
      },
    ],
    githubUrl: 'https://github.com/AryanVBW',
  };
}
