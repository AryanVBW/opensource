# Deployment Guide - RepoSage Project

## 🚀 Quick Start Deployment

### Prerequisites
- ✅ Production build tested locally
- ✅ Environment variables ready
- ✅ GitHub repository access
- ✅ Supabase project configured

---

## 📋 Pre-Deployment Checklist

### Code & Build
- [✅] Production build successful (`npm run build`)
- [✅] No TypeScript errors (`npx tsc --noEmit`)
- [✅] No security vulnerabilities (`npm audit`)
- [✅] All tests passing (if applicable)
- [✅] Code reviewed and approved

### Configuration
- [✅] Environment variables documented
- [✅] `.env.example` updated with placeholders
- [✅] Security headers configured
- [✅] SEO meta tags complete
- [✅] Sitemap generated
- [✅] Robots.txt configured

### Security
- [✅] No secrets in repository
- [✅] Security headers implemented
- [✅] HTTPS will be enforced
- [✅] CSP policy configured
- [✅] Dependencies audited

---

## 🌐 Deployment Options

### Option 1: Vercel (Recommended)

**Why Vercel?**
- ✅ Built for Next.js
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Zero configuration
- ✅ Automatic deployments
- ✅ Preview deployments for PRs

#### Step-by-Step Deployment

1. **Install Vercel CLI (Optional)**
   ```bash
   npm install -g vercel
   ```

2. **Deploy via GitHub (Recommended)**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Configure project:
     - Framework Preset: Next.js
     - Root Directory: ./
     - Build Command: `npm run build`
     - Output Directory: .next
   - Add environment variables (see below)
   - Click "Deploy"

3. **Deploy via CLI**
   ```bash
   vercel
   # Follow the prompts
   vercel --prod  # For production deployment
   ```

4. **Configure Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add the following:
     ```
     GITHUB_TOKEN=your_github_token
     SUPABASE_URL=https://your-project-id.supabase.co
     SUPABASE_ANON_KEY=your_supabase_anon_key
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
     ```

5. **Configure Custom Domain (Optional)**
   - Go to Project Settings → Domains
   - Add your custom domain
   - Follow DNS configuration instructions
   - HTTPS is automatic

6. **Verify Deployment**
   - Visit your deployment URL
   - Check all pages load correctly
   - Verify security headers (securityheaders.com)
   - Test on multiple devices

---

### Option 2: Netlify

**Why Netlify?**
- ✅ Easy deployment
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Form handling
- ✅ Split testing

#### Step-by-Step Deployment

1. **Deploy via GitHub**
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Connect to GitHub
   - Select repository
   - Configure build settings:
     - Build command: `npm run build`
     - Publish directory: `.next`
   - Add environment variables
   - Click "Deploy site"

2. **Configure Environment Variables**
   - Go to Site Settings → Environment Variables
   - Add all required variables (same as Vercel)

3. **Configure Custom Domain**
   - Go to Domain Settings
   - Add custom domain
   - Configure DNS

4. **Configure Headers**
   - Create `netlify.toml` in root:
     ```toml
     [[headers]]
       for = "/*"
       [headers.values]
         X-Frame-Options = "SAMEORIGIN"
         X-Content-Type-Options = "nosniff"
         X-XSS-Protection = "1; mode=block"
         Referrer-Policy = "strict-origin-when-cross-origin"
         Strict-Transport-Security = "max-age=63072000; includeSubDomains; preload"
     ```

---

### Option 3: GitHub Pages

**Note:** GitHub Pages is for static sites. For full Next.js features, use Vercel or Netlify.

#### Step-by-Step Deployment

1. **Configure for Static Export**
   - Add to `next.config.mjs`:
     ```javascript
     output: 'export',
     basePath: '/RepoSage-docs',
     images: {
       unoptimized: true,
     },
     ```

2. **Build Static Site**
   ```bash
   npm run build
   ```

3. **Deploy to GitHub Pages**
   - Create `.github/workflows/deploy.yml`:
     ```yaml
     name: Deploy to GitHub Pages
     on:
       push:
         branches: [main]
     jobs:
       deploy:
         runs-on: ubuntu-latest
         steps:
           - uses: actions/checkout@v3
           - uses: actions/setup-node@v3
             with:
               node-version: '18'
           - run: npm ci
           - run: npm run build
           - uses: peaceiris/actions-gh-pages@v3
             with:
               github_token: ${{ secrets.GITHUB_TOKEN }}
               publish_dir: ./out
     ```

4. **Configure Repository Settings**
   - Go to Settings → Pages
   - Source: Deploy from a branch
   - Branch: gh-pages
   - Folder: / (root)

**Limitations:**
- ⚠️ No server-side rendering
- ⚠️ No API routes
- ⚠️ No dynamic routes
- ⚠️ No image optimization

---

## 🔐 Environment Variables Setup

### Required Variables

```bash
# GitHub Configuration
GITHUB_TOKEN=ghp_your_token_here
# Get from: https://github.com/settings/tokens
# Required scopes: repo, read:user

# Supabase Configuration (Server-side)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
# Get from: Supabase Project Settings → API

# Supabase Configuration (Client-side)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Site Configuration
NEXT_PUBLIC_SITE_URL=https://your-domain.com
# Your production domain
```

### How to Get Credentials

