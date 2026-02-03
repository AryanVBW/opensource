/**
 * API route for fetching contributors with caching
 * Reduces load on Supabase and improves response times
 */

import { NextResponse } from 'next/server';

interface ContributorPRData {
  username: string;
  total_prs: number;
  open_prs: number;
  closed_prs: number;
  merged_prs: number;
  pr_list: any[];
  status_colors: { open: string; closed: string; merged: string };
}

async function fetchContributorsFromSupabase(): Promise<ContributorPRData[]> {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase credentials not configured');
  }

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/contributor_prs?select=username,total_prs,open_prs,closed_prs,merged_prs,pr_list,status_colors&order=merged_prs.desc,total_prs.desc`,
    {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
      next: { revalidate: 300 }, // Cache for 5 minutes
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch contributor_prs: ${response.statusText}`);
  }

  return response.json();
}

export async function GET() {
  try {
    const contributors = await fetchContributorsFromSupabase();
    
    // Add rank to contributors
    const rankedContributors = contributors.map((contributor, index) => ({
      ...contributor,
      rank: index + 1,
    }));

    return NextResponse.json(rankedContributors, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching contributors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contributors' },
      { status: 500 }
    );
  }
}

// Force dynamic rendering to avoid build-time errors when Supabase is not accessible
export const dynamic = 'force-dynamic';
