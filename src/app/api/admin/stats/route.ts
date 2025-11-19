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
    const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey);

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

    if (profileError || !profile || profile.role !== 'admin') {
      return NextResponse.json({ error: 'Not authorized as admin' }, { status: 403 });
    }

    // Get statistics
    const { data: assignments } = await supabase
      .from('pr_review_assignments')
      .select('id, is_premium, created_at');

    const { data: reviews } = await supabase
      .from('pr_reviews')
      .select('id, is_spam, rating, created_at');

    const { data: mentors } = await supabase
      .from('user_profiles')
      .select('id, role')
      .in('role', ['mentor', 'admin']);

    const totalPRs = assignments?.length || 0;
    const premiumPRs = assignments?.filter(a => a.is_premium).length || 0;
    const totalReviews = reviews?.length || 0;
    const spamFlags = reviews?.filter(r => r.is_spam).length || 0;
    const avgRating = totalReviews > 0 
      ? (reviews?.reduce((sum, r) => sum + (r.rating || 0), 0) || 0) / totalReviews
      : 0;
    const totalMentors = mentors?.length || 0;

    // PRs reviewed (with at least one review)
    const { data: reviewedAssignments } = await supabase
      .from('pr_reviews')
      .select('assignment_id')
      .neq('assignment_id', null);
    
    const uniqueReviewedPRs = new Set(reviewedAssignments?.map(r => r.assignment_id) || []).size;

    return NextResponse.json({ 
      success: true, 
      stats: {
        totalPRs,
        premiumPRs,
        totalReviews,
        reviewedPRs: uniqueReviewedPRs,
        pendingPRs: totalPRs - uniqueReviewedPRs,
        spamFlags,
        avgRating: Number(avgRating.toFixed(2)),
        totalMentors,
      }
    });
  } catch (error: any) {
    console.error('Error in admin stats:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
