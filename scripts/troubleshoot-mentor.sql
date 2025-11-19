-- Mentor System Troubleshooting Script
-- Run this in Supabase SQL Editor to diagnose issues

-- 1. Check user profiles and roles
SELECT 
    'User Profiles' as check_type,
    id,
    github_username,
    display_name,
    role,
    created_at
FROM user_profiles
ORDER BY created_at DESC;

-- 2. Check if you have premium PRs
SELECT 
    'Premium PRs' as check_type,
    COUNT(*) as total_premium_prs
FROM pr_review_assignments
WHERE is_premium = true;

-- 3. List some premium PRs
SELECT 
    'Sample PRs' as check_type,
    id,
    contributor_username,
    repo_slug,
    pr_number,
    pr_title,
    is_premium
FROM pr_review_assignments
WHERE is_premium = true
LIMIT 5;

-- 4. Check RLS policies
SELECT 
    'RLS Policies' as check_type,
    tablename,
    policyname,
    roles,
    cmd
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('pr_review_assignments', 'pr_reviews', 'user_profiles')
ORDER BY tablename, policyname;

-- 5. Check if RLS is enabled
SELECT 
    'RLS Status' as check_type,
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('pr_review_assignments', 'pr_reviews', 'user_profiles');

-- 6. Test query as if you're an authenticated user
-- This simulates what the API does
SELECT 
    'Test Auth Query' as check_type,
    up.id,
    up.github_username,
    up.role
FROM user_profiles up
WHERE up.id = auth.uid()
LIMIT 1;

-- INSTRUCTIONS:
-- 1. Copy and run this entire script in Supabase SQL Editor
-- 2. Check the results for each section
-- 3. Ensure:
--    - Your user has 'mentor' or 'admin' role
--    - Premium PRs exist (count > 0)
--    - RLS is enabled on all tables
--    - Policies are created
