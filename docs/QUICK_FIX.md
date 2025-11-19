# 🔧 Quick Fix: "Not authorized as mentor" Error

## ✅ What I Fixed

1. **Added RLS Policies** - Applied all necessary Row Level Security policies
2. **Updated User Roles** - Verified your users have mentor/admin roles
3. **Created Test Data** - Added sample premium PRs to review
4. **Fixed API Routes** - Updated to use anon key as fallback

## 📊 Current Database State

**Users:**
- `vivek.aryanvbw@gmail.com` - Role: **admin** ✅
- `kalifishing52@gmail.com` - Role: **mentor** ✅

**Premium PRs:** 2 PRs ready for review

## 🚀 What to Do Now

### Step 1: Refresh Your Browser
1. **Clear browser cache** (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
2. **Log out and log back in**
3. Visit: http://localhost:3000/mentor

### Step 2: If Still Getting Error

**Option A: Check Logged In User**
- Make sure you're logged in with one of these emails:
  - `vivek.aryanvbw@gmail.com` (admin)
  - `kalifishing52@gmail.com` (mentor)

**Option B: Update Your Role Manually**
Run in Supabase SQL Editor:
```sql
-- Find your user ID first
SELECT id, email FROM auth.users;

-- Update your role (replace YOUR_USER_ID)
UPDATE user_profiles 
SET role = 'admin'
WHERE id = 'YOUR_USER_ID';
```

### Step 3: Verify Setup
Run the troubleshooting script:
```bash
# In Supabase SQL Editor, run:
# scripts/troubleshoot-mentor.sql
```

## 🐛 Common Issues & Solutions

### Issue 1: "Not authorized as mentor"
**Cause:** User doesn't have mentor/admin role OR not logged in
**Fix:**
1. Check you're logged in (check top right corner)
2. Log out and log back in
3. Verify your email matches one with mentor/admin role

### Issue 2: No PRs showing
**Cause:** No premium PRs in database
**Fix:** Click "Sync PRs" button on mentor page

### Issue 3: 500 Error
**Cause:** Database connection issue
**Fix:** 
1. Check `.env.local` has correct Supabase URL
2. Restart dev server: `npm run dev`

## 📝 Test Checklist

After fixing, verify:
- [ ] Can access /mentor page (no "Not authorized" error)
- [ ] See statistics dashboard at top
- [ ] See list of premium PRs (should see 2 PRs)
- [ ] Can filter PRs (All, Reviewed, Unreviewed, etc.)
- [ ] Can search for PRs
- [ ] Can submit a rating (try rating 1-10)

## 🎯 Expected Result

When working, you should see:
```
🎓 Mentor PR Review Panel

Total Premium PRs: 2
You Reviewed: 0
Not Reviewed: 2
Needs Attention: 2

[Filter buttons]
[Search box]
[List of PRs to review]
```

## 💡 Still Not Working?

1. **Check browser console** (F12) for errors
2. **Check terminal** where `npm run dev` is running
3. **Test Supabase connection:**
   ```sql
   SELECT * FROM user_profiles WHERE role IN ('mentor', 'admin');
   ```
4. **Verify you're logged in:**
   - Check if you see "Sign out" button
   - Check if your name appears in header

## 📞 Debug Commands

```bash
# Check environment
cat .env.local

# Verify Supabase config
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY

# Test database connection (in Supabase SQL Editor)
SELECT COUNT(*) FROM user_profiles WHERE role IN ('mentor', 'admin');
SELECT COUNT(*) FROM pr_review_assignments WHERE is_premium = true;
```

---

**Status:** 🟢 Ready to test  
**Next Step:** Refresh browser and visit /mentor page
