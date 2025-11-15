# Quick Setup Guide

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://pqrvtigtirpgqkdchbit.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBxcnZ0aWd0aXJwZ3FrZGNoYml0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1MTY1MjQsImV4cCI6MjA3NTA5MjUyNH0.FWxuva4WPzA9MLto9YE8XmnUWRuHTAs1ERjoWUJUAvo
NEXT_PUBLIC_GITHUB_TOKEN=your_github_token_here
```

## GitHub Token Setup

To avoid GitHub API rate limits:

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name like "OpenSource Contributor Tracker"
4. Select scopes:
   - `public_repo` (or full `repo` if you want private repos)
   - `read:user`
5. Generate and copy the token
6. Add it to your `.env.local` file as `NEXT_PUBLIC_GITHUB_TOKEN`

## Running the Project

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Visit http://localhost:3000

## Testing the PR Tracking Feature

1. Visit `/contributors` to see all contributors
2. Click on any contributor card (e.g., aryanvbw, id-87, Parth10P)
3. Their profile page will load with:
   - All their public PRs across 140+ tracked repositories
   - Statistics (total, merged, open, closed)
   - Achievement badges
   - Repository-specific breakdown

## API Endpoints

- `GET /api/contributors/[username]/prs` - Fetches all PRs for a user

Example: http://localhost:3000/api/contributors/aryanvbw/prs

## Troubleshooting

### 404 on API routes
- Make sure the development server is running
- Check that the route file exists at `src/app/api/contributors/[username]/prs/route.ts`
- Restart the dev server: `npm run dev`

### Hydration Errors
- Fixed by properly awaiting params in Next.js 15
- If you see hydration warnings, clear your browser cache and restart the dev server

### Rate Limiting
- Add your GitHub token to `.env.local`
- The system has built-in retry logic and delays between requests
- PRs are cached for 5 minutes to reduce API calls

### Supabase Connection
- Verify your Supabase URL and anon key are correct
- Check that the contributors table exists in your Supabase project
- The MCP tools should help manage Supabase data

## File Structure

```
src/
├── app/
│   ├── api/
│   │   └── contributors/[username]/prs/route.ts  # PR fetching endpoint
│   └── contributors/
│       ├── page.tsx                               # Contributors list
│       └── [username]/page.tsx                    # Individual profile
└── lib/
    ├── github-api.ts                              # GitHub API utilities
    └── tracked-repositories.ts                    # 140+ tracked repos
```

## Features

✅ Track PRs across 140+ major open-source projects
✅ Color-coded PR status (Merged, Open, Closed)
✅ Achievement badges and contributor levels
✅ Repository-specific statistics
✅ Real-time data from GitHub API
✅ Automatic caching and rate limiting
✅ Mobile-responsive design
✅ Clickable contributor profiles

## Next Steps

- Add more contributors to `FEATURED_CONTRIBUTORS` in `tracked-repositories.ts`
- Customize tracked repositories
- Add your GitHub token to avoid rate limits
- Deploy to Vercel/Netlify with environment variables set
