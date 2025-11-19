import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import { ensureMentorProfile, hasMentorAccess } from '@/lib/server/mentorProfile';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function GET(request: NextRequest) {
  try {
    // Validate environment variables
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase configuration:', {
        hasUrl: !!supabaseUrl,
        hasKey: !!supabaseServiceKey
      });
      return NextResponse.json({
        error: 'Server configuration error. Please contact administrator.'
      }, { status: 500 });
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    // Verify the user is authenticated and is a mentor
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const profile = await ensureMentorProfile(supabase, user);

    if (!hasMentorAccess(profile)) {
      return NextResponse.json(
        { error: 'Mentor access required. Ask an admin to update your role.' },
        { status: 403 },
      );
    }

    // Get all premium PRs with their reviews
    const { data: prs, error: prsError } = await supabase
      .from('pr_review_assignments')
      .select(`
        id,
        contributor_username,
        repo_slug,
        pr_number,
        pr_title,
        pr_url,
        is_premium,
        created_at,
        pr_reviews(
          id,
          rating,
          is_spam,
          comments,
          reviewer_id,
          created_at,
          updated_at
        )
      `)
      .eq('is_premium', true)
      .order('created_at', { ascending: false });

    if (prsError) {
      return NextResponse.json({ error: prsError.message }, { status: 500 });
    }

    // Calculate aggregate ratings for each PR
    const enrichedPRs = prs.map((pr: any) => {
      const reviews = Array.isArray(pr.pr_reviews) ? pr.pr_reviews : [];
      const totalReviews = reviews.length;
      const avgRating = totalReviews > 0
        ? reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / totalReviews
        : null;
      const spamCount = reviews.filter((r: any) => r.is_spam).length;
      const hasUserReview = reviews.some((r: any) => r.reviewer_id === user.id);
      const userReview = reviews.find((r: any) => r.reviewer_id === user.id);

      return {
        ...pr,
        aggregate: {
          totalReviews,
          avgRating: avgRating ? Math.round(avgRating * 10) / 10 : null,
          spamCount,
          hasUserReview,
        },
        userReview: userReview || null,
      };
    });

    return NextResponse.json({ prs: enrichedPRs });
  } catch (error: any) {
    console.error('Error in all-premium-prs:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
