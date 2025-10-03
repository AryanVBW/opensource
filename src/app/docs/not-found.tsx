"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DocsNotFound() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to coming-soon page after 3 seconds
    const timer = setTimeout(() => {
      router.push('/coming-soon');
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="text-center space-y-6 px-4 max-w-2xl mx-auto">
        {/* Icon */}
        <div className="text-6xl mb-4">
          📝
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-purple-500 bg-clip-text text-transparent">
          Documentation Coming Soon
        </h1>

        {/* Description */}
        <p className="text-lg text-muted-foreground">
          This documentation page is currently being written and will be available soon!
        </p>

        {/* Coming Soon Badge */}
        <div className="inline-block px-4 py-2 bg-orange-500/10 border border-orange-500/30 rounded-full">
          <span className="text-orange-500 font-semibold">🚧 Under Construction 🚧</span>
        </div>

        {/* Redirect Message */}
        <p className="text-sm text-muted-foreground animate-pulse">
          Redirecting to Coming Soon page in 3 seconds...
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
          <Link
            href="/docs"
            className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all transform hover:scale-105"
          >
            📚 Browse Available Docs
          </Link>
          <Link
            href="/"
            className="px-6 py-3 bg-secondary text-secondary-foreground font-semibold rounded-lg hover:bg-secondary/90 transition-all transform hover:scale-105"
          >
            🏠 Back to Home
          </Link>
          <Link
            href="/coming-soon"
            className="px-6 py-3 border-2 border-orange-500 text-orange-500 font-semibold rounded-lg hover:bg-orange-500 hover:text-white transition-all transform hover:scale-105"
          >
            🔮 View All Coming Soon
          </Link>
        </div>

        {/* Progress Bar */}
        <div className="w-full max-w-xs mx-auto mt-8">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-orange-500 via-red-500 to-purple-500 animate-progress" 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
