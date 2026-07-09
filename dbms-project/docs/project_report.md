# DBMS Project Report

---

**Project Title**: RepoSage — GitHub Contributor Analytics & Review Platform  
**Subject**: Database Management Systems (DBMS)  
**Student Name**: _[Your Name]_  
**Roll Number**: _[Your Roll Number]_  
**College**: _[Your College Name]_  
**Course**: _[FYBTech / SYBTech — Computer Science / IT]_  
**Academic Year**: 2025–2026  
**Date of Submission**: July 2026  

---

## Section 1: Project Overview

### 1.1 Project Title

**RepoSage** — A full-stack web application for tracking, analyzing, and reviewing open-source contributions across 100+ GitHub repositories.

### 1.2 Problem Statement

The open-source community lacks a centralized platform to:
- **Track contributions** across multiple GitHub repositories in one place
- **Rank contributors** based on meaningful metrics (commits, PRs, lines of code)
- **Review Pull Requests** with a structured mentor rating system
- **Discover issues** filtered by difficulty level for new contributors

GitHub itself shows per-repo stats, but there is no unified dashboard to compare contributors across projects or provide mentor-reviewed quality ratings.

### 1.3 Objectives

1. Design a well-structured relational database (PostgreSQL) to store repository, contributor, issue, and review data
2. Implement GitHub API integration to sync real-time data into the database
3. Build a responsive web application with CRUD operations on all major entities
4. Create a role-based access system (Admin / Mentor / User) with database-level security (RLS)
5. Provide analytics through SQL views, aggregate functions, and computed rankings
6. Demonstrate advanced SQL concepts: JOINs, subqueries, window functions, CTEs, and triggers

---

## Section 2: Database Design

### 2.1 Technology Stack

| Component | Technology |
|---|---|
| **Database** | PostgreSQL (via Supabase) |
| **Frontend** | Next.js 15, React 19, TypeScript |
| **UI Library** | MUI (Material UI) |
| **Backend** | Next.js API Routes + Express.js |
| **Auth** | Supabase Auth (GitHub OAuth) |
| **Deployment** | Vercel |
| **Data Sync** | Node.js scripts (GitHub API → PostgreSQL) |

### 2.2 ER Diagram

The database consists of **8 tables** with proper primary keys, foreign keys, and relationships.

```mermaid
erDiagram
    repositories ||--o{ contributions : "has many"
    contributors ||--o{ contributions : "makes many"
    repositories ||--o{ issues : "contains many"
    pr_review_assignments ||--o{ pr_reviews : "receives many"

    repositories {
        bigserial id PK
        bigint github_id UK
        text full_name UK
        text owner_login
        text language
        integer stars_count
        integer forks_count
        integer open_issues_count
        timestamptz created_at
        timestamptz updated_at
    }

    contributors {
        bigserial id PK
        bigint github_id UK
        text login UK
        text name
        integer total_contributions
        integer total_commits
        integer rank
        jsonb badges
        timestamptz created_at
        timestamptz updated_at
    }

    contributions {
        bigserial id PK
        bigint contributor_id FK
        bigint repository_id FK
        integer commits_count
        integer lines_added
        integer lines_deleted
        timestamptz first_contribution_at
    }

    issues {
        bigserial id PK
        bigint github_id UK
        integer number
        bigint repository_id FK
        text title
        text state
        jsonb labels
        text difficulty_level
        timestamptz created_at
    }

    contributor_prs {
        bigserial id PK
        text username UK
        integer total_prs
        integer merged_prs
        jsonb pr_list
        timestamptz updated_at
    }

    user_profiles {
        uuid id PK
        text github_username
        user_role role
        timestamptz created_at
    }

    pr_review_assignments {
        bigserial id PK
        text contributor_username
        uuid mentor_id
        text repo_slug
        integer pr_number
        boolean is_premium
    }

    pr_reviews {
        bigserial id PK
        bigint assignment_id FK
        uuid reviewer_id
        integer rating
        text comments
        boolean is_spam
    }
```

**Key Relationships:**

