# RepoSage — ER Diagram

## Entity-Relationship Diagram

The following diagram shows all 8 entities (tables) in the RepoSage database, their attributes, data types, primary keys (PK), foreign keys (FK), and the relationships between them with cardinality.

```mermaid
erDiagram
    repositories {
        bigserial id PK
        bigint github_id UK
        text name
        text full_name UK
        text owner_login
        text owner_avatar_url
        text html_url
        text description
        text language
        integer stars_count
        integer forks_count
        integer open_issues_count
        text_array topics
        boolean is_private
        timestamptz pushed_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz synced_at
    }

    contributors {
        bigserial id PK
        bigint github_id UK
        text login UK
        text name
        text avatar_url
        text html_url
        text bio
        text company
        text blog
        text location
        text email
        text twitter_username
        text linkedin_url
        text portfolio_url
        text education
        integer followers
        integer following
        integer public_repos
        integer public_gists
        integer total_contributions
        integer total_commits
        integer total_lines_added
        integer total_lines_deleted
        integer rank
        jsonb badges
        timestamptz created_at
        timestamptz updated_at
        timestamptz synced_at
    }

    contributions {
        bigserial id PK
        bigint contributor_id FK
        bigint repository_id FK
        integer commits_count
        integer lines_added
        integer lines_deleted
        timestamptz first_contribution_at
        timestamptz last_contribution_at
        timestamptz synced_at
    }

    issues {
        bigserial id PK
        bigint github_id UK
        integer number
        bigint repository_id FK
        text title
        text body
        text state
        text html_url
        jsonb labels
        text difficulty_level
        integer comments_count
        text author_login
        text author_avatar_url
        text author_html_url
        timestamptz closed_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz synced_at
    }

    contributor_prs {
        bigserial id PK
        text username UK
        integer total_prs
        integer open_prs
        integer closed_prs
        integer merged_prs
        jsonb pr_list
        jsonb status_colors
        timestamptz created_at
        timestamptz updated_at
    }

    user_profiles {
        uuid id PK
        text display_name
        text github_username
        user_role role
        timestamptz created_at
        timestamptz updated_at
    }

    pr_review_assignments {
        bigserial id PK
        text contributor_username
        uuid mentor_id
        text repo_slug
        integer pr_number
        text pr_title
        text pr_url
        boolean is_premium
        timestamptz created_at
    }

    pr_reviews {
        bigserial id PK
        bigint assignment_id FK
        uuid reviewer_id
        integer rating
        text comments
        boolean is_spam
        timestamptz created_at
        timestamptz updated_at
    }

    %% Relationships with Cardinality
    repositories ||--o{ contributions : "has many"
    contributors ||--o{ contributions : "makes many"
    repositories ||--o{ issues : "contains many"
    pr_review_assignments ||--o{ pr_reviews : "receives many"
```

---

## Relationship Summary

| Relationship | Type | Description |
|---|---|---|
| `repositories` → `contributions` | **One-to-Many (1:N)** | One repository has many contribution records from different contributors |
| `contributors` → `contributions` | **One-to-Many (1:N)** | One contributor can have contribution records in multiple repositories |
| `repositories` → `issues` | **One-to-Many (1:N)** | One repository contains many issues |
| `pr_review_assignments` → `pr_reviews` | **One-to-Many (1:N)** | One PR assignment can receive multiple reviews from different mentors |
| `contributors` ↔ `repositories` | **Many-to-Many (M:N)** | Resolved through the `contributions` junction table |
| `user_profiles` → `pr_reviews` | **One-to-Many (1:N)** | One mentor (user profile) can submit many reviews (linked via `reviewer_id`) |
| `user_profiles` → `pr_review_assignments` | **One-to-Many (1:N)** | One mentor can be assigned multiple PRs (linked via `mentor_id`) |
| `contributors` → `contributor_prs` | **One-to-One (1:1)** | Each contributor has exactly one aggregated PR summary (linked via `username = login`) |

---

## Cardinality Notation

| Symbol | Meaning |
|---|---|
| `\|\|` | Exactly one |
| `o{` | Zero or many |
| `\|{` | One or many |
| `o\|` | Zero or one |

---

## Key Design Decisions

1. **`contributions` as a junction table**: Resolves the M:N relationship between `contributors` and `repositories`, storing per-repo stats (commits, lines added/deleted).

2. **Separate `contributor_prs` table**: Acts as a denormalized cache of PR statistics per contributor, aggregated from `pr_review_assignments`. This avoids expensive JOINs on every page load.

3. **UUID primary key for `user_profiles`**: Directly uses Supabase Auth UIDs, enabling seamless integration with the authentication system.

4. **`pr_review_assignments` → `pr_reviews` separation**: A single PR can receive reviews from multiple mentors, enabling collaborative review scoring with averaged ratings.

5. **JSONB columns**: `pr_list`, `badges`, `labels`, and `status_colors` use PostgreSQL's JSONB type for flexible, schema-less nested data that would otherwise require additional tables.
