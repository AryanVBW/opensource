-- =====================================================
-- RepoSage — Sample Data (50+ Realistic Records)
-- DBMS Project: GitHub Contributor Analytics Platform
-- =====================================================
-- This script inserts realistic sample data across all
-- 8 tables to demonstrate the database in action.
-- All data is based on real open-source repositories
-- and realistic contributor profiles.
-- =====================================================

-- =====================================================
-- TABLE 1: repositories (10 records)
-- Real open-source GitHub repositories
-- =====================================================

INSERT INTO public.repositories (github_id, name, full_name, owner_login, owner_avatar_url, html_url, description, language, stars_count, forks_count, open_issues_count, topics, is_private, pushed_at, created_at, updated_at, synced_at)
VALUES
(10270250, 'react', 'facebook/react', 'facebook', 'https://avatars.githubusercontent.com/u/69631?v=4', 'https://github.com/facebook/react', 'The library for web and native user interfaces.', 'JavaScript', 231000, 47200, 980, ARRAY['javascript','react','frontend','ui'], FALSE, '2026-07-08T10:00:00Z', '2013-05-24T16:15:54Z', '2026-07-08T10:00:00Z', '2026-07-09T08:00:00Z'),

(70107786, 'next.js', 'vercel/next.js', 'vercel', 'https://avatars.githubusercontent.com/u/14985020?v=4', 'https://github.com/vercel/next.js', 'The React Framework for the Web.', 'JavaScript', 128000, 27000, 3200, ARRAY['nextjs','react','framework','ssr'], FALSE, '2026-07-08T12:00:00Z', '2016-10-05T23:32:51Z', '2026-07-08T12:00:00Z', '2026-07-09T08:00:00Z'),

(11730342, 'vuejs/vue', 'vuejs/vue', 'vuejs', 'https://avatars.githubusercontent.com/u/6128107?v=4', 'https://github.com/vuejs/vue', 'An approachable, performant and versatile framework for building web user interfaces.', 'TypeScript', 208000, 33800, 600, ARRAY['vue','javascript','frontend'], FALSE, '2026-07-07T15:00:00Z', '2013-07-29T03:24:51Z', '2026-07-07T15:00:00Z', '2026-07-09T08:00:00Z'),

(29028775, 'angular', 'angular/angular', 'angular', 'https://avatars.githubusercontent.com/u/139426?v=4', 'https://github.com/angular/angular', 'Deliver web apps with confidence.', 'TypeScript', 96500, 25600, 1800, ARRAY['angular','typescript','framework'], FALSE, '2026-07-08T08:00:00Z', '2014-09-18T16:12:01Z', '2026-07-08T08:00:00Z', '2026-07-09T08:00:00Z'),

(31792824, 'vite', 'vitejs/vite', 'vitejs', 'https://avatars.githubusercontent.com/u/65625612?v=4', 'https://github.com/vitejs/vite', 'Next generation frontend tooling.', 'TypeScript', 70000, 6300, 550, ARRAY['vite','build-tool','frontend','bundler'], FALSE, '2026-07-08T09:00:00Z', '2015-03-06T00:09:55Z', '2026-07-08T09:00:00Z', '2026-07-09T08:00:00Z'),

(126780186, 'jest', 'jestjs/jest', 'jestjs', 'https://avatars.githubusercontent.com/u/103283236?v=4', 'https://github.com/jestjs/jest', 'Delightful JavaScript Testing.', 'TypeScript', 44500, 6500, 420, ARRAY['jest','testing','javascript'], FALSE, '2026-07-06T14:00:00Z', '2018-03-28T17:05:17Z', '2026-07-06T14:00:00Z', '2026-07-09T08:00:00Z'),

(45717250, 'express', 'expressjs/express', 'expressjs', 'https://avatars.githubusercontent.com/u/5658226?v=4', 'https://github.com/expressjs/express', 'Fast, unopinionated, minimalist web framework for Node.js.', 'JavaScript', 66000, 16400, 210, ARRAY['express','nodejs','backend','framework'], FALSE, '2026-07-07T11:00:00Z', '2015-11-06T17:47:19Z', '2026-07-07T11:00:00Z', '2026-07-09T08:00:00Z'),

