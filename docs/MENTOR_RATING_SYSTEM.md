# Enhanced Mentor PR Review System

## Overview

The enhanced mentor review system allows **all mentors** to review **all premium-target PRs** from any contributor. The system aggregates ratings from multiple mentors to create a combined quality score that appears on both PRs and contributor profiles.

## Key Features

### 1. **Universal PR Access for Mentors**
- All mentors can now see and review ALL premium PRs, not just assigned ones
- No more assignment restrictions - mentors can review any PR they want
- Promotes collaborative quality assessment

### 2. **Combined Rating System**
- Each PR can receive multiple ratings from different mentors
- Ratings are aggregated to show:
  - Average rating (e.g., 7.5/10)
  - Star rating (e.g., ★★★★⯨)
  - Number of reviews
  - Spam flags (if any)

### 3. **Enhanced Mentor Dashboard**
- **Statistics Dashboard**: Shows total PRs, reviewed/unreviewed counts, and PRs needing attention
- **Smart Filtering**: 
  - All PRs
  - Unreviewed (by you)
  - Reviewed (by you)
  - High Rated (≥7/10)
  - Needs Attention (spam flags, low ratings, or no reviews)
- **Search**: Find PRs by username, repo, title, or PR number
- **Visual Indicators**: Color-coded cards show review status and quality

### 4. **Profile Integration**
- Contributor profiles now display:
  - Overall mentor rating average across all their premium PRs
  - Total number of reviewed PRs
  - Total reviews received
  - Spam flags (if any)
- Prominent "Mentor Review Score" card with star rating

### 5. **PR Table Enhancements**
- Premium PRs show mentor ratings directly in the table
- Rating badge displays:
  - Average rating with color coding (green for high, yellow for medium, red for low)
  - Star representation
  - Warning icon for spam flags

## Database Schema

### New/Modified Tables

