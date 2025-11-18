'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseClient } from '@/lib/supabaseClient';
import type { Tables } from '@/lib/database.types';

type UserProfile = Tables<'user_profiles'>;
type Assignment = Tables<'pr_review_assignments'>;
type Review = Tables<'pr_reviews'>;

type AssignmentWithReviews = Assignment & { pr_reviews: Review[] };

type Draft = {
  rating: string;
  isSpam: boolean;
  comments: string;
  saving: boolean;
  error: string | null;
};

export default function MentorPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [assignments, setAssignments] = useState<AssignmentWithReviews[]>([]);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncingPRs, setSyncingPRs] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      const {
        data: { user },
      } = await supabaseClient.auth.getUser();

      if (!user) {
        router.replace('/auth/login');
        return;
      }

      const { data: profileRow, error: profileError } = await supabaseClient
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single<UserProfile>();

      if (profileError || !profileRow) {
        setError('Unable to load your profile.');
        setLoading(false);
        return;
      }

      if (profileRow.role !== 'mentor' && profileRow.role !== 'admin') {
        setError('You must be a mentor to access this page.');
        setLoading(false);
        return;
      }

      if (cancelled) return;

      setProfile(profileRow);

      const { data: rows, error: rowsError } = await supabaseClient
        .from('pr_review_assignments')
        .select('id, contributor_username, repo_slug, pr_number, pr_title, pr_url, is_premium, created_at, pr_reviews(id,rating,is_spam,comments,created_at,reviewer_id,updated_at)')
        .eq('mentor_id', user.id)
        .eq('is_premium', true)
        .order('created_at', { ascending: false });

      if (rowsError) {
        setError(rowsError.message);
        setLoading(false);
        return;
      }

      if (!cancelled) {
        setAssignments((rows as AssignmentWithReviews[]) || []);
        setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function getDraft(id: number): Draft {
    return (
      drafts[id] || {
        rating: '',
        isSpam: false,
        comments: '',
        saving: false,
        error: null,
      }
    );
  }

  function updateDraft(id: number, patch: Partial<Draft>) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraft(id), ...patch },
    }));
  }

  async function refreshAssignments() {
    if (!profile) return;

    const { data, error: rowsError } = await supabaseClient
      .from('pr_review_assignments')
      .select('id, contributor_username, repo_slug, pr_number, pr_title, pr_url, is_premium, created_at, pr_reviews(id,rating,is_spam,comments,created_at,reviewer_id,updated_at)')
      .eq('mentor_id', profile.id)
      .eq('is_premium', true)
      .order('created_at', { ascending: false });

    if (rowsError) {
      setError(rowsError.message);
      return;
    }

    setAssignments((data as AssignmentWithReviews[]) || []);
  }

  async function handleSyncContributors() {
    setSyncMessage(null);
    setSyncingPRs(true);

    const {
      data: { session },
      error: sessionError,
    } = await supabaseClient.auth.getSession();

    if (sessionError || !session?.access_token) {
      setSyncMessage('Unable to read your Supabase session. Please sign in again.');
      setSyncingPRs(false);
      return;
    }

    try {
      const response = await fetch('https://opensource-70b19de6026d.herokuapp.com/admin/sync-contributors', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const payload = await response.json();

      if (!response.ok) {
        setSyncMessage(payload?.error || 'PR sync failed. Check server logs.');
        return;
      }

      const { stats, durationMs } = payload;
      setSyncMessage(
        `Synced premium PRs in ${(durationMs / 1000).toFixed(1)}s – processed ${stats?.processed ?? 0}, new PRs ${stats?.totalNewPRs ?? 0}.`,
      );
      await refreshAssignments();
    } catch (syncError: any) {
      setSyncMessage(syncError?.message || 'Unexpected error while syncing PRs.');
    } finally {
      setSyncingPRs(false);
    }
  }

  async function handleSave(assignment: AssignmentWithReviews) {
    const draft = getDraft(assignment.id);
    const n = Number(draft.rating);

    if (!Number.isFinite(n) || n < 1 || n > 10) {
      updateDraft(assignment.id, { error: 'Rating must be between 1 and 10.' });
      return;
    }

    updateDraft(assignment.id, { saving: true, error: null });

    const {
      data: { user },
    } = await supabaseClient.auth.getUser();

    if (!user) {
      updateDraft(assignment.id, {
        saving: false,
        error: 'Session expired, please sign in again.',
      });
      router.replace('/auth/login');
      return;
    }

    const { error: upsertError } = await supabaseClient
      .from('pr_reviews')
      .upsert(
        {
          assignment_id: assignment.id,
          reviewer_id: user.id,
          rating: n,
          is_spam: draft.isSpam,
          comments: draft.comments || null,
        } as Review,
        { onConflict: 'assignment_id,reviewer_id' },
      );

    if (upsertError) {
      updateDraft(assignment.id, { saving: false, error: upsertError.message });
      return;
    }

    updateDraft(assignment.id, { saving: false, error: null });
    await refreshAssignments();
  }

  async function handleSignOut() {
    await supabaseClient.auth.signOut();
    router.replace('/auth/login');
  }

  if (loading) {
    return (
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <p>Loading mentor panel…</p>
      </main>
    );
  }

  if (!profile || error) {
    return (
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <p>{error || 'You are not allowed to view this page.'}</p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>Mentor PR Review Panel</h1>
          <p style={{ margin: 0, fontSize: 13 }}>
            Review premium PRs assigned to you. Rate each PR from 1–10 and mark spam if needed.
          </p>
        </div>
        <div style={{ textAlign: 'right', fontSize: 13 }}>
          <div>
            Signed in as{' '}
            <strong>{profile.display_name || profile.github_username || profile.id}</strong>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <button
              type="button"
              onClick={handleSyncContributors}
              disabled={syncingPRs}
              style={{
                padding: '4px 10px',
                fontSize: 12,
                backgroundColor: syncingPRs ? '#374151' : '#10B981',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                cursor: syncingPRs ? 'not-allowed' : 'pointer',
              }}
            >
              {syncingPRs ? 'Syncing...' : 'Sync PRs'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              style={{ padding: '4px 10px', fontSize: 12 }}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {syncMessage && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            borderRadius: 8,
            backgroundColor: syncMessage.includes('error') || syncMessage.includes('failed') ? '#FEE2E2' : '#D1FAE5',
            color: syncMessage.includes('error') || syncMessage.includes('failed') ? '#991B1B' : '#065F46',
            fontSize: 14,
          }}
        >
          {syncMessage}
        </div>
      )}

      {assignments.length === 0 && (
        <p style={{ fontSize: 14 }}>No premium PR assignments yet.</p>
      )}

      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {assignments.map((assignment) => {
          const existing = assignment.pr_reviews?.[0];
          const draft = getDraft(assignment.id);

          return (
            <li
              key={assignment.id}
              style={{
                border: '1px solid rgba(148,163,184,0.6)',
                borderRadius: 12,
                padding: '1rem',
              }}
            >
              <div style={{ marginBottom: 8, fontSize: 14 }}>
                <div>
                  <strong>{assignment.repo_slug}</strong> • PR #{assignment.pr_number}{' '}
                  {assignment.pr_title && <span>— {assignment.pr_title}</span>}
                </div>
                <div style={{ fontSize: 12 }}>
                  Contributor: <code>{assignment.contributor_username}</code>
                </div>
                {assignment.pr_url && (
                  <div style={{ fontSize: 12 }}>
                    <a href={assignment.pr_url} target="_blank" rel="noreferrer">
                      View on GitHub
                    </a>
                  </div>
                )}
              </div>

              {existing && (
                <div style={{ marginBottom: 8, fontSize: 12 }}>
                  <div>
                    Existing review: rating {existing.rating}{' '}
                    {existing.is_spam ? '(marked spam)' : ''}
                  </div>
                  {existing.comments && <div>Notes: {existing.comments}</div>}
                </div>
              )}

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleSave(assignment);
                }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 13 }}
              >
                <label>
                  Rating (1–10):{' '}
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={draft.rating}
                    onChange={(event) => updateDraft(assignment.id, { rating: event.target.value })}
                    style={{ width: 60 }}
                    required
                  />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input
                    type="checkbox"
                    checked={draft.isSpam}
                    onChange={(event) => updateDraft(assignment.id, { isSpam: event.target.checked })}
                  />
                  <span>Spam</span>
                </label>
                <label style={{ flex: 1 }}>
                  Notes:{' '}
                  <input
                    type="text"
                    value={draft.comments}
                    onChange={(event) => updateDraft(assignment.id, { comments: event.target.value })}
                    placeholder="Optional comments"
                    style={{ width: '100%' }}
                  />
                </label>
                <button type="submit" disabled={draft.saving} style={{ padding: '4px 10px' }}>
                  {draft.saving ? 'Saving…' : 'Save review'}
                </button>
                {draft.error && (
                  <span style={{ fontSize: 12, color: 'red' }}>{draft.error}</span>
                )}
              </form>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