(36040894, 'TypeScript', 'microsoft/TypeScript', 'microsoft', 'https://avatars.githubusercontent.com/u/6154722?v=4', 'https://github.com/microsoft/TypeScript', 'TypeScript is a superset of JavaScript that compiles to clean JavaScript output.', 'TypeScript', 102000, 12500, 5800, ARRAY['typescript','language','compiler'], FALSE, '2026-07-08T16:00:00Z', '2015-06-17T15:26:16Z', '2026-07-08T16:00:00Z', '2026-07-09T08:00:00Z'),

(65600975, 'svelte', 'sveltejs/svelte', 'sveltejs', 'https://avatars.githubusercontent.com/u/23617963?v=4', 'https://github.com/sveltejs/svelte', 'web development for the rest of us', 'JavaScript', 81000, 4300, 900, ARRAY['svelte','frontend','compiler','framework'], FALSE, '2026-07-07T10:00:00Z', '2016-08-13T20:42:37Z', '2026-07-07T10:00:00Z', '2026-07-09T08:00:00Z'),

(28457823, 'webpack', 'webpack/webpack', 'webpack', 'https://avatars.githubusercontent.com/u/2105791?v=4', 'https://github.com/webpack/webpack', 'A bundler for javascript and friends.', 'JavaScript', 64800, 8800, 290, ARRAY['webpack','bundler','build-tool','javascript'], FALSE, '2026-07-05T12:00:00Z', '2014-12-27T15:49:14Z', '2026-07-05T12:00:00Z', '2026-07-09T08:00:00Z');

-- =====================================================
-- TABLE 2: contributors (12 records)
-- Realistic GitHub contributor profiles
-- =====================================================

INSERT INTO public.contributors (github_id, login, name, avatar_url, html_url, bio, company, blog, location, email, twitter_username, linkedin_url, portfolio_url, education, followers, following, public_repos, public_gists, total_contributions, total_commits, total_lines_added, total_lines_deleted, rank, badges, created_at, updated_at, synced_at)
VALUES
(101, 'aakash-sharma', 'Aakash Sharma', 'https://avatars.githubusercontent.com/u/101', 'https://github.com/aakash-sharma', 'Full-stack developer passionate about open source', 'TechCorp India', 'https://aakash.dev', 'Mumbai, India', 'aakash@example.com', 'aakash_dev', 'https://linkedin.com/in/aakash-sharma', 'https://aakash.dev', 'IIT Bombay - B.Tech CS', 1250, 180, 45, 12, 342, 289, 45000, 12000, 1, '["gold_contributor","top_reviewer","100_commits"]'::JSONB, '2024-01-15T08:00:00Z', '2026-07-08T10:00:00Z', '2026-07-09T08:00:00Z'),

(102, 'priya-patel', 'Priya Patel', 'https://avatars.githubusercontent.com/u/102', 'https://github.com/priya-patel', 'React enthusiast and UI/UX advocate', 'Google India', 'https://priyapatel.in', 'Bangalore, India', 'priya@example.com', 'priya_codes', 'https://linkedin.com/in/priya-patel', NULL, 'BITS Pilani - M.Tech', 890, 120, 32, 5, 278, 234, 38000, 9500, 2, '["silver_contributor","react_expert"]'::JSONB, '2024-03-20T10:00:00Z', '2026-07-07T14:00:00Z', '2026-07-09T08:00:00Z'),

(103, 'rahul-kumar', 'Rahul Kumar', 'https://avatars.githubusercontent.com/u/103', 'https://github.com/rahul-kumar', 'Backend developer | Node.js | PostgreSQL', NULL, NULL, 'Delhi, India', 'rahul@example.com', NULL, NULL, NULL, 'DTU Delhi - B.Tech', 456, 90, 28, 3, 195, 167, 28000, 7200, 3, '["bronze_contributor","backend_hero"]'::JSONB, '2024-06-10T12:00:00Z', '2026-07-06T09:00:00Z', '2026-07-09T08:00:00Z'),

