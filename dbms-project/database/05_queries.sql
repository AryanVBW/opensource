-- =====================================================
-- RepoSage — 5 Mandatory SQL Queries
-- DBMS Project: GitHub Contributor Analytics Platform
-- =====================================================
-- Each query includes:
--   1. Purpose
--   2. SQL Code
--   3. Brief Explanation
-- =====================================================


-- =====================================================
-- QUERY 1: JOIN + WHERE + ORDER BY + Aggregate
-- PURPOSE: Top Contributors Ranked by Merged PRs 
--          with Their Average Review Ratings
-- =====================================================
-- This query joins three tables to show the top 
-- contributors with their merged PR count and the 
-- average review rating they received from mentors.
-- It demonstrates multi-table JOIN, filtering, 
-- aggregation, and sorting.
-- =====================================================

SELECT 
    c.login                                     AS contributor,
    c.name                                      AS full_name,
    c.location,
    cp.merged_prs,
    cp.total_prs,
    ROUND(
        (cp.merged_prs::DECIMAL / NULLIF(cp.total_prs, 0)) * 100, 
        1
    )                                           AS merge_rate_percent,
    COALESCE(
        ROUND(AVG(pr.rating)::NUMERIC, 2), 
        0
    )                                           AS avg_review_rating,
    COUNT(pr.id)                                AS total_reviews_received,
    c.rank
FROM public.contributors c
INNER JOIN public.contributor_prs cp 
    ON c.login = cp.username
LEFT JOIN public.pr_review_assignments pra 
    ON pra.contributor_username = c.login
LEFT JOIN public.pr_reviews pr 
    ON pr.assignment_id = pra.id
WHERE cp.merged_prs > 0
GROUP BY c.login, c.name, c.location, cp.merged_prs, 
         cp.total_prs, c.rank
ORDER BY cp.merged_prs DESC, avg_review_rating DESC
LIMIT 10;

-- EXPLANATION:
-- This query performs an INNER JOIN between contributors and 
-- contributor_prs to get PR statistics, then LEFT JOINs with 
-- pr_review_assignments and pr_reviews to calculate average 
-- review ratings. The WHERE clause filters only contributors 
-- with at least one merged PR. Results are ordered by merged 
-- PRs (descending) and then by average rating. The merge rate 
-- is calculated as a percentage using NULLIF to prevent 
-- division by zero.


-- =====================================================
-- QUERY 2: GROUP BY + HAVING + Multiple Aggregates
-- PURPOSE: Repository Contribution Statistics —
--          Total Commits, Unique Contributors, and
--          Average Lines Per Contributor
-- =====================================================
-- This query aggregates contribution data per repository
-- to show which repos attract the most contributors
-- and the volume of code changes.
-- =====================================================

SELECT 
    r.full_name                                 AS repository,
    r.language                                  AS primary_language,
    r.stars_count                               AS stars,
    COUNT(DISTINCT cn.contributor_id)            AS unique_contributors,
    SUM(cn.commits_count)                       AS total_commits,
    SUM(cn.lines_added)                         AS total_lines_added,
    SUM(cn.lines_deleted)                       AS total_lines_deleted,
    SUM(cn.lines_added) - SUM(cn.lines_deleted) AS net_lines_changed,
    ROUND(
        AVG(cn.commits_count)::NUMERIC, 1
    )                                           AS avg_commits_per_contributor,
    ROUND(
        (SUM(cn.lines_added)::DECIMAL / NULLIF(COUNT(DISTINCT cn.contributor_id), 0)),
        0
    )                                           AS avg_lines_added_per_contributor
FROM public.repositories r
INNER JOIN public.contributions cn 
    ON cn.repository_id = r.id
GROUP BY r.id, r.full_name, r.language, r.stars_count
HAVING COUNT(DISTINCT cn.contributor_id) >= 1
ORDER BY total_commits DESC;

-- EXPLANATION:
-- This query joins repositories with contributions and uses 
-- GROUP BY on the repository to calculate multiple aggregates: 
-- COUNT(DISTINCT) for unique contributors, SUM for total 
-- commits and lines, and AVG for per-contributor averages. 
-- The HAVING clause ensures only repos with at least 1 
-- contributor are shown. Net lines changed = added - deleted 
-- shows the actual code growth. NULLIF prevents division by zero.


-- =====================================================
-- QUERY 3: Subquery + NOT EXISTS + JOIN
-- PURPOSE: Find Contributors Who Have Made Contributions
--          But Have NOT Received Any PR Reviews Yet
-- =====================================================
-- This identifies active contributors whose work hasn't 
-- been reviewed, useful for mentors to prioritize reviews.
-- =====================================================

SELECT 
    c.login                                     AS contributor,
    c.name,
    c.total_contributions,
    c.total_commits,
    c.rank,
    STRING_AGG(DISTINCT r.name, ', ')           AS contributed_repos
FROM public.contributors c
INNER JOIN public.contributions cn 
    ON cn.contributor_id = c.id
INNER JOIN public.repositories r 
    ON r.id = cn.repository_id
WHERE NOT EXISTS (
    SELECT 1 
    FROM public.pr_review_assignments pra
    INNER JOIN public.pr_reviews pr 
        ON pr.assignment_id = pra.id
    WHERE pra.contributor_username = c.login
)
AND c.total_contributions > 0
GROUP BY c.id, c.login, c.name, c.total_contributions, 
         c.total_commits, c.rank
ORDER BY c.total_contributions DESC;

