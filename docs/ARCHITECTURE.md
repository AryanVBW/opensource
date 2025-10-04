# System Architecture

## Overview

The GitHub Integration System is a comprehensive solution for tracking and displaying GitHub issues and contributors with analytics, rankings, and beautiful visualizations.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         GitHub API                               │
│  (Source: AryanVBW repositories, issues, contributors)          │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ Fetch Data
                         │
         ┌───────────────┴───────────────┐
         │                               │
         ▼                               ▼
┌─────────────────┐            ┌─────────────────┐
│  Sync Scripts   │            │ GitHub Actions  │
│  (Manual Run)   │            │  (Automated)    │
├─────────────────┤            ├─────────────────┤
│ • sync-issues   │            │ • Scheduled     │
│ • sync-contrib  │            │ • Manual        │
└────────┬────────┘            └────────┬────────┘
         │                               │
         │ Transform & Store             │
         │                               │
         └───────────────┬───────────────┘
                         │
                         ▼
         ┌───────────────────────────────┐
         │      Supabase Database        │
         │  (PostgreSQL + REST API)      │
         ├───────────────────────────────┤
         │ Tables:                       │
         │ • repositories                │
         │ • issues                      │
         │ • contributors                │
         │ • contributions               │
         └───────────────┬───────────────┘
                         │
                         │ REST API
                         │
         ┌───────────────┴───────────────┐
         │                               │
         ▼                               ▼
┌─────────────────┐            ┌─────────────────┐
│  Issues Page    │            │Contributors Page│
│  (Next.js)      │            │   (Next.js)     │
├─────────────────┤            ├─────────────────┤
│ • Filtering     │            │ • Rankings      │
│ • Search        │            │ • Badges        │
│ • Statistics    │            │ • Profiles      │
│ • MUI Cards     │            │ • MUI Cards     │
└─────────────────┘            └─────────────────┘
         │                               │
         └───────────────┬───────────────┘
                         │
                         ▼
         ┌───────────────────────────────┐
         │         End Users             │
         │  (Browse issues & contributors)│
         └───────────────────────────────┘
```

## Component Details

### 1. Data Sources

#### GitHub API
- **Purpose**: Primary data source for all information
- **Endpoints Used**:
  - `/users/{username}/repos` - List repositories
  - `/repos/{owner}/{repo}/issues` - List issues
  - `/repos/{owner}/{repo}/contributors` - List contributors
  - `/repos/{owner}/{repo}/stats/contributors` - Detailed stats
  - `/users/{username}` - User profile details

#### Authentication
- Uses GitHub Personal Access Token
- Required scopes: `repo`, `read:user`, `read:org`
- Rate limits: 5,000 requests/hour (authenticated)

### 2. Data Processing Layer

#### Sync Scripts

**sync-issues-to-supabase.js**
```
Input: GitHub repositories
Process:
  1. Fetch all public repositories
  2. For each repository:
     - Fetch open and closed issues
     - Extract metadata and labels
     - Determine difficulty level
     - Transform to database schema
  3. Upsert to Supabase
Output: Populated issues and repositories tables
```

**sync-contributors.js**
```
Input: GitHub repositories
Process:
  1. Fetch contributors for each repository
  2. For each contributor:
     - Fetch detailed profile
     - Calculate contribution metrics
     - Fetch commit statistics
     - Extract social links
  3. Calculate rankings
  4. Assign badges
  5. Upsert to Supabase
Output: Populated contributors and contributions tables
```

#### GitHub Actions Workflow
- **Trigger Options**:
  - Manual dispatch (workflow_dispatch)
  - Scheduled (cron: daily at 2 AM UTC)
  - Push to main (on script changes)
- **Jobs**:
  1. `sync-issues`: Runs issue sync script
  2. `sync-contributors`: Runs contributor sync script
  3. `notify-completion`: Reports status

### 3. Data Storage Layer

#### Supabase Database

**Schema Design**:

```sql
repositories (1) ──< (N) issues
repositories (1) ──< (N) contributions
contributors (1) ──< (N) contributions
```

**Table Relationships**:
- One repository has many issues
- One repository has many contributions
- One contributor has many contributions
- Issues reference repositories (foreign key)
- Contributions reference both contributors and repositories

**Indexes**:
- `idx_issues_repository_id` - Fast filtering by repository
- `idx_issues_state` - Fast filtering by state
- `idx_issues_difficulty` - Fast filtering by difficulty
- `idx_contributors_rank` - Fast sorting by rank
- `idx_contributors_total_contributions` - Fast sorting by contributions

### 4. Presentation Layer

#### Issues Page (`/issues/supabase`)

**Features**:
- Real-time data from Supabase
- Multiple filter options:
  - State (open/closed)
  - Difficulty (beginner/intermediate/advanced)
  - Repository
  - Search query
- Statistics dashboard
- Responsive MUI cards
- Direct links to GitHub

**Data Flow**:
```
User Action → Filter State → API Request → Supabase → Transform → Display
```

#### Contributors Page (`/contributors`)

**Features**:
- Podium display for top 3
- Ranking system
- Badge display
- Social links integration
- Contribution metrics
- Profile cards with avatars

**Data Flow**:
```
Page Load → Fetch Contributors → Fetch Contributions → Merge Data → Display
```

### 5. API Layer

#### Supabase REST API

**Base URL**: `https://vivek.supabase.co/rest/v1/`

