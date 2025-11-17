import { Metadata } from 'next';
import HomePageClient from './HomePageClient';

export const metadata: Metadata = {
  title: 'Open Source Contribution Guide',
  description: 'Your comprehensive guide to open source contribution programs including Hacktoberfest, Google Summer of Code (GSoC), and more. Find beginner-friendly projects and start your open source journey today!',
  openGraph: {
    title: 'Open Source Contribution Guide | Hacktoberfest, GSoC & More',
    description: 'Discover beginner-friendly open source projects, learn about contribution programs like Hacktoberfest and GSoC, and start your open source journey!',
    url: '/',
    images: ['/logos/logo.png'],
  },
};

export default function HomePage() {
  return <HomePageClient />;
}
