-- =====================================================
-- Contributor PR Aggregation Views (ROBUST & IDEMPOTENT)
-- =====================================================

-- Step 0: Pre-migration validation and backfill
DO $$
DECLARE
  missing_timestamps INTEGER;
  total_prs INTEGER;
BEGIN
  -- Check for PRs with missing timestamp fields
  SELECT COUNT(*) INTO total_prs FROM public.pr_review_assignments;
  SELECT COUNT(*) INTO missing_timestamps 
  FROM public.pr_review_assignments 
  WHERE created_at IS NULL OR updated_at IS NULL;
  
  RAISE NOTICE '=== Pre-Migration Validation ===';
  RAISE NOTICE 'Total PRs in database: %', total_prs;
  RAISE NOTICE 'PRs with missing timestamps: %', missing_timestamps;
  
  -- Backfill missing timestamp fields with reasonable defaults
  IF missing_timestamps > 0 THEN
    RAISE NOTICE 'Backfilling missing timestamp fields...';
    
    -- Update records with missing created_at
    UPDATE public.pr_review_assignments
    SET created_at = COALESCE(created_at, NOW() - INTERVAL '30 days')
    WHERE created_at IS NULL;
    
    -- Update records with missing updated_at
    UPDATE public.pr_review_assignments
    SET updated_at = COALESCE(updated_at, created_at, NOW() - INTERVAL '30 days')
    WHERE updated_at IS NULL;
    
    RAISE NOTICE '✓ Backfill complete';
  ELSE
    RAISE NOTICE '✓ All records have required timestamps';
  END IF;
END $$;

-- Step 1: Drop existing objects safely (Handle both Table and Materialized View)
-- We use CASCADE to remove dependent objects like triggers and policies automatically
DROP MATERIALIZED VIEW IF EXISTS public.contributor_prs CASCADE;
DROP TABLE IF EXISTS public.contributor_prs CASCADE;
DROP VIEW IF EXISTS public.premium_contributor_rankings CASCADE;

-- Step 2: Create materialized view for all contributor PRs
CREATE MATERIALIZED VIEW IF NOT EXISTS public.contributor_prs AS
SELECT 
  contributor_username AS username,
  COUNT(*) AS total_prs,
  COUNT(*) FILTER (WHERE 
    CASE 
      WHEN merged_at IS NOT NULL THEN 'merged'
      WHEN closed_at IS NOT NULL THEN 'closed'
      ELSE 'open'
    END = 'open'
  ) AS open_prs,
  COUNT(*) FILTER (WHERE 
    CASE 
      WHEN merged_at IS NOT NULL THEN 'merged'
      WHEN closed_at IS NOT NULL THEN 'closed'
      ELSE 'open'
    END = 'closed'
  ) AS closed_prs,
  COUNT(*) FILTER (WHERE 
    CASE 
      WHEN merged_at IS NOT NULL THEN 'merged'
      WHEN closed_at IS NOT NULL THEN 'closed'
      ELSE 'open'
    END = 'merged'
  ) AS merged_prs,
  jsonb_agg(
    jsonb_build_object(
      'number', pr_number,
      'title', pr_title,
      'url', pr_url,
      'status', CASE 
        WHEN merged_at IS NOT NULL THEN 'merged'
        WHEN closed_at IS NOT NULL THEN 'closed'
        ELSE 'open'
      END,
      'created_at', created_at,
      'updated_at', updated_at,
      'closed_at', closed_at,
      'merged_at', merged_at,
      'repository', jsonb_build_object(
        'full_name', repo_slug,
        'name', split_part(repo_slug, '/', 2),
        'owner', split_part(repo_slug, '/', 1),
        'url', 'https://github.com/' || repo_slug
      ),
      'isPremiumRepo', is_premium
    ) ORDER BY created_at DESC
  ) AS pr_list,
  jsonb_build_object(
    'open', '#10B981',
    'closed', '#EF4444', 
    'merged', '#8B5CF6'
  ) AS status_colors,
  NOW() AS created_at,
  NOW() AS updated_at
FROM public.pr_review_assignments
WHERE contributor_username IS NOT NULL
GROUP BY contributor_username;

