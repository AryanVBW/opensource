# Admin Dashboard Enhancement Guide

## Overview

The Admin PR Review Dashboard has been completely redesigned with an enhanced UI and comprehensive functionality to manage mentors, review PRs, and oversee the entire review system.

## New Features

### 🎯 Tab-Based Navigation

Four distinct sections for better organization:

1. **Overview Tab** - Statistics dashboard with key metrics
2. **PR Reviews Tab** - Advanced PR management and review interface
3. **Mentors Tab** - User role management and mentor statistics
4. **Assign PR Tab** - Create new PR review assignments

### 📊 Statistics Dashboard (Overview Tab)

Real-time statistics displayed in a beautiful card layout:

- **Total PRs** - All PR assignments in the system
- **Premium PRs** - PRs from premium repositories
- **Reviewed** - PRs that have been reviewed at least once
- **Pending** - PRs waiting for reviews
- **Total Reviews** - Count of all reviews submitted
- **Avg Rating** - Average rating across all reviews
- **Spam Flags** - Number of PRs flagged as spam
- **Active Mentors** - Number of mentors and admins

### 🔍 Advanced PR Management (PR Reviews Tab)

#### Filtering Options:
- **All PRs** - Show all assignments
- **Premium Only** - Filter premium PRs
- **Reviewed** - Show only reviewed PRs
- **Pending Review** - Show PRs without any reviews
- **Spam Flagged** - Show PRs marked as spam

#### Search Functionality:
- Search by contributor username
- Search by repository slug
- Search by PR title

#### PR Table Features:
- Contributor username
- Repository slug
- PR number with clickable link (if URL available)
- PR title (if available)
- **Aggregate Rating** - Combined rating from all mentor reviews with color coding:
  - 🟢 Green: 8-10 (Excellent)
  - 🟡 Yellow: 6-7.9 (Good)
  - 🟠 Orange: 4-5.9 (Needs Improvement)
  - 🔴 Red: 1-3.9 (Poor)
- **Review Count** - Number of reviews with spam flag indicator
- **Status Badge** - Premium/Standard indicator
- **Action Buttons**:
  - **Review** - Open review modal to rate the PR
  - **Delete** - Remove the PR assignment

### 📝 Review Modal

Admins can review any PR directly from the dashboard:

1. **Existing Reviews Display**:
   - Shows all previous reviews with ratings
   - Displays reviewer names and comments
   - Shows spam flags

2. **Review Form**:
   - Rating slider (1-10)
   - Comments text area (optional)
   - Spam flag checkbox
   - Submit/Cancel buttons

3. **Smart Pre-filling**:
   - If admin has already reviewed, form is pre-filled with existing values
   - Can update existing reviews

### 👥 Mentor Management (Mentors Tab)

Comprehensive user management interface:

#### Mentor Table:
- Display name
- GitHub username with clickable link
- Email address
- **Role Dropdown** (inline editing):
  - User
  - Mentor
  - Admin
- Review count (number of reviews submitted)
- Join date

#### Role Management:
- Change user roles with a single click
- Admin cannot change their own role (safety feature)
- Changes take effect immediately

### ➕ Assign PR (Assign Tab)

Enhanced PR assignment form:

- **Mentor Selection** - Dropdown of all mentors and admins
- **Contributor Username** - GitHub username (required)
- **Repository Slug** - Format: owner/repository (required)
- **PR Number** - Positive integer (required)
- **PR Title** - Optional for better identification
- **PR URL** - Optional GitHub PR link
- **Premium Checkbox** - Mark as premium PR

## API Endpoints

### Admin Statistics
```
GET /api/admin/stats
```
Returns comprehensive statistics for the overview dashboard.

### Get All PRs with Reviews
```
GET /api/admin/all-prs?filter=<type>&search=<query>
```
Fetches all PR assignments with aggregated review data.

**Query Parameters:**
- `filter`: all | premium | reviewed | pending | spam
- `search`: Search string for contributor/repo/title

