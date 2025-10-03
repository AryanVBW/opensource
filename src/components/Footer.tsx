'use client';

import Link from 'next/link';
import GitHubIcon from '@mui/icons-material/GitHub';
import FavoriteIcon from '@mui/icons-material/Favorite';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 mt-auto border-t border-border/40 bg-background/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* About Section */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
              RepoSage Docs
            </h3>
            <p className="text-sm text-muted-foreground">
              Your complete guide to contributing to open source projects during Hacktoberfest 2025.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-foreground">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/docs/getting-started" className="text-muted-foreground hover:text-orange-500 transition-colors">
                  Getting Started
                </Link>
              </li>
              <li>
                <Link href="/issues" className="text-muted-foreground hover:text-orange-500 transition-colors">
                  Browse Issues
                </Link>
              </li>
              <li>
                <Link href="/repositories" className="text-muted-foreground hover:text-orange-500 transition-colors">
                  Repositories
                </Link>
              </li>
              <li>
                <Link href="/docs" className="text-muted-foreground hover:text-orange-500 transition-colors">
                  Documentation
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Section */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-foreground">Connect</h3>
            <div className="flex gap-4">
              <a
                href="https://github.com/AryanVBW"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-muted hover:bg-orange-500/20 transition-all duration-300 hover:scale-110"
                aria-label="GitHub"
              >
                <GitHubIcon sx={{ fontSize: 24 }} />
              </a>
            </div>
            <p className="text-sm text-muted-foreground">
              Join our community and start contributing!
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-border/40">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Copyright */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>© {currentYear} Vivek W. All rights reserved.</span>
            </div>

            {/* Made with Love */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Made with</span>
              <FavoriteIcon sx={{ fontSize: 16, color: '#EF476F' }} className="animate-pulse" />
              <span>for Open Source</span>
            </div>

            {/* Links */}
            <div className="flex gap-4 text-sm">
              <Link href="/docs/code-of-conduct" className="text-muted-foreground hover:text-orange-500 transition-colors">
                Code of Conduct
              </Link>
              <Link href="/docs/contributing" className="text-muted-foreground hover:text-orange-500 transition-colors">
                Contributing
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative gradient line */}
      <div className="h-1 bg-gradient-to-r from-orange-500 via-red-500 to-blue-500 opacity-50"></div>
    </footer>
  );
}

