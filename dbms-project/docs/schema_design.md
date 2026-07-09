# RepoSage — Schema Design Documentation

This document describes the complete database schema for RepoSage, including all tables, columns, data types, keys, constraints, and their business purpose.

**Database**: PostgreSQL (via Supabase)  
**Tables**: 8  
**Views**: 3  
**Functions**: 5  
**Enum Types**: 1  

---

## Enum Types

### `user_role`

| Value | Description |
|---|---|
| `admin` | Full system access — manage mentors, assignments, all data |
| `mentor` | Can review PRs, rate contributions, add contributors |

---

## Table 1: `repositories`

**Purpose**: Stores metadata for GitHub repositories tracked by RepoSage for contributor analytics.

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | **PRIMARY KEY** | Auto-increment | Internal ID |
| `github_id` | `BIGINT` | NOT NULL, **UNIQUE** | — | GitHub's repository ID |
| `name` | `TEXT` | NOT NULL | — | Repository name (e.g., "react") |
| `full_name` | `TEXT` | NOT NULL, **UNIQUE** | — | Full name (e.g., "facebook/react") |
| `owner_login` | `TEXT` | NOT NULL | — | GitHub org/user login |
| `owner_avatar_url` | `TEXT` | — | NULL | Avatar URL |
| `html_url` | `TEXT` | NOT NULL | — | GitHub repo URL |
| `description` | `TEXT` | — | NULL | Repo description |
| `language` | `TEXT` | — | NULL | Primary programming language |
| `stars_count` | `INTEGER` | — | 0 | Star count |
| `forks_count` | `INTEGER` | — | 0 | Fork count |
| `open_issues_count` | `INTEGER` | — | 0 | Open issues count |
| `topics` | `TEXT[]` | — | NULL | Array of topic tags |
| `is_private` | `BOOLEAN` | — | FALSE | Private repo flag |
| `pushed_at` | `TIMESTAMPTZ` | — | NULL | Last push timestamp |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Creation date |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Last update |
| `synced_at` | `TIMESTAMPTZ` | — | NULL | Last sync from GitHub API |

---

## Table 2: `contributors`

**Purpose**: GitHub user profiles with aggregated contribution statistics, ranking, and badges.

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | **PRIMARY KEY** | Auto-increment | Internal ID |
| `github_id` | `BIGINT` | NOT NULL, **UNIQUE** | — | GitHub user ID |
| `login` | `TEXT` | NOT NULL, **UNIQUE** | — | GitHub username |
| `name` | `TEXT` | — | NULL | Display name |
| `avatar_url` | `TEXT` | — | NULL | Profile picture URL |
| `html_url` | `TEXT` | — | NULL | GitHub profile URL |
| `bio` | `TEXT` | — | NULL | User bio |
| `company` | `TEXT` | — | NULL | Company name |
| `blog` | `TEXT` | — | NULL | Website URL |
| `location` | `TEXT` | — | NULL | Geographic location |
| `email` | `TEXT` | — | NULL | Email address |
| `twitter_username` | `TEXT` | — | NULL | Twitter handle |
| `linkedin_url` | `TEXT` | — | NULL | LinkedIn profile |
| `portfolio_url` | `TEXT` | — | NULL | Portfolio website |
| `education` | `TEXT` | — | NULL | Education info |
| `followers` | `INTEGER` | — | 0 | GitHub followers |
| `following` | `INTEGER` | — | 0 | Following count |
| `public_repos` | `INTEGER` | — | 0 | Public repos count |
| `public_gists` | `INTEGER` | — | 0 | Public gists count |
| `total_contributions` | `INTEGER` | — | 0 | Total contribution count |
| `total_commits` | `INTEGER` | — | 0 | Total commits |
| `total_lines_added` | `INTEGER` | — | 0 | Total lines added |
| `total_lines_deleted` | `INTEGER` | — | 0 | Total lines deleted |
| `rank` | `INTEGER` | — | NULL | Computed rank position |
| `badges` | `JSONB` | — | `'[]'` | Array of earned badges |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | — | Account creation |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | — | Last profile update |
| `synced_at` | `TIMESTAMPTZ` | — | NULL | Last sync from GitHub |

