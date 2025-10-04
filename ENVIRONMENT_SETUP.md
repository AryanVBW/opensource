# Environment Setup Guide

This guide will help you set up the required environment variables for the RepoSage Documentation project.

---

## Quick Start

1. Copy the example environment file:
```bash
cp .env.example .env.local
```

2. Fill in your credentials in `.env.local`

3. Never commit `.env.local` to version control (already in `.gitignore`)

---

## Required Environment Variables

### 1. GitHub Configuration

#### `GITHUB_TOKEN`
- **Purpose:** Authenticate with GitHub API for fetching repository data, issues, and contributors
- **Type:** Server-side only (not exposed to browser)
- **Required:** Yes
- **How to get:**
  1. Go to [GitHub Settings > Developer Settings > Personal Access Tokens](https://github.com/settings/tokens)
  2. Click "Generate new token (classic)"
  3. Give it a descriptive name (e.g., "RepoSage Docs")
  4. Select scopes:
     - ✅ `repo` (Full control of private repositories)
     - ✅ `read:user` (Read user profile data)
  5. Click "Generate token"
  6. Copy the token immediately (you won't see it again!)

**Example:**
```env
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

### 2. Supabase Configuration

#### `SUPABASE_URL`
- **Purpose:** Server-side Supabase project URL
- **Type:** Server-side only
- **Required:** Yes
- **How to get:**
  1. Go to your [Supabase Dashboard](https://app.supabase.com)
  2. Select your project
  3. Go to Settings > API
  4. Copy the "Project URL"

**Example:**
```env
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
```

#### `SUPABASE_ANON_KEY`
- **Purpose:** Server-side Supabase anonymous/public key
- **Type:** Server-side only
- **Required:** Yes
- **How to get:**
  1. Same location as SUPABASE_URL
  2. Copy the "anon" key under "Project API keys"

**Example:**
```env
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### `NEXT_PUBLIC_SUPABASE_URL`
- **Purpose:** Client-side Supabase project URL (accessible in browser)
- **Type:** Public (exposed to browser)
- **Required:** Yes
- **Value:** Same as `SUPABASE_URL`

**Example:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
```

#### `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Purpose:** Client-side Supabase anonymous key (accessible in browser)
- **Type:** Public (exposed to browser)
- **Required:** Yes
- **Value:** Same as `SUPABASE_ANON_KEY`
- **Note:** This is safe to expose as it's the "anon" key with Row Level Security

**Example:**
```env
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### 3. Optional Configuration

#### `NEXT_PUBLIC_SITE_URL`
- **Purpose:** Base URL for the site (used for sitemap and canonical URLs)
- **Type:** Public
- **Required:** No (defaults to GitHub Pages URL)
- **Default:** `https://aryanvbw.github.io/RepoSage-docs`

**Example:**
```env
NEXT_PUBLIC_SITE_URL=https://your-custom-domain.com
```

---

## Complete .env.local Example

```env
# GitHub Configuration
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Supabase Configuration (Server-side)
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxMjM0NTY3OCwiZXhwIjoxOTI3OTIxNjc4fQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Supabase Configuration (Client-side)
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxMjM0NTY3OCwiZXhwIjoxOTI3OTIxNjc4fQ.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Optional: Custom Site URL
NEXT_PUBLIC_SITE_URL=https://aryanvbw.github.io/RepoSage-docs
```

---

## Environment Files

### `.env.local` (Your local development)
- **Purpose:** Local development environment variables
- **Git:** ❌ Never commit (in `.gitignore`)
- **Usage:** Development and testing

### `.env.example` (Template)
- **Purpose:** Template showing required variables
- **Git:** ✅ Committed to repository
- **Usage:** Reference for other developers

### `.env` (Optional)
- **Purpose:** Default values for all environments
- **Git:** ❌ Never commit (in `.gitignore`)
- **Usage:** Shared defaults (rarely used)

---

## Security Best Practices

### ✅ DO:
- ✅ Use `.env.local` for local development
- ✅ Use environment variables in your hosting platform for production
- ✅ Keep `.env.example` updated with new variables
- ✅ Use different credentials for development and production
- ✅ Rotate tokens periodically
- ✅ Use minimal required scopes for GitHub tokens

### ❌ DON'T:
- ❌ Commit `.env.local` or `.env` files
- ❌ Share your tokens publicly
- ❌ Use production credentials in development
- ❌ Hardcode credentials in source code
- ❌ Use the same token across multiple projects

---

## Verifying Your Setup

### 1. Check Environment Variables
```bash
# In your terminal
node -e "console.log(process.env.GITHUB_TOKEN ? '✅ GITHUB_TOKEN set' : '❌ GITHUB_TOKEN missing')"
```

### 2. Test GitHub API
```bash
curl -H "Authorization: token YOUR_GITHUB_TOKEN" https://api.github.com/user
```

### 3. Test Supabase Connection
```bash
curl "YOUR_SUPABASE_URL/rest/v1/" \
  -H "apikey: YOUR_SUPABASE_ANON_KEY"
```

### 4. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` and check:
- ✅ Contributors page loads
- ✅ Issues page loads
- ✅ Repositories page loads
- ✅ No console errors

---

## Troubleshooting

### Issue: "Supabase credentials not configured"
**Solution:** Ensure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in `.env.local`

### Issue: "Failed to fetch contributors"
**Solution:** 
1. Check Supabase URL is correct
2. Verify anon key is valid
3. Ensure Supabase tables exist and have data
4. Check Row Level Security policies

### Issue: "GitHub API rate limit exceeded"
**Solution:**
1. Ensure `GITHUB_TOKEN` is set correctly
2. Check token hasn't expired
3. Verify token has required scopes
4. Wait for rate limit to reset (check headers)

### Issue: "Module not found: Can't resolve '@/lib/supabase'"
**Solution:** This should be fixed now. If you still see it, ensure `src/lib/supabase.ts` exists.

---

## Production Deployment

### Vercel
1. Go to your project settings
2. Navigate to "Environment Variables"
3. Add each variable:
   - Name: `GITHUB_TOKEN`
   - Value: Your token
   - Environment: Production (and Preview if needed)
4. Redeploy your application

### Netlify
1. Go to Site settings > Build & deploy > Environment
2. Click "Edit variables"
3. Add each variable
4. Trigger a new deploy

### Other Platforms
Consult your hosting platform's documentation for setting environment variables.

---

## Need Help?

- **GitHub Token Issues:** [GitHub Docs - Personal Access Tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)
- **Supabase Issues:** [Supabase Docs - API Keys](https://supabase.com/docs/guides/api/api-keys)
- **Next.js Environment Variables:** [Next.js Docs - Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)

---

**Last Updated:** January 2025  
**Maintained by:** RepoSage Team