(104, 'sneha-gupta', 'Sneha Gupta', 'https://avatars.githubusercontent.com/u/104', 'https://github.com/sneha-gupta', 'Open source contributor | Vue.js | TypeScript', 'Microsoft', 'https://snehagupta.dev', 'Hyderabad, India', 'sneha@example.com', 'sneha_g', 'https://linkedin.com/in/sneha-gupta', 'https://snehagupta.dev', 'IIIT Hyderabad - B.Tech', 720, 95, 38, 8, 256, 210, 35000, 8800, 4, '["silver_contributor","typescript_wizard"]'::JSONB, '2024-02-28T14:00:00Z', '2026-07-08T11:00:00Z', '2026-07-09T08:00:00Z'),

(105, 'arjun-reddy', 'Arjun Reddy', 'https://avatars.githubusercontent.com/u/105', 'https://github.com/arjun-reddy', 'DevOps engineer turned open source contributor', 'Amazon', NULL, 'Chennai, India', NULL, NULL, 'https://linkedin.com/in/arjun-reddy', NULL, 'NIT Trichy - B.Tech', 340, 75, 22, 2, 145, 120, 19000, 4500, 5, '["bronze_contributor"]'::JSONB, '2024-08-05T16:00:00Z', '2026-07-05T08:00:00Z', '2026-07-09T08:00:00Z'),

(106, 'meera-nair', 'Meera Nair', 'https://avatars.githubusercontent.com/u/106', 'https://github.com/meera-nair', 'Frontend developer | Angular specialist', NULL, 'https://meera.codes', 'Pune, India', 'meera@example.com', 'meera_codes', NULL, 'https://meera.codes', 'COEP Pune - B.Tech', 580, 110, 30, 6, 210, 178, 31000, 7800, 6, '["silver_contributor","angular_expert"]'::JSONB, '2024-04-12T09:00:00Z', '2026-07-07T16:00:00Z', '2026-07-09T08:00:00Z'),

(107, 'vikram-singh', 'Vikram Singh', 'https://avatars.githubusercontent.com/u/107', 'https://github.com/vikram-singh', 'Systems programmer | Rust | WebAssembly', 'Flipkart', NULL, 'Jaipur, India', NULL, 'vikram_rs', NULL, NULL, 'IIT Delhi - M.Tech', 290, 60, 18, 1, 112, 95, 15000, 3800, 7, '["bronze_contributor"]'::JSONB, '2024-09-20T11:00:00Z', '2026-07-04T10:00:00Z', '2026-07-09T08:00:00Z'),

(108, 'ananya-das', 'Ananya Das', 'https://avatars.githubusercontent.com/u/108', 'https://github.com/ananya-das', 'Full-stack dev | Next.js | Supabase enthusiast', NULL, 'https://ananya.dev', 'Kolkata, India', 'ananya@example.com', NULL, 'https://linkedin.com/in/ananya-das', 'https://ananya.dev', 'Jadavpur University - B.Tech', 410, 85, 25, 4, 168, 142, 22000, 5600, 8, '["bronze_contributor","nextjs_fan"]'::JSONB, '2024-07-01T13:00:00Z', '2026-07-06T12:00:00Z', '2026-07-09T08:00:00Z'),

(109, 'dev-kapoor', 'Dev Kapoor', 'https://avatars.githubusercontent.com/u/109', 'https://github.com/dev-kapoor', 'Testing advocate | Jest | Cypress', 'Infosys', NULL, 'Noida, India', NULL, NULL, NULL, NULL, 'NSIT Delhi - B.Tech', 180, 50, 15, 2, 89, 76, 11000, 2800, 9, '[]'::JSONB, '2025-01-10T08:00:00Z', '2026-07-03T14:00:00Z', '2026-07-09T08:00:00Z'),

(110, 'riya-joshi', 'Riya Joshi', 'https://avatars.githubusercontent.com/u/110', 'https://github.com/riya-joshi', 'GSoC contributor | Svelte | Open source', NULL, 'https://riyajoshi.in', 'Ahmedabad, India', 'riya@example.com', 'riya_oss', 'https://linkedin.com/in/riya-joshi', 'https://riyajoshi.in', 'DAIICT - B.Tech', 520, 100, 35, 7, 230, 198, 33000, 8200, 10, '["silver_contributor","gsoc_alumni"]'::JSONB, '2024-05-18T10:00:00Z', '2026-07-08T09:00:00Z', '2026-07-09T08:00:00Z'),

