# Hacktoberfest 2025 - AryanVBW Setup Guide

Welcome to the AryanVBW Hacktoberfest 2025 contribution platform! This guide will help you set up and run the project locally.

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Git** - [Download here](https://git-scm.com/)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/AryanVBW/RepoSage-docs.git
   cd RepoSage-docs
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
hacktoberfest-docs/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── (home)/            # Home page
│   │   ├── issues/            # Issues listing and language filters
│   │   ├── repositories/      # Repository listing
│   │   ├── docs/              # Documentation pages
│   │   └── layout.tsx         # Root layout with SEO
│   ├── components/            # React components
│   │   ├── LogoCarousel.tsx   # Open source programs carousel
│   │   ├── LaserFlow.tsx      # Animated background
│   │   ├── ProgressTracker.tsx # Learning progress tracker
│   │   └── ...
│   └── lib/
│       ├── github-api.ts      # GitHub API integration
│       └── source.ts          # Documentation source
├── content/
│   └── docs/                  # MDX documentation files
├── public/
│   └── logos/                 # Program logos
└── package.json
```

## 🎨 Features

### 1. **Dynamic Repository Integration**
- Fetches all public repositories from the AryanVBW GitHub organization
- Real-time statistics (repositories, issues, stars, languages)
- Automatic updates via GitHub API

### 2. **Issue Management**
- Browse all open issues across repositories
- Filter by:
  - Difficulty level (Beginner, Intermediate, Advanced)
  - Programming language
  - Search query
- Direct links to GitHub issues

### 3. **Language-Specific Pages**
- Dedicated pages for each programming language
- URL format: `/issues/[language]`
- Examples:
  - `/issues/javascript`
  - `/issues/python`
  - `/issues/typescript`

### 4. **Progress Tracking**
- Interactive progress tracker
- Tracks completion of learning steps
- Saves progress in localStorage
- Visual progress indicators

### 5. **SEO Optimized**
- Comprehensive meta tags
- Open Graph support
- Twitter Card integration
- Optimized for "aryanvbw" searches

### 6. **Responsive Design**
- Mobile-first approach
- Smooth animations
- Dark mode support
- Accessible UI components

## 🛠️ Technology Stack

- **Framework**: Next.js 15.5.4 (with Turbopack)
- **UI Library**: React 19.1.1
- **Styling**: Tailwind CSS 4.1.13
- **Icons**: Material-UI Icons
- **Documentation**: Fumadocs (MDX-based)
- **3D Graphics**: Three.js
- **API**: GitHub REST API

## 📝 Configuration

### GitHub API Integration

The project fetches data from the AryanVBW organization. To modify the organization:

1. Open `src/lib/github-api.ts`
2. Update the `GITHUB_ORGS` constant:
   ```typescript
   const GITHUB_ORGS = ['AryanVBW', 'your-org-name'];
   ```

### Adding New Documentation

1. Create a new MDX file in `content/docs/`
2. Add frontmatter:
   ```mdx
   ---
   title: Your Page Title
   description: Page description
   ---
   
   # Your Content Here
   ```
3. The page will automatically appear in the documentation

### Customizing Colors

Edit `src/app/global.css` to change the color scheme:
```css
:root {
  --hacktoberfest-orange: #FF6B35;
  --hacktoberfest-blue: #004E89;
  --hacktoberfest-accent: #F77F00;
  --hacktoberfest-success: #06D6A0;
  --hacktoberfest-warning: #FFD60A;
  --hacktoberfest-error: #EF476F;
}
```

## 🔧 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Vercel will automatically detect Next.js and configure the build
4. Your site will be live in minutes!

### Environment Variables

#### GitHub API Token (Recommended)

The application fetches data from GitHub's API. Without authentication, you're limited to **60 requests per hour**. With a token, you get **5,000 requests per hour**.

**To avoid API rate limit errors:**

1. Create a GitHub Personal Access Token:
   - Go to [GitHub Settings > Developer Settings > Personal Access Tokens](https://github.com/settings/tokens)
   - Click "Generate new token (classic)"
   - Give it a name (e.g., "Hacktoberfest Docs")
   - Select scopes: **public_repo** (read-only access to public repositories)
   - Click "Generate token" and copy it

2. Create a `.env.local` file in the project root:
   ```bash
   cp .env.example .env.local
   ```

3. Add your token:
   ```bash
   NEXT_PUBLIC_GITHUB_TOKEN=your_github_personal_access_token_here
   ```

4. Restart your development server

**Note:** The application includes graceful fallbacks and will use cached/default data if the API is unavailable.

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open a Pull Request

## 📚 Documentation

- **Next.js**: [https://nextjs.org/docs](https://nextjs.org/docs)
- **Fumadocs**: [https://fumadocs.dev](https://fumadocs.dev)
- **Tailwind CSS**: [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
- **GitHub API**: [https://docs.github.com/en/rest](https://docs.github.com/en/rest)

## 🐛 Troubleshooting

### GitHub API Error / Rate Limit

**Symptoms:**
- Console error: "GitHub API error"
- Stats showing default/cached values
- "Failed to load stats" warnings

**Solution:**
1. Add a GitHub Personal Access Token (see Environment Variables section above)
2. The app will automatically fall back to default values if API is unavailable
3. Check your token permissions include `public_repo`
4. Wait 1 hour if rate limit is exceeded (60 requests/hour without token)

**Quick fix:**
```bash
# Check your current rate limit
curl -H "Authorization: Bearer YOUR_TOKEN" https://api.github.com/rate_limit

# Add token to .env.local
echo "NEXT_PUBLIC_GITHUB_TOKEN=your_token_here" >> .env.local

# Restart server
npm run dev
```

### Build Error: "Can't resolve '@/.source'"

This error occurs when the MDX files haven't been processed. Run:
```bash
npm run postinstall
```

### Port 3000 Already in Use

Change the port:
```bash
npm run dev -- -p 3001
```

### Hydration Errors

If you see hydration mismatch errors, ensure all MUI components are used in client components with `"use client"` directive. The app uses custom SVG icons for SSR-compatible components.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- **Hacktoberfest** - For promoting open source contributions
- **AryanVBW** - For maintaining the repositories
- **Contributors** - Everyone who has contributed to this project

## 📞 Support

- **GitHub Issues**: [Report a bug](https://github.com/AryanVBW/RepoSage-docs/issues)
- **GitHub Discussions**: [Ask questions](https://github.com/AryanVBW/RepoSage-docs/discussions)
- **Email**: Contact the maintainers

---

Made with ❤️ for Hacktoberfest 2025 by the AryanVBW community

