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

    console.log('[Admin Mentors GET] User ID:', user.id);
    console.log('[Admin Mentors GET] Profile data:', profile);

    if (profileError) {
      console.error('[Admin Mentors GET] Profile fetch error:', profileError);
      return NextResponse.json({
        error: 'Failed to fetch user profile',
        details: profileError.message
      }, { status: 500 });
    }

    if (!profile) {
      return NextResponse.json({
        error: 'User profile not found'
      }, { status: 403 });
    }

    if (profile.role !== 'admin') {
      return NextResponse.json({
        error: `Not authorized as admin. Your role is: ${profile.role}`
      }, { status: 403 });
    }

    console.log('[Admin Mentors GET] Admin check passed');

    // Get all users with their review counts
    const { data: profiles, error: profilesError } = await supabase
      .from('user_profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profilesError) {
      return NextResponse.json({ error: profilesError.message }, { status: 500 });
    }

    // Get review counts for each mentor
    const mentorsWithCounts = await Promise.all(
      (profiles || []).map(async (p) => {
        const { data: reviews } = await supabase
          .from('pr_reviews')
          .select('id')
          .eq('reviewer_id', p.id);

        return {
          ...p,
          review_count: reviews?.length || 0,
        };
      })
    );

    return NextResponse.json({
      success: true,
      mentors: mentorsWithCounts
    });
  } catch (error: any) {
    console.error('Error in admin mentors:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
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

    console.log('[Admin Mentors PATCH] User ID:', user.id);

    if (profileError) {
      return NextResponse.json({
        error: 'Failed to fetch user profile',
        details: profileError.message
      }, { status: 500 });
    }

    if (!profile || profile.role !== 'admin') {
      return NextResponse.json({
        error: `Not authorized as admin. Your role is: ${profile?.role || 'unknown'}`
      }, { status: 403 });
    }

    const body = await request.json();
    const { userId, role } = body;

    if (!userId || !role || !['user', 'mentor', 'admin'].includes(role)) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    // Update user role
    const { data: updatedProfile, error: updateError } = await supabase
      .from('user_profiles')
      .update({ role })
      .eq('id', userId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, profile: updatedProfile });
  } catch (error: any) {
    console.error('Error in update mentor role:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