### Get All Mentors
```
GET /api/admin/mentors
```
Returns all users with their review counts.

### Update Mentor Role
```
PATCH /api/admin/mentors
Body: { userId: string, role: 'user' | 'mentor' | 'admin' }
```
Updates a user's role.

### Delete PR Assignment
```
DELETE /api/admin/delete-assignment?id=<assignmentId>
```
Deletes a PR assignment and associated reviews.

### Submit/Update Review (Existing)
```
POST /api/mentor/rate-pr
Body: { assignmentId: number, rating: number, isSpam: boolean, comments: string }
```
Admins can use the mentor review endpoint to submit their own reviews.

## UI/UX Enhancements

### Color Scheme
- **Primary**: Orange/Red gradient for admin theme
- **Success**: Green for positive actions
- **Warning**: Yellow/Orange for caution
- **Danger**: Red for destructive actions
- **Info**: Blue for informational elements

### Visual Feedback
- Hover effects on all interactive elements
- Smooth transitions and animations
- Loading states for all async operations
- Color-coded ratings for quick visual assessment
- Badge indicators for status (Premium, Spam, etc.)

### Responsive Design
- Flexible grid layouts
- Scrollable tables for mobile devices
- Modal overlays with click-outside-to-close
- Adaptive card layouts

## Workflow Examples

### Example 1: Review a PR
1. Navigate to **PR Reviews** tab
2. Use filters/search to find the PR
3. Click **Review** button
4. Enter rating (1-10)
5. Add optional comments
6. Flag as spam if necessary
7. Click **Submit Review**

### Example 2: Promote User to Mentor
1. Navigate to **Mentors** tab
2. Find the user in the table
3. Change role dropdown from "User" to "Mentor"
4. Role is updated automatically

### Example 3: Monitor System Health
1. Navigate to **Overview** tab
2. Review all statistics cards
3. Check for high spam flags
4. Monitor average ratings
5. Ensure mentors are active

### Example 4: Assign New PR
1. Navigate to **Assign PR** tab
2. Select mentor from dropdown
3. Enter contributor username
4. Enter repo slug (e.g., owner/repo)
5. Enter PR number
6. Optionally add title and URL
7. Check "Premium" if applicable
8. Click **Assign PR to Mentor**

## Security Considerations

- All endpoints require admin role authentication
- Admins cannot change their own role
- Row Level Security (RLS) policies enforce access control
- All mutations are logged in database
- Token-based authentication via Supabase

## Performance Optimizations

- Lazy loading of tab content (only loads when tab is active)
- Efficient database queries with proper indexes
- Aggregated ratings calculated in real-time
- Minimal re-renders with React state management

## Future Enhancements

Potential features for future iterations:

1. **Bulk Actions** - Select multiple PRs for batch operations
2. **Export Data** - Export PR reviews to CSV/JSON
3. **Analytics Charts** - Visual graphs for statistics
4. **Email Notifications** - Alert mentors of new assignments
5. **Activity Log** - Audit trail of all admin actions
6. **Advanced Filters** - Date ranges, rating ranges, etc.
7. **Review Templates** - Pre-defined comment templates
8. **Mentor Leaderboard** - Gamification for active reviewers

## Troubleshooting

### Reviews Not Showing
- Ensure RLS policies are properly applied
- Check that user has admin role in `user_profiles` table
- Verify Supabase environment variables are set

### Cannot Update Mentor Role
- Only admins can change roles
- Admins cannot change their own role
- Check for database connection errors

### Statistics Not Loading
- Verify API endpoint is accessible
- Check browser console for errors
- Ensure `/api/admin/stats` route is deployed

## Support

For issues or questions:
1. Check browser console for errors
2. Verify database schema is up to date
3. Review RLS policies in Supabase
4. Check API endpoint responses in Network tab
5. Refer to `docs/QUICK_FIX.md` for common solutions
