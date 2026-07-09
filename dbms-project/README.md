# RepoSage — GitHub Contributor Analytics & Review Platform

> **DBMS Course Project** | Full-Stack Web Application with PostgreSQL Database

![Tech Stack](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![Database](https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?style=for-the-badge&logo=supabase)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)

---

## 📌 About

**RepoSage** is a full-stack web application that tracks, analyzes, and reviews open-source contributions across 100+ GitHub repositories. It provides contributor rankings, mentor-reviewed PR ratings, issue discovery, and analytics — all powered by a well-structured PostgreSQL database.

---

## 🚀 Features

- **Contributor Rankings** — Podium-style leaderboard with ranks, badges, and detailed profiles
- **PR Review System** — Mentors rate contributor PRs (1-5) with comments and spam detection
- **Repository Tracking** — Syncs metadata for 100+ popular open-source repos
- **Issue Discovery** — Browse GitHub issues by difficulty, state, and labels
- **Role-Based Access** — Admin / Mentor / User roles with Row Level Security (RLS)
- **Real-Time Sync** — Node.js scripts sync data from GitHub API to PostgreSQL
- **Documentation Portal** — MDX-powered docs with full-text search

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, React 19, TypeScript, MUI |
| **Backend** | Next.js API Routes, Express.js |
| **Database** | PostgreSQL (via Supabase) |
| **Authentication** | Supabase Auth (GitHub OAuth) |
| **Deployment** | Vercel |
| **Visualizations** | Three.js, React Three Fiber |

---

## 🗄️ Database Schema

The database contains **8 tables**, **3 views**, **5 functions**, and **1 enum type**.

| Table | Records | Purpose |
|---|---|---|
| `repositories` | 10+ | GitHub repo metadata (stars, forks, language) |
| `contributors` | 12+ | Contributor profiles with stats and badges |
| `contributions` | 12+ | Per-repo contribution records (junction table) |
| `issues` | 8+ | GitHub issues with labels and difficulty |
| `contributor_prs` | 5+ | Aggregated PR statistics per contributor |
| `user_profiles` | 3+ | App users with roles (admin/mentor) |
| `pr_review_assignments` | 5+ | Premium PR review assignments |
| `pr_reviews` | 5+ | Mentor review submissions with ratings |

**Total Sample Records**: 60+ (exceeds 25 minimum)

> See [Schema Design](./docs/schema_design.md) and [ER Diagram](./docs/er_diagram.md) for full details.

---

## 📂 Project Structure

```
reposage/
├── dbms-project/                  # ← DBMS Submission Files
│   ├── database/
│   │   ├── 01_create_tables.sql       # All CREATE TABLE statements
│   │   ├── 02_create_views_functions.sql  # Views, functions, triggers
│   │   ├── 03_rls_policies.sql        # Row Level Security policies
│   │   ├── 04_sample_data.sql         # 60+ INSERT records
│   │   └── 05_queries.sql             # 5 mandatory SQL queries
│   ├── docs/
│   │   ├── er_diagram.md             # ER Diagram (Mermaid)
│   │   ├── schema_design.md          # Full schema documentation
│   │   └── project_report.md         # Complete project report
│   ├── screenshots/                  # Application screenshots
│   └── README.md                     # This file
│
├── src/                           # ← Application Source Code
│   ├── app/                          # Next.js App Router pages
│   │   ├── (home)/                   # Landing page
│   │   ├── contributors/             # Contributor rankings
│   │   ├── repositories/             # Repository listing
│   │   ├── issues/                   # Issue browser
│   │   ├── admin/                    # Admin dashboard (CRUD)
│   │   ├── mentor/                   # Mentor review interface
│   │   ├── auth/                     # GitHub OAuth login
│   │   └── api/                      # API routes
│   ├── components/                   # React components (MUI, Three.js)
│   ├── lib/                          # Supabase clients, GitHub API, types
│   └── hooks/                        # Custom React hooks
│
├── scripts/                       # ← Data Sync Scripts
│   ├── sync-contributors.js         # GitHub → contributors table
│   └── sync-issues.js               # GitHub → issues table
│
├── backend/                       # ← Express API Server
└── content/                       # ← MDX Documentation
```

---

## ⚡ Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier works)
- A GitHub Personal Access Token

### 1. Clone the Repository

```bash
git clone https://github.com/AryanVBW/opensource.git
cd opensource
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
GITHUB_TOKEN=your_github_token
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
```

### 4. Set Up the Database

Run the SQL scripts in order in the Supabase SQL Editor:

1. `dbms-project/database/01_create_tables.sql`
2. `dbms-project/database/02_create_views_functions.sql`
3. `dbms-project/database/03_rls_policies.sql`
4. `dbms-project/database/04_sample_data.sql`

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Sync Data from GitHub (Optional)

```bash
npm run sync:all
```

---

## 🔄 CRUD Operations

| Operation | Entity | Route | Description |
|---|---|---|---|
| **Create** | PR Assignment | `POST /api/admin/add-contributor` | Add contributor and assign PRs |
| **Create** | PR Review | `POST /api/mentor/rate-pr` | Submit mentor review with rating |
| **Create** | User Profile | `POST /api/mentor/add-contributor` | Create user profile as mentor |
| **Read** | Contributors | `GET /api/contributors` | Fetch ranked contributor list |
| **Read** | Admin Stats | `GET /api/admin/stats` | Dashboard statistics |
| **Read** | Premium PRs | `GET /api/mentor/all-premium-prs` | List all premium PRs |
| **Update** | Mentor Role | `PATCH /api/admin/mentors` | Update user role |
| **Update** | Premium Status | `POST /api/admin/sync-premium-status` | Update PR premium flags |
| **Delete** | Assignment | `DELETE /api/admin/delete-assignment` | Remove PR assignment |
| **Delete** | Review | `DELETE /api/mentor/rate-pr` | Remove a PR review |

---

## 📊 SQL Queries Demonstrated

| # | Query Type | Purpose |
|---|---|---|
| 1 | JOIN + WHERE + ORDER BY + Aggregate | Top contributors by merged PRs with review ratings |
| 2 | GROUP BY + HAVING + Multiple Aggregates | Repository contribution statistics |
| 3 | Subquery + NOT EXISTS | Find unreviewed contributors |
| 4 | JOIN + CASE + Aggregates | Mentor performance dashboard |
| 5 | CTE + Window Functions + CASE | Contributor activity tier classification |

> See [05_queries.sql](./database/05_queries.sql) for full query code and explanations.

---

## 🔐 Authentication & Security

- **GitHub OAuth** via Supabase Auth
- **Three roles**: User (default) → Mentor → Admin
- **Row Level Security (RLS)** enforced at database level on all sensitive tables
- **JWT verification** on all API routes

---

## 📄 Documentation

| Document | Description |
|---|---|
| [Project Report](./docs/project_report.md) | Full DBMS project report (5 sections) |
| [ER Diagram](./docs/er_diagram.md) | Entity-Relationship diagram with all relationships |
| [Schema Design](./docs/schema_design.md) | Complete schema documentation |
| [SQL Scripts](./database/) | CREATE, INSERT, RLS, and query scripts |

---

## 👨‍💻 Author

**_[Your Name]_**  
_[Your College]_ — _[FYBTech / SYBTech CS/IT]_  
GitHub: [@AryanVBW](https://github.com/AryanVBW)

---

## 📝 License

This project is part of academic coursework for the DBMS course. All code is original work.
