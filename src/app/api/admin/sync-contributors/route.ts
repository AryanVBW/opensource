import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import { runContributorSync } from '@/app/api/cron/sync-contributors/route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type AuthResult =
  | { success: true; userId: string }
  | { success: false; response: NextResponse<{ error: string }>; status: number };

async function authenticate(request: Request): Promise<AuthResult> {
  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return {
      success: false,
      response: NextResponse.json(
        { error: 'Supabase server credentials are not configured.' },
        { status: 500 },
      ),
      status: 500,
    };
  }

  const supabaseAdmin = createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return {
      success: false,
      response: NextResponse.json({ error: 'Missing access token' }, { status: 401 }),
      status: 401,
    };
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    return {
      success: false,
      response: NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 }),
      status: 401,
    };
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from('user_profiles')
    .select('role')
    .eq('id', data.user.id)
    .single();

  if (profileError || profile?.role !== 'admin') {
    return {
      success: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
      status: 403,
    };
  }

  return { success: true, userId: data.user.id };
}

export async function POST(request: Request) {
  const authResult = await authenticate(request);
  if ('response' in authResult) {
    return authResult.response;
  }

  const startedAt = Date.now();

  try {
    const result = await runContributorSync();
    return NextResponse.json({
      ok: true,
      durationMs: Date.now() - startedAt,
      stats: result.stats,
      sampleLogs: result.logs.slice(0, 25),
    });
  } catch (error: any) {
    console.error('Manual PR sync failed', error);
    return NextResponse.json({ error: error?.message ?? 'Unknown error' }, { status: 500 });
  }
}
