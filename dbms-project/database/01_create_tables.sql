-- =====================================================
-- RepoSage — Database Schema (PostgreSQL / Supabase)
-- DBMS Project: GitHub Contributor Analytics Platform
-- =====================================================
-- This script creates all 8 tables with proper
-- primary keys, foreign keys, constraints, and indexes.
-- =====================================================

-- =====================================================
-- ENUM TYPES
-- =====================================================

-- User role enum for role-based access control
CREATE TYPE public.user_role AS ENUM ('admin', 'mentor');

-- =====================================================
-- TABLE 1: repositories
-- Stores GitHub repository metadata synced from the API
-- =====================================================

CREATE TABLE IF NOT EXISTS public.repositories (
    id              BIGSERIAL       PRIMARY KEY,
    github_id       BIGINT          NOT NULL UNIQUE,
    name            TEXT            NOT NULL,
    full_name       TEXT            NOT NULL UNIQUE,
    owner_login     TEXT            NOT NULL,
    owner_avatar_url TEXT           DEFAULT NULL,
    html_url        TEXT            NOT NULL,
    description     TEXT            DEFAULT NULL,
    language        TEXT            DEFAULT NULL,
    stars_count     INTEGER         DEFAULT 0,
    forks_count     INTEGER         DEFAULT 0,
    open_issues_count INTEGER      DEFAULT 0,
    topics          TEXT[]          DEFAULT NULL,
    is_private      BOOLEAN         DEFAULT FALSE,
    pushed_at       TIMESTAMPTZ     DEFAULT NULL,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    synced_at       TIMESTAMPTZ     DEFAULT NULL
);

COMMENT ON TABLE public.repositories IS 'GitHub repositories tracked by RepoSage for contributor analytics';

-- =====================================================
-- TABLE 2: contributors
-- GitHub user profiles with aggregated statistics
-- =====================================================

CREATE TABLE IF NOT EXISTS public.contributors (
    id                  BIGSERIAL       PRIMARY KEY,
    github_id           BIGINT          NOT NULL UNIQUE,
    login               TEXT            NOT NULL UNIQUE,
    name                TEXT            DEFAULT NULL,
    avatar_url          TEXT            DEFAULT NULL,
    html_url            TEXT            DEFAULT NULL,
    bio                 TEXT            DEFAULT NULL,
    company             TEXT            DEFAULT NULL,
    blog                TEXT            DEFAULT NULL,
    location            TEXT            DEFAULT NULL,
    email               TEXT            DEFAULT NULL,
    twitter_username    TEXT            DEFAULT NULL,
    linkedin_url        TEXT            DEFAULT NULL,
    portfolio_url       TEXT            DEFAULT NULL,
    education           TEXT            DEFAULT NULL,
    followers           INTEGER         DEFAULT 0,
    following           INTEGER         DEFAULT 0,
    public_repos        INTEGER         DEFAULT 0,
    public_gists        INTEGER         DEFAULT 0,
    total_contributions INTEGER         DEFAULT 0,
    total_commits       INTEGER         DEFAULT 0,
    total_lines_added   INTEGER         DEFAULT 0,
    total_lines_deleted INTEGER         DEFAULT 0,
    rank                INTEGER         DEFAULT NULL,
    badges              JSONB           DEFAULT '[]'::JSONB,
    created_at          TIMESTAMPTZ     NOT NULL,
    updated_at          TIMESTAMPTZ     NOT NULL,
    synced_at           TIMESTAMPTZ     DEFAULT NULL
);

COMMENT ON TABLE public.contributors IS 'GitHub contributors with profile data and aggregated contribution metrics';

-- =====================================================
-- TABLE 3: contributions
-- Per-repository contribution records (join table)
-- Links contributors to repositories with stats
-- =====================================================

CREATE TABLE IF NOT EXISTS public.contributions (
    id                      BIGSERIAL       PRIMARY KEY,
    contributor_id          BIGINT          REFERENCES public.contributors(id) ON DELETE CASCADE,
    repository_id           BIGINT          REFERENCES public.repositories(id) ON DELETE CASCADE,
    commits_count           INTEGER         DEFAULT 0,
    lines_added             INTEGER         DEFAULT 0,
    lines_deleted           INTEGER         DEFAULT 0,
    first_contribution_at   TIMESTAMPTZ     DEFAULT NULL,
    last_contribution_at    TIMESTAMPTZ     DEFAULT NULL,
    synced_at               TIMESTAMPTZ     DEFAULT NULL,
    UNIQUE(contributor_id, repository_id)
);

COMMENT ON TABLE public.contributions IS 'Per-repository contribution records linking contributors to repos with commit and line statistics';

-- =====================================================
-- TABLE 4: issues
-- GitHub issues synced from tracked repositories
-- =====================================================

