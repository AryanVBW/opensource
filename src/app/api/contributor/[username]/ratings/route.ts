import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    // Validate environment variables
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing Supabase configuration');
      return NextResponse.json({
        error: 'Server configuration error'
      }, { status: 500 });
    }

    const { username } = await params;
    if (!username) {
      return NextResponse.json({ error: 'Username required' }, { status: 400 });
    }

    const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

    // Get all premium PRs for this contributor with their reviews
    const { data: assignments, error: assignmentsError } = await supabase
      .from('pr_review_assignments')
      .select(`
        id,
        repo_slug,
        pr_number,
        pr_title,
        pr_url,
        created_at,
        pr_reviews(
          id,
          rating,
          is_spam,
          created_at
        )
      `)
      .eq('contributor_username', username.toLowerCase())
      .eq('is_premium', true);

    if (assignmentsError) {
      return NextResponse.json({ error: assignmentsError.message }, { status: 500 });
    }

    // Calculate overall statistics
    let totalPRs = 0;
    let totalReviews = 0;
    let totalRatingSum = 0;
    let spamCount = 0;
    const prRatings: Array<{
      repo: string;
      prNumber: number;
      prTitle: string | null;
      prUrl: string | null;
      avgRating: number;
      reviewCount: number;
      spamFlags: number;
    }> = [];

    assignments?.forEach((assignment: any) => {
      const reviews = Array.isArray(assignment.pr_reviews) ? assignment.pr_reviews : [];
      if (reviews.length > 0) {
        totalPRs++;
        totalReviews += reviews.length;
        const ratings = reviews.filter((r: any) => !r.is_spam).map((r: any) => r.rating);
        const spamFlags = reviews.filter((r: any) => r.is_spam).length;
        spamCount += spamFlags;

        if (ratings.length > 0) {
          const avgRating = ratings.reduce((sum: number, r: number) => sum + r, 0) / ratings.length;
          totalRatingSum += avgRating;

          prRatings.push({
            repo: assignment.repo_slug,
            prNumber: assignment.pr_number,
            prTitle: assignment.pr_title,
            prUrl: assignment.pr_url,
            avgRating: Math.round(avgRating * 10) / 10,
            reviewCount: reviews.length,
            spamFlags,
          });
        }
      }
    });

    const overallAvgRating = totalPRs > 0 ? totalRatingSum / totalPRs : null;

    return NextResponse.json({
      username,
      summary: {
        totalReviewedPRs: totalPRs,
        totalReviews,
        overallAvgRating: overallAvgRating ? Math.round(overallAvgRating * 10) / 10 : null,
        spamFlags: spamCount,
      },
      prRatings,
    });
  } catch (error: any) {
    console.error('Error in contributor ratings:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