-- EXPLANATION:
-- This query uses a correlated subquery with NOT EXISTS to 
-- find contributors who have never received a PR review. 
-- The main query joins contributors → contributions → 
-- repositories. The NOT EXISTS subquery checks if there is 
-- ANY review for the contributor's PR assignments. 
-- STRING_AGG concatenates all repo names they contributed to. 
-- This is useful for identifying unreviewed contributors 
-- who need mentor attention.


-- =====================================================
-- QUERY 4: VIEW Usage + Aggregate + CASE
-- PURPOSE: Mentor Performance Dashboard — Reviews 
--          Submitted, Average Rating Given, and
--          Spam Detection Rate Per Mentor
-- =====================================================
-- This query analyzes mentor behavior by showing how 
-- many reviews each mentor has submitted, their average 
-- rating tendencies, and spam detection rates.
-- =====================================================

SELECT 
    up.display_name                             AS mentor_name,
    up.github_username,
    COUNT(pr.id)                                AS total_reviews_given,
    ROUND(AVG(pr.rating)::NUMERIC, 2)           AS avg_rating_given,
    MIN(pr.rating)                              AS lowest_rating,
    MAX(pr.rating)                              AS highest_rating,
    SUM(CASE WHEN pr.is_spam THEN 1 ELSE 0 END) AS spam_flags_given,
    ROUND(
        (SUM(CASE WHEN pr.is_spam THEN 1 ELSE 0 END)::DECIMAL 
         / NULLIF(COUNT(pr.id), 0)) * 100,
        1
    )                                           AS spam_rate_percent,
    COUNT(DISTINCT pra.contributor_username)     AS unique_contributors_reviewed,
    CASE 
        WHEN COUNT(pr.id) >= 10 THEN 'Highly Active'
        WHEN COUNT(pr.id) >= 5  THEN 'Active'
        WHEN COUNT(pr.id) >= 1  THEN 'Getting Started'
        ELSE 'Inactive'
    END                                         AS activity_tier
FROM public.user_profiles up
INNER JOIN public.pr_reviews pr 
    ON pr.reviewer_id = up.id
INNER JOIN public.pr_review_assignments pra 
    ON pra.id = pr.assignment_id
WHERE up.role IN ('mentor', 'admin')
GROUP BY up.id, up.display_name, up.github_username
ORDER BY total_reviews_given DESC;

-- EXPLANATION:
-- This query joins user_profiles (mentors) with pr_reviews 
-- and pr_review_assignments to build a mentor performance 
-- dashboard. It uses multiple aggregate functions: COUNT for 
-- reviews, AVG/MIN/MAX for rating distribution, SUM with CASE 
-- for spam detection. The CASE expression categorizes mentors 
-- into activity tiers. COUNT(DISTINCT) shows how many unique 
-- contributors each mentor has reviewed. This helps admins 
-- monitor mentor engagement.


-- =====================================================
-- QUERY 5: Window Function + CASE + CTE
-- PURPOSE: Contributor Activity Tiers (Platinum/Gold/
--          Silver/Bronze) Based on Multiple Metrics
--          with Percentile Ranking
-- =====================================================
-- This advanced query uses a CTE and window functions to 
-- rank contributors into tiers based on their overall 
-- contribution metrics (commits, PRs, lines of code).
-- =====================================================

WITH contributor_metrics AS (
    SELECT 
        c.login,
        c.name,
        c.total_commits,
        c.total_contributions,
        c.total_lines_added,
        COALESCE(cp.merged_prs, 0)              AS merged_prs,
        COALESCE(cp.total_prs, 0)               AS total_prs,
        -- Weighted score: commits(40%) + merged_prs(35%) + lines_added(25%)
        (
            COALESCE(c.total_commits, 0) * 0.4 +
            COALESCE(cp.merged_prs, 0) * 10 * 0.35 +
            COALESCE(c.total_lines_added, 0) * 0.001 * 0.25
        )                                       AS weighted_score
    FROM public.contributors c
    LEFT JOIN public.contributor_prs cp 
        ON cp.username = c.login
    WHERE c.total_contributions > 0
)
SELECT 
    login                                       AS contributor,
    name,
    total_commits,
    merged_prs,
    total_lines_added,
    ROUND(weighted_score::NUMERIC, 2)           AS contribution_score,
    PERCENT_RANK() OVER (
        ORDER BY weighted_score
    )                                           AS percentile,
    RANK() OVER (
        ORDER BY weighted_score DESC
    )                                           AS overall_rank,
    CASE 
        WHEN PERCENT_RANK() OVER (ORDER BY weighted_score) >= 0.90 
            THEN '🏆 Platinum'
        WHEN PERCENT_RANK() OVER (ORDER BY weighted_score) >= 0.70 
            THEN '🥇 Gold'
        WHEN PERCENT_RANK() OVER (ORDER BY weighted_score) >= 0.40 
            THEN '🥈 Silver'
        ELSE '🥉 Bronze'
    END                                         AS tier
FROM contributor_metrics
ORDER BY weighted_score DESC;

-- EXPLANATION:
-- This advanced query uses a CTE (Common Table Expression) 
-- named "contributor_metrics" to calculate a weighted 
-- contribution score for each contributor based on three 
-- factors: commits (40% weight), merged PRs (35%), and lines 
-- added (25%). The main query then applies window functions:
-- PERCENT_RANK() to determine each contributor's percentile 
-- position, and RANK() for absolute ranking. A CASE expression 
-- assigns tier labels based on percentile thresholds:
--   • Platinum: top 10% (>= 90th percentile)
--   • Gold: top 30% (>= 70th percentile)
--   • Silver: top 60% (>= 40th percentile)
--   • Bronze: everyone else
-- This demonstrates CTEs, window functions, CASE, and 
-- multi-criteria ranking — advanced SQL concepts.

-- =====================================================
-- END OF QUERIES
-- =====================================================
