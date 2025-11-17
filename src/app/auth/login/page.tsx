"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseClient } from '@/lib/supabaseClient';
import type { Tables } from '@/lib/database.types';
import { SecurityCard } from '@/components/auth/SecurityCard';

type UserProfile = Tables<'user_profiles'>;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function hydrateFromSession() {
      const {
        data: { user },
      } = await supabaseClient.auth.getUser();

      if (!user || cancelled) return;

      await handlePostLoginRedirect(user.id);
    }

    hydrateFromSession();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handlePostLoginRedirect(userId: string) {
    const { data: profileRow } = await supabaseClient
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle<UserProfile>();

    if (!profileRow) {
      const {
        data: { user },
      } = await supabaseClient.auth.getUser();

      if (user) {
        await supabaseClient.from('user_profiles').upsert({
          id: user.id,
          display_name:
            (user.user_metadata as any)?.full_name ||
            (user.user_metadata as any)?.name ||
            user.email,
          github_username:
            (user.user_metadata as any)?.github_username ||
            (user.user_metadata as any)?.user_name ||
            null,
          role: 'mentor',
        } satisfies UserProfile);
      }
    }

    const { data: finalProfile } = await supabaseClient
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single<UserProfile>();

    const role = finalProfile?.role || 'mentor';

    if (role === 'admin') {
      router.replace('/admin');
    } else {
      router.replace('/mentor');
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error: signInError } = await supabaseClient.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError || !data.user) {
      setError(signInError?.message || 'Unable to sign in with those credentials.');
      setLoading(false);
      return;
    }

    await handlePostLoginRedirect(data.user.id);
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <SecurityCard
        title="Reviewer & Admin Login"
        subtitle="Sign in with your Supabase account. Admins go to the dashboard, mentors to the review panel. Accounts and roles are managed by AryanVBW. For mentor or admin access, contact vivek.aryanvbw@gmail.com."
        emailValue={email}
        passwordValue={password}
        loading={loading}
        error={error}
        onEmailChange={(value) => setEmail(value)}
        onPasswordChange={(value) => setPassword(value)}
        onSubmit={handleSubmit}
      />
    </main>
  );
}