(111, 'karan-mehta', 'Karan Mehta', 'https://avatars.githubusercontent.com/u/111', 'https://github.com/karan-mehta', 'Build tools enthusiast | Vite | Webpack', 'Razorpay', NULL, 'Mumbai, India', NULL, 'karan_tools', NULL, NULL, 'VJTI Mumbai - B.Tech', 310, 70, 20, 3, 134, 115, 17000, 4200, 11, '["bronze_contributor"]'::JSONB, '2024-10-02T15:00:00Z', '2026-07-05T11:00:00Z', '2026-07-09T08:00:00Z'),

(112, 'isha-verma', 'Isha Verma', 'https://avatars.githubusercontent.com/u/112', 'https://github.com/isha-verma', 'Documentation specialist | Technical writer', NULL, 'https://ishaverma.com', 'Lucknow, India', 'isha@example.com', NULL, 'https://linkedin.com/in/isha-verma', 'https://ishaverma.com', 'IIT Kanpur - B.Tech', 220, 55, 12, 1, 78, 65, 8000, 2000, 12, '[]'::JSONB, '2025-02-14T09:00:00Z', '2026-07-02T10:00:00Z', '2026-07-09T08:00:00Z');

-- =====================================================
-- TABLE 3: contributions (12 records)
-- Per-repository contribution records
-- =====================================================

INSERT INTO public.contributions (contributor_id, repository_id, commits_count, lines_added, lines_deleted, first_contribution_at, last_contribution_at, synced_at)
VALUES
(1, 1, 85, 12000, 3200, '2024-03-15T10:00:00Z', '2026-07-08T10:00:00Z', '2026-07-09T08:00:00Z'),
(1, 2, 62, 9500, 2400, '2024-06-20T08:00:00Z', '2026-07-07T14:00:00Z', '2026-07-09T08:00:00Z'),
(2, 1, 78, 11000, 2800, '2024-04-10T12:00:00Z', '2026-07-06T16:00:00Z', '2026-07-09T08:00:00Z'),
(2, 3, 45, 6500, 1600, '2024-08-05T09:00:00Z', '2026-07-05T11:00:00Z', '2026-07-09T08:00:00Z'),
(3, 7, 67, 10200, 2600, '2024-07-12T14:00:00Z', '2026-07-04T10:00:00Z', '2026-07-09T08:00:00Z'),
(4, 3, 52, 7800, 1900, '2024-05-25T11:00:00Z', '2026-07-08T08:00:00Z', '2026-07-09T08:00:00Z'),
(4, 8, 38, 5200, 1300, '2024-09-15T10:00:00Z', '2026-07-06T15:00:00Z', '2026-07-09T08:00:00Z'),
(5, 4, 42, 6100, 1500, '2024-10-08T08:00:00Z', '2026-07-05T09:00:00Z', '2026-07-09T08:00:00Z'),
(6, 4, 55, 8200, 2100, '2024-06-30T13:00:00Z', '2026-07-07T12:00:00Z', '2026-07-09T08:00:00Z'),
(7, 5, 35, 4800, 1200, '2024-11-20T09:00:00Z', '2026-07-03T14:00:00Z', '2026-07-09T08:00:00Z'),
(8, 2, 48, 7200, 1800, '2024-08-22T10:00:00Z', '2026-07-06T08:00:00Z', '2026-07-09T08:00:00Z'),
(10, 9, 58, 8800, 2200, '2024-07-15T11:00:00Z', '2026-07-07T10:00:00Z', '2026-07-09T08:00:00Z');

-- =====================================================
-- TABLE 4: issues (8 records)
-- Realistic GitHub issues
-- =====================================================

INSERT INTO public.issues (github_id, number, repository_id, title, body, state, html_url, labels, difficulty_level, comments_count, author_login, author_avatar_url, author_html_url, closed_at, created_at, updated_at, synced_at)
VALUES
(90001, 28456, 1, 'React 19: useFormStatus does not update in nested components', 'When using useFormStatus inside a deeply nested component tree, the status does not propagate correctly. This causes loading indicators to not display during form submissions.', 'open', 'https://github.com/facebook/react/issues/28456', '[{"name":"bug","color":"d73a4a"},{"name":"Status: Unconfirmed","color":"e6e6e6"}]'::JSONB, 'intermediate', 12, 'aakash-sharma', 'https://avatars.githubusercontent.com/u/101', 'https://github.com/aakash-sharma', NULL, '2026-06-15T10:00:00Z', '2026-07-08T14:00:00Z', '2026-07-09T08:00:00Z'),

