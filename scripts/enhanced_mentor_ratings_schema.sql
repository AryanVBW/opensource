-- Enhanced Mentor Ratings Schema
-- This schema allows all mentors to review all premium PRs and displays combined ratings

-- 1. Modify pr_review_assignments to make mentor_id nullable
-- This allows PRs to exist without being assigned to specific mentors
ALTER TABLE pr_review_assignments 
ALTER COLUMN mentor_id DROP NOT NULL;

-- 2. Remove the unique constraint on (assignment_id, reviewer_id) if it exists
-- We need to be able to track multiple reviews per PR from different mentors
-- The current pr_reviews table already supports this, but let's add an index for performance
CREATE INDEX IF NOT EXISTS idx_pr_reviews_assignment_reviewer 
ON pr_reviews(assignment_id, reviewer_id);

-- 3. Create a view for aggregated PR ratings
CREATE OR REPLACE VIEW pr_rating_summary AS
SELECT 
    pra.id as assignment_id,
    pra.contributor_username,
    pra.repo_slug,
    pra.pr_number,
    pra.pr_title,
    pra.pr_url,
    pra.is_premium,
    COUNT(pr.id) as total_reviews,
    ROUND(AVG(pr.rating)::numeric, 2) as avg_rating,
    SUM(CASE WHEN pr.is_spam THEN 1 ELSE 0 END) as spam_flags,
    MAX(pr.updated_at) as last_reviewed_at,
    -- Store all individual ratings as JSON for display
    json_agg(
        json_build_object(
            'reviewer_id', pr.reviewer_id,
            'rating', pr.rating,
            'is_spam', pr.is_spam,
            'comments', pr.comments,
            'created_at', pr.created_at
        ) ORDER BY pr.created_at DESC
    ) FILTER (WHERE pr.id IS NOT NULL) as reviews
FROM pr_review_assignments pra
LEFT JOIN pr_reviews pr ON pr.assignment_id = pra.id
WHERE pra.is_premium = true
GROUP BY pra.id, pra.contributor_username, pra.repo_slug, pra.pr_number, 
         pra.pr_title, pra.pr_url, pra.is_premium;

-- 4. Create a view for contributor rating summary (for profiles)
CREATE OR REPLACE VIEW contributor_rating_summary AS
SELECT 
    pra.contributor_username,
    COUNT(DISTINCT pra.id) as total_reviewed_prs,
    ROUND(AVG(pr.rating)::numeric, 2) as overall_avg_rating,
    COUNT(pr.id) as total_reviews_received,
    SUM(CASE WHEN pr.is_spam THEN 1 ELSE 0 END) as total_spam_flags
FROM pr_review_assignments pra
LEFT JOIN pr_reviews pr ON pr.assignment_id = pra.id
WHERE pra.is_premium = true
GROUP BY pra.contributor_username;

-- 5. Add a function to check if a mentor has reviewed a specific PR
CREATE OR REPLACE FUNCTION has_mentor_reviewed_pr(
    p_assignment_id integer,
    p_reviewer_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM pr_reviews 
        WHERE assignment_id = p_assignment_id 
        AND reviewer_id = p_reviewer_id
    );
END;
$$;

-- 6. Grant necessary permissions (adjust as needed for your RLS policies)
GRANT SELECT ON pr_rating_summary TO authenticated;
GRANT SELECT ON contributor_rating_summary TO authenticated;

COMMENT ON VIEW pr_rating_summary IS 'Aggregated ratings for each premium PR from all mentors';
COMMENT ON VIEW contributor_rating_summary IS 'Overall rating summary for each contributor across all their reviewed PRs';
