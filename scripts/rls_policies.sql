-- Row Level Security (RLS) Policies for Enhanced Mentor Rating System
-- Run this after applying the main schema

-- Enable RLS on tables if not already enabled
ALTER TABLE pr_review_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE pr_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PR REVIEW ASSIGNMENTS POLICIES
-- ============================================================================

-- Allow authenticated users to read all premium PR assignments
CREATE POLICY "Users can view all premium PR assignments"
ON pr_review_assignments FOR SELECT
TO authenticated
USING (is_premium = true);

-- Allow admins to insert/update/delete assignments
CREATE POLICY "Admins can manage PR assignments"
ON pr_review_assignments FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  )
);

-- ============================================================================
-- PR REVIEWS POLICIES
-- ============================================================================

-- Allow authenticated users to read all reviews
CREATE POLICY "Users can view all reviews"
ON pr_reviews FOR SELECT
TO authenticated
USING (true);

-- Allow mentors/admins to create their own reviews
CREATE POLICY "Mentors can create reviews"
ON pr_reviews FOR INSERT
TO authenticated
WITH CHECK (
  reviewer_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND role IN ('mentor', 'admin')
  )
);

-- Allow mentors/admins to update their own reviews
CREATE POLICY "Mentors can update own reviews"
ON pr_reviews FOR UPDATE
TO authenticated
USING (
  reviewer_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND role IN ('mentor', 'admin')
  )
)
WITH CHECK (
  reviewer_id = auth.uid()
);

-- Allow mentors/admins to delete their own reviews
CREATE POLICY "Mentors can delete own reviews"
ON pr_reviews FOR DELETE
TO authenticated
USING (
  reviewer_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND role IN ('mentor', 'admin')
  )
);

-- ============================================================================
-- USER PROFILES POLICIES
-- ============================================================================

-- Allow all authenticated users to read user profiles
CREATE POLICY "Users can view all profiles"
ON user_profiles FOR SELECT
TO authenticated
USING (true);

-- Allow users to insert their own profile but only as mentors
CREATE POLICY "Users can insert own profile"
ON user_profiles FOR INSERT
TO authenticated
WITH CHECK (
  id = auth.uid()
  AND COALESCE(role, 'mentor') = 'mentor'
);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
ON user_profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (
  id = auth.uid()
  AND role = 'mentor'
);

-- Allow admins to update any profile
CREATE POLICY "Admins can update any profile"
ON user_profiles FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  )
);

-- ============================================================================
-- GRANT PERMISSIONS FOR VIEWS
-- ============================================================================

-- Grant select on views to authenticated users
GRANT SELECT ON pr_rating_summary TO authenticated;
GRANT SELECT ON contributor_rating_summary TO authenticated;

-- ============================================================================
-- ANON ACCESS (for public contributor rating API)
-- ============================================================================

-- Allow anonymous users to read PR assignments for contributor ratings
CREATE POLICY "Anon can view PR assignments for ratings"
ON pr_review_assignments FOR SELECT
TO anon
USING (is_premium = true);

-- Allow anonymous users to read reviews for public rating display
CREATE POLICY "Anon can view reviews for ratings"
ON pr_reviews FOR SELECT
TO anon
USING (true);

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check all policies
-- SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
-- FROM pg_policies
-- WHERE schemaname = 'public'
-- AND tablename IN ('pr_review_assignments', 'pr_reviews', 'user_profiles')
-- ORDER BY tablename, policyname;

COMMENT ON POLICY "Users can view all premium PR assignments" ON pr_review_assignments 
IS 'Allows authenticated users to see all premium PRs for mentor review';

COMMENT ON POLICY "Mentors can create reviews" ON pr_reviews 
IS 'Allows mentors and admins to submit reviews for PRs';

COMMENT ON POLICY "Anon can view PR assignments for ratings" ON pr_review_assignments 
IS 'Allows public API to fetch PR assignments for displaying ratings on profiles';