(90002, 65432, 2, 'Next.js 15: App Router middleware redirect loop with internationalization', 'Setting up i18n with middleware causes infinite redirect loops when the default locale matches the browser language. Reproduction steps included.', 'open', 'https://github.com/vercel/next.js/issues/65432', '[{"name":"bug","color":"d73a4a"},{"name":"Middleware","color":"0075ca"}]'::JSONB, 'advanced', 24, 'priya-patel', 'https://avatars.githubusercontent.com/u/102', 'https://github.com/priya-patel', NULL, '2026-05-20T14:00:00Z', '2026-07-07T16:00:00Z', '2026-07-09T08:00:00Z'),

(90003, 14567, 3, 'Vue 3 Composition API: reactive() loses reactivity with destructuring', 'When destructuring a reactive object, the destructured properties lose their reactivity. This is expected behavior but needs better documentation.', 'closed', 'https://github.com/vuejs/vue/issues/14567', '[{"name":"documentation","color":"0075ca"},{"name":"good first issue","color":"7057ff"}]'::JSONB, 'beginner', 8, 'sneha-gupta', 'https://avatars.githubusercontent.com/u/104', 'https://github.com/sneha-gupta', '2026-06-01T10:00:00Z', '2026-04-10T09:00:00Z', '2026-06-01T10:00:00Z', '2026-07-09T08:00:00Z'),

(90004, 56789, 4, 'Angular 18: Standalone component lazy loading causes hydration mismatch', 'When using defer blocks with standalone components and SSR, a hydration mismatch error occurs in production builds.', 'open', 'https://github.com/angular/angular/issues/56789', '[{"name":"bug","color":"d73a4a"},{"name":"area: core","color":"c5def5"},{"name":"P2","color":"fbca04"}]'::JSONB, 'advanced', 18, 'meera-nair', 'https://avatars.githubusercontent.com/u/106', 'https://github.com/meera-nair', NULL, '2026-06-25T08:00:00Z', '2026-07-08T09:00:00Z', '2026-07-09T08:00:00Z'),

(90005, 18923, 5, 'Vite 6: HMR breaks when using CSS modules with dynamic imports', 'Hot Module Replacement stops working for CSS module files when the parent component uses dynamic imports. Full page reload is required.', 'open', 'https://github.com/vitejs/vite/issues/18923', '[{"name":"bug: HMR","color":"fc2929"},{"name":"p2-nice-to-have","color":"c2e0c6"}]'::JSONB, 'intermediate', 6, 'karan-mehta', 'https://avatars.githubusercontent.com/u/111', 'https://github.com/karan-mehta', NULL, '2026-07-01T11:00:00Z', '2026-07-07T15:00:00Z', '2026-07-09T08:00:00Z'),

(90006, 15234, 6, 'Jest: mockResolvedValue type inference broken with TypeScript 5.5', 'After upgrading to TypeScript 5.5, jest.fn().mockResolvedValue() no longer correctly infers the return type, causing compilation errors in test files.', 'closed', 'https://github.com/jestjs/jest/issues/15234', '[{"name":"bug","color":"d73a4a"},{"name":"TypeScript","color":"3178c6"}]'::JSONB, 'intermediate', 15, 'dev-kapoor', 'https://avatars.githubusercontent.com/u/109', 'https://github.com/dev-kapoor', '2026-06-20T14:00:00Z', '2026-05-12T10:00:00Z', '2026-06-20T14:00:00Z', '2026-07-09T08:00:00Z'),

