#!/bin/bash

# GitHub Integration Setup Script
# This script helps you set up the GitHub integration system

set -e

echo "🚀 GitHub Integration System Setup"
echo "===================================="
echo ""

# Check if .env.local exists
if [ -f ".env.local" ]; then
    echo "⚠️  .env.local already exists!"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi
fi

# Copy .env.example to .env.local
echo "📝 Creating .env.local from template..."
cp .env.example .env.local

echo ""
echo "✅ .env.local created!"
echo ""
echo "📋 Please configure the following environment variables:"
echo ""
echo "1. GITHUB_TOKEN"
echo "   - Go to: https://github.com/settings/tokens"
echo "   - Generate a new token with 'repo' and 'read:user' scopes"
echo ""
echo "2. SUPABASE_URL (already set to: https://)"
echo ""
echo "3. SUPABASE_ANON_KEY"
echo "   - Go to your Supabase project settings"
echo "   - Navigate to API section"
echo "   - Copy the anon/public key"
echo ""

# Prompt for GitHub token
read -p "Enter your GitHub token (or press Enter to skip): " github_token
if [ ! -z "$github_token" ]; then
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/GITHUB_TOKEN=.*/GITHUB_TOKEN=$github_token/" .env.local
    else
        # Linux
        sed -i "s/GITHUB_TOKEN=.*/GITHUB_TOKEN=$github_token/" .env.local
    fi
    echo "✅ GitHub token configured!"
fi

# Prompt for Supabase anon key
read -p "Enter your Supabase anon key (or press Enter to skip): " supabase_key
if [ ! -z "$supabase_key" ]; then
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/SUPABASE_ANON_KEY=.*/SUPABASE_ANON_KEY=$supabase_key/" .env.local
        sed -i '' "s/NEXT_PUBLIC_SUPABASE_ANON_KEY=.*/NEXT_PUBLIC_SUPABASE_ANON_KEY=$supabase_key/" .env.local
    else
        # Linux
        sed -i "s/SUPABASE_ANON_KEY=.*/SUPABASE_ANON_KEY=$supabase_key/" .env.local
        sed -i "s/NEXT_PUBLIC_SUPABASE_ANON_KEY=.*/NEXT_PUBLIC_SUPABASE_ANON_KEY=$supabase_key/" .env.local
    fi
    echo "✅ Supabase anon key configured!"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Review and edit .env.local if needed"
echo "2. Run 'npm run sync:issues' to sync issues"
echo "3. Run 'npm run sync:contributors' to sync contributors"
echo "4. Run 'npm run dev' to start the development server"
echo ""
echo "For more information, see GITHUB_INTEGRATION_README.md"

