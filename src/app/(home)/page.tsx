import { Metadata } from 'next';
import HomePageClient from './HomePageClient';

export const metadata: Metadata = {
  title: 'Home',
  description: 'Join Hacktoberfest 2025 with AryanVBW! Contribute to open source projects, find beginner-friendly issues, and become part of the global developer community.',
  openGraph: {
    title: 'Hacktoberfest 2025 - AryanVBW | Join the Open Source Revolution',
    description: 'Discover beginner-friendly open source projects, contribute to real-world code, and earn your Hacktoberfest swag!',
  },
};

export default function HomePage() {
  return <HomePageClient />;
}
