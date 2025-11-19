# Migration Guide: Enhanced Mentor Rating System

## Overview
This guide helps you migrate from the old mentor assignment system to the new collaborative rating system.

## Pre-Migration Checklist

- [ ] Backup your database
- [ ] Note down existing mentor assignments
- [ ] Verify all mentors have correct roles
- [ ] Check current PR assignment counts
- [ ] Save list of premium repositories

## Migration Steps

### Step 1: Backup Database

```sql
-- Export existing data
COPY pr_review_assignments TO '/tmp/pr_assignments_backup.csv' CSV HEADER;
COPY pr_reviews TO '/tmp/pr_reviews_backup.csv' CSV HEADER;
COPY user_profiles TO '/tmp/user_profiles_backup.csv' CSV HEADER;
```

### Step 2: Apply Schema Changes

Run the enhanced schema SQL file:

```sql
-- Option A: Via Supabase Dashboard
-- 1. Go to SQL Editor in Supabase Dashboard
-- 2. Copy contents of scripts/enhanced_mentor_ratings_schema.sql
-- 3. Execute

-- Option B: Via psql
psql -h your-db-host.supabase.co -U postgres -d postgres -f scripts/enhanced_mentor_ratings_schema.sql
```

### Step 3: Verify Schema Changes

```sql
-- Check if mentor_id is now nullable
SELECT 
    column_name, 
    is_nullable, 
    data_type 
FROM information_schema.columns 
WHERE table_name = 'pr_review_assignments' 
    AND column_name = 'mentor_id';
-- Should show: is_nullable = 'YES'

-- Verify views exist
SELECT table_name 
FROM information_schema.views 
WHERE table_schema = 'public' 
    AND table_name IN ('pr_rating_summary', 'contributor_rating_summary');
-- Should return both views

-- Check indexes
SELECT indexname 
FROM pg_indexes 
WHERE tablename = 'pr_reviews';
-- Should include: idx_pr_reviews_assignment_reviewer
```

### Step 4: Migrate Existing Assignments

The existing assignments remain valid. All PRs in `pr_review_assignments` are now visible to all mentors.

**No data migration needed** - existing assignments work as-is!

### Step 5: Update Environment Variables

Ensure these are set in your deployment:

```env
# Should already exist
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Verify this exists (needed for API routes)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Step 6: Deploy New Code

```bash
# Install dependencies (if any new ones)
npm install

# Build the application
npm run build

# Test locally first
npm run dev

# Deploy to production
vercel --prod
# or
npm run start
```

### Step 7: Verify Deployment

**Test Mentor Access:**
1. Log in as a mentor
2. Navigate to `/mentor`
3. Verify you see ALL premium PRs (not just assigned ones)
4. Check statistics dashboard displays correctly
5. Test filters and search

**Test Rating Submission:**
1. Select a PR
2. Enter rating (1-10)
3. Add optional comment
4. Submit
5. Verify rating appears in aggregate display
6. Refresh page - rating should persist

**Test Profile Display:**
1. Navigate to a contributor profile with premium PRs
2. Verify "Mentor Review Score" card appears
3. Check PR table shows rating badges
4. Verify aggregate calculations are correct

### Step 8: Populate Initial Ratings (Optional)

If you want to backfill ratings for existing assignments:

```sql
-- Example: Create placeholder reviews for existing assignments
-- (Only if you want historical data - not required)
INSERT INTO pr_reviews (assignment_id, reviewer_id, rating, is_spam, comments)
SELECT 
    pra.id,
    pra.mentor_id,
    7, -- Default rating
    false,
    'Migrated from old system'
FROM pr_review_assignments pra
LEFT JOIN pr_reviews pr ON pr.assignment_id = pra.id AND pr.reviewer_id = pra.mentor_id
WHERE pra.mentor_id IS NOT NULL
    AND pr.id IS NULL; -- Only insert where review doesn't exist
```

## Post-Migration Tasks

### 1. Notify Mentors

Send email/message to mentors:
```
Subject: New Mentor Review System is Live!

The mentor review panel has been upgraded with new features:

✨ See ALL premium PRs (not just assigned ones)
✨ Collaborative ratings from multiple mentors
✨ Smart filters and search
✨ Statistics dashboard
✨ Ratings now appear on contributor profiles

Visit /mentor to explore the new interface!
```

### 2. Monitor Initial Usage

```sql
-- Check review activity
SELECT 
    DATE(created_at) as review_date,
    COUNT(*) as reviews_submitted,
    COUNT(DISTINCT reviewer_id) as unique_mentors
FROM pr_reviews
WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY DATE(created_at)
ORDER BY review_date DESC;

-- Check rating distribution
SELECT 
    rating,
    COUNT(*) as count
FROM pr_reviews
GROUP BY rating
ORDER BY rating DESC;

-- Identify active mentors
SELECT 
    up.github_username,
    COUNT(pr.id) as reviews_submitted,
    ROUND(AVG(pr.rating), 2) as avg_rating_given
