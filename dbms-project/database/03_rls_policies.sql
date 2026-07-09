-- =====================================================
-- RepoSage — Row Level Security (RLS) Policies
-- DBMS Project: GitHub Contributor Analytics Platform
-- =====================================================
-- RLS ensures data access control at the database level.
-- Each table has policies for different roles:
--   • anon       — unauthenticated public users
--   • authenticated — logged-in users
--   • admin      — full management access
--   • mentor     — review and rate PRs
-- =====================================================

-- =====================================================
-- ENABLE RLS ON ALL PROTECTED TABLES
-- =====================================================

ALTER TABLE public.pr_review_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pr_reviews            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributor_prs       ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- PR REVIEW ASSIGNMENTS POLICIES
-- =====================================================

-- Authenticated users can view all premium PR assignments
CREATE POLICY "Users can view all premium PR assignments"
    ON public.pr_review_assignments FOR SELECT
    TO authenticated
    USING (is_premium = TRUE);

-- Admins can perform all operations on assignments
CREATE POLICY "Admins can manage PR assignments"
    ON public.pr_review_assignments FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Anonymous users can read premium assignments (public API)
CREATE POLICY "Anon can view PR assignments for ratings"
    ON public.pr_review_assignments FOR SELECT
    TO anon
    USING (is_premium = TRUE);

-- =====================================================
-- PR REVIEWS POLICIES
-- =====================================================

-- All authenticated users can read reviews
CREATE POLICY "Users can view all reviews"
    ON public.pr_reviews FOR SELECT
    TO authenticated
    USING (TRUE);

-- Mentors/admins can create their own reviews
CREATE POLICY "Mentors can create reviews"
    ON public.pr_reviews FOR INSERT
    TO authenticated
    WITH CHECK (
        reviewer_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('mentor', 'admin')
        )
    );

-- Mentors/admins can update their own reviews only
CREATE POLICY "Mentors can update own reviews"
    ON public.pr_reviews FOR UPDATE
    TO authenticated
    USING (
        reviewer_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('mentor', 'admin')
        )
    )
    WITH CHECK (reviewer_id = auth.uid());

-- Mentors/admins can delete their own reviews only
CREATE POLICY "Mentors can delete own reviews"
    ON public.pr_reviews FOR DELETE
    TO authenticated
    USING (
        reviewer_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('mentor', 'admin')
        )
    );

-- Anonymous users can read reviews (public rating display)
CREATE POLICY "Anon can view reviews for ratings"
    ON public.pr_reviews FOR SELECT
    TO anon
    USING (TRUE);

-- =====================================================
-- USER PROFILES POLICIES
-- =====================================================

-- All authenticated users can view profiles
CREATE POLICY "Users can view all profiles"
    ON public.user_profiles FOR SELECT
    TO authenticated
    USING (TRUE);

-- Users can create their own profile (as mentor only)
CREATE POLICY "Users can insert own profile"
    ON public.user_profiles FOR INSERT
    TO authenticated
    WITH CHECK (
        id = auth.uid()
        AND COALESCE(role, 'mentor') = 'mentor'
    );

-- Users can update only their own profile
CREATE POLICY "Users can update own profile"
    ON public.user_profiles FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid() AND role = 'mentor');

-- Admins can update any profile (role management)
CREATE POLICY "Admins can update any profile"
    ON public.user_profiles FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- =====================================================
-- CONTRIBUTOR PRS POLICIES
-- =====================================================

-- Public read access for contributor PR aggregates
CREATE POLICY "Allow read for anon"
    ON public.contributor_prs FOR SELECT
    USING (TRUE);

-- Authenticated users can write (sync scripts)
CREATE POLICY "Allow write for authenticated"
    ON public.contributor_prs FOR ALL
    TO authenticated
    USING (TRUE) WITH CHECK (TRUE);

-- =====================================================
-- POLICY COMMENTS
-- =====================================================

COMMENT ON POLICY "Users can view all premium PR assignments" ON public.pr_review_assignments 
IS 'Allows authenticated users to see all premium PRs for mentor review';

COMMENT ON POLICY "Mentors can create reviews" ON public.pr_reviews 
IS 'Allows mentors and admins to submit reviews for PRs';

COMMENT ON POLICY "Anon can view PR assignments for ratings" ON public.pr_review_assignments 
IS 'Allows public API to fetch PR assignments for displaying ratings on contributor profiles';

-- =====================================================
-- END OF RLS POLICIES
-- =====================================================
