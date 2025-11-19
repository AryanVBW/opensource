# Quick Setup Guide - Enhanced Mentor Rating System

## 🚀 Quick Start (5 minutes)

### Step 1: Environment Variables
Your `.env.local` file should already have:
```env
NEXT_PUBLIC_SUPABASE_URL=https://pqrvtigtirpgqkdchbit.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

✅ **Done!** The system will use the anon key as fallback.

### Step 2: Database Setup (Required)

1. **Open Supabase Dashboard**: https://supabase.com/dashboard/project/pqrvtigtirpgqkdchbit

2. **Go to SQL Editor**

3. **Run Schema** (copy and paste):
   ```sql
   -- Copy contents from: scripts/enhanced_mentor_ratings_schema.sql
   ```

4. **Run RLS Policies** (copy and paste):
   ```sql
   -- Copy contents from: scripts/rls_policies.sql
   ```

### Step 3: Verify Setup

```bash
# Run the check script
./scripts/check-mentor-setup.sh

# Start dev server
npm run dev
```

### Step 4: Test

1. Visit: http://localhost:3000/mentor
2. Login with a mentor/admin account
3. You should see the mentor dashboard!

## 🔧 Troubleshooting

### Error: "supabaseKey is required"

**Cause**: Environment variables not loaded

**Fix**:
```bash
# Stop the server (Ctrl+C)
# Restart it
npm run dev
```

### Error: 500 on /api/mentor/all-premium-prs

**Possible Causes**:
1. Database schema not applied
2. RLS policies blocking access
3. No premium PRs exist

**Fix**:
```bash
# 1. Check database schema
# Go to Supabase Dashboard > Database > Tables
# Verify these tables exist:
# - pr_review_assignments
# - pr_reviews
# - user_profiles

# 2. Check if views exist
# Go to Supabase Dashboard > SQL Editor
# Run:
SELECT * FROM pr_rating_summary LIMIT 1;
SELECT * FROM contributor_rating_summary LIMIT 1;

# 3. Check if you have premium PRs
SELECT COUNT(*) FROM pr_review_assignments WHERE is_premium = true;
# If 0, you need to sync PRs first
```

### Error: 403 Forbidden

**Cause**: User doesn't have mentor/admin role

**Fix**:
```sql
-- In Supabase SQL Editor:
-- Update your user role
UPDATE user_profiles
SET role = 'mentor'
WHERE github_username = 'YOUR_GITHUB_USERNAME';

-- Or make yourself admin
UPDATE user_profiles
SET role = 'admin'
WHERE github_username = 'YOUR_GITHUB_USERNAME';
```

### No PRs showing

**Cause**: No premium PRs in database

**Fix**:
1. Click "Sync PRs" button on mentor page
2. Or run sync manually:
```bash
node scripts/sync-contributors.js
```

## 📋 Verification Checklist

After setup, verify:

- [ ] Environment variables are set
- [ ] Database schema is applied
- [ ] RLS policies are created
- [ ] User has mentor/admin role
- [ ] Can access /mentor page
- [ ] Can see statistics dashboard
- [ ] Can submit a test rating
- [ ] Rating appears on contributor profile

## 🔑 Optional: Service Role Key

For production or if you want enhanced capabilities:

1. **Get Service Role Key**:
   - Supabase Dashboard > Settings > API
   - Copy "service_role" key (⚠️ Keep secret!)

2. **Add to .env.local**:
```env
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

3. **Restart server**

**Benefits**:
- Bypass RLS for admin operations
- Better performance for complex queries
- Required for some admin features

## 🎯 Next Steps

1. **Add Premium Repositories**:
   - Edit `AP-nst.csv` with your premium repos
   - Format: `name,repo_url`

2. **Invite Mentors**:
   ```sql
   -- Add mentor role to users
   UPDATE user_profiles
   SET role = 'mentor'
   WHERE github_username IN ('user1', 'user2');
   ```

3. **Sync PRs**:
   - Click "Sync PRs" on mentor page
   - This will fetch all PRs from contributors

4. **Start Reviewing**!
   - Visit /mentor
   - Rate PRs (1-10)
   - Add comments
   - Mark spam if needed

## 📚 Documentation

- **Full System Docs**: `docs/MENTOR_RATING_SYSTEM.md`
- **Implementation Details**: `docs/IMPLEMENTATION_SUMMARY.md`
- **Migration Guide**: `docs/MIGRATION_GUIDE.md`

## 💡 Tips

**For Mentors**:
- Use filters to find PRs to review
- Search by username or repo
- Update your ratings anytime
- Your reviews help contributors improve!

**For Admins**:
- Monitor rating distribution
- Check for spam patterns
- Adjust RLS policies if needed
- Keep service role key secure

## 🆘 Still Having Issues?

1. Check browser console for errors
2. Check server terminal for logs
3. Verify Supabase project is active
4. Test with a simple query:
   ```sql
   SELECT COUNT(*) FROM user_profiles WHERE role IN ('mentor', 'admin');
   ```

---

**Setup Time**: ~5 minutes  
**Difficulty**: Easy  
**Support**: Check the documentation or create an issue
