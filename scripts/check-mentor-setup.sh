#!/bin/bash

# Enhanced Mentor System - Environment Check Script

echo "🔍 Checking Enhanced Mentor System Configuration..."
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "❌ .env.local file not found!"
    echo "   Create it from .env.example"
    exit 1
fi

# Source the environment file
export $(cat .env.local | grep -v '^#' | xargs)

# Check required variables
MISSING_VARS=()

if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
    MISSING_VARS+=("NEXT_PUBLIC_SUPABASE_URL")
fi

if [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
    MISSING_VARS+=("NEXT_PUBLIC_SUPABASE_ANON_KEY")
fi

# Report results
echo "📋 Environment Variables:"
echo ""

if [ ${#MISSING_VARS[@]} -eq 0 ]; then
    echo "✅ NEXT_PUBLIC_SUPABASE_URL: Set"
    echo "✅ NEXT_PUBLIC_SUPABASE_ANON_KEY: Set"
else
    echo "❌ Missing required variables:"
    for var in "${MISSING_VARS[@]}"; do
        echo "   - $var"
    done
    exit 1
fi

# Check optional service role key
if [ -z "$SUPABASE_SERVICE_ROLE_KEY" ]; then
    echo "⚠️  SUPABASE_SERVICE_ROLE_KEY: Not set (will use anon key as fallback)"
    echo "   This is OK for development with proper RLS policies"
else
    echo "✅ SUPABASE_SERVICE_ROLE_KEY: Set"
fi

echo ""
echo "✨ Configuration check complete!"
echo ""
echo "Next steps:"
echo "1. Run: npm run dev"
echo "2. Visit: http://localhost:3000/mentor"
echo "3. Login as a mentor/admin user"
echo ""
echo "Note: If you see 403 errors, ensure your user has 'mentor' or 'admin' role in user_profiles table"
