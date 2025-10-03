"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NotFound() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to coming-soon page after 3 seconds
    const timer = setTimeout(() => {
      router.push('/coming-soon');
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="text-center space-y-8 px-4">
        {/* 404 Animation */}
        <div className="space-y-4">
          <h1 className="text-9xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-purple-500 bg-clip-text text-transparent animate-pulse">
            404
          </h1>
          <h2 className="text-3xl md:text-4xl font-semibold text-white">
            Page Not Found
          </h2>
          <p className="text-xl text-gray-400 max-w-md mx-auto">
            Oops! The page you're looking for doesn't exist yet.
          </p>
        </div>

        {/* Coming Soon Message */}
        <div className="space-y-4">
          <p className="text-lg text-orange-400 font-medium animate-pulse">
            🚧 This page is coming soon! 🚧
          </p>
          <p className="text-gray-500 text-sm">
            Redirecting in 3 seconds...
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
          <Link
            href="/"
            className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-red-600 transition-all transform hover:scale-105 shadow-lg"
          >
            🏠 Go Home
          </Link>
          <Link
            href="/coming-soon"
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all transform hover:scale-105 shadow-lg"
          >
            🔮 View Coming Soon
          </Link>
          <Link
            href="/docs"
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-teal-600 transition-all transform hover:scale-105 shadow-lg"
          >
            📚 Browse Docs
          </Link>
        </div>

        {/* Progress Bar */}
        <div className="w-64 mx-auto mt-8">
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-500 to-purple-500 animate-progress" />
          </div>
        </div>
      </div>
    </div>
  );
}
