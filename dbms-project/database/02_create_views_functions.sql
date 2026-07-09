-- =====================================================
-- RepoSage — Views, Functions & Triggers
-- DBMS Project: GitHub Contributor Analytics Platform
-- =====================================================
-- This script creates database views for aggregated
-- analytics, helper functions for role checks, and
-- triggers for automated data maintenance.
-- =====================================================

-- =====================================================
-- VIEW 1: pr_rating_summary
-- Aggregated ratings for each premium PR from all mentors
-- =====================================================

CREATE OR REPLACE VIEW public.pr_rating_summary AS
SELECT 
    pra.id                  AS assignment_id,
    pra.contributor_username,
    pra.repo_slug,
    pra.pr_number,
    pra.pr_title,
    pra.pr_url,
    pra.is_premium,
    COUNT(pr.id)                                    AS total_reviews,
    ROUND(AVG(pr.rating)::NUMERIC, 2)               AS avg_rating,
    SUM(CASE WHEN pr.is_spam THEN 1 ELSE 0 END)     AS spam_flags,
    MAX(pr.updated_at)                               AS last_reviewed_at,
    -- All individual reviews as JSON array
    JSON_AGG(
        JSON_BUILD_OBJECT(
            'reviewer_id', pr.reviewer_id,
            'rating',      pr.rating,
            'is_spam',     pr.is_spam,
            'comments',    pr.comments,
            'created_at',  pr.created_at
        ) ORDER BY pr.created_at DESC
    ) FILTER (WHERE pr.id IS NOT NULL)               AS reviews
FROM public.pr_review_assignments pra
LEFT JOIN public.pr_reviews pr ON pr.assignment_id = pra.id
WHERE pra.is_premium = TRUE
GROUP BY pra.id, pra.contributor_username, pra.repo_slug,
         pra.pr_number, pra.pr_title, pra.pr_url, pra.is_premium;

COMMENT ON VIEW public.pr_rating_summary 
IS 'Aggregated ratings for each premium PR from all mentors — avg score, spam count, full review JSON';

-- =====================================================
-- VIEW 2: contributor_rating_summary
-- Overall rating stats per contributor across all PRs
-- =====================================================

CREATE OR REPLACE VIEW public.contributor_rating_summary AS
SELECT 
    pra.contributor_username,
    COUNT(DISTINCT pra.id)                           AS total_reviewed_prs,
    ROUND(AVG(pr.rating)::NUMERIC, 2)                AS overall_avg_rating,
    COUNT(pr.id)                                     AS total_reviews_received,
    SUM(CASE WHEN pr.is_spam THEN 1 ELSE 0 END)      AS total_spam_flags
FROM public.pr_review_assignments pra
LEFT JOIN public.pr_reviews pr ON pr.assignment_id = pra.id
WHERE pra.is_premium = TRUE
GROUP BY pra.contributor_username;

COMMENT ON VIEW public.contributor_rating_summary 
IS 'Overall rating summary for each contributor across all their reviewed PRs';

-- =====================================================
-- VIEW 3: premium_contributor_rankings
-- Ranked view of contributors with premium PRs only
-- =====================================================

CREATE OR REPLACE VIEW public.premium_contributor_rankings AS
SELECT 
    contributor_username AS username,
    COUNT(*) FILTER (WHERE is_premium = TRUE)   AS total_prs,
    COUNT(*) FILTER (WHERE is_premium = TRUE AND pr_url IS NOT NULL)  AS documented_prs,
    JSONB_BUILD_OBJECT(
        'open',   '#10B981',
        'closed', '#EF4444', 
        'merged', '#8B5CF6'
    ) AS status_colors
FROM public.pr_review_assignments
WHERE is_premium = TRUE AND contributor_username IS NOT NULL
GROUP BY contributor_username
HAVING COUNT(*) FILTER (WHERE is_premium = TRUE) > 0;

COMMENT ON VIEW public.premium_contributor_rankings
IS 'Ranked contributors based only on premium repository contributions';

-- =====================================================
-- FUNCTION 1: is_admin()
-- Checks if the current authenticated user is an admin
-- =====================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_profiles
        WHERE id = auth.uid()
        AND role = 'admin'
    );
END;
$$;

COMMENT ON FUNCTION public.is_admin() 
IS 'Returns TRUE if the currently authenticated Supabase user has the admin role';

-- =====================================================
-- FUNCTION 2: is_mentor()
-- Checks if the current authenticated user is a mentor
-- =====================================================

CREATE OR REPLACE FUNCTION public.is_mentor()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.user_profiles
        WHERE id = auth.uid()
        AND role IN ('mentor', 'admin')
    );
END;
$$;

COMMENT ON FUNCTION public.is_mentor() 
IS 'Returns TRUE if the currently authenticated Supabase user has mentor or admin role';

-- =====================================================
-- FUNCTION 3: has_mentor_reviewed_pr()
-- Checks if a specific mentor already reviewed a PR
-- =====================================================

CREATE OR REPLACE FUNCTION public.has_mentor_reviewed_pr(
    p_assignment_id INTEGER,
    p_reviewer_id   UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.pr_reviews 
        WHERE assignment_id = p_assignment_id 
        AND reviewer_id = p_reviewer_id
    );
END;
$$;

COMMENT ON FUNCTION public.has_mentor_reviewed_pr(INTEGER, UUID)
IS 'Checks whether a specific mentor has already submitted a review for a given PR assignment';

-- =====================================================
-- FUNCTION 4: refresh_contributor_prs()
-- Trigger function to auto-refresh materialized data
-- =====================================================

CREATE OR REPLACE FUNCTION public.refresh_contributor_prs()
RETURNS TRIGGER AS $$
BEGIN
    -- In production this refreshes a materialized view concurrently
    -- For the table-based approach, this is a no-op placeholder
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- FUNCTION 5: check_missing_contributors()
-- Diagnostic: finds contributors in assignments but not in PR aggregates
-- =====================================================

CREATE OR REPLACE FUNCTION public.check_missing_contributors()
RETURNS TABLE(
    username  TEXT,
    pr_count  BIGINT,
    in_view   BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        pra.contributor_username,
        COUNT(*)::BIGINT AS pr_count,
        EXISTS(
            SELECT 1 FROM public.contributor_prs cp 
            WHERE cp.username = pra.contributor_username
        ) AS in_view
    FROM public.pr_review_assignments pra
    WHERE pra.contributor_username IS NOT NULL
    GROUP BY pra.contributor_username
    ORDER BY pr_count DESC;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.check_missing_contributors()
IS 'Diagnostic function: finds contributors present in assignments but missing from the PR aggregate cache';

-- =====================================================
-- TRIGGER: Auto-refresh on PR assignment changes
-- =====================================================

DROP TRIGGER IF EXISTS trigger_refresh_contributor_prs ON public.pr_review_assignments;
CREATE TRIGGER trigger_refresh_contributor_prs
    AFTER INSERT OR UPDATE OR DELETE ON public.pr_review_assignments
    FOR EACH STATEMENT
    EXECUTE FUNCTION public.refresh_contributor_prs();

-- =====================================================
-- PERMISSIONS
-- =====================================================

GRANT SELECT ON public.pr_rating_summary              TO authenticated;
GRANT SELECT ON public.contributor_rating_summary      TO authenticated;
GRANT SELECT ON public.premium_contributor_rankings    TO authenticated;

-- =====================================================
-- END OF VIEWS, FUNCTIONS & TRIGGERS
-- =====================================================