(90007, 5678, 7, 'Express 5: Request body parsing middleware ordering inconsistency', 'In Express 5 beta, the order of body parsing middleware behaves differently than Express 4, causing some POST handlers to receive undefined body.', 'open', 'https://github.com/expressjs/express/issues/5678', '[{"name":"enhancement","color":"a2eeef"},{"name":"good first issue","color":"7057ff"}]'::JSONB, 'beginner', 4, 'rahul-kumar', 'https://avatars.githubusercontent.com/u/103', 'https://github.com/rahul-kumar', NULL, '2026-06-28T12:00:00Z', '2026-07-05T08:00:00Z', '2026-07-09T08:00:00Z'),

(90008, 59012, 8, 'TypeScript 5.6: Template literal types cause excessive memory usage', 'Complex template literal type combinations in TypeScript 5.6 cause the compiler to use excessive memory (>8GB), leading to OOM crashes on CI.', 'open', 'https://github.com/microsoft/TypeScript/issues/59012', '[{"name":"Bug","color":"d73a4a"},{"name":"Domain: Performance","color":"bfdadc"}]'::JSONB, 'advanced', 32, 'vikram-singh', 'https://avatars.githubusercontent.com/u/107', 'https://github.com/vikram-singh', NULL, '2026-07-03T09:00:00Z', '2026-07-08T16:00:00Z', '2026-07-09T08:00:00Z');

-- =====================================================
-- TABLE 5: contributor_prs (5 records)
-- Aggregated PR statistics per contributor
-- =====================================================

INSERT INTO public.contributor_prs (username, total_prs, open_prs, closed_prs, merged_prs, pr_list, status_colors, created_at, updated_at)
VALUES
('aakash-sharma', 15, 2, 3, 10, '[{"number":101,"title":"Fix useFormStatus propagation","url":"https://github.com/facebook/react/pull/101","status":"merged","repository":{"full_name":"facebook/react"}},{"number":205,"title":"Add SSR streaming support","url":"https://github.com/vercel/next.js/pull/205","status":"merged","repository":{"full_name":"vercel/next.js"}},{"number":310,"title":"Update middleware docs","url":"https://github.com/vercel/next.js/pull/310","status":"open","repository":{"full_name":"vercel/next.js"}}]'::JSONB, '{"open":"#10B981","closed":"#EF4444","merged":"#8B5CF6"}'::JSONB, NOW(), NOW()),

('priya-patel', 12, 1, 2, 9, '[{"number":456,"title":"Improve React Fiber reconciler","url":"https://github.com/facebook/react/pull/456","status":"merged","repository":{"full_name":"facebook/react"}},{"number":789,"title":"Vue 3 composition API tests","url":"https://github.com/vuejs/vue/pull/789","status":"merged","repository":{"full_name":"vuejs/vue"}}]'::JSONB, '{"open":"#10B981","closed":"#EF4444","merged":"#8B5CF6"}'::JSONB, NOW(), NOW()),

('rahul-kumar', 8, 1, 1, 6, '[{"number":234,"title":"Express 5 body parser fix","url":"https://github.com/expressjs/express/pull/234","status":"merged","repository":{"full_name":"expressjs/express"}},{"number":567,"title":"Add rate limiting middleware","url":"https://github.com/expressjs/express/pull/567","status":"open","repository":{"full_name":"expressjs/express"}}]'::JSONB, '{"open":"#10B981","closed":"#EF4444","merged":"#8B5CF6"}'::JSONB, NOW(), NOW()),

('sneha-gupta', 11, 2, 1, 8, '[{"number":890,"title":"TypeScript strict mode fixes","url":"https://github.com/microsoft/TypeScript/pull/890","status":"merged","repository":{"full_name":"microsoft/TypeScript"}},{"number":123,"title":"Vue reactivity improvement","url":"https://github.com/vuejs/vue/pull/123","status":"merged","repository":{"full_name":"vuejs/vue"}}]'::JSONB, '{"open":"#10B981","closed":"#EF4444","merged":"#8B5CF6"}'::JSONB, NOW(), NOW()),

('riya-joshi', 10, 3, 1, 6, '[{"number":456,"title":"Svelte 5 runes migration guide","url":"https://github.com/sveltejs/svelte/pull/456","status":"merged","repository":{"full_name":"sveltejs/svelte"}},{"number":789,"title":"Add $effect cleanup docs","url":"https://github.com/sveltejs/svelte/pull/789","status":"open","repository":{"full_name":"sveltejs/svelte"}}]'::JSONB, '{"open":"#10B981","closed":"#EF4444","merged":"#8B5CF6"}'::JSONB, NOW(), NOW());

