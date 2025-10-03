import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    // Exclude the background folder from the build
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ['**/background/**', '**/node_modules/**'],
    };
    return config;
  },
};

export default withMDX(config);
