# Contributors PR Tracking System

## Overview

This update adds comprehensive pull request tracking for contributors across 140+ major open-source repositories. Each contributor now has a detailed profile page showing all their PRs with categorization, statistics, rankings, and special recognition badges.

## New Features

### 1. **Individual Contributor Profiles**
Each contributor now has a dedicated profile page at `/contributors/[username]` that displays:

- **User Information**: Avatar, name, bio, company, location, GitHub followers
- **Contribution Statistics**: Total PRs, merged PRs, open PRs, closed PRs
- **Achievement Badges**: Earned based on contribution milestones
  - 🏆 Century Contributor (100+ PRs)
  - ⭐ Half Century (50+ PRs)
  - 🌟 Quarter Century (25+ PRs)
  - 🔀 Merge Master (50+ merged PRs)
  - ✅ Merger (25+ merged PRs)
  - 🌐 Polyglot (20+ repositories)
  - 📚 Multi-Repo (10+ repositories)
  - 💯 High Merge Rate (80%+ merge rate with 10+ PRs)

- **Contributor Levels**: Based on total PR count
  - **Legendary** (100+ PRs) - Gold
  - **Expert** (50+ PRs) - Silver
  - **Advanced** (25+ PRs) - Bronze
  - **Intermediate** (10+ PRs) - Orange
  - **Beginner** (<10 PRs) - Green

- **Repository-Specific Statistics**: Breakdown of contributions per repository
- **Pull Requests List**: Filterable by status (All, Merged, Open, Closed)

### 2. **Clickable Contributor Cards**
All contributor cards on the main `/contributors` page are now clickable and link to their individual profile pages.

### 3. **Tracked Repositories (140+)**

The system tracks contributions across major open-source projects including:

#### JavaScript/TypeScript Frameworks
- React, Vue.js, Angular, Svelte, Next.js, Nuxt
- TypeScript, Node.js, Deno, Bun
- Astro, Solid, SvelteKit

#### Build Tools & Bundlers
- Vite, Webpack, Turbopack, Babel

#### Testing Frameworks
- Jest, Cypress, Mocha, Chai, Supertest
- React Testing Library

#### State Management
- Redux, Redux Toolkit, Zustand, Pinia

#### Backend Frameworks
- Express, Fastify, Hono, Django, Flask
- Nitro, Capacitor, Cordova

#### Databases & ORMs
- Supabase, Prisma, Drizzle ORM, Mongoose
- PostgreSQL, MySQL, SQLite, DuckDB, CockroachDB

#### UI Frameworks & Libraries
- Material UI, ShadCN UI, Tailwind CSS, DaisyUI
- Materialize CSS, Quasar, Ionic

#### Graphics & Visualization
- Three.js, D3, Chart.js, Recharts, Highcharts
- P5.js, PixiJS, Plotly.js

#### Animation Libraries
- GSAP, Animate.css, Theatre.js, Parallax JS

#### Desktop & Mobile
- Electron, Tauri, React Native

#### Development Tools
- VS Code, Prettier, ESLint, Git, GitHub CLI
- Nodemon, Coolify, Excalidraw

#### Utilities
- Lodash, Axios, Zod, Moment, date-fns
- Octokit, dotenv

...and many more! See `src/lib/tracked-repositories.ts` for the complete list.

## Technical Implementation

### API Routes

#### `GET /api/contributors/[username]/prs`
Fetches all pull requests for a specific user across tracked repositories.

**Response:**
```json
{
  "user": {
    "login": "username",
    "name": "Full Name",
    "avatar_url": "...",
    "bio": "...",
    "company": "...",
    "location": "...",
    ...
  },
  "stats": {
    "total": 150,
    "merged": 120,
    "open": 15,
    "closed": 15,
    "repositories": ["owner/repo1", "owner/repo2"],
    "categories": {
      "React": 50,
      "Backend": 30,
      ...
    }
  },
  "repositoryStats": [
    {
      "name": "react",
      "fullName": "facebook/react",
      "url": "https://github.com/facebook/react",
      "total": 25,
      "merged": 20,
      "open": 3,
      "closed": 2
    },
    ...
  ],
  "prs": [...]
}
```

