# Admin Dashboard Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Admin Dashboard (Frontend)                   │
│                     /src/app/admin/page.tsx                      │
└──────────────┬──────────────────────────────────────────────────┘
               │
               │ HTTP Requests (JWT Auth)
               │
┌──────────────┴──────────────────────────────────────────────────┐
│                      API Layer (Backend)                         │
│                    /src/app/api/admin/*                          │
├──────────────────────────────────────────────────────────────────┤
│  GET  /api/admin/stats              → Dashboard Statistics      │
│  GET  /api/admin/all-prs            → PR List with Reviews      │
│  GET  /api/admin/mentors            → User List with Stats      │
│  PATCH /api/admin/mentors           → Update User Role          │
│  DELETE /api/admin/delete-assignment → Remove PR Assignment     │
│  POST /api/mentor/rate-pr           → Submit PR Review          │
└──────────────┬──────────────────────────────────────────────────┘
               │
               │ Supabase Client SDK
               │
┌──────────────┴──────────────────────────────────────────────────┐
│                    Database Layer (PostgreSQL)                   │
│                         Supabase                                 │
├──────────────────────────────────────────────────────────────────┤
│  Tables:                                                         │
│  • user_profiles          → User info & roles                   │
│  • pr_review_assignments  → PR assignments to mentors           │
│  • pr_reviews            → Review ratings & comments            │
│                                                                  │
│  Views:                                                          │
│  • pr_rating_summary      → Aggregated PR ratings               │
│  • contributor_rating_summary → Contributor overall ratings     │
│                                                                  │
│  Security:                                                       │
│  • Row Level Security (RLS) Policies                            │
│  • Role-based access control                                    │
└──────────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
AdminDashboardPage (Main Component)
│
├── Header
│   ├── Title & Description
│   ├── User Info Display
│   └── Action Buttons
│       ├── Sync PRs Button
│       └── Sign Out Button
│
├── Error/Success Messages
│   ├── Error Banner (red)
│   └── Success Banner (green)
│
├── Tab Navigation
│   ├── Overview Tab
│   ├── PR Reviews Tab
│   ├── Mentors Tab
│   └── Assign PR Tab
│
├── Tab Content (Conditional Rendering)
│   │
│   ├── [Overview Tab]
│   │   └── Statistics Grid
│   │       ├── StatCard (Total PRs)
│   │       ├── StatCard (Premium PRs)
│   │       ├── StatCard (Reviewed)
│   │       ├── StatCard (Pending)
│   │       ├── StatCard (Total Reviews)
│   │       ├── StatCard (Avg Rating)
│   │       ├── StatCard (Spam Flags)
│   │       └── StatCard (Active Mentors)
│   │
│   ├── [PR Reviews Tab]
│   │   ├── Filter Controls
│   │   │   ├── Filter Dropdown
│   │   │   └── Search Input
│   │   └── PR Table
│   │       ├── Table Headers
│   │       └── Table Rows
│   │           ├── PR Info
│   │           ├── Rating Badge
│   │           ├── Review Count
│   │           ├── Status Badge
│   │           └── Action Buttons
│   │               ├── Review Button → Opens Modal
│   │               └── Delete Button → Confirms & Deletes
│   │
│   ├── [Mentors Tab]
│   │   └── Mentors Table
│   │       ├── Table Headers
│   │       └── Table Rows
│   │           ├── User Info
│   │           ├── Role Dropdown (Editable)
│   │           ├── Review Count
│   │           └── Join Date
│   │
│   └── [Assign PR Tab]
│       └── Assignment Form
│           ├── Mentor Select
│           ├── Contributor Input
│           ├── Repo Slug Input
│           ├── PR Number Input
│           ├── PR Title Input (optional)
│           ├── PR URL Input (optional)
│           ├── Premium Checkbox
│           └── Submit Button
│
└── Review Modal (Conditional)
    ├── Modal Overlay
    └── Modal Content
        ├── PR Information
        ├── Existing Reviews List
        ├── Review Form
        │   ├── Rating Input (1-10)
        │   ├── Comments Textarea
        │   └── Spam Flag Checkbox
        └── Action Buttons
            ├── Submit Review Button
            └── Cancel Button
```

## Data Flow Diagrams

### 1. Loading Dashboard Statistics

```
User Opens Admin Page
         │
         ▼
┌─────────────────────┐
│ bootstrap()         │
│ - Check auth        │
│ - Load profile      │
│ - Verify admin role │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ fetchStats()        │
│ - Call API          │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ GET /api/admin/stats            │
│ - Query all tables              │
│ - Calculate aggregations        │
│ - Return JSON                   │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────┐
│ Update UI           │
│ - Display stats     │
│ - Render cards      │
└─────────────────────┘
```

### 2. Reviewing a PR

```
User Clicks "Review" Button
         │
         ▼
┌─────────────────────┐
│ openReviewModal()   │
│ - Set reviewingPR   │
│ - Check existing    │
│ - Pre-fill form     │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Modal Opens         │
│ - Show PR info      │
│ - Show reviews      │
│ - Show form         │
└──────┬──────────────┘
       │
User Fills Form & Submits
       │
       ▼
┌─────────────────────┐
│ handleSubmitReview()│
└──────┬──────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ POST /api/mentor/rate-pr        │
│ - Validate auth                 │
│ - Validate input                │
│ - Upsert pr_reviews             │
│ - Return success                │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────┐
│ Update UI           │
│ - Close modal       │
│ - Refresh PR list   │
│ - Update stats      │
└─────────────────────┘
```

### 3. Updating Mentor Role

```
Admin Changes Role Dropdown
         │
         ▼
┌─────────────────────────┐
│ handleUpdateMentorRole()│
└──────┬──────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│ PATCH /api/admin/mentors        │
│ - Validate auth (admin only)    │
│ - Update user_profiles.role     │
│ - Return updated profile        │
└──────┬──────────────────────────┘
       │
       ▼
┌─────────────────────┐
│ Update UI           │
│ - Refresh mentors   │
│ - Update stats      │
└─────────────────────┘
```

### 4. Filtering PRs

```
User Selects Filter or Enters Search
         │
         ▼
┌─────────────────────┐
│ useEffect Triggers  │
│ - Watch filterType  │
│ - Watch searchQuery │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ fetchPRs()          │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ GET /api/admin/all-prs              │
│ ?filter=premium&search=username     │
│ - Apply filter logic                │
│ - Apply search pattern              │
│ - Join with pr_reviews              │
│ - Calculate aggregates              │
│ - Return filtered results           │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────┐
│ Update UI           │
│ - Display PRs       │
│ - Show count        │
└─────────────────────┘
```

## State Management

```typescript
// Authentication State
profile: UserProfile | null
loading: boolean
error: string | null

// Navigation State
activeTab: 'overview' | 'prs' | 'mentors' | 'assign'

// Data State
stats: Stats | null
prsWithReviews: PRWithReviews[]
mentors: MentorWithStats[]
assignments: AssignmentRow[]

// Filter State
filterType: 'all' | 'premium' | 'reviewed' | 'pending' | 'spam'
searchQuery: string

// Form State (Assign Tab)
selectedMentorId: string
contributorUsername: string
repoSlug: string
prNumber: string
prTitle: string
prUrl: string
isPremium: boolean
savingAssignment: boolean

// Review Modal State
reviewingPR: PRWithReviews | null
reviewRating: number (1-10)
reviewComments: string
reviewIsSpam: boolean
submittingReview: boolean

// Sync State
syncingPRs: boolean
syncMessage: string | null
```

## Security Layers

```
┌─────────────────────────────────────────┐
│ Layer 1: Frontend Guard                 │
│ - Check auth.getUser()                  │
│ - Verify profile.role === 'admin'       │
│ - Redirect non-admins                   │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│ Layer 2: API Authentication             │
│ - Validate Bearer token                 │
│ - Verify user exists                    │
│ - Check admin role in profile           │
│ - Return 401/403 if unauthorized        │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│ Layer 3: Row Level Security (RLS)       │
│ - Database policies enforce access      │
│ - Admins/mentors can read reviews       │
│ - Admins/mentors can write reviews      │
│ - Only admins can modify roles          │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│ Layer 4: Business Logic Validation      │
│ - Cannot change own role                │
│ - Rating must be 1-10                   │
│ - Required fields validation            │
│ - Prevent duplicate assignments         │
└─────────────────────────────────────────┘
```

## Database Schema (Relevant Tables)

```sql
-- user_profiles
┌──────────────────────────────────────────┐
│ id           │ uuid (PK, FK to auth)     │
│ email        │ text                      │
│ github_username │ text (unique)          │
│ display_name │ text                      │
│ role         │ text (user/mentor/admin)  │
│ created_at   │ timestamp                 │
└──────────────────────────────────────────┘

-- pr_review_assignments
┌──────────────────────────────────────────┐
│ id           │ serial (PK)               │
│ mentor_id    │ uuid (FK, nullable)       │
│ contributor_username │ text             │
│ repo_slug    │ text                      │
│ pr_number    │ integer                   │
│ pr_title     │ text (nullable)           │
│ pr_url       │ text (nullable)           │
│ is_premium   │ boolean                   │
│ created_at   │ timestamp                 │
└──────────────────────────────────────────┘

-- pr_reviews
┌──────────────────────────────────────────┐
│ id           │ serial (PK)               │
│ assignment_id│ integer (FK)              │
│ reviewer_id  │ uuid (FK)                 │
│ rating       │ integer (1-10)            │
│ is_spam      │ boolean                   │
│ comments     │ text (nullable)           │
│ created_at   │ timestamp                 │
│ updated_at   │ timestamp                 │
│ UNIQUE(assignment_id, reviewer_id)       │
└──────────────────────────────────────────┘
```

## Performance Considerations

### Database Optimizations
- Indexes on frequently queried columns
- Views for complex aggregations
- Connection pooling via Supabase

### Frontend Optimizations
- Lazy loading of tab content (useEffect dependencies)
- Conditional rendering of modal
- Debounced search input (can be added)
- Memoized calculations (can be added)

### API Optimizations
- Single endpoint returns all needed data
- Aggregations done in database
- JWT token validation cached
- Service role key for admin operations

## Error Handling

```
Error Source              → Handler                    → User Feedback
─────────────────────────────────────────────────────────────────────
Auth failure              → Redirect to login          → Navigate away
Profile load error        → Set error state            → Error banner
API 500 error             → Catch in async function    → Error banner
Network error             → Catch in fetch             → Error banner
Validation error          → Form validation            → Inline error
Database error            → API returns 500            → Error banner
RLS policy block          → API returns 403            → "Not authorized"
Token expired             → API returns 401            → Redirect login
```

## Testing Checklist

- [ ] Load dashboard as admin
- [ ] Load dashboard as non-admin (should redirect)
- [ ] Switch between all tabs
- [ ] Apply each filter type
- [ ] Search for PRs
- [ ] Review a PR
- [ ] Update existing review
- [ ] Delete PR assignment
- [ ] Change user role
- [ ] Assign new PR
- [ ] Sync PRs from backend
- [ ] Handle API errors gracefully
- [ ] Mobile responsive layout
- [ ] Modal opens and closes
- [ ] Statistics update after actions