---

## Table 3: `contributions`

**Purpose**: Junction table for the M:N relationship between contributors and repositories. Stores per-repository contribution metrics.

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | **PRIMARY KEY** | Auto-increment | Internal ID |
| `contributor_id` | `BIGINT` | **FK → contributors(id)**, ON DELETE CASCADE | — | Contributing user |
| `repository_id` | `BIGINT` | **FK → repositories(id)**, ON DELETE CASCADE | — | Target repository |
| `commits_count` | `INTEGER` | — | 0 | Commits in this repo |
| `lines_added` | `INTEGER` | — | 0 | Lines added |
| `lines_deleted` | `INTEGER` | — | 0 | Lines deleted |
| `first_contribution_at` | `TIMESTAMPTZ` | — | NULL | First contribution date |
| `last_contribution_at` | `TIMESTAMPTZ` | — | NULL | Most recent contribution |
| `synced_at` | `TIMESTAMPTZ` | — | NULL | Last data sync |

**Unique constraint**: `(contributor_id, repository_id)` — one record per contributor per repo.

---

## Table 4: `issues`

**Purpose**: GitHub issues synced from tracked repositories with labels, difficulty classification, and author info.

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | **PRIMARY KEY** | Auto-increment | Internal ID |
| `github_id` | `BIGINT` | NOT NULL, **UNIQUE** | — | GitHub issue ID |
| `number` | `INTEGER` | NOT NULL | — | Issue number in repo |
| `repository_id` | `BIGINT` | **FK → repositories(id)**, ON DELETE CASCADE | — | Parent repository |
| `title` | `TEXT` | NOT NULL | — | Issue title |
| `body` | `TEXT` | — | NULL | Issue description/body |
| `state` | `TEXT` | NOT NULL, CHECK ('open','closed') | — | Current state |
| `html_url` | `TEXT` | NOT NULL | — | GitHub issue URL |
| `labels` | `JSONB` | — | `'[]'` | Label objects array |
| `difficulty_level` | `TEXT` | — | NULL | Difficulty classification |
| `comments_count` | `INTEGER` | — | 0 | Number of comments |
| `author_login` | `TEXT` | — | NULL | Issue author username |
| `author_avatar_url` | `TEXT` | — | NULL | Author avatar |
| `author_html_url` | `TEXT` | — | NULL | Author profile link |
| `closed_at` | `TIMESTAMPTZ` | — | NULL | Close timestamp |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | — | Creation date |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | — | Last update |
| `synced_at` | `TIMESTAMPTZ` | — | NULL | Last sync |

---

## Table 5: `contributor_prs`

**Purpose**: Denormalized cache of aggregated Pull Request statistics per contributor. Avoids expensive JOINs on every page load.

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | **PRIMARY KEY** | Auto-increment | Internal ID |
| `username` | `TEXT` | NOT NULL, **UNIQUE** | — | GitHub username |
| `total_prs` | `INTEGER` | NOT NULL | 0 | Total PR count |
| `open_prs` | `INTEGER` | NOT NULL | 0 | Open PRs |
| `closed_prs` | `INTEGER` | NOT NULL | 0 | Closed PRs |
| `merged_prs` | `INTEGER` | NOT NULL | 0 | Merged PRs |
| `pr_list` | `JSONB` | NOT NULL | — | Full list of PRs with details |
| `status_colors` | `JSONB` | NOT NULL | `{"open":"#10B981",...}` | Color mapping for statuses |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Record creation |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Auto-updated via trigger |

**Trigger**: `set_updated_at` — automatically sets `updated_at` to `NOW()` before each UPDATE.

---

## Table 6: `user_profiles`