### GitHub API Integration

New functions in `src/lib/github-api.ts`:

- `fetchUserPRsFromRepo()` - Fetch PRs from a single repository
- `fetchUserPRsAcrossRepos()` - Fetch PRs across multiple repositories
- `fetchPRDetails()` - Get detailed PR information
- `fetchGitHubUser()` - Get user profile information

### Repository Configuration

File: `src/lib/tracked-repositories.ts`

Contains:
- `TRACKED_REPOSITORIES` - Array of 140+ repositories with metadata
- `FEATURED_CONTRIBUTORS` - Initial list of featured contributors
- Helper functions for repository lookup and categorization

### Featured Contributors

The system starts with three featured contributors:
- **aryanvbw**
- **id-87**
- **Parth10P**

## File Structure

```
src/
├── app/
│   ├── api/
│   │   └── contributors/
│   │       └── [username]/
│   │           └── prs/
│   │               └── route.ts         # PR fetching API
│   └── contributors/
│       ├── page.tsx                     # Main contributors list (updated)
│       └── [username]/
│           └── page.tsx                 # Individual profile page
└── lib/
    ├── github-api.ts                    # GitHub API utilities (extended)
    └── tracked-repositories.ts          # Repository configuration (new)
```

## Color Coding

Pull requests are color-coded for easy identification:

- **Merged**: 🟢 Green (`#06D6A0`)
- **Open**: 🔵 Blue (`#004E89`)
- **Closed**: 🔴 Pink (`#DC267F`)

## Ranking System

Contributors are ranked based on:
1. **Primary**: Total number of PRs
2. **Secondary**: Number of merged PRs
3. **Tertiary**: Number of repositories contributed to

Special recognition is given for:
- High merge rates (80%+ with significant contributions)
- Multi-repository contributions
- Milestone achievements (25, 50, 100+ PRs)

## Performance Considerations

- **Caching**: API responses are cached for 5 minutes
- **Rate Limiting**: Requests are queued with delays to avoid GitHub API rate limits
- **Pagination**: Only the 100 most recent PRs are displayed on profile pages
- **Lazy Loading**: Background animations are loaded client-side only

## Usage

### Viewing All Contributors
Navigate to `/contributors` to see the hall of fame with top 3 contributors on a podium and all other contributors below.

### Viewing Individual Profiles
Click on any contributor card or navigate to `/contributors/[username]` (e.g., `/contributors/aryanvbw`)

### Adding New Contributors
Simply add GitHub usernames to the `FEATURED_CONTRIBUTORS` array in `src/lib/tracked-repositories.ts`. The system will automatically fetch their PRs from all tracked repositories.

### Adding New Repositories
Add repository information to the `TRACKED_REPOSITORIES` array:

```typescript
{
  name: 'Repository Name',
  owner: 'github-owner',
  repo: 'repo-name',
  url: 'https://github.com/owner/repo',
  category: 'Category Name'
}
```

## Environment Variables

Ensure you have set up:
```
NEXT_PUBLIC_GITHUB_TOKEN=your_github_personal_access_token
```

This is crucial for avoiding rate limits when fetching data from many repositories.

## Future Enhancements

Potential additions:
- 📊 Contribution timeline/heatmap
- 🏅 More badge types
- 📈 Trending contributors
- 🔍 Advanced filtering and search
- 💬 PR comments statistics
- 🔥 Contribution streaks
- 🌍 Geographic distribution map
- 📱 Mobile app support

## Notes

- The system respects GitHub API rate limits with built-in retry logic
- All data is fetched in real-time from GitHub's API
- Contributor profiles update automatically when they make new contributions
- The system only tracks public pull requests
- Bot accounts and the repository owner are excluded from Hall of Fame rankings

## Support

For issues or feature requests, please check the existing issues or create a new one in the repository.

---

**Last Updated**: November 13, 2025
**Version**: 1.0.0