-- Create unique index on username
CREATE UNIQUE INDEX IF NOT EXISTS idx_contributor_prs_username 
ON public.contributor_prs(username);

-- Step 3: Create view for premium contributor rankings
CREATE OR REPLACE VIEW public.premium_contributor_rankings AS
SELECT 
  contributor_username AS username,
  COUNT(*) FILTER (WHERE is_premium = true) AS total_prs,
  COUNT(*) FILTER (WHERE 
    is_premium = true AND
    CASE 
      WHEN merged_at IS NOT NULL THEN 'merged'
      WHEN closed_at IS NOT NULL THEN 'closed'
      ELSE 'open'
    END = 'open'
  ) AS open_prs,
  COUNT(*) FILTER (WHERE 
    is_premium = true AND
    CASE 
      WHEN merged_at IS NOT NULL THEN 'merged'
      WHEN closed_at IS NOT NULL THEN 'closed'
      ELSE 'open'
    END = 'closed'
  ) AS closed_prs,
  COUNT(*) FILTER (WHERE 
    is_premium = true AND
    CASE 
      WHEN merged_at IS NOT NULL THEN 'merged'
      WHEN closed_at IS NOT NULL THEN 'closed'
      ELSE 'open'
    END = 'merged'
  ) AS merged_prs,
  jsonb_agg(
    jsonb_build_object(
      'number', pr_number,
      'title', pr_title,
      'url', pr_url,
      'status', CASE 
        WHEN merged_at IS NOT NULL THEN 'merged'
        WHEN closed_at IS NOT NULL THEN 'closed'
        ELSE 'open'
      END,
      'created_at', created_at,
      'updated_at', updated_at,
      'closed_at', closed_at,
      'merged_at', merged_at,
      'repository', jsonb_build_object(
        'full_name', repo_slug,
        'name', split_part(repo_slug, '/', 2),
        'owner', split_part(repo_slug, '/', 1),
        'url', 'https://github.com/' || repo_slug
      ),
      'isPremiumRepo', is_premium
    ) ORDER BY created_at DESC
  ) FILTER (WHERE is_premium = true) AS pr_list,
  jsonb_build_object(
    'open', '#10B981',
    'closed', '#EF4444', 
    'merged', '#8B5CF6'
  ) AS status_colors
FROM public.pr_review_assignments
WHERE is_premium = true AND contributor_username IS NOT NULL
GROUP BY contributor_username
HAVING COUNT(*) FILTER (WHERE is_premium = true) > 0;

-- Step 4: Create function to refresh the materialized view
CREATE OR REPLACE FUNCTION public.refresh_contributor_prs()
RETURNS TRIGGER AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.contributor_prs;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Step 5: Create trigger to auto-refresh on PR changes
DROP TRIGGER IF EXISTS trigger_refresh_contributor_prs ON public.pr_review_assignments;
CREATE TRIGGER trigger_refresh_contributor_prs
AFTER INSERT OR UPDATE OR DELETE ON public.pr_review_assignments
FOR EACH STATEMENT
EXECUTE FUNCTION public.refresh_contributor_prs();

-- Step 6: Set up Permissions (instead of RLS for MV)
ALTER MATERIALIZED VIEW public.contributor_prs OWNER TO postgres;
ALTER VIEW public.premium_contributor_rankings OWNER TO postgres;

-- Grant access to anon and authenticated users
GRANT SELECT ON public.contributor_prs TO anon, authenticated, service_role;
GRANT SELECT ON public.premium_contributor_rankings TO anon, authenticated, service_role;

-- Step 7: Initial refresh
REFRESH MATERIALIZED VIEW public.contributor_prs;

-- Step 8: Create helper function
CREATE OR REPLACE FUNCTION public.check_missing_contributors()
RETURNS TABLE(
  username TEXT,
  pr_count BIGINT,
  in_view BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pra.contributor_username,
    COUNT(*) as pr_count,
    EXISTS(SELECT 1 FROM public.contributor_prs cp WHERE cp.username = pra.contributor_username) as in_view
  FROM public.pr_review_assignments pra
  WHERE pra.contributor_username IS NOT NULL
  GROUP BY pra.contributor_username
  ORDER BY pr_count DESC;
END;
$$ LANGUAGE plpgsql;