| Relationship | Type | Description |
|---|---|---|
| `repositories` → `contributions` | 1:N | One repository has many contribution records |
| `contributors` → `contributions` | 1:N | One contributor makes many contributions |
| `contributors` ↔ `repositories` | M:N | Many-to-Many via `contributions` junction table |
| `repositories` → `issues` | 1:N | One repository has many issues |
| `pr_review_assignments` → `pr_reviews` | 1:N | One PR assignment receives many reviews |

### 2.3 Schema Design

#### Table Summary

| # | Table Name | Columns | Primary Key | Foreign Keys | Purpose |
|---|---|---|---|---|---|
| 1 | `repositories` | 18 | `id` | — | GitHub repo metadata |
| 2 | `contributors` | 28 | `id` | — | Contributor profiles + stats |
| 3 | `contributions` | 9 | `id` | `contributor_id`, `repository_id` | Per-repo contributions (junction) |
| 4 | `issues` | 18 | `id` | `repository_id` | GitHub issues |
| 5 | `contributor_prs` | 10 | `id` | — | Cached PR aggregates |
| 6 | `user_profiles` | 6 | `id` (UUID) | — | App users + roles |
| 7 | `pr_review_assignments` | 9 | `id` | — | PR review assignments |
| 8 | `pr_reviews` | 8 | `id` | `assignment_id` | Mentor review submissions |

**Total Columns**: 106  
**Total Foreign Keys**: 4  
**Unique Constraints**: 6 (`github_id` and `login`/`full_name`/`username` on multiple tables)  
**Check Constraints**: 2 (`issues.state`, `pr_reviews.rating`)  

> For the full schema with all column details, data types, and constraints, see [Schema Design Documentation](./schema_design.md).

---

## Section 3: Application Screenshots

> **Note**: Replace the placeholder descriptions below with actual screenshots from your running application.

### 3.1 Home Page / Landing Page

📸 **Screenshot**: _Add screenshot of the landing page here_

The landing page features a dynamic Three.js particle background, hero section with project statistics, and navigation to all major sections (Contributors, Repositories, Issues, Docs).

### 3.2 Contributors Page (Main Feature)

📸 **Screenshot**: _Add screenshot of the contributors ranking page_

The contributors page displays a podium-style ranking of top contributors with:
- Gold/Silver/Bronze podium positions
- Total PRs, merged count, contribution stats
- Interactive cards with hover effects
- Search and filter functionality

### 3.3 Contributor Profile Page

📸 **Screenshot**: _Add screenshot of an individual contributor profile_

Each contributor has a detailed profile showing:
- GitHub profile information (bio, company, location)
- PR history with status indicators (open/merged/closed)
- Review ratings received from mentors
- Contribution timeline and repository breakdown

### 3.4 Repositories Page

📸 **Screenshot**: _Add screenshot of the repositories listing_

Lists all tracked GitHub repositories with:
- Star count, fork count, primary language
- Open issues count
- Last updated timestamp
- Category filtering (React, Vue, JavaScript, etc.)

### 3.5 Issues Page

📸 **Screenshot**: _Add screenshot of the issues browser_

Displays GitHub issues from tracked repos with:
- State filtering (open/closed)
- Difficulty level badges
- Label tags with colors
- Sort by date, comments, difficulty

### 3.6 Admin Dashboard (CRUD Operations)

📸 **Screenshot**: _Add screenshot of the admin dashboard_

The admin dashboard demonstrates full CRUD operations:
- **Create**: Add new contributors, create PR assignments
- **Read**: View all PRs, mentors, stats dashboard
- **Update**: Update mentor roles, sync premium status
- **Delete**: Remove PR assignments, delete reviews

### 3.7 Mentor Review Interface

📸 **Screenshot**: _Add screenshot of the mentor PR review page_

The mentor interface allows:
- **Create**: Submit a new review with rating (1-5) and comments
- **Read**: View all premium PRs awaiting review
- **Update**: Modify an existing review
- **Delete**: Remove a review (upsert/delete functionality)

### 3.8 Login Page (GitHub OAuth)

📸 **Screenshot**: _Add screenshot of the login page_

