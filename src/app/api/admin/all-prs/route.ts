import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function GET(request: NextRequest) {
  try {
    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({
        error: 'Server configuration error'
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
          Authorization: authHeader,
        },
      },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Check admin role
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    console.log('[Admin All PRs] User ID:', user.id);
    console.log('[Admin All PRs] Profile data:', profile);
    console.log('[Admin All PRs] Profile error:', profileError);

    if (profileError) {
      console.error('[Admin All PRs] Profile fetch error:', profileError);
      return NextResponse.json({
        error: 'Failed to fetch user profile',
        details: profileError.message
      }, { status: 500 });
    }

    if (!profile) {
      console.error('[Admin All PRs] No profile found for user:', user.id);
      return NextResponse.json({
        error: 'User profile not found. Please ensure your profile is set up correctly.'
      }, { status: 403 });
    }

    if (profile.role !== 'admin') {
      console.error('[Admin All PRs] User role is not admin:', profile.role);
      return NextResponse.json({
        error: `Not authorized as admin. Your role is: ${profile.role}`
      }, { status: 403 });
    }

    console.log('[Admin All PRs] Admin check passed for user:', user.id);

    // Get filter params
    const { searchParams } = new URL(request.url);
    const filterType = searchParams.get('filter') || 'all';
    const search = searchParams.get('search') || '';

    // Build query with proper joins
    let query = supabase
      .from('pr_review_assignments')
      .select(`
        *,
        pr_reviews (
          id,
          reviewer_id,
          rating,
          is_spam,
          comments,
          created_at,
          updated_at,
          user_profiles!pr_reviews_reviewer_id_fkey (
            github_username,
            display_name
          )
        )
      `)
      .order('created_at', { ascending: false });

    // Apply filters
    if (filterType === 'premium') {
      query = query.eq('is_premium', true);
    } else if (filterType === 'reviewed') {
      // Get assignments with at least one review
      const { data: reviewedIds } = await supabase
        .from('pr_reviews')
        .select('assignment_id')
        .neq('assignment_id', null);

      if (reviewedIds && reviewedIds.length > 0) {
        const ids = [...new Set(reviewedIds.map(r => r.assignment_id))];
        query = query.in('id', ids);
      } else {
        query = query.eq('id', -1); // No results
      }
    } else if (filterType === 'pending') {
      // Get assignments without reviews
      const { data: reviewedIds } = await supabase
        .from('pr_reviews')
        .select('assignment_id')
        .neq('assignment_id', null);

      if (reviewedIds && reviewedIds.length > 0) {
        const ids = [...new Set(reviewedIds.map(r => r.assignment_id))];
        query = query.not('id', 'in', `(${ids.join(',')})`);
      }
    } else if (filterType === 'spam') {
      // Get assignments flagged as spam
      const { data: spamIds } = await supabase
        .from('pr_reviews')
        .select('assignment_id')
        .eq('is_spam', true);

      if (spamIds && spamIds.length > 0) {
        const ids = [...new Set(spamIds.map(r => r.assignment_id))];
        query = query.in('id', ids);
      } else {
        query = query.eq('id', -1); // No results
      }
    }

    // Apply search
    if (search) {
      query = query.or(`contributor_username.ilike.%${search}%,repo_slug.ilike.%${search}%,pr_title.ilike.%${search}%`);
    }

    const { data: assignments, error: assignmentsError } = await query;

    if (assignmentsError) {
      return NextResponse.json({ error: assignmentsError.message }, { status: 500 });
    }

    // Calculate aggregate ratings for each PR
    const prsWithRatings = (assignments || []).map((assignment: any) => {
      const reviews = assignment.pr_reviews || [];
      const totalReviews = reviews.length;
      const avgRating = totalReviews > 0
        ? reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / totalReviews
        : null;
      const spamFlags = reviews.filter((r: any) => r.is_spam).length;

      return {
        ...assignment,
        aggregate_rating: avgRating ? Number(avgRating.toFixed(2)) : null,
        total_reviews: totalReviews,
        spam_flags: spamFlags,
      };
    });

    return NextResponse.json({
      success: true,
      prs: prsWithRatings,
      total: prsWithRatings.length
    });
  } catch (error: any) {
    console.error('Error in admin all-prs:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