**Authentication**:
- Header: `apikey: {SUPABASE_ANON_KEY}`
- Header: `Authorization: Bearer {SUPABASE_ANON_KEY}`

**Common Queries**:

```javascript
// Get all open issues
GET /issues?state=eq.open&order=created_at.desc

// Get beginner issues
GET /issues?difficulty_level=eq.beginner

// Get top 10 contributors
GET /contributors?order=total_contributions.desc&limit=10

// Get issues for specific repository
GET /issues?repository_id=eq.123
```

## Data Flow Diagrams

### Issue Sync Flow

```
GitHub API
    │
    ├─> Fetch Repositories
    │       │
    │       └─> For Each Repo
    │               │
    │               ├─> Fetch Open Issues
    │               ├─> Fetch Closed Issues
    │               │
    │               └─> Transform Data
    │                       │
    │                       ├─> Extract Labels
    │                       ├─> Determine Difficulty
    │                       ├─> Format Timestamps
    │                       │
    │                       └─> Upsert to Supabase
    │                               │
    │                               ├─> repositories table
    │                               └─> issues table
    │
    └─> Complete
```

### Contributor Sync Flow

```
Supabase DB
    │
    ├─> Fetch Repositories
    │       │
    │       └─> For Each Repo
    │               │
    │               ├─> Fetch Contributors (GitHub)
    │               │       │
    │               │       └─> For Each Contributor
    │               │               │
    │               │               ├─> Fetch Profile Details
    │               │               ├─> Fetch Commit Stats
    │               │               ├─> Extract Social Links
    │               │               │
    │               │               └─> Aggregate Metrics
    │               │
    │               └─> Calculate Rankings
    │                       │
    │                       ├─> Sort by Contributions
    │                       ├─> Assign Ranks
    │                       ├─> Assign Badges
    │                       │
    │                       └─> Upsert to Supabase
    │                               │
    │                               ├─> contributors table
    │                               └─> contributions table
    │
    └─> Complete
```

## Technology Stack

### Backend
- **Node.js**: Runtime for sync scripts
- **GitHub REST API**: Data source
- **Supabase**: Database and REST API
- **PostgreSQL**: Database engine

### Frontend
- **Next.js 15**: React framework
- **React 19**: UI library
- **Material-UI (MUI)**: Component library
- **TypeScript**: Type safety

### DevOps
- **GitHub Actions**: CI/CD and automation
- **npm scripts**: Task automation

## Security Considerations

### Authentication & Authorization
- GitHub token stored in environment variables
- Supabase anon key safe for client-side use
- No sensitive data exposed in frontend

### Data Privacy
- Only public repository data collected
- No private information stored
- User consent implied through public profiles

### Rate Limiting
- GitHub API: 5,000 requests/hour (authenticated)
- Supabase: Generous free tier limits
- Delays implemented between requests

## Performance Optimizations

### Database
- Indexed columns for fast queries
- Efficient schema design
- Batch upserts for bulk operations

### Frontend
- Client-side filtering for instant results
- Lazy loading for large datasets
- Optimized re-renders with React

### API
- Pagination support
- Selective field fetching
- Caching strategies

## Scalability

### Current Capacity
- Handles 100+ repositories
- Supports 1000+ issues
- Manages 500+ contributors

### Future Enhancements
- Implement caching layer (Redis)
- Add CDN for static assets
- Implement pagination for large datasets
- Add real-time updates with WebSockets

## Monitoring & Logging

### GitHub Actions
- Workflow run logs
- Artifact uploads for debugging
- Status notifications

### Supabase
- Query performance monitoring
- API usage tracking
- Error logging

### Application
- Console logging in development
- Error boundaries in React
- User-friendly error messages

## Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

### Environment Variables
- Development: `.env.local`
- Production: Platform-specific (Vercel, etc.)
- CI/CD: GitHub Secrets

## Maintenance

### Regular Tasks
- Monitor GitHub API rate limits
- Review Supabase usage
- Update dependencies
- Backup database

### Troubleshooting
- Check GitHub Actions logs
- Review Supabase logs
- Verify environment variables
- Test API endpoints

---

For implementation details, see [GITHUB_INTEGRATION_README.md](../GITHUB_INTEGRATION_README.md)