GitHub OAuth authentication via Supabase Auth, enabling secure role-based access to admin and mentor features.

---

## Section 4: Database Queries

### Query 1: Top Contributors Ranked by Merged PRs with Review Ratings

**Purpose**: Find the top contributors ranked by their merged PR count, along with the average review rating they received from mentors. This combines data from 4 tables using JOINs and aggregation.

**Query Type**: JOIN + WHERE + ORDER BY + Aggregate Functions (AVG, COUNT, ROUND)

```sql
SELECT 
    c.login                     AS contributor,
    c.name                      AS full_name,
    c.location,
    cp.merged_prs,
    cp.total_prs,
    ROUND(
        (cp.merged_prs::DECIMAL / NULLIF(cp.total_prs, 0)) * 100, 1
    )                           AS merge_rate_percent,
    COALESCE(
        ROUND(AVG(pr.rating)::NUMERIC, 2), 0
    )                           AS avg_review_rating,
    COUNT(pr.id)                AS total_reviews_received,
    c.rank
FROM public.contributors c
INNER JOIN public.contributor_prs cp ON c.login = cp.username
LEFT JOIN public.pr_review_assignments pra ON pra.contributor_username = c.login
LEFT JOIN public.pr_reviews pr ON pr.assignment_id = pra.id
WHERE cp.merged_prs > 0
GROUP BY c.login, c.name, c.location, cp.merged_prs, cp.total_prs, c.rank
ORDER BY cp.merged_prs DESC, avg_review_rating DESC
LIMIT 10;
```

📸 **Output Screenshot**: _Add query output screenshot here_

**Explanation**: This query performs an INNER JOIN between `contributors` and `contributor_prs` to get PR statistics, then LEFT JOINs with `pr_review_assignments` and `pr_reviews` to calculate average review ratings. The WHERE clause filters contributors with at least one merged PR. Results show each contributor's merge success rate and quality rating from mentors.

---

### Query 2: Repository Contribution Statistics

**Purpose**: Aggregate contribution data per repository — total commits, unique contributors, average lines per contributor — to identify the most active repositories.

**Query Type**: GROUP BY + HAVING + Multiple Aggregate Functions (COUNT DISTINCT, SUM, AVG)

```sql
SELECT 
    r.full_name                 AS repository,
    r.language                  AS primary_language,
    r.stars_count               AS stars,
    COUNT(DISTINCT cn.contributor_id)   AS unique_contributors,
    SUM(cn.commits_count)              AS total_commits,
    SUM(cn.lines_added)                AS total_lines_added,
    SUM(cn.lines_deleted)              AS total_lines_deleted,
    SUM(cn.lines_added) - SUM(cn.lines_deleted) AS net_lines_changed,
    ROUND(AVG(cn.commits_count)::NUMERIC, 1) AS avg_commits_per_contributor
FROM public.repositories r
INNER JOIN public.contributions cn ON cn.repository_id = r.id
GROUP BY r.id, r.full_name, r.language, r.stars_count
HAVING COUNT(DISTINCT cn.contributor_id) >= 1
ORDER BY total_commits DESC;
```

📸 **Output Screenshot**: _Add query output screenshot here_

**Explanation**: This query joins `repositories` with `contributions` and uses GROUP BY to calculate multiple aggregates per repo: unique contributor count (COUNT DISTINCT), total commits (SUM), lines added/deleted, net code growth, and average commits per contributor. The HAVING clause ensures only repos with at least 1 contributor are shown.

---

### Query 3: Unreviewed Contributors (Subquery + NOT EXISTS)

**Purpose**: Find active contributors who have made contributions but have NOT received any PR reviews yet — useful for mentors to prioritize review work.

**Query Type**: Correlated Subquery + NOT EXISTS + STRING_AGG