FROM pr_reviews pr
JOIN user_profiles up ON up.id = pr.reviewer_id
WHERE pr.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY up.id, up.github_username
ORDER BY reviews_submitted DESC;
```

### 3. Fine-Tune Permissions

```sql
-- Verify mentor roles
SELECT 
    github_username,
    role
FROM user_profiles
WHERE role IN ('mentor', 'admin')
ORDER BY github_username;

-- Grant new mentor role if needed
UPDATE user_profiles
SET role = 'mentor'
WHERE github_username IN ('username1', 'username2');
```

## Rollback Plan (if needed)

If you need to rollback:

### Option 1: Revert Code Only
```bash
# Revert to previous deployment
git revert HEAD
git push
vercel --prod
```

The old code will still work with the new schema since:
- `mentor_id` being nullable doesn't break old queries
- Views are unused by old code
- Old reviews still work

### Option 2: Full Rollback (Schema + Code)

```sql
-- Drop new views
DROP VIEW IF EXISTS pr_rating_summary;
DROP VIEW IF EXISTS contributor_rating_summary;

-- Drop new function
DROP FUNCTION IF EXISTS has_mentor_reviewed_pr;

-- Restore mentor_id constraint (if absolutely needed)
-- WARNING: This will fail if any rows have NULL mentor_id
ALTER TABLE pr_review_assignments 
ALTER COLUMN mentor_id SET NOT NULL;
```

Then revert code:
```bash
git revert HEAD
git push
vercel --prod
```

## Troubleshooting

### Issue: Mentors can't see PRs

**Check:**
```sql
-- Verify mentor role
SELECT role FROM user_profiles WHERE github_username = 'mentor_username';

-- Check if PRs exist
SELECT COUNT(*) FROM pr_review_assignments WHERE is_premium = true;
```

**Fix:**
- Ensure user has 'mentor' or 'admin' role
- Verify PRs are marked as premium
- Check session is valid

### Issue: Ratings not showing on profile

**Check:**
```sql
-- Verify reviews exist
SELECT * FROM pr_reviews pr
JOIN pr_review_assignments pra ON pra.id = pr.assignment_id
WHERE pra.contributor_username = 'username';

-- Check view
SELECT * FROM pr_rating_summary 
WHERE contributor_username = 'username';
```

**Fix:**
- Verify reviews have been submitted
- Check username matches exactly
- Ensure PRs are premium PRs
- Clear Next.js cache: `rm -rf .next`

### Issue: API returns 401/403

**Check:**
- User is logged in
- User has mentor/admin role
- Session token is valid
- SUPABASE_SERVICE_ROLE_KEY is set

**Fix:**
```bash
# Verify environment variables
echo $SUPABASE_SERVICE_ROLE_KEY

# Re-login if needed
# Visit /auth/login
```

### Issue: Ratings calculation incorrect

**Check:**
```sql
-- Manual calculation
SELECT 
    pra.contributor_username,
    pra.repo_slug,
    pra.pr_number,
    COUNT(pr.id) as review_count,
    AVG(pr.rating) as avg_rating
FROM pr_review_assignments pra
LEFT JOIN pr_reviews pr ON pr.assignment_id = pra.id
WHERE pra.contributor_username = 'username'
GROUP BY pra.id, pra.contributor_username, pra.repo_slug, pra.pr_number;
```

**Fix:**
- Refresh view if using cached data
- Check for duplicate reviews (shouldn't happen due to unique constraint)
- Verify rating values are in 1-10 range

## Data Validation

Run these queries after migration:

```sql
-- 1. Check all reviews are valid
SELECT COUNT(*) as invalid_reviews
FROM pr_reviews
WHERE rating < 1 OR rating > 10;
-- Should be 0

-- 2. Verify no orphaned reviews
SELECT COUNT(*) as orphaned_reviews
FROM pr_reviews pr
LEFT JOIN pr_review_assignments pra ON pra.id = pr.assignment_id
WHERE pra.id IS NULL;
-- Should be 0

-- 3. Check rating distribution is reasonable
SELECT 
    CASE 
        WHEN rating >= 8 THEN 'Excellent (8-10)'
        WHEN rating >= 6 THEN 'Good (6-7)'
        WHEN rating >= 4 THEN 'Average (4-5)'
        ELSE 'Poor (1-3)'
    END as quality_band,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as percentage
FROM pr_reviews
GROUP BY quality_band
ORDER BY MIN(rating) DESC;

-- 4. Check spam flag usage
SELECT 
    is_spam,
    COUNT(*) as count
FROM pr_reviews
GROUP BY is_spam;
```

## Success Metrics

After 1 week, check:
- [ ] At least 80% of mentors have logged in
- [ ] Average of 5+ reviews per premium PR
- [ ] Review distribution is reasonable (not all 10s or 1s)
- [ ] No critical errors in logs
- [ ] Page load times acceptable (<2s)
- [ ] Positive mentor feedback

## Support

If you encounter issues:
1. Check troubleshooting section above
2. Review server logs
3. Check browser console for errors
4. Verify database schema applied correctly
5. Test with a fresh browser session

---

**Migration Date**: ___________  
**Completed By**: ___________  
**Status**: ⬜ Not Started | ⬜ In Progress | ⬜ Completed | ⬜ Rolled Back