-- =====================================================
-- TABLE 6: user_profiles (3 records)
-- Application users with roles
-- =====================================================

INSERT INTO public.user_profiles (id, display_name, github_username, role, created_at, updated_at)
VALUES
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Admin User', 'admin-reposage', 'admin', '2024-01-01T00:00:00Z', '2026-07-08T10:00:00Z'),
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Mentor Aakash', 'aakash-sharma', 'mentor', '2024-03-15T08:00:00Z', '2026-07-07T14:00:00Z'),
('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Mentor Priya', 'priya-patel', 'mentor', '2024-04-20T10:00:00Z', '2026-07-06T16:00:00Z');

-- =====================================================
-- TABLE 7: pr_review_assignments (5 records)
-- Premium PRs assigned for review
-- =====================================================

INSERT INTO public.pr_review_assignments (contributor_username, mentor_id, repo_slug, pr_number, pr_title, pr_url, is_premium, created_at)
VALUES
('aakash-sharma', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'facebook/react', 101, 'Fix useFormStatus propagation in nested components', 'https://github.com/facebook/react/pull/101', TRUE, '2026-06-15T10:00:00Z'),
('priya-patel', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'vercel/next.js', 205, 'Add SSR streaming support for App Router', 'https://github.com/vercel/next.js/pull/205', TRUE, '2026-06-18T14:00:00Z'),
('rahul-kumar', NULL, 'expressjs/express', 234, 'Express 5 body parser backward compatibility', 'https://github.com/expressjs/express/pull/234', TRUE, '2026-06-20T09:00:00Z'),
('sneha-gupta', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'microsoft/TypeScript', 890, 'Fix strict mode type inference regression', 'https://github.com/microsoft/TypeScript/pull/890', TRUE, '2026-06-22T11:00:00Z'),
('riya-joshi', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'sveltejs/svelte', 456, 'Svelte 5 runes migration guide with examples', 'https://github.com/sveltejs/svelte/pull/456', TRUE, '2026-06-25T08:00:00Z');

-- =====================================================
-- TABLE 8: pr_reviews (5 records)
-- Mentor review submissions
-- =====================================================

INSERT INTO public.pr_reviews (assignment_id, reviewer_id, rating, comments, is_spam, created_at, updated_at)
VALUES
(1, 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 5, 'Excellent fix! Clean code with proper test coverage. The useFormStatus propagation is now correctly handled through the entire component tree. Great attention to edge cases.', FALSE, '2026-06-16T14:00:00Z', '2026-06-16T14:00:00Z'),
(1, 'c3d4e5f6-a7b8-9012-cdef-123456789012', 4, 'Good implementation. Consider adding a performance benchmark for deeply nested trees (100+ levels). Otherwise, solid work.', FALSE, '2026-06-17T10:00:00Z', '2026-06-17T10:00:00Z'),
(2, 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 5, 'Outstanding SSR streaming implementation. The chunked transfer approach is efficient and the fallback handling is robust. Production-ready quality.', FALSE, '2026-06-19T16:00:00Z', '2026-06-19T16:00:00Z'),
(3, 'c3d4e5f6-a7b8-9012-cdef-123456789012', 3, 'The backward compatibility approach works but could be simplified. Suggest extracting the parser selection logic into a separate utility function.', FALSE, '2026-06-21T11:00:00Z', '2026-06-21T11:00:00Z'),
(4, 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 4, 'Solid TypeScript fix. The type inference regression is properly addressed. Would benefit from adding a few more edge case tests for union types.', FALSE, '2026-06-23T09:00:00Z', '2026-06-23T09:00:00Z');

-- =====================================================
-- RECORD COUNT SUMMARY
-- =====================================================
-- repositories:           10 records
-- contributors:           12 records
-- contributions:          12 records
-- issues:                  8 records
-- contributor_prs:         5 records
-- user_profiles:           3 records
-- pr_review_assignments:   5 records
-- pr_reviews:              5 records
-- ─────────────────────────────────────
-- TOTAL:                  60 records  (exceeds 25 minimum)
-- =====================================================
