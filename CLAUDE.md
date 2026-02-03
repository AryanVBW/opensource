# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RepoSage is a GitHub integration system for tracking issues and contributors with analytics, rankings, and visualizations. It's built with Next.js 15, React 19, TypeScript, Supabase (PostgreSQL), and MUI.

## Commands

```bash
# Development
npm run dev          # Start Next.js dev server with Turbopack (localhost:3000)
npm run build        # Production build
npm run lint         # Run ESLint

# Data sync scripts
npm run sync:issues       # Sync GitHub issues to Supabase
npm run sync:contributors # Sync GitHub contributors to Supabase
npm run sync:all          # Run both sync scripts

# Backend (Express server in /backend)
cd backend && npm run dev    # Development with tsx watch
cd backend && npm run build  # Compile TypeScript
cd backend && npm start      # Run compiled server
```

## Architecture

### Directory Structure
- `src/app/` - Next.js App Router pages and API routes
- `src/components/` - React components (MUI-based, Three.js visualizations)
- `src/lib/` - Core utilities: Supabase client, GitHub API wrapper, caching, types
- `scripts/` - Data sync scripts (JS) and SQL migration files
- `backend/` - Express API server (TypeScript)
- `background/` - Standalone Three.js particle effects demo
- `content/` - MDX documentation content (Fumadocs)
- `docs/` - Project documentation

### Key Routes
- `app/(home)` - Landing page
- `app/docs` - Documentation (Fumadocs MDX)
- `app/contributors` - Contributor rankings with podium display
- `app/contributors/[username]` - Individual contributor profiles
- `app/repositories` - Repository listing
- `app/admin` - Admin dashboard (role-protected)
- `app/mentor` - Mentor interface for PR reviews
- `app/auth/login` - GitHub OAuth via Supabase

### API Structure
- `/api/admin/*` - Admin operations (stats, PR management, mentor roles)
- `/api/mentor/*` - Mentor operations (PR rating, contributor management)
- `/api/contributors/*` - Public contributor data and PR history
- `/api/search` - Documentation search (Fumadocs)

### Data Flow
1. GitHub API is the primary data source
2. Sync scripts (`scripts/sync-*.js`) fetch and transform data
3. Data stored in Supabase (PostgreSQL) tables: `repositories`, `issues`, `contributors`, `contributions`, `pr_review_assignments`, `pr_reviews`, `user_profiles`
4. Next.js frontend queries Supabase directly via `@supabase/ssr`

### Authentication
- Supabase Auth with GitHub OAuth
- Three user roles: `user`, `mentor`, `admin`
- Row Level Security (RLS) policies enforce role-based access
- API routes verify JWT tokens and roles before operations

## Key Files

- `src/lib/supabase.ts` - Supabase server client creation
- `src/lib/supabaseClient.ts` - Supabase browser client
- `src/lib/github-api.ts` - GitHub API wrapper with rate limiting
- `src/lib/database.types.ts` - Generated Supabase TypeScript types
- `src/lib/tracked-repositories.ts` - List of tracked GitHub repos
- `scripts/sync-issues.js` - GitHub issues sync logic
- `scripts/sync-contributors.js` - Contributors sync with ranking/badge calculation

## Environment Variables

Required in `.env.local` (see `.env.example`):
- `GITHUB_TOKEN` - GitHub PAT with `repo`, `read:user` scopes
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