```sql
SELECT 
    c.login                     AS contributor,
    c.name,
    c.total_contributions,
    c.total_commits,
    c.rank,
    STRING_AGG(DISTINCT r.name, ', ') AS contributed_repos
FROM public.contributors c
INNER JOIN public.contributions cn ON cn.contributor_id = c.id
INNER JOIN public.repositories r ON r.id = cn.repository_id
WHERE NOT EXISTS (
    SELECT 1 
    FROM public.pr_review_assignments pra
    INNER JOIN public.pr_reviews pr ON pr.assignment_id = pra.id
    WHERE pra.contributor_username = c.login
)
AND c.total_contributions > 0
GROUP BY c.id, c.login, c.name, c.total_contributions, c.total_commits, c.rank
ORDER BY c.total_contributions DESC;
```

📸 **Output Screenshot**: _Add query output screenshot here_

**Explanation**: This query uses a correlated subquery with NOT EXISTS to find contributors who have never received a PR review. The main query joins `contributors` → `contributions` → `repositories`. STRING_AGG concatenates all repository names they contributed to into a comma-separated string. This helps identify high-value contributors whose work still needs mentor attention.

---

### Query 4: Mentor Performance Dashboard

**Purpose**: Analyze mentor behavior — reviews submitted, average rating given, spam detection rate, and activity tier classification.

**Query Type**: JOIN + CASE Expression + Multiple Aggregates (AVG, MIN, MAX, COUNT DISTINCT)

```sql
SELECT 
    up.display_name             AS mentor_name,
    up.github_username,
    COUNT(pr.id)                AS total_reviews_given,
    ROUND(AVG(pr.rating)::NUMERIC, 2)  AS avg_rating_given,
    MIN(pr.rating)              AS lowest_rating,
    MAX(pr.rating)              AS highest_rating,
    SUM(CASE WHEN pr.is_spam THEN 1 ELSE 0 END) AS spam_flags_given,
    COUNT(DISTINCT pra.contributor_username) AS unique_contributors_reviewed,
    CASE 
        WHEN COUNT(pr.id) >= 10 THEN 'Highly Active'
        WHEN COUNT(pr.id) >= 5  THEN 'Active'
        WHEN COUNT(pr.id) >= 1  THEN 'Getting Started'
        ELSE 'Inactive'
    END AS activity_tier
FROM public.user_profiles up
INNER JOIN public.pr_reviews pr ON pr.reviewer_id = up.id
INNER JOIN public.pr_review_assignments pra ON pra.id = pr.assignment_id
WHERE up.role IN ('mentor', 'admin')
GROUP BY up.id, up.display_name, up.github_username
ORDER BY total_reviews_given DESC;
```

📸 **Output Screenshot**: _Add query output screenshot here_

**Explanation**: This query joins `user_profiles` with `pr_reviews` and `pr_review_assignments` to build a comprehensive mentor dashboard. It uses multiple aggregate functions (COUNT, AVG, MIN, MAX) and a CASE expression to classify mentors into activity tiers. SUM with CASE counts spam flags. COUNT(DISTINCT) shows how many unique contributors each mentor has reviewed, helping admins monitor mentor engagement and identify inactive mentors.

---

### Query 5: Contributor Activity Tiers with Window Functions

**Purpose**: Rank all contributors into Platinum/Gold/Silver/Bronze tiers based on a weighted contribution score using commits (40%), merged PRs (35%), and lines of code (25%).

**Query Type**: CTE (Common Table Expression) + Window Functions (PERCENT_RANK, RANK) + CASE

```sql
WITH contributor_metrics AS (
    SELECT 
        c.login,
        c.name,
        c.total_commits,
        c.total_lines_added,
        COALESCE(cp.merged_prs, 0) AS merged_prs,
        (
            COALESCE(c.total_commits, 0) * 0.4 +
            COALESCE(cp.merged_prs, 0) * 10 * 0.35 +
            COALESCE(c.total_lines_added, 0) * 0.001 * 0.25
        ) AS weighted_score
    FROM public.contributors c
    LEFT JOIN public.contributor_prs cp ON cp.username = c.login
    WHERE c.total_contributions > 0
)
SELECT 
    login                       AS contributor,
    name,
    total_commits,
    merged_prs,
    total_lines_added,
    ROUND(weighted_score::NUMERIC, 2) AS contribution_score,
    RANK() OVER (ORDER BY weighted_score DESC) AS overall_rank,
    CASE 
        WHEN PERCENT_RANK() OVER (ORDER BY weighted_score) >= 0.90 THEN 'Platinum'
        WHEN PERCENT_RANK() OVER (ORDER BY weighted_score) >= 0.70 THEN 'Gold'
        WHEN PERCENT_RANK() OVER (ORDER BY weighted_score) >= 0.40 THEN 'Silver'
        ELSE 'Bronze'
    END AS tier
FROM contributor_metrics
ORDER BY weighted_score DESC;
```

