# Admin Dashboard - Quick Reference

## 🚀 Quick Start

1. **Access**: Navigate to `/admin` (requires admin role)
2. **Four Tabs**: Overview, PR Reviews, Mentors, Assign PR
3. **Sync PRs**: Click "Sync PRs" button in header to fetch from backend

## 📊 Overview Tab

**Purpose**: Monitor system health at a glance

**Metrics**:
- Total PRs, Premium PRs, Reviewed, Pending
- Total Reviews, Avg Rating, Spam Flags, Active Mentors

**Action**: None - Read-only statistics

---

## 🔍 PR Reviews Tab

**Purpose**: Review and manage all PR assignments

### Filters:
```
All PRs | Premium Only | Reviewed | Pending Review | Spam Flagged
```

### Search:
- Search by: contributor, repo, or title

### Table Columns:
1. **Contributor** - GitHub username
2. **Repository** - owner/repo format
3. **PR** - Clickable link to GitHub PR
4. **Rating** - Color-coded aggregate rating
5. **Reviews** - Count with spam indicators
6. **Status** - Premium badge
7. **Actions** - Review or Delete buttons

### Actions:

#### Review Button:
1. Opens modal with existing reviews
2. Enter rating (1-10)
3. Add comments (optional)
4. Flag as spam (checkbox)
5. Submit

#### Delete Button:
- Confirms before deleting
- Removes PR assignment and all reviews

### Rating Colors:
- 🟢 8-10: Excellent
- 🟡 6-7.9: Good  
- 🟠 4-5.9: Needs Improvement
- 🔴 1-3.9: Poor

---

## 👥 Mentors Tab

**Purpose**: Manage user roles and view mentor statistics

### Table Columns:
1. **Name** - Display name
2. **GitHub** - Clickable username
3. **Email** - Contact email
4. **Role** - Dropdown (User/Mentor/Admin)
5. **Reviews** - Number of reviews submitted
6. **Joined** - Account creation date
7. **Actions** - Future: delete/suspend

### Change Role:
1. Find user in table
2. Click role dropdown
3. Select new role
4. Auto-saves immediately

**Note**: Cannot change your own role

---

## ➕ Assign PR Tab

**Purpose**: Create new PR assignments for mentors

### Form Fields:

**Required**:
- Mentor (dropdown)
- Contributor Username (github-handle)
- Repository Slug (owner/repo)
- PR Number (positive integer)

**Optional**:
- PR Title (for display)
- PR URL (GitHub link)
- Premium checkbox (default: checked)

### Submit:
Click "Assign PR to Mentor" button

---

## 🔧 Common Tasks

### Task: Review a Premium PR
```
1. Go to PR Reviews tab
2. Filter: "Premium Only"
3. Find PR and click "Review"
4. Enter rating and submit
```

### Task: Make User a Mentor
```
1. Go to Mentors tab
2. Find user
3. Change role to "Mentor"
```

### Task: Check System Health
```
1. Go to Overview tab
2. Check Pending PRs count
3. Check Avg Rating
4. Check Spam Flags
```

### Task: Remove Bad PR
```
1. Go to PR Reviews tab
2. Search for PR
3. Click "Delete" button
4. Confirm deletion
```

### Task: Find Spam PRs
```
1. Go to PR Reviews tab
2. Filter: "Spam Flagged"
3. Review flagged PRs
4. Take action (delete or investigate)
```

---

## 🎨 UI Elements

### Badges:
- **Premium** - Gold/orange gradient
- **Spam Flag** - Red with 🚩
- **Rating** - Color-coded by score

### Buttons:
- **Green** - Sync/Success actions
- **Blue** - Primary actions (Review, Submit)
- **Red** - Destructive actions (Delete)
- **Gray** - Secondary actions (Cancel, Sign Out)

---

## 📡 API Endpoints (for debugging)

```
GET  /api/admin/stats              - Dashboard statistics
GET  /api/admin/all-prs            - All PRs with reviews
GET  /api/admin/mentors            - All users with counts
PATCH /api/admin/mentors           - Update user role
DELETE /api/admin/delete-assignment - Remove PR assignment
POST /api/mentor/rate-pr           - Submit review (shared endpoint)
```

---

## 🐛 Troubleshooting

**Problem**: Can't see PRs
**Solution**: 
1. Check you're logged in as admin
2. Click "Sync PRs" button
3. Check browser console for errors

**Problem**: Reviews not showing
**Solution**:
1. Refresh page
2. Check RLS policies applied
3. Verify you have admin role

**Problem**: Can't change role
**Solution**:
1. Ensure you're not changing your own role
2. Check you have admin permissions
3. Refresh and try again

**Problem**: Statistics show 0
**Solution**:
1. No data in database yet
2. Click "Sync PRs" to populate
3. Create test assignments

---

## 🔐 Permissions

**Required Role**: `admin` in `user_profiles` table

**Database Access**:
- Read: All tables
- Write: `pr_review_assignments`, `pr_reviews`, `user_profiles`
- Delete: `pr_review_assignments`, `pr_reviews`

**API Access**: All admin and mentor endpoints

---

## 💡 Tips & Best Practices

1. **Review Regularly**: Check Overview tab daily
2. **Monitor Spam**: Review spam-flagged PRs weekly
3. **Promote Active Users**: Elevate contributors to mentors
4. **Sync Often**: Run "Sync PRs" before bulk operations
5. **Use Search**: Find specific PRs quickly with search
6. **Check Pending**: Ensure no PRs are stuck without reviews
7. **Track Ratings**: Monitor avg rating for quality control
8. **Document Changes**: Add comments when reviewing

---

## 📞 Need Help?

1. Check `docs/ADMIN_DASHBOARD_GUIDE.md` for details
2. Review `docs/QUICK_FIX.md` for common issues
3. Check Supabase dashboard for data issues
4. Verify RLS policies with `scripts/troubleshoot-mentor.sql`
