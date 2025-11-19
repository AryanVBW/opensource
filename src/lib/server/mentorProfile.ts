import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database, Tables, TablesInsert } from '@/lib/database.types';

export type MentorProfile = Pick<Tables<'user_profiles'>, 'id' | 'role' | 'display_name' | 'github_username'>;

function buildProfileInsert(user: User): TablesInsert<'user_profiles'> {
  const metadata = (user.user_metadata ?? {}) as Record<string, string | null | undefined>;
  return {
    id: user.id,
    display_name: metadata.full_name || metadata.name || user.email || 'Mentor',
    github_username: metadata.github_username || metadata.user_name || metadata.preferred_username || null,
    role: 'mentor',
  };
}

export async function ensureMentorProfile(
  client: SupabaseClient<Database>,
  user: User,
): Promise<MentorProfile> {
  const { data: existing, error: selectError } = await client
    .from('user_profiles')
    .select('id, role, display_name, github_username')
    .eq('id', user.id)
    .maybeSingle();

  if (selectError) {
    throw new Error(selectError.message);
  }

  if (!existing) {
    const payload = buildProfileInsert(user);
    const { data: created, error: insertError } = await client
      .from('user_profiles')
      .upsert(payload, { onConflict: 'id' })
      .select('id, role, display_name, github_username')
      .single();

    if (insertError || !created) {
      throw new Error(insertError?.message || 'Failed to initialize mentor profile');
    }

    return created;
  }

  if (!existing.role) {
    const { data: updated, error: updateError } = await client
      .from('user_profiles')
      .update({ role: 'mentor' })
      .eq('id', user.id)
      .select('id, role, display_name, github_username')
      .single();

    if (updateError || !updated) {
      throw new Error(updateError?.message || 'Failed to assign mentor role');
    }

    return updated;
  }

  return existing;
}

export function hasMentorAccess(profile: MentorProfile | null): boolean {
  return profile?.role === 'mentor' || profile?.role === 'admin';
}