📸 **Output Screenshot**: _Add query output screenshot here_

**Explanation**: This advanced query uses a CTE (Common Table Expression) named `contributor_metrics` to calculate a weighted contribution score for each contributor. The main query applies window functions: `PERCENT_RANK()` for percentile position and `RANK()` for absolute ranking. A CASE expression assigns tier labels: Platinum (top 10%), Gold (top 30%), Silver (top 60%), Bronze (rest). This demonstrates CTEs, window functions, and multi-criteria ranking — among the most advanced SQL concepts.

---

## Section 5: Conclusion

### 5.1 Learning Outcomes

Through this project, the following DBMS concepts were applied practically:

1. **Database Design**: Designed a normalized relational schema with 8 tables, proper primary/foreign keys, and appropriate constraints (CHECK, UNIQUE, NOT NULL, DEFAULT)

2. **ER Modeling**: Created an Entity-Relationship diagram showing entities, attributes, relationships, and cardinality (1:N, M:N via junction table)

3. **SQL Mastery**: Implemented advanced queries using:
   - Multi-table JOINs (INNER, LEFT)
   - Aggregate functions (COUNT, SUM, AVG, MIN, MAX)
   - GROUP BY with HAVING
   - Subqueries with NOT EXISTS
   - Common Table Expressions (CTEs)
   - Window functions (RANK, PERCENT_RANK)
   - CASE expressions
   - STRING_AGG for string concatenation

4. **Database Security**: Implemented Row Level Security (RLS) policies for role-based access control at the database level — a production-grade security pattern

5. **Views & Functions**: Created 3 database views for analytics aggregation and 5 stored functions for role checks and diagnostics

6. **Triggers**: Implemented auto-update triggers for timestamp management

7. **Full-Stack Integration**: Connected PostgreSQL (via Supabase) to a Next.js frontend with real CRUD operations through API routes

8. **Data Synchronization**: Built sync scripts that fetch data from GitHub's REST API and upsert it into PostgreSQL tables

### 5.2 Challenges Faced

| Challenge | Solution |
|---|---|
| **GitHub API rate limiting** | Implemented token-based authentication (5000 req/hr vs 60 without) and server-side caching |
| **M:N relationship complexity** | Used a junction table (`contributions`) with a composite unique constraint |
| **Real-time data vs. performance** | Created denormalized cache tables (`contributor_prs`) and materialized views with auto-refresh triggers |
| **Role-based security** | Used Supabase RLS policies — security enforced at the database level, not just the application layer |
| **JSONB vs. normalized tables** | Chose JSONB for variable-length arrays (labels, badges, PR lists) to avoid excessive table proliferation |
| **Type safety** | Auto-generated TypeScript types from the database schema for compile-time safety |

### 5.3 Future Enhancements

- Add MongoDB integration for unstructured analytics data
- Implement real-time WebSocket updates for live contribution tracking
- Build a recommendation engine for matching contributors with suitable issues
- Add GraphQL API layer for flexible data querying
- Implement data visualization dashboards with Chart.js/D3.js

---

## References

1. PostgreSQL Official Documentation — https://www.postgresql.org/docs/
2. Supabase Documentation — https://supabase.com/docs
3. Next.js Documentation — https://nextjs.org/docs
4. GitHub REST API Documentation — https://docs.github.com/en/rest
5. Elmasri & Navathe — *Fundamentals of Database Systems*, 7th Edition

---

_This report was prepared as part of the DBMS course project submission. All code and data are original work._