#### `pr_review_assignments` (Modified)
- `mentor_id` is now nullable (PRs don't need to be assigned to specific mentors)
- Stores all premium PRs that can be reviewed

#### `pr_reviews` (Existing)
- Stores individual reviews from mentors
- Each mentor can rate each PR once
- Fields:
  - `assignment_id`: Links to the PR
  - `reviewer_id`: The mentor who reviewed
  - `rating`: Score from 1-10
  - `is_spam`: Boolean flag
  - `comments`: Optional feedback

#### New Views

**`pr_rating_summary`**
- Aggregates all reviews for each PR
- Shows average rating, review count, spam flags
- Used by the API to fetch PR ratings

**`contributor_rating_summary`**
- Aggregates ratings across all PRs for each contributor
- Shows overall average, total PRs reviewed, total reviews
- Used for profile displays

## API Endpoints

### 1. `GET /api/mentor/all-premium-prs`
**Purpose**: Fetch all premium PRs with aggregate ratings

**Authentication**: Requires mentor/admin role

**Response**:
```json
{
  "prs": [
    {
      "id": 123,
      "contributor_username": "johndoe",
      "repo_slug": "owner/repo",
      "pr_number": 456,
      "pr_title": "Fix bug in component",
      "pr_url": "https://github.com/...",
      "aggregate": {
        "totalReviews": 3,
        "avgRating": 7.5,
        "spamCount": 0,
        "hasUserReview": true
      },
      "userReview": {
        "rating": 8,
        "is_spam": false,
        "comments": "Good work"
      }
    }
  ]
}
```

### 2. `POST /api/mentor/rate-pr`
**Purpose**: Submit or update a rating for a PR

**Authentication**: Requires mentor/admin role

**Body**:
```json
{
  "assignmentId": 123,
  "rating": 8,
  "isSpam": false,
  "comments": "Great implementation"
}
```

**Response**:
```json
{
  "success": true,
  "review": { ... }
}
```

### 3. `GET /api/contributor/[username]/ratings`
**Purpose**: Get rating summary for a contributor

**Authentication**: Public (no auth required)

**Response**:
```json
{
  "username": "johndoe",
  "summary": {
    "totalReviewedPRs": 5,
    "totalReviews": 12,
    "overallAvgRating": 7.8,
    "spamFlags": 0
  },
  "prRatings": [...]
}
```

## Components

### `PRRatingBadge`
Displays rating for a single PR

**Props**:
- `avgRating`: Average rating (1-10)
- `totalReviews`: Number of reviews
- `spamCount`: Number of spam flags
- `size`: 'small' | 'medium' | 'large'

**Usage**:
```tsx
<PRRatingBadge 
  avgRating={7.5} 
  totalReviews={3} 
  spamCount={0}
  size="small"
/>
```

### `ContributorRatingSummary`
Displays overall rating summary for a contributor

**Props**:
- `overallRating`: Average across all PRs
- `totalReviewedPRs`: Number of PRs with ratings
- `totalReviews`: Total review count
- `spamFlags`: Total spam flags

**Usage**:
```tsx
<ContributorRatingSummary
  overallRating={7.8}
  totalReviewedPRs={5}
  totalReviews={12}
  spamFlags={0}
/>
```

## Setup Instructions

### 1. Database Setup
Run the SQL schema file to create views and indexes:

```bash
# Connect to your Supabase database and run:
psql -h your-db-host -U postgres -d postgres -f scripts/enhanced_mentor_ratings_schema.sql
```

Or use the Supabase SQL Editor to run the contents of `scripts/enhanced_mentor_ratings_schema.sql`

### 2. Environment Variables
Ensure these are set:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. Deploy
The system is ready to use once deployed. Mentors will automatically see the new interface.

## User Workflows

### For Mentors

1. **Access the Mentor Panel**
   - Navigate to `/mentor`
   - Must have 'mentor' or 'admin' role

2. **Review PRs**
   - Browse all premium PRs
   - Use filters to find PRs to review
   - Search for specific PRs
   - Click on contributor username to see their profile

3. **Submit Ratings**
   - Enter rating (1-10)
   - Optionally mark as spam
   - Add comments for feedback
   - Submit review

4. **Update Ratings**
   - Your existing review is shown
   - Update any time by re-submitting

### For Contributors

1. **View Ratings on Profile**
   - Visit `/pr-contributors/[username]`
   - See "Mentor Review Score" card with overall rating
   - View individual PR ratings in the PR table

2. **Understand Ratings**
   - ★★★★★ (8-10/10): Excellent quality
   - ★★★★⯨ (7-7.9/10): Good quality
   - ★★★⯨☆ (5-6.9/10): Average quality
   - ★★⯨☆☆ (<5/10): Needs improvement
   - ⚠️ Warning icon: Spam flags present

## Rating Guidelines for Mentors

### Rating Scale (1-10)

**9-10: Outstanding**
- Clean, well-documented code
- Comprehensive tests
- Follows all best practices
- Significant feature or fix

**7-8: Good**
- Quality code with minor issues
- Adequate testing
- Follows most best practices
- Useful contribution

**5-6: Average**
- Code works but could be improved
- Limited or no tests
- Some best practices missing
- Needs refinement

**3-4: Below Average**
- Functional but poorly implemented
- No tests
- Ignores best practices
- Significant improvements needed

**1-2: Poor**
- Broken or minimal code
- No consideration for quality
- Should not be merged

### When to Mark as Spam
- Trivial changes (whitespace only, README typos in unrelated repos)
- Auto-generated or bot PRs without value
- Duplicate submissions
- Off-topic or malicious changes

## Benefits

### For Mentors
- See the full picture of all contributions
- Collaborate on quality assessment
- Not restricted by assignments
- Better insights into contributor quality

### For Contributors
- Get feedback from multiple mentors
- Fair, balanced ratings
- Clear indication of quality
- Motivation to improve

### For the Project
- Better quality control
- Collaborative review process
- Transparent quality metrics
- Easier identification of top contributors

## Future Enhancements

Potential improvements:
- Weighted ratings based on mentor experience
- Category-specific ratings (code quality, tests, documentation)
- Review comments on profile
- Trending/featured contributors based on ratings
- Mentor leaderboard
- Email notifications for new reviews
- Review history and analytics

## Troubleshooting

### Ratings not showing
1. Check if PRs are marked as premium (`is_premium = true`)
2. Verify PR is in `pr_review_assignments` table
3. Check reviews exist in `pr_reviews` table
4. Ensure contributor username matches exactly

### Can't submit review
1. Verify you have mentor/admin role
2. Check session is valid
3. Ensure rating is between 1-10
4. Check API endpoint is accessible

### Profile not showing ratings
1. Verify PRs are premium PRs
2. Check username is correct (case-sensitive)
3. Ensure reviews have been submitted
4. Clear cache and refresh

## Support

For issues or questions:
1. Check database migrations are applied
2. Verify environment variables
3. Check browser console for errors
4. Review server logs for API errors

---

**Version**: 1.0.0  
**Last Updated**: November 2025
