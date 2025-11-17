"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseClient } from '@/lib/supabaseClient';
import type { Tables, TablesInsert } from '@/lib/database.types';
import { SecurityCard } from '@/components/auth/SecurityCard';

type UserProfile = Tables<'user_profiles'>;
type UserProfileInsert = TablesInsert<'user_profiles'>;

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
        } satisfies UserProfileInsert);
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
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-white via-neutral-50 to-white text-neutral-900 dark:from-[#020409] dark:via-[#030b12] dark:to-black dark:text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-10%] left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-emerald-200/40 blur-[200px] dark:bg-emerald-500/20" />
        <div className="absolute bottom-[-25%] right-[-10%] h-[480px] w-[480px] rounded-full bg-teal-300/30 blur-[220px] dark:bg-teal-500/20" />
        <div className="absolute left-[-8%] top-1/4 h-[360px] w-[360px] rounded-full bg-cyan-200/30 blur-[200px] dark:bg-cyan-500/15" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col items-center px-6 py-16">
        <div className="flex w-full max-w-6xl flex-col gap-12 lg:flex-row lg:items-center">
          <div className="order-1 w-full lg:order-2 lg:w-7/12">
            <a href="#aryanvbw-login" className="sr-only">
              Skip to login form
            </a>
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
          </div>

          <section className="order-2 flex w-full flex-col gap-8 lg:order-1 lg:w-5/12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-600 dark:text-emerald-300">
                AryanVBW Control Center
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight text-neutral-900 dark:text-white">
                Sign in to manage contributor reviews and program access
              </h1>
              <p className="mt-4 text-base text-neutral-600 dark:text-neutral-300">
                Only verified mentors and admins can proceed. Each login is linked to Supabase policies and mirrored to audit logs for compliance.
              </p>
              <p className="mt-3 text-sm font-medium text-emerald-600 dark:text-emerald-300">
                Scroll down for the login form if you are on a smaller screen.
              </p>
            </div>

            <ul className="space-y-4 text-sm text-neutral-600 dark:text-neutral-300">
              {[
                'Single entry point for reviewer and admin tooling',
                'Role-aware redirects after successful authentication',
                'Mentor onboarding available on request via vivek.aryanvbw@gmail.com',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1 inline-flex rounded-full bg-emerald-500/15 p-1 text-emerald-600 dark:bg-emerald-500/25 dark:text-emerald-200">
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
                      <path d="M6.6 11.2 3.4 8l1.2-1.2 2 2 4-4L11.8 6l-5.2 5.2Z" />
                    </svg>
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-2xl border border-emerald-500/20 bg-white/70 p-4 text-sm text-neutral-700 shadow-lg backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-neutral-200">
              Access controlled by AryanVBW security. Reach out at <span className="font-medium text-emerald-600 dark:text-emerald-300">vivek.aryanvbw@gmail.com</span> if you need mentor or admin privileges.
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
