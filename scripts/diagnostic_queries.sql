# Diagnostic Queries for Contributor Data

## Purpose
Use these queries in Supabase SQL Editor to diagnose and verify contributor data before and after running the migration.

## Before Migration - Data Validation

### 1. Check Total Contributors and PRs
```sql
-- See how many unique contributors and total PRs exist
SELECT 
  COUNT(DISTINCT contributor_username) as unique_contributors,
  COUNT(*) as total_prs,
  COUNT(*) FILTER (WHERE is_premium = true) as premium_prs,
  COUNT(*) FILTER (WHERE is_premium = false) as non_premium_prs
FROM pr_review_assignments
WHERE contributor_username IS NOT NULL;
```

### 2. Check for Missing Timestamp Fields
```sql
-- Find PRs with missing timestamp data
SELECT 
  COUNT(*) as total_missing,
  COUNT(*) FILTER (WHERE created_at IS NULL) as missing_created_at,
  COUNT(*) FILTER (WHERE updated_at IS NULL) as missing_updated_at,
  COUNT(*) FILTER (WHERE merged_at IS NULL AND closed_at IS NULL) as open_prs
FROM pr_review_assignments;
```

### 3. List Top Contributors
```sql
-- See top 10 contributors by PR count
SELECT 
  contributor_username,
  COUNT(*) as total_prs,
  COUNT(*) FILTER (WHERE is_premium = true) as premium_prs,
  COUNT(*) FILTER (WHERE merged_at IS NOT NULL) as merged_prs
FROM pr_review_assignments
WHERE contributor_username IS NOT NULL
GROUP BY contributor_username
ORDER BY total_prs DESC
LIMIT 10;
```

### 4. Check for NULL Usernames
```sql
-- Find PRs with NULL usernames (these will be excluded from views)
SELECT COUNT(*) as prs_with_null_username
FROM pr_review_assignments
WHERE contributor_username IS NULL;
```

## After Migration - Verification

### 5. Verify All Contributors Appear in View
```sql
-- Check if any contributors are missing from the materialized view
SELECT * FROM check_missing_contributors() 
WHERE in_view = false;

-- If this returns any rows, those contributors are missing!
```

### 6. Compare Counts
```sql
-- Ensure counts match between table and views
SELECT 
  'pr_review_assignments' as source,
  COUNT(DISTINCT contributor_username) as unique_contributors,
  COUNT(*) as total_prs
FROM pr_review_assignments
WHERE contributor_username IS NOT NULL

UNION ALL

SELECT 
  'contributor_prs view' as source,
  COUNT(*) as unique_contributors,
  SUM(total_prs) as total_prs
FROM contributor_prs

UNION ALL

SELECT 
  'premium_contributor_rankings view' as source,
  COUNT(*) as unique_contributors,
  SUM(total_prs) as total_prs
FROM premium_contributor_rankings;
```

### 7. Check Specific User
```sql
-- Verify a specific user appears correctly
-- Replace 'username' with actual GitHub username
SELECT 
  username,
  total_prs,
  open_prs,
  closed_prs,
  merged_prs,
  jsonb_array_length(pr_list) as pr_list_count
FROM contributor_prs
WHERE username = 'username';

-- Also check premium view
SELECT 
  username,
  total_prs,
  merged_prs
FROM premium_contributor_rankings
WHERE username = 'username';
```

### 8. Verify Trigger is Active
```sql
-- Check that auto-refresh trigger exists and is enabled
SELECT 
  tgname as trigger_name,
  tgenabled as enabled,
  tgtype as trigger_type
FROM pg_trigger
WHERE tgname = 'trigger_refresh_contributor_prs';

-- Should return 1 row with enabled = 'O' (origin)
```

## Troubleshooting Queries

### 9. Find Contributors in Table But Not in View
```sql
-- This should return empty after migration
SELECT DISTINCT pra.contributor_username
FROM pr_review_assignments pra
WHERE pra.contributor_username IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM contributor_prs cp 
    WHERE cp.username = pra.contributor_username
  );
```

### 10. Manual Refresh (if needed)
```sql
-- If contributors are missing, try manual refresh
REFRESH MATERIALIZED VIEW CONCURRENTLY contributor_prs;

-- Then re-check with query #9
```

### 11. Check PR Status Distribution
```sql
-- Verify status calculation is correct
SELECT 
  username,
  total_prs,
  open_prs,
  closed_prs,
  merged_prs,
  (open_prs + closed_prs + merged_prs) as sum_check
FROM contributor_prs
WHERE (open_prs + closed_prs + merged_prs) != total_prs
LIMIT 10;

-- Should return empty (sum should equal total)
```

### 12. Check for Duplicate PRs
```sql
-- Ensure no duplicate PR URLs exist
SELECT 
  pr_url,
  COUNT(*) as duplicate_count
FROM pr_review_assignments
GROUP BY pr_url
HAVING COUNT(*) > 1;

-- Should return empty
```

## Expected Results After Migration

✅ **Query #5** should return 0 rows (all contributors in view)  
✅ **Query #6** counts should match across all sources  
✅ **Query #8** should show trigger is enabled  
✅ **Query #9** should return 0 rows (no missing contributors)  
✅ **Query #11** should return 0 rows (status counts correct)  
✅ **Query #12** should return 0 rows (no duplicates)

## If Contributors Are Missing

1. Run **Query #9** to identify missing usernames
2. Check if they have NULL usernames with **Query #4**
3. Try manual refresh with **Query #10**
4. Re-run **Query #5** to verify
5. If still missing, check Supabase logs for errors
