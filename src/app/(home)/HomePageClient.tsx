'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PixelBlast } from '@/components/PixelBlast';
import { LaserFlow } from '@/components/LaserFlow';
import { LogoCarousel } from '@/components/LogoCarousel';
import { CelebrationIcon } from '@/components/CelebrationIcon';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SchoolIcon from '@mui/icons-material/School';
import WorkIcon from '@mui/icons-material/Work';
import PublicIcon from '@mui/icons-material/Public';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import {
  fetchAllOpenIssues,
  fetchOrgRepositories,
  filterIssuesByDifficulty,
} from '@/lib/github-api';

interface Stats {
  repositories: number;
  issues: number;
  stars: number;
  languages: number;
}

export default function HomePageClient() {
  const [stats, setStats] = useState<Stats>({
    repositories: 14,
    issues: 58,
    stars: 1000,
    languages: 7,
  });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  useEffect(() => {
    async function loadStats() {
      try {
        // Fetch repositories from AryanVBW organization
        const repos = await fetchOrgRepositories('AryanVBW');
        
        // Fetch all open issues
        const issues = await fetchAllOpenIssues();
        
        // Check if we got any data
        if (repos.length === 0 && issues.length === 0) {
          setApiError(true);
        }
        
        // Calculate statistics
        const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
        const languages = new Set(repos.map((repo) => repo.language).filter(Boolean));
        
        // Only update stats if we have data
        if (repos.length > 0 || issues.length > 0) {
          setStats({
            repositories: repos.length || 14,
            issues: issues.length || 58,
            stars: totalStars || 1000,
            languages: languages.size || 7,
          });
        }
      } catch (error) {
        console.error('Failed to load stats:', error);
        setApiError(true);
        // Keep default values on error
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  return (
    <>
      {/* Animated backgrounds */}
      <PixelBlast />
      <LaserFlow color="#FF6B35" />

      <main className="relative flex flex-1 flex-col">
        {/* Hero Section */}
        <section className="relative flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
          <div className="max-w-4xl mx-auto space-y-6 z-10">
            {/* Animated icon */}
            <div className="flex justify-center mb-4">
              <CelebrationIcon
                size={120}
                color="#FF6B35"
                className="animate-bounce"
              />
            </div>

            {/* Main heading */}
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 bg-clip-text text-transparent animate-gradient">
              Hacktoberfest 2025
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Your complete guide to making your <span className="font-bold text-orange-500">first open source contribution</span> to AryanVBW projects
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="p-4 rounded-lg bg-card border hover:border-orange-500 transition-all duration-300 hover:scale-105">
                <div className="text-3xl font-bold text-orange-500">
                  {loading ? '...' : stats.repositories}
                </div>
                <div className="text-sm text-muted-foreground">Repositories</div>
              </div>
              <div className="p-4 rounded-lg bg-card border hover:border-blue-500 transition-all duration-300 hover:scale-105">
                <div className="text-3xl font-bold text-blue-500">
                  {loading ? '...' : stats.issues}
                </div>
                <div className="text-sm text-muted-foreground">Issues</div>
              </div>
              <div className="p-4 rounded-lg bg-card border hover:border-yellow-500 transition-all duration-300 hover:scale-105">
                <div className="text-3xl font-bold text-yellow-500">
                  {loading ? '...' : `${stats.stars}+`}
                </div>
                <div className="text-sm text-muted-foreground">Stars</div>
              </div>
              <div className="p-4 rounded-lg bg-card border hover:border-green-500 transition-all duration-300 hover:scale-105">
                <div className="text-3xl font-bold text-green-500">
                  {loading ? '...' : `${stats.languages}+`}
                </div>
                <div className="text-sm text-muted-foreground">Languages</div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Link
                href="/docs/getting-started"
                className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-lg hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-orange-500/50 flex items-center justify-center gap-2"
              >
                <RocketLaunchIcon /> Start Your Journey
              </Link>
              <Link
                href="/issues"
                className="px-8 py-4 bg-card border-2 border-blue-500 text-blue-500 font-bold rounded-lg hover:bg-blue-500 hover:text-white transition-all duration-300 flex items-center justify-center gap-2"
              >
                <AssignmentIcon /> Browse Issues
              </Link>
            </div>

            {/* Scroll indicator */}
            <div className="mt-12 animate-bounce">
              <div className="text-muted-foreground text-sm">Scroll to explore</div>
              <KeyboardArrowDownIcon sx={{ fontSize: 40 }} />
            </div>
          </div>
        </section>

        {/* Logo Carousel Section */}
        <section className="relative z-10 px-4">
          <LogoCarousel />
        </section>

        {/* Features Section */}
        <section className="relative z-10 py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12">
              Why Contribute to Open Source?
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 rounded-lg bg-card border hover:border-orange-500 transition-all duration-300 hover:scale-105">
                <div className="mb-4 flex justify-center">
                  <SchoolIcon sx={{ fontSize: 60, color: '#FF6B35' }} />
                </div>
                <h3 className="text-xl font-bold mb-2">Learn & Grow</h3>
                <p className="text-muted-foreground">
                  Practice real-world coding, get feedback from experienced developers, and build your skills.
                </p>
              </div>

              <div className="p-6 rounded-lg bg-card border hover:border-blue-500 transition-all duration-300 hover:scale-105">
                <div className="mb-4 flex justify-center">
                  <WorkIcon sx={{ fontSize: 60, color: '#004E89' }} />
                </div>
                <h3 className="text-xl font-bold mb-2">Build Portfolio</h3>
                <p className="text-muted-foreground">
                  Show employers real contributions to actual projects. Stand out in job applications.
                </p>
              </div>

              <div className="p-6 rounded-lg bg-card border hover:border-green-500 transition-all duration-300 hover:scale-105">
                <div className="mb-4 flex justify-center">
                  <PublicIcon sx={{ fontSize: 60, color: '#06D6A0' }} />
                </div>
                <h3 className="text-xl font-bold mb-2">Join Community</h3>
                <p className="text-muted-foreground">
                  Connect with developers worldwide, make friends, and become part of something bigger.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Path Selection */}
        <section className="relative z-10 py-20 px-4 bg-muted/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-4">
              Choose Your Path
            </h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              No matter your experience level, there's a perfect starting point for you!
            </p>

            <div className="grid md:grid-cols-3 gap-8">
              <Link href="/docs/issues/beginner" className="group">
                <div className="p-8 rounded-lg bg-card border-2 border-green-500 hover:bg-green-500/10 transition-all duration-300 hover:scale-105">
                  <div className="mb-4 flex justify-center group-hover:scale-110 transition-transform">
                    <CheckCircleIcon sx={{ fontSize: 80, color: '#06D6A0' }} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Absolute Beginner</h3>
                  <p className="text-muted-foreground mb-4">
                    Never made a pull request? Start here!
                  </p>
                  <ul className="text-sm space-y-2 text-left">
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#06D6A0' }} /> No coding required
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#06D6A0' }} /> Step-by-step guides
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#06D6A0' }} /> Beginner-friendly issues
                    </li>
                  </ul>
                </div>
              </Link>

              <Link href="/docs/issues/intermediate" className="group">
                <div className="p-8 rounded-lg bg-card border-2 border-yellow-500 hover:bg-yellow-500/10 transition-all duration-300 hover:scale-105">
                  <div className="mb-4 flex justify-center group-hover:scale-110 transition-transform">
                    <StarIcon sx={{ fontSize: 80, color: '#FFD60A' }} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Some Experience</h3>
                  <p className="text-muted-foreground mb-4">
                    Ready for a challenge? Try these!
                  </p>
                  <ul className="text-sm space-y-2 text-left">
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#FFD60A' }} /> Real coding tasks
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#FFD60A' }} /> Learn new tech
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#FFD60A' }} /> Intermediate issues
                    </li>
                  </ul>
                </div>
              </Link>

              <Link href="/docs/issues/advanced" className="group">
                <div className="p-8 rounded-lg bg-card border-2 border-red-500 hover:bg-red-500/10 transition-all duration-300 hover:scale-105">
                  <div className="mb-4 flex justify-center group-hover:scale-110 transition-transform">
                    <EmojiEventsIcon sx={{ fontSize: 80, color: '#EF476F' }} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Advanced Developer</h3>
                  <p className="text-muted-foreground mb-4">
                    Looking for complex tasks? Here you go!
                  </p>
                  <ul className="text-sm space-y-2 text-left">
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#EF476F' }} /> Complex features
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#EF476F' }} /> Architecture work
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon sx={{ fontSize: 16, color: '#EF476F' }} /> Advanced issues
                    </li>
                  </ul>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative z-10 py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-4">
              Ready to Make Your First Contribution?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of developers making their first open source contribution to AryanVBW projects this Hacktoberfest!
            </p>
            <Link
              href="/docs/getting-started"
              className="inline-flex items-center gap-3 px-12 py-6 bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 text-white text-xl font-bold rounded-lg hover:scale-105 transition-transform duration-300 shadow-2xl"
            >
              Let's Get Started! <RocketLaunchIcon sx={{ fontSize: 32 }} />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}