**Purpose**: Application user accounts linked to Supabase Auth. Controls role-based access (admin/mentor).

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `UUID` | **PRIMARY KEY** | — | Supabase Auth UID |
| `display_name` | `TEXT` | — | NULL | User's display name |
| `github_username` | `TEXT` | — | NULL | Linked GitHub username |
| `role` | `user_role` (ENUM) | NOT NULL | `'mentor'` | User role |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Account creation |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Last update |

---

## Table 7: `pr_review_assignments`

**Purpose**: Tracks which Pull Requests are assigned for mentor review. Premium PRs get special review attention.

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | **PRIMARY KEY** | Auto-increment | Internal ID |
| `contributor_username` | `TEXT` | NOT NULL | — | PR author's GitHub login |
| `mentor_id` | `UUID` | — | NULL | Assigned mentor (nullable) |
| `repo_slug` | `TEXT` | NOT NULL | — | Repository ("owner/repo") |
| `pr_number` | `INTEGER` | NOT NULL | — | PR number |
| `pr_title` | `TEXT` | — | NULL | PR title |
| `pr_url` | `TEXT` | — | NULL | GitHub PR URL |
| `is_premium` | `BOOLEAN` | NOT NULL | FALSE | Premium repo flag |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Assignment date |

---

## Table 8: `pr_reviews`

**Purpose**: Mentor-submitted reviews for assigned PRs with rating (1-5), comments, and spam detection.

| Column | Data Type | Constraints | Default | Description |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | **PRIMARY KEY** | Auto-increment | Internal ID |
| `assignment_id` | `BIGINT` | NOT NULL, **FK → pr_review_assignments(id)**, ON DELETE CASCADE | — | Reviewed PR assignment |
| `reviewer_id` | `UUID` | NOT NULL | — | Mentor's Supabase Auth UID |
| `rating` | `INTEGER` | NOT NULL, CHECK (1-5) | — | Review score (1 = poor, 5 = excellent) |
| `comments` | `TEXT` | — | NULL | Review comments |
| `is_spam` | `BOOLEAN` | NOT NULL | FALSE | Spam flag |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Review submission time |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | NOW() | Last modification |

---

## Database Views

| View Name | Purpose |
|---|---|
| `pr_rating_summary` | Aggregated ratings per PR — avg score, spam count, individual reviews as JSON |
| `contributor_rating_summary` | Overall rating statistics per contributor across all reviewed PRs |
| `premium_contributor_rankings` | Ranked contributors based only on premium repository contributions |

---

## Database Functions

| Function | Returns | Purpose |
|---|---|---|
| `is_admin()` | BOOLEAN | Checks if current Supabase user is admin |
| `is_mentor()` | BOOLEAN | Checks if current user is mentor or admin |
| `has_mentor_reviewed_pr(assignment_id, reviewer_id)` | BOOLEAN | Prevents duplicate reviews |
| `refresh_contributor_prs()` | TRIGGER | Auto-refreshes PR aggregate data |
| `check_missing_contributors()` | TABLE | Diagnostic — finds missing PR aggregates |

---

## Indexes

| Index | Table | Column(s) | Purpose |
|---|---|---|---|
| `idx_contributions_contributor` | contributions | contributor_id | Fast contributor lookup |
| `idx_contributions_repository` | contributions | repository_id | Fast repo lookup |
| `idx_issues_repository` | issues | repository_id | Fast issue filtering by repo |
| `idx_issues_state` | issues | state | Fast open/closed filtering |
| `idx_pr_reviews_assignment` | pr_reviews | assignment_id, reviewer_id | Fast review lookup + uniqueness |
| `idx_pr_assignments_contributor` | pr_review_assignments | contributor_username | Fast contributor PR lookup |
| `idx_pr_assignments_premium` | pr_review_assignments | is_premium | Fast premium filtering |
| `idx_repositories_full_name` | repositories | full_name | Fast repo name search |
| `idx_contributors_login` | contributors | login | Fast username lookup |
