import { NextRequest, NextResponse } from 'next/server';
import { fetchUserPRsAcrossRepos, fetchGitHubUser } from '@/lib/github-api';
import { TRACKED_REPOSITORIES } from '@/lib/tracked-repositories';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function normalizeRepoSlug(repoFullName?: string): string | null {
  if (!repoFullName) return null;
  return repoFullName.toLowerCase();
}

/**
 * GET /api/contributors/[username]/prs
 * Fetch all pull requests for a specific user across tracked repositories
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    // Fetch user profile
    const userProfile = await fetchGitHubUser(username);

    if (!userProfile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch PRs across all tracked repositories
    const { prs, stats } = await fetchUserPRsAcrossRepos(
      username,
      TRACKED_REPOSITORIES.map(repo => ({
        owner: repo.owner,
        repo: repo.repo,
        name: repo.name,
        category: repo.category,
      }))
    );

    // Fetch mentor ratings from Supabase
    let mentorRatings: Record<string, { avgRating: number | null; reviewCount: number; isPremium: boolean }> = {};

    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient<Database>(supabaseUrl, supabaseKey);

        // Fetch all pr_review_assignments for this contributor
        const { data: assignments } = await supabase
          .from('pr_review_assignments')
          .select('repo_slug, pr_number, is_premium, pr_reviews(rating)')
          .eq('contributor_username', username.toLowerCase());

        if (assignments) {
          assignments.forEach((assignment: any) => {
            const key = `${assignment.repo_slug}#${assignment.pr_number}`;
            const reviews = Array.isArray(assignment.pr_reviews) ? assignment.pr_reviews : [];
            const avgRating = reviews.length > 0
              ? reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / reviews.length
              : null;

            mentorRatings[key] = {
              avgRating,
              reviewCount: reviews.length,
              isPremium: assignment.is_premium || false,
            };
          });
        }
      } catch (err) {
        console.error('Error fetching mentor ratings:', err);
      }
    }

    // Attach mentor ratings to PRs
    const prsWithRatings = prs.map(pr => {
      const repoSlug = normalizeRepoSlug(pr.repository.full_name);
      const key = repoSlug ? `${repoSlug}#${pr.number}` : null;
      const rating = key ? mentorRatings[key] : null;

      return {
        ...pr,
        mentorRating: rating ? {
          avgRating: rating.avgRating,
          reviewCount: rating.reviewCount,
        } : null,
        isPremium: rating?.isPremium || false,
      };
    });

    // Calculate additional statistics
    const repositoryStats = prsWithRatings.reduce((acc, pr) => {
      const repoFullName = pr.repository.full_name;
      if (!acc[repoFullName]) {
        acc[repoFullName] = {
          name: pr.repository.name,
          fullName: repoFullName,
          url: pr.repository.html_url,
          total: 0,
          merged: 0,
          open: 0,
          closed: 0,
        };
      }

      acc[repoFullName].total++;
      if (pr.merged) {
        acc[repoFullName].merged++;
      } else if (pr.state === 'open') {
        acc[repoFullName].open++;
      } else {
        acc[repoFullName].closed++;
      }

      return acc;
    }, {} as Record<string, any>);

    return NextResponse.json({
      user: {
        login: userProfile.login,
        name: userProfile.name,
        avatar_url: userProfile.avatar_url,
        html_url: userProfile.html_url,
        bio: userProfile.bio,
        company: userProfile.company,
        location: userProfile.location,
        twitter_username: userProfile.twitter_username,
        public_repos: userProfile.public_repos,
        followers: userProfile.followers,
        following: userProfile.following,
      },
      stats,
      repositoryStats: Object.values(repositoryStats).sort((a: any, b: any) => b.total - a.total),
      prs: prsWithRatings.slice(0, 100), // Limit to 100 most recent PRs for performance
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error fetching user PRs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user PRs' },
      { status: 500 }
    );
  }
}
