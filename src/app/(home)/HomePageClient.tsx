'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Dynamically import heavy components for better performance
const PixelBlast = dynamic(() => import('@/components/PixelBlast').then(mod => ({ default: mod.PixelBlast })), {
  ssr: false,
  loading: () => null,
});

const LaserFlow = dynamic(() => import('@/components/LaserFlow').then(mod => ({ default: mod.LaserFlow })), {
  ssr: false,
  loading: () => null,
});

const LogoCarousel = dynamic(() => import('@/components/LogoCarousel').then(mod => ({ default: mod.LogoCarousel })), {
  ssr: false,
  loading: () => <div className="h-32 w-full animate-pulse bg-muted/20 rounded-lg"></div>,
});

// Dynamically import GitHubGlobe to avoid SSR issues and improve performance
const GitHubGlobe = dynamic(() => import('@/components/GitHubGlobe').then(mod => mod.GitHubGlobe), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[700px] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading Interactive Globe...</p>
      </div>
    </div>
  ),
});

// Lazy load MUI icons for better performance
const RocketLaunchIcon = dynamic(() => import('@mui/icons-material/RocketLaunch'), { ssr: false });
const AssignmentIcon = dynamic(() => import('@mui/icons-material/Assignment'), { ssr: false });
const SchoolIcon = dynamic(() => import('@mui/icons-material/School'), { ssr: false });
const WorkIcon = dynamic(() => import('@mui/icons-material/Work'), { ssr: false });
const PublicIcon = dynamic(() => import('@mui/icons-material/Public'), { ssr: false });
const KeyboardArrowDownIcon = dynamic(() => import('@mui/icons-material/KeyboardArrowDown'), { ssr: false });
const CheckCircleIcon = dynamic(() => import('@mui/icons-material/CheckCircle'), { ssr: false });
const StarIcon = dynamic(() => import('@mui/icons-material/Star'), { ssr: false });
const EmojiEventsIcon = dynamic(() => import('@mui/icons-material/EmojiEvents'), { ssr: false });
export default function HomePageClient() {

  return (
    <>
      {/* Animated backgrounds */}
      <PixelBlast
        color="#FF6B35"
        pixelSize={4}
        patternDensity={0.8}
        rippleSpeed={0.5}
        edgeFade={0.3}
        enableRipples={true}
        rippleIntensityScale={2.0}
        rippleThickness={0.15}
      />
      <LaserFlow
        color="#FF6B35"
        horizontalBeamOffset={0.0}
        verticalBeamOffset={0.0} /* Changed to 0.0 to originate from navbar */
        flowSpeed={0.15}
        verticalSizing={2.5} /* Increased from 1.5 to 2.5 for longer vertical length */
        horizontalSizing={0.8}
        decay={1.8}
        flowStrength={0.3}
        fogIntensity={0.8}
        wispSpeed={5.0}
        wispDensity={1.2}
      />

      <main className="relative flex flex-1 flex-col">
        {/* Hero Section - Adjusted to appear below LaserFlow */}
        <section className="relative flex flex-col items-center justify-center min-h-[85vh] px-4 text-center pt-48 md:pt-56">
          <div className="max-w-4xl mx-auto space-y-6 z-10">
            {/* Main heading - Positioned below LaserFlow effect */}
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 bg-clip-text text-transparent animate-gradient mt-8">
              Open Source Contribution Guide
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Your complete guide to <span className="font-bold text-orange-500">Hacktoberfest, Google Summer of Code, and more</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Link
                href="/docs"
                className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-lg hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-orange-500/50 flex items-center justify-center gap-2"
              >
                <RocketLaunchIcon /> Start Your Journey
              </Link>
              <Link
                href="/docs/hacktoberfest/issues"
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

        {/* GitHub Globe Section */}
        <section className="relative z-10 py-20 px-4 -mt-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-orange-500 via-red-500 to-purple-500 bg-clip-text text-transparent">
                Join the Global Open Source Community
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Connect with developers from around the world and contribute to projects that matter
              </p>
            </div>
            <div className="w-full h-[700px] relative">
              <div className="absolute inset-0 bg-gradient-radial from-orange-500/5 via-transparent to-transparent blur-3xl pointer-events-none"></div>
              <GitHubGlobe />
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground opacity-70">
                🌍 Contributors from <span className="font-bold text-orange-500">150+ countries</span> are making a difference
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="relative z-10 py-20 px-4 bg-gradient-to-b from-transparent via-muted/20 to-transparent">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 bg-clip-text text-transparent">
                Why Contribute to Open Source?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join millions of developers worldwide and unlock incredible opportunities
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="group p-8 rounded-xl bg-gradient-to-br from-card to-card/50 border-2 border-transparent hover:border-orange-500 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/20">
                <div className="mb-6 flex justify-center transform group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
                  <div className="p-4 rounded-full bg-orange-500/10 group-hover:bg-orange-500/20 transition-colors">
                    <SchoolIcon sx={{ fontSize: 60, color: '#FF6B35' }} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center group-hover:text-orange-500 transition-colors">
                  Learn & Grow
                </h3>
                <p className="text-muted-foreground text-center leading-relaxed">
                  Practice real-world coding, get feedback from experienced developers, and build your skills through hands-on experience.
                </p>
                <div className="mt-4 flex justify-center">
                  <div className="h-1 w-0 group-hover:w-20 bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-500 rounded-full"></div>
                </div>
              </div>

              <div className="group p-8 rounded-xl bg-gradient-to-br from-card to-card/50 border-2 border-transparent hover:border-blue-500 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20">
                <div className="mb-6 flex justify-center transform group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
                  <div className="p-4 rounded-full bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                    <WorkIcon sx={{ fontSize: 60, color: '#004E89' }} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center group-hover:text-blue-500 transition-colors">
                  Build Portfolio
                </h3>
                <p className="text-muted-foreground text-center leading-relaxed">
                  Show employers real contributions to actual projects. Stand out in job applications with proven experience.
                </p>
                <div className="mt-4 flex justify-center">
                  <div className="h-1 w-0 group-hover:w-20 bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-500 rounded-full"></div>
                </div>
              </div>

              <div className="group p-8 rounded-xl bg-gradient-to-br from-card to-card/50 border-2 border-transparent hover:border-green-500 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/20">
                <div className="mb-6 flex justify-center transform group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
                  <div className="p-4 rounded-full bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                    <PublicIcon sx={{ fontSize: 60, color: '#06D6A0' }} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center group-hover:text-green-500 transition-colors">
                  Join Community
                </h3>
                <p className="text-muted-foreground text-center leading-relaxed">
                  Connect with developers worldwide, make friends, and become part of something bigger than yourself.
                </p>
                <div className="mt-4 flex justify-center">
                  <div className="h-1 w-0 group-hover:w-20 bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Path Selection */}
        <section className="relative z-10 py-20 px-4 bg-gradient-to-b from-muted/30 via-muted/50 to-muted/30">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 bg-clip-text text-transparent">
                Choose Your Path
              </h2>
              <p className="text-center text-lg text-muted-foreground mb-4 max-w-2xl mx-auto">
                No matter your experience level, there's a perfect starting point for you!
              </p>
              <div className="flex justify-center">
                <div className="h-1 w-32 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full"></div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Link href="/docs/issues/beginner" className="group">
                <div className="relative p-8 rounded-xl bg-gradient-to-br from-card to-card/50 border-2 border-green-500 hover:bg-green-500/10 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/30 overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                  <div className="relative z-10">
                    <div className="mb-6 flex justify-center group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-500">
                      <div className="p-4 rounded-full bg-green-500/20 group-hover:bg-green-500/30 transition-colors">
                        <CheckCircleIcon sx={{ fontSize: 80, color: '#06D6A0' }} />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-center group-hover:text-green-500 transition-colors">
                      Absolute Beginner
                    </h3>
                    <p className="text-muted-foreground mb-6 text-center">
                      Never made a pull request? Start here!
                    </p>
                    <ul className="space-y-3 text-left">
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#06D6A0' }} />
                        <span className="text-sm">No coding required</span>
                      </li>
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform delay-75">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#06D6A0' }} />
                        <span className="text-sm">Step-by-step guides</span>
                      </li>
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform delay-100">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#06D6A0' }} />
                        <span className="text-sm">Beginner-friendly issues</span>
                      </li>
                    </ul>
                    <div className="mt-6 flex justify-center">
                      <div className="px-6 py-2 rounded-full bg-green-500/20 text-green-500 text-sm font-semibold group-hover:bg-green-500 group-hover:text-white transition-all">
                        Start Learning →
                      </div>
                    </div>
                  </div>
                </div>
              </Link>

              <Link href="/docs/issues/intermediate" className="group">
                <div className="relative p-8 rounded-xl bg-gradient-to-br from-card to-card/50 border-2 border-yellow-500 hover:bg-yellow-500/10 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/30 overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                  <div className="relative z-10">
                    <div className="mb-6 flex justify-center group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-500">
                      <div className="p-4 rounded-full bg-yellow-500/20 group-hover:bg-yellow-500/30 transition-colors">
                        <StarIcon sx={{ fontSize: 80, color: '#FFD60A' }} />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-center group-hover:text-yellow-500 transition-colors">
                      Some Experience
                    </h3>
                    <p className="text-muted-foreground mb-6 text-center">
                      Ready for a challenge? Try these!
                    </p>
                    <ul className="space-y-3 text-left">
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#FFD60A' }} />
                        <span className="text-sm">Real coding tasks</span>
                      </li>
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform delay-75">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#FFD60A' }} />
                        <span className="text-sm">Learn new tech</span>
                      </li>
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform delay-100">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#FFD60A' }} />
                        <span className="text-sm">Intermediate issues</span>
                      </li>
                    </ul>
                    <div className="mt-6 flex justify-center">
                      <div className="px-6 py-2 rounded-full bg-yellow-500/20 text-yellow-500 text-sm font-semibold group-hover:bg-yellow-500 group-hover:text-white transition-all">
                        Take Challenge →
                      </div>
                    </div>
                  </div>
                </div>
              </Link>

              <Link href="/docs/issues/advanced" className="group">
                <div className="relative p-8 rounded-xl bg-gradient-to-br from-card to-card/50 border-2 border-red-500 hover:bg-red-500/10 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-red-500/30 overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                  <div className="relative z-10">
                    <div className="mb-6 flex justify-center group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-500">
                      <div className="p-4 rounded-full bg-red-500/20 group-hover:bg-red-500/30 transition-colors">
                        <EmojiEventsIcon sx={{ fontSize: 80, color: '#EF476F' }} />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-center group-hover:text-red-500 transition-colors">
                      Advanced Developer
                    </h3>
                    <p className="text-muted-foreground mb-6 text-center">
                      Looking for complex tasks? Here you go!
                    </p>
                    <ul className="space-y-3 text-left">
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#EF476F' }} />
                        <span className="text-sm">Complex features</span>
                      </li>
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform delay-75">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#EF476F' }} />
                        <span className="text-sm">Architecture work</span>
                      </li>
                      <li className="flex items-center gap-3 group-hover:translate-x-2 transition-transform delay-100">
                        <CheckCircleIcon sx={{ fontSize: 20, color: '#EF476F' }} />
                        <span className="text-sm">Advanced issues</span>
                      </li>
                    </ul>
                    <div className="mt-6 flex justify-center">
                      <div className="px-6 py-2 rounded-full bg-red-500/20 text-red-500 text-sm font-semibold group-hover:bg-red-500 group-hover:text-white transition-all">
                        Show Skills →
                      </div>
                    </div>
                  </div>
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
              Join thousands of developers making their first open source contribution through programs like Hacktoberfest and Google Summer of Code!
            </p>
            <Link
              href="/docs"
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