**GitHub Token:**
1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes: `repo`, `read:user`
4. Generate and copy token
5. Store securely

**Supabase Credentials:**
1. Go to your Supabase project
2. Navigate to Settings → API
3. Copy Project URL
4. Copy anon/public key
5. Store securely

---

## 🧪 Post-Deployment Verification

### Automated Checks

```bash
# Check security headers
curl -I https://your-domain.com

# Check sitemap
curl https://your-domain.com/sitemap.xml

# Check robots.txt
curl https://your-domain.com/robots.txt
```

### Manual Checks

1. **Functionality**
   - [ ] Homepage loads correctly
   - [ ] Contributors page displays data
   - [ ] Issues page displays data
   - [ ] Repositories page works
   - [ ] Documentation pages load
   - [ ] Navigation works
   - [ ] Search functionality works

2. **Security**
   - [ ] HTTPS enforced
   - [ ] Security headers present (check at securityheaders.com)
   - [ ] No mixed content warnings
   - [ ] CSP not blocking resources
   - [ ] No console errors

3. **Performance**
   - [ ] Pages load quickly
   - [ ] Images optimized
   - [ ] No layout shifts
   - [ ] Fonts load properly
   - [ ] Check Core Web Vitals (PageSpeed Insights)

4. **SEO**
   - [ ] Meta tags present
   - [ ] Open Graph tags working
   - [ ] Sitemap accessible
   - [ ] Robots.txt accessible
   - [ ] Canonical URLs correct

5. **Mobile**
   - [ ] Responsive design works
   - [ ] Touch targets adequate
   - [ ] Text readable
   - [ ] No horizontal scroll

---

## 🔄 Continuous Deployment

### Automatic Deployments

**Vercel/Netlify:**
- ✅ Automatic deployment on push to main
- ✅ Preview deployments for PRs
- ✅ Rollback capability
- ✅ Deploy logs available

**GitHub Actions (for GitHub Pages):**
- ✅ Automatic deployment on push
- ✅ Build logs in Actions tab
- ✅ Manual trigger available

### Deployment Workflow

```
1. Developer pushes to feature branch
2. Create Pull Request
3. Preview deployment created (Vercel/Netlify)
4. Review and test preview
5. Merge to main
6. Automatic production deployment
7. Verify production deployment
```

---

## 🚨 Rollback Procedure

### Vercel
1. Go to Deployments
2. Find previous working deployment
3. Click "..." → "Promote to Production"

### Netlify
1. Go to Deploys
2. Find previous working deployment
3. Click "Publish deploy"

### GitHub Pages
1. Revert commit in main branch
2. Push to trigger new deployment

---

## 📊 Monitoring & Maintenance

### Recommended Tools

**Error Tracking:**
- Sentry (recommended)
- LogRocket
- Rollbar

**Analytics:**
- Google Analytics
- Plausible (privacy-focused)
- Vercel Analytics

**Uptime Monitoring:**
- UptimeRobot
- Pingdom
- StatusCake

**Performance Monitoring:**
- Google PageSpeed Insights
- Lighthouse CI
- WebPageTest

### Regular Maintenance

**Weekly:**
- [ ] Check error logs
- [ ] Monitor uptime
- [ ] Review analytics

**Monthly:**
- [ ] Update dependencies
- [ ] Run security audit
- [ ] Review performance metrics
- [ ] Check for broken links

**Quarterly:**
- [ ] Full security audit
- [ ] Performance optimization review
- [ ] SEO audit
- [ ] Accessibility audit

---

## 🆘 Troubleshooting

### Build Fails

**Issue:** Build fails on deployment platform

**Solutions:**
1. Check build logs for errors
2. Verify Node.js version matches local
3. Check environment variables are set
4. Clear build cache and retry
5. Test build locally: `npm run build`

### Environment Variables Not Working

**Issue:** App can't connect to Supabase/GitHub

**Solutions:**
1. Verify variables are set in deployment platform
2. Check variable names match exactly
3. Ensure no trailing spaces
4. Redeploy after adding variables
5. Check if variables need NEXT_PUBLIC_ prefix

### Security Headers Not Applied

**Issue:** Security headers missing

**Solutions:**
1. Verify `next.config.mjs` is correct
2. Check deployment platform doesn't override headers
3. Clear CDN cache
4. Wait for DNS propagation
5. Test with curl: `curl -I https://your-domain.com`

### Images Not Loading

**Issue:** Images return 404 or don't optimize

**Solutions:**
1. Check images are in `public/` directory
2. Verify image paths are correct
3. Check Next.js Image configuration
4. Ensure deployment platform supports image optimization
5. Check CSP allows image sources

---

## 📞 Support

**Issues:** https://github.com/AryanVBW/RepoSage-docs/issues  
**Discussions:** https://github.com/AryanVBW/RepoSage-docs/discussions  
**Documentation:** https://aryanvbw.github.io/RepoSage-docs

---

## ✅ Deployment Complete!

Once deployed, your RepoSage project will be:
- 🔒 Secure with enterprise-grade headers
- ⚡ Fast with optimized bundles
- 📱 Mobile-friendly and responsive
- 🎯 SEO-optimized for search engines
- 🌐 Accessible globally via CDN

**Congratulations on your deployment!** 🎉

---

**Document Version:** 1.0  
**Last Updated:** 2025-01-04  
**Next Review:** After first deployment

