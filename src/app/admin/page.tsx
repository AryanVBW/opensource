'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseClient } from '@/lib/supabaseClient';
import type { Tables, TablesInsert } from '@/lib/database.types';

type UserProfile = Tables<'user_profiles'>;
type AssignmentRow = Tables<'pr_review_assignments'>;
type AssignmentInsert = TablesInsert<'pr_review_assignments'>;

export default function AdminDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [mentors, setMentors] = useState<UserProfile[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [contributorUsername, setContributorUsername] = useState('');
  const [repoSlug, setRepoSlug] = useState('');
  const [prNumber, setPrNumber] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prUrl, setPrUrl] = useState('');
  const [isPremium, setIsPremium] = useState(true);
  const [savingAssignment, setSavingAssignment] = useState(false);
  const [syncingPRs, setSyncingPRs] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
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

      if (profileRow.role !== 'admin') {
        setError('You must be an admin to access this dashboard.');
        router.replace('/mentor');
        return;
      }

      if (cancelled) return;

      setProfile(profileRow);

      const { data: mentorRows } = await supabaseClient
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: true });

      if (!cancelled) {
        setMentors((mentorRows || []).filter((row) => row.role === 'mentor' || row.role === 'admin'));
      }

      const { data: assignmentRows } = await supabaseClient
        .from('pr_review_assignments')
        .select('*')
        .order('created_at', { ascending: false });

      if (!cancelled) {
        setAssignments(assignmentRows || []);
        setLoading(false);
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function refreshAssignments() {
    const { data } = await supabaseClient
      .from('pr_review_assignments')
      .select('*')
      .order('created_at', { ascending: false });

    setAssignments(data || []);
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

  async function handleCreateAssignment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!selectedMentorId) {
      setError('Select a mentor to assign as reviewer.');
      return;
    }

    if (!contributorUsername || !repoSlug || !prNumber) {
      setError('Contributor username, repo slug, and PR number are required.');
      return;
    }

    const parsedPrNumber = Number(prNumber);
    if (!Number.isFinite(parsedPrNumber) || parsedPrNumber <= 0) {
      setError('PR number must be a positive number.');
      return;
    }

    setSavingAssignment(true);

    const { error: insertError } = await supabaseClient.from('pr_review_assignments').insert({
      mentor_id: selectedMentorId,
      contributor_username: contributorUsername.trim().toLowerCase(),
      repo_slug: repoSlug.trim().toLowerCase(),
      pr_number: parsedPrNumber,
      pr_title: prTitle.trim() || null,
      pr_url: prUrl.trim() || null,
      is_premium: isPremium,
    } satisfies AssignmentInsert);

    if (insertError) {
      setError(insertError.message);
      setSavingAssignment(false);
      return;
    }

    setContributorUsername('');
    setRepoSlug('');
    setPrNumber('');
    setPrTitle('');
    setPrUrl('');
    setIsPremium(true);
    setSavingAssignment(false);
    await refreshAssignments();
  }

  async function handleSignOut() {
    await supabaseClient.auth.signOut();
    router.replace('/auth/login');
  }

  if (loading) {
    return (
      <main
        style={{
          maxWidth: 900,
          margin: '0 auto',
          padding: '3rem 1.5rem',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <p style={{ color: 'rgba(226,232,240,0.9)', fontSize: 14 }}>Loading admin dashboard…</p>
      </main>
    );
  }

  if (!profile || error) {
    return (
      <main
        style={{
          maxWidth: 900,
          margin: '0 auto',
          padding: '3rem 1.5rem',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            padding: '1.75rem 2rem',
            borderRadius: 20,
            border: '1px solid rgba(248,113,113,0.75)',
            backgroundColor: 'rgba(127,29,29,0.8)',
            color: '#fee2e2',
            maxWidth: 520,
          }}
        >
          <h1 style={{ margin: 0, marginBottom: 8, fontSize: 20, fontWeight: 700 }}>Access error</h1>
          <p style={{ margin: 0, fontSize: 14 }}>{error || 'You are not allowed to view this page.'}</p>
        </div>
      </main>
    );
  }

  return (
    <main
      style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: '3rem 1.5rem',
        minHeight: '100vh',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          marginBottom: 32,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 30,
              fontWeight: 800,
              marginBottom: 4,
              backgroundImage:
                'linear-gradient(135deg, #4ADE80 0%, #22C55E 35%, #16A34A 70%, #22D3EE 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Admin PR Review Dashboard
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'rgba(226,232,240,0.8)' }}>
            Assign mentors to premium pull requests synced from Supabase and oversee review activity.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'rgba(148,163,184,0.9)' }}>
            Signed in as <strong>{profile.display_name || profile.github_username || profile.id}</strong>
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={handleSyncContributors}
              disabled={syncingPRs}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 999,
                border: '1px solid rgba(16,185,129,0.7)',
                background: syncingPRs
                  ? 'rgba(6,78,59,0.7)'
                  : 'linear-gradient(135deg, rgba(16,185,129,0.85), rgba(5,150,105,0.95))',
                color: '#f0fdf4',
                fontSize: 13,
                cursor: syncingPRs ? 'default' : 'pointer',
                opacity: syncingPRs ? 0.75 : 1,
              }}
            >
              {syncingPRs ? 'Syncing PRs…' : 'Sync premium PRs'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 999,
                border: '1px solid rgba(148,163,184,0.7)',
                background: 'rgba(15,23,42,0.8)',
                color: 'rgba(226,232,240,0.95)',
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {(error || syncMessage) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {error && (
            <div
              style={{
                padding: '0.9rem 1rem',
                borderRadius: 16,
                border: '1px solid rgba(248,113,113,0.7)',
                backgroundColor: 'rgba(127,29,29,0.75)',
                color: '#fee2e2',
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}
          {syncMessage && (
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 16,
                border: '1px solid rgba(34,197,94,0.5)',
                backgroundColor: 'rgba(21,128,61,0.65)',
                color: '#dcfce7',
                fontSize: 13,
              }}
            >
              {syncMessage}
            </div>
          )}
        </div>
      )}

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)',
          gap: 24,
          marginBottom: 32,
          alignItems: 'flex-start',
        }}
      >
        <div
          style={{
            padding: '1.5rem 1.75rem',
            borderRadius: 20,
            border: '1px solid rgba(148,163,184,0.6)',
            background:
              'linear-gradient(135deg, rgba(22,163,74,0.18), rgba(15,23,42,0.95))',
          }}
        >
          <h2 style={{ margin: 0, marginBottom: 12, fontSize: 18, fontWeight: 700, color: '#bbf7d0' }}>
            Assign mentor to premium PR
          </h2>
          <p style={{ marginTop: 0, marginBottom: 18, fontSize: 13, color: 'rgba(226,232,240,0.8)' }}>
            Use the contributor username and repository slug as they appear in the PR details. Premium
            PRs should have <strong>is premium</strong> checked.
          </p>

          <form
            onSubmit={handleCreateAssignment}
            style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 500 }}>Mentor</span>
              <select
                required
                value={selectedMentorId}
                onChange={(event) => setSelectedMentorId(event.target.value)}
                style={{
                  padding: '0.55rem 0.8rem',
                  borderRadius: 10,
                  border: '1px solid rgba(148,163,184,0.6)',
                  backgroundColor: 'rgba(15,23,42,0.75)',
                  color: 'rgba(241,245,249,0.95)',
                }}
              >
                <option value="">Select mentor…</option>
                {mentors.map((mentor) => (
                  <option key={mentor.id} value={mentor.id}>
                    {mentor.display_name || mentor.github_username || mentor.id} ({mentor.role})
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 500 }}>Contributor username</span>
              <input
                type="text"
                required
                value={contributorUsername}
                onChange={(event) => setContributorUsername(event.target.value)}
                placeholder="github-handle"
                style={{
                  padding: '0.55rem 0.8rem',
                  borderRadius: 10,
                  border: '1px solid rgba(148,163,184,0.6)',
                  backgroundColor: 'rgba(15,23,42,0.75)',
                  color: 'rgba(241,245,249,0.95)',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 500 }}>Repository slug</span>
              <input
                type="text"
                required
                value={repoSlug}
                onChange={(event) => setRepoSlug(event.target.value)}
                placeholder="owner/repository"
                style={{
                  padding: '0.55rem 0.8rem',
                  borderRadius: 10,
                  border: '1px solid rgba(148,163,184,0.6)',
                  backgroundColor: 'rgba(15,23,42,0.75)',
                  color: 'rgba(241,245,249,0.95)',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 500 }}>PR number</span>
              <input
                type="number"
                min={1}
                required
                value={prNumber}
                onChange={(event) => setPrNumber(event.target.value)}
                style={{
                  padding: '0.55rem 0.8rem',
                  borderRadius: 10,
                  border: '1px solid rgba(148,163,184,0.6)',
                  backgroundColor: 'rgba(15,23,42,0.75)',
                  color: 'rgba(241,245,249,0.95)',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 500 }}>PR title (optional)</span>
              <input
                type="text"
                value={prTitle}
                onChange={(event) => setPrTitle(event.target.value)}
                style={{
                  padding: '0.55rem 0.8rem',
                  borderRadius: 10,
                  border: '1px solid rgba(148,163,184,0.6)',
                  backgroundColor: 'rgba(15,23,42,0.75)',
                  color: 'rgba(241,245,249,0.95)',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 500 }}>PR URL (optional)</span>
              <input
                type="url"
                value={prUrl}
                onChange={(event) => setPrUrl(event.target.value)}
                placeholder="https://github.com/owner/repo/pull/123"
                style={{
                  padding: '0.55rem 0.8rem',
                  borderRadius: 10,
                  border: '1px solid rgba(148,163,184,0.6)',
                  backgroundColor: 'rgba(15,23,42,0.75)',
                  color: 'rgba(241,245,249,0.95)',
                }}
              />
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 4,
                fontSize: 13,
                color: 'rgba(226,232,240,0.9)',
              }}
            >
              <input
                type="checkbox"
                checked={isPremium}
                onChange={(event) => setIsPremium(event.target.checked)}
              />
              <span>PR is from a premium repository</span>
            </label>

            <button
              type="submit"
              disabled={savingAssignment}
              style={{
                marginTop: 10,
                padding: '0.65rem 1.1rem',
                borderRadius: 999,
                border: 'none',
                backgroundImage: 'linear-gradient(135deg, #22c55e, #16a34a)',
                color: '#f9fafb',
                fontSize: 14,
                fontWeight: 600,
                cursor: savingAssignment ? 'default' : 'pointer',
                opacity: savingAssignment ? 0.7 : 1,
              }}
            >
              {savingAssignment ? 'Assigning…' : 'Assign mentor'}
            </button>
          </form>
        </div>

        <div
          style={{
            padding: '1.5rem 1.75rem',
            borderRadius: 20,
            border: '1px solid rgba(148,163,184,0.6)',
            background:
              'radial-gradient(circle at top, rgba(15,23,42,0.96), rgba(15,23,42,0.99))',
          }}
        >
          <h2 style={{ margin: 0, marginBottom: 10, fontSize: 18, fontWeight: 700, color: '#e5e7eb' }}>
            Mentors
          </h2>
          <p style={{ marginTop: 0, marginBottom: 12, fontSize: 13, color: 'rgba(148,163,184,0.9)' }}>
            All users with the <strong>mentor</strong> role, plus admins.
          </p>

          <ul style={{ listStyle: 'none', padding: 0, margin: 0, maxHeight: 260, overflowY: 'auto' }}>
            {mentors.map((mentor) => (
              <li
                key={mentor.id}
                style={{
                  padding: '0.55rem 0.25rem',
                  borderBottom: '1px solid rgba(31,41,55,0.85)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontSize: 13,
                  color: 'rgba(226,232,240,0.95)',
                }}
              >
                <span>
                  {mentor.display_name || mentor.github_username || mentor.id}
                  {mentor.github_username && (
                    <span style={{ color: 'rgba(148,163,184,0.9)', marginLeft: 6 }}>
                      (@{mentor.github_username})
                    </span>
                  )}
                </span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 999,
                    border: '1px solid rgba(55,65,81,0.9)',
                    backgroundColor: 'rgba(17,24,39,0.9)',
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                  }}
                >
                  {mentor.role}
                </span>
              </li>
            ))}
            {mentors.length === 0 && (
              <li style={{ fontSize: 13, color: 'rgba(148,163,184,0.95)' }}>
                No mentors found yet. Create users in Supabase Auth and set their role in
                <code style={{ marginLeft: 4 }}>user_profiles</code>.
              </li>
            )}
          </ul>
        </div>
      </section>

      <section
        style={{
          borderRadius: 20,
          border: '1px solid rgba(148,163,184,0.6)',
          background:
            'radial-gradient(circle at top, rgba(15,23,42,0.96), rgba(15,23,42,0.99))',
          padding: '1.5rem 1.75rem',
        }}
      >
        <h2 style={{ margin: 0, marginBottom: 12, fontSize: 18, fontWeight: 700, color: '#e5e7eb' }}>
          Current review assignments
        </h2>
        <p style={{ marginTop: 0, marginBottom: 14, fontSize: 13, color: 'rgba(148,163,184,0.9)' }}>
          Each row represents a premium PR assigned to a mentor for review.
        </p>

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 13,
              color: 'rgba(226,232,240,0.95)',
            }}
          >
            <thead>
              <tr
                style={{
                  background:
                    'linear-gradient(90deg, rgba(15,23,42,0.96), rgba(30,64,175,0.85))',
                }}
              >
                {['Mentor', 'Contributor', 'Repository', 'PR', 'Premium', 'Created'].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderBottom: '1px solid rgba(148,163,184,0.5)',
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: 0.7,
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => {
                const mentor = mentors.find((m) => m.id === assignment.mentor_id);
                return (
                  <tr
                    key={assignment.id}
                    style={{
                      backgroundColor: 'rgba(15,23,42,0.96)',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                    }}
                  >
                    <td style={{ padding: '8px 12px' }}>
                      {mentor
                        ? mentor.display_name || mentor.github_username || mentor.id
                        : assignment.mentor_id}
                    </td>
                    <td style={{ padding: '8px 12px' }}>{assignment.contributor_username}</td>
                    <td style={{ padding: '8px 12px' }}>{assignment.repo_slug}</td>
                    <td style={{ padding: '8px 12px' }}>
                      {assignment.pr_url ? (
                        <a
                          href={assignment.pr_url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: '#38BDF8', textDecoration: 'none' }}
                        >
                          #{assignment.pr_number} {assignment.pr_title || ''}
                        </a>
                      ) : (
                        <>#{assignment.pr_number} {assignment.pr_title || ''}</>
                      )}
                    </td>
                    <td style={{ padding: '8px 12px' }}>
                      {assignment.is_premium ? (
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: 999,
                            background:
                              'linear-gradient(120deg, rgba(251,191,36,0.25), rgba(248,113,113,0.3))',
                            border: '1px solid rgba(251,191,36,0.7)',
                            color: '#fef3c7',
                          }}
                        >
                          Premium
                        </span>
                      ) : (
                        <span style={{ color: 'rgba(148,163,184,0.95)' }}>Standard</span>
                      )}
                    </td>
                    <td style={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                      {new Date(assignment.created_at).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
              {assignments.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '10px 12px', color: 'rgba(148,163,184,0.95)' }}>
                    No review assignments yet. Create one using the form above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