CREATE TABLE IF NOT EXISTS public.issues (
    id                  BIGSERIAL       PRIMARY KEY,
    github_id           BIGINT          NOT NULL UNIQUE,
    number              INTEGER         NOT NULL,
    repository_id       BIGINT          REFERENCES public.repositories(id) ON DELETE CASCADE,
    title               TEXT            NOT NULL,
    body                TEXT            DEFAULT NULL,
    state               TEXT            NOT NULL CHECK (state IN ('open', 'closed')),
    html_url            TEXT            NOT NULL,
    labels              JSONB           DEFAULT '[]'::JSONB,
    difficulty_level    TEXT            DEFAULT NULL,
    comments_count      INTEGER         DEFAULT 0,
    author_login        TEXT            DEFAULT NULL,
    author_avatar_url   TEXT            DEFAULT NULL,
    author_html_url     TEXT            DEFAULT NULL,
    closed_at           TIMESTAMPTZ     DEFAULT NULL,
    created_at          TIMESTAMPTZ     NOT NULL,
    updated_at          TIMESTAMPTZ     NOT NULL,
    synced_at           TIMESTAMPTZ     DEFAULT NULL
);

COMMENT ON TABLE public.issues IS 'GitHub issues from tracked repositories with labels, difficulty, and author info';

-- =====================================================
-- TABLE 5: contributor_prs
-- Aggregated PR statistics per contributor (cached)
-- =====================================================

CREATE TABLE IF NOT EXISTS public.contributor_prs (
    id              BIGSERIAL       PRIMARY KEY,
    username        TEXT            NOT NULL UNIQUE,
    total_prs       INTEGER         NOT NULL DEFAULT 0,
    open_prs        INTEGER         NOT NULL DEFAULT 0,
    closed_prs      INTEGER         NOT NULL DEFAULT 0,
    merged_prs      INTEGER         NOT NULL DEFAULT 0,
    pr_list         JSONB           NOT NULL,
    status_colors   JSONB           NOT NULL DEFAULT '{"open":"#10B981","closed":"#EF4444","merged":"#8B5CF6"}'::JSONB,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.contributor_prs IS 'Cached aggregate PR statistics per contributor username with full PR list as JSONB';

-- Auto-update trigger for updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
    BEFORE UPDATE ON public.contributor_prs
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =====================================================
-- TABLE 6: user_profiles
-- Application users linked to Supabase Auth
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_profiles (
    id              UUID            PRIMARY KEY,  -- Supabase Auth UID
    display_name    TEXT            DEFAULT NULL,
    github_username TEXT            DEFAULT NULL,
    role            public.user_role NOT NULL DEFAULT 'mentor',
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.user_profiles IS 'Application user profiles with role-based access (admin/mentor), linked to Supabase Auth UIDs';

-- =====================================================
-- TABLE 7: pr_review_assignments
-- Premium PRs assigned for mentor review
-- =====================================================

CREATE TABLE IF NOT EXISTS public.pr_review_assignments (
    id                      BIGSERIAL       PRIMARY KEY,
    contributor_username    TEXT            NOT NULL,
    mentor_id               UUID            DEFAULT NULL,  -- Nullable: PRs can exist without specific mentor
    repo_slug               TEXT            NOT NULL,      -- Format: "owner/repo"
    pr_number               INTEGER         NOT NULL,
    pr_title                TEXT            DEFAULT NULL,
    pr_url                  TEXT            DEFAULT NULL,
    is_premium              BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.pr_review_assignments IS 'Pull request review assignments linking contributors to mentors for premium PR reviews';

-- =====================================================
-- TABLE 8: pr_reviews
-- Actual review submissions by mentors
-- =====================================================

CREATE TABLE IF NOT EXISTS public.pr_reviews (
    id              BIGSERIAL       PRIMARY KEY,
    assignment_id   BIGINT          NOT NULL REFERENCES public.pr_review_assignments(id) ON DELETE CASCADE,
    reviewer_id     UUID            NOT NULL,       -- Supabase Auth UID of the mentor
    rating          INTEGER         NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comments        TEXT            DEFAULT NULL,
    is_spam         BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.pr_reviews IS 'Mentor review submissions for assigned PRs with rating (1-5), comments, and spam flagging';

-- =====================================================
-- INDEXES for Performance
-- =====================================================

CREATE INDEX idx_contributions_contributor ON public.contributions(contributor_id);
CREATE INDEX idx_contributions_repository  ON public.contributions(repository_id);
CREATE INDEX idx_issues_repository         ON public.issues(repository_id);
CREATE INDEX idx_issues_state              ON public.issues(state);
CREATE INDEX idx_pr_reviews_assignment     ON public.pr_reviews(assignment_id, reviewer_id);
CREATE INDEX idx_pr_assignments_contributor ON public.pr_review_assignments(contributor_username);
CREATE INDEX idx_pr_assignments_premium    ON public.pr_review_assignments(is_premium);
CREATE INDEX idx_repositories_full_name    ON public.repositories(full_name);
CREATE INDEX idx_contributors_login        ON public.contributors(login);

-- =====================================================
-- END OF SCHEMA
-- =====================================================
