'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivitySquare, ArrowRight, BarChart3, ExternalLink, Files, FlagTriangleRight, Star, Users2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabaseClient } from '@/lib/supabaseClient';
import type { Tables, TablesInsert } from '@/lib/database.types';

type UserProfile = Tables<'user_profiles'>;
type AssignmentRow = Tables<'pr_review_assignments'>;
type AssignmentInsert = TablesInsert<'pr_review_assignments'>;

interface PRWithReviews extends AssignmentRow {
  pr_reviews?: Array<{
    id: number;
    reviewer_id: string;
    rating: number;
    is_spam: boolean;
    comments: string | null;
    created_at: string;
    updated_at: string;
    user_profiles?: {
      github_username: string | null;
      display_name: string | null;
    };
  }>;
  aggregate_rating: number | null;
  total_reviews: number;
  spam_flags: number;
}

interface MentorWithStats extends UserProfile {
  review_count: number;
}

interface Stats {
  totalPRs: number;
  premiumPRs: number;
  totalReviews: number;
  reviewedPRs: number;
  pendingPRs: number;
  spamFlags: number;
  avgRating: number;
  totalMentors: number;
}

interface MentorActivityItem {
  id: number;
  mentorId: string;
  mentorName: string;
  rating: number;
  isSpam: boolean;
  comments: string | null;
  createdAt: string;
  contributor: string;
  repoSlug: string;
  prNumber: number;
  isPremium: boolean;
  aggregateRating: number | null;
}

type TabType = 'overview' | 'prs' | 'mentors' | 'activity';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [mentors, setMentors] = useState<MentorWithStats[]>([]);
  const [prsWithReviews, setPrsWithReviews] = useState<PRWithReviews[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const premiumCoverage = stats?.totalPRs
    ? Math.round((stats.premiumPRs / Math.max(stats.totalPRs, 1)) * 100)
    : 0;
  const reviewCompletion = stats?.totalPRs
    ? Math.round((stats.reviewedPRs / Math.max(stats.totalPRs, 1)) * 100)
    : 0;

  // Filter states
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mentorFilter, setMentorFilter] = useState('all');

  // Form states
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [contributorUsername, setContributorUsername] = useState('');
  const [repoSlug, setRepoSlug] = useState('');
  const [prNumber, setPrNumber] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prUrl, setPrUrl] = useState('');
  const [isPremium, setIsPremium] = useState(true);
  const [savingAssignment, setSavingAssignment] = useState(false);
  const [syncingPRs, setSyncingPRs] = useState(false);
  const [syncingPremium, setSyncingPremium] = useState(false);
  const [syncingContributors, setSyncingContributors] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showAddContributorForm, setShowAddContributorForm] = useState(false);
  const [newContributorUsername, setNewContributorUsername] = useState('');
  const [addingContributor, setAddingContributor] = useState(false);

  // Review modal state
  const [reviewingPR, setReviewingPR] = useState<PRWithReviews | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComments, setReviewComments] = useState('');
  const [reviewIsSpam, setReviewIsSpam] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);

  const premiumPRs = useMemo(() => prsWithReviews.filter((pr) => pr.is_premium), [prsWithReviews]);

  const mentorActivity = useMemo<MentorActivityItem[]>(() => {
    const items: MentorActivityItem[] = [];
    prsWithReviews.forEach((pr) => {
      // Ensure pr_reviews exists and is an array
      const reviews = Array.isArray(pr.pr_reviews) ? pr.pr_reviews : [];
      reviews.forEach((review) => {
        // Skip if review doesn't have required data
        if (!review || !review.id || !review.reviewer_id) return;

        items.push({
          id: review.id,
          mentorId: review.reviewer_id,
          mentorName: review.user_profiles?.display_name || review.user_profiles?.github_username || 'Unknown Mentor',
          rating: review.rating || 0,
          isSpam: Boolean(review.is_spam),
          comments: review.comments || null,
          createdAt: review.created_at || new Date().toISOString(),
          contributor: pr.contributor_username || 'Unknown',
          repoSlug: pr.repo_slug || 'Unknown',
          prNumber: pr.pr_number || 0,
          isPremium: Boolean(pr.is_premium),
          aggregateRating: pr.aggregate_rating,
        });
      });
    });

    return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [prsWithReviews]);

  const mentorOptions = useMemo(() => {
    const map = new Map<string, string>();
    mentorActivity.forEach((entry) => {
      if (!map.has(entry.mentorId)) {
        map.set(entry.mentorId, entry.mentorName);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [mentorActivity]);

  const filteredActivity = useMemo(() => {
    if (mentorFilter === 'all') {
      return mentorActivity;
    }
    return mentorActivity.filter((entry) => entry.mentorId === mentorFilter);
  }, [mentorActivity, mentorFilter]);

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} /> },
    { id: 'prs', label: 'PR Reviews', icon: <Files size={16} /> },
    { id: 'activity', label: 'Mentor Activity', icon: <ActivitySquare size={16} /> },
    { id: 'mentors', label: 'Mentors', icon: <Users2 size={16} /> },
  ];

  const bootstrap = useCallback(async () => {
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

    setProfile(profileRow);

    // Load initial mentors for assignment form
    const { data: mentorRows } = await supabaseClient
      .from('user_profiles')
      .select('*')
      .order('created_at', { ascending: true });

    setMentors((mentorRows || [])
      .filter((row) => row.role === 'mentor' || row.role === 'admin')
      .map(m => ({ ...m, review_count: 0 })));

    setLoading(false);
  }, [router]);

  const fetchStats = useCallback(async () => {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession();
    if (!session) return;

    try {
      const response = await fetch('/api/admin/stats', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('[Admin Dashboard] Fetched stats:', data.stats);
        setStats(data.stats);
      } else {
        const errorData = await response.json();
        console.error('[Admin Dashboard] Failed to fetch stats:', errorData);
      }
    } catch (err) {
      console.error('[Admin Dashboard] Error fetching stats:', err);
    }
  }, []);

  const fetchPRs = useCallback(async () => {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession();
    if (!session) return;

    const params = new URLSearchParams();
    if (filterType !== 'all') params.append('filter', filterType);
    if (searchQuery) params.append('search', searchQuery);

    try {
      const response = await fetch(`/api/admin/all-prs?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('[Admin Dashboard] Fetched PRs:', data.prs?.length || 0, 'PRs');
        setPrsWithReviews(data.prs || []);
      } else {
        const errorData = await response.json();
        console.error('[Admin Dashboard] Failed to fetch PRs:', errorData);
        setError(errorData.error || 'Failed to fetch PRs');
      }
    } catch (err) {
      console.error('[Admin Dashboard] Error fetching PRs:', err);
      setError('Failed to fetch PRs');
    }
  }, [filterType, searchQuery]);

  const fetchMentors = useCallback(async () => {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession();
    if (!session) return;

    const response = await fetch('/api/admin/mentors', {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      setMentors(data.mentors || []);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // Load initial data on mount
  useEffect(() => {
    if (!profile) return;
    // Fetch PRs and stats on initial load
    fetchPRs();
    fetchStats();
  }, [profile, fetchPRs, fetchStats]);

  // Refresh PRs when filters change
  useEffect(() => {
    if (!profile) return;
    if (activeTab === 'prs' || activeTab === 'activity') {
      fetchPRs();
    }
  }, [filterType, searchQuery, activeTab, profile, fetchPRs]);

  useEffect(() => {
    if (profile && activeTab === 'mentors') {
      fetchMentors();
    }
  }, [profile, activeTab, fetchMentors]);

  const handleSyncPremium = async () => {
    const {
      data: { session },
      error: sessionError,
    } = await supabaseClient.auth.getSession();

    if (sessionError || !session?.access_token) {
      setMessage({ type: 'error', text: 'Unable to read your Supabase session. Please sign in again.' });
      return;
    }

    try {
      setSyncingPremium(true);
      setMessage(null);
      const response = await fetch('/api/admin/sync-premium-status', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to sync premium status');

      const result = await response.json();
      setMessage({ type: 'success', text: 'Premium status synced successfully!' });
      fetchPRs();
      fetchStats();
    } catch (error: any) {
      console.error('Error syncing premium status:', error);
      setMessage({ type: 'error', text: error?.message || 'Failed to sync premium status' });
    } finally {
      setSyncingPremium(false);
    }
  };

  const handleSyncContributors = async () => {
    const {
      data: { session },
      error: sessionError,
    } = await supabaseClient.auth.getSession();

    if (sessionError || !session?.access_token) {
      setMessage({ type: 'error', text: 'Unable to read your Supabase session. Please sign in again.' });
      return;
    }

    try {
      setSyncingContributors(true);
      setMessage(null);
      const response = await fetch('/api/admin/sync-contributors', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to sync contributors');

      const result = await response.json();
      setMessage({
        type: 'success',
        text: `Sync complete: ${result.results.newPRs} new PRs added, ${result.results.skippedPRs} skipped.`
      });
      fetchPRs();
      fetchStats();
    } catch (error: any) {
      console.error('Error syncing contributors:', error);
      setMessage({ type: 'error', text: error?.message || 'Failed to sync contributors' });
    } finally {
      setSyncingContributors(false);
    }
  };

  const handleAddContributor = async () => {
    const {
      data: { session },
      error: sessionError,
    } = await supabaseClient.auth.getSession();

    if (sessionError || !session?.access_token) {
      setMessage({ type: 'error', text: 'Unable to read your Supabase session. Please sign in again.' });
      return;
    }

    if (!newContributorUsername.trim()) {
      setMessage({ type: 'error', text: 'Please enter a GitHub username' });
      return;
    }

    try {
      setAddingContributor(true);
      setMessage(null);
      const response = await fetch('/api/admin/add-contributor', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ githubUsername: newContributorUsername.trim() }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to add contributor');
      }

      setMessage({
        type: 'success',
        text: `Added ${result.results.newPRs} PRs for ${result.results.username}. ${result.results.skippedPRs} already existed.`
      });
      setNewContributorUsername('');
      setShowAddContributorForm(false);
      fetchPRs();
      fetchStats();
    } catch (error: any) {
      console.error('Error adding contributor:', error);
      setMessage({ type: 'error', text: error?.message || 'Failed to add contributor' });
    } finally {
      setAddingContributor(false);
    }
  };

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
    await fetchPRs();
    await fetchStats();
  }

  async function handleDeleteAssignment(assignmentId: number) {
    if (!confirm('Are you sure you want to delete this PR assignment?')) return;

    const {
      data: { session },
    } = await supabaseClient.auth.getSession();
    if (!session) return;

    const response = await fetch(`/api/admin/delete-assignment?id=${assignmentId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (response.ok) {
      await fetchPRs();
      await fetchStats();
    } else {
      const data = await response.json();
      setError(data.error || 'Failed to delete assignment');
    }
  }

  async function handleUpdateMentorRole(userId: string, newRole: string) {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession();
    if (!session) return;

    const response = await fetch('/api/admin/mentors', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ userId, role: newRole }),
    });

    if (response.ok) {
      await fetchMentors();
      await fetchStats();
    } else {
      const data = await response.json();
      setError(data.error || 'Failed to update role');
    }
  }

  async function handleSubmitReview() {
    if (!reviewingPR) return;

    setSubmittingReview(true);
    setError(null);

    const {
      data: { session },
    } = await supabaseClient.auth.getSession();
    if (!session) return;

    const response = await fetch('/api/mentor/rate-pr', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        assignmentId: reviewingPR.id,
        rating: reviewRating,
        isSpam: reviewIsSpam,
        comments: reviewComments,
      }),
    });

    if (response.ok) {
      setReviewingPR(null);
      setReviewRating(5);
      setReviewComments('');
      setReviewIsSpam(false);
      await fetchPRs();
      await fetchStats();
    } else {
      const data = await response.json();
      setError(data.error || 'Failed to submit review');
    }

    setSubmittingReview(false);
  }

  function openReviewModal(pr: PRWithReviews) {
    setReviewingPR(pr);
    // Check if admin has already reviewed
    const existingReview = pr.pr_reviews?.find(r => r.reviewer_id === profile?.id);
    if (existingReview) {
      setReviewRating(existingReview.rating);
      setReviewComments(existingReview.comments || '');
      setReviewIsSpam(existingReview.is_spam);
    } else {
      setReviewRating(5);
      setReviewComments('');
      setReviewIsSpam(false);
    }
  }

  async function handleSignOut() {
    await supabaseClient.auth.signOut();
    router.replace('/auth/login');
  }

  if (loading) {
    return (
      <main style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '3rem 1.5rem',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <p style={{ color: 'rgba(226,232,240,0.9)', fontSize: 14 }}>Loading admin dashboard…</p>
      </main>
    );
  }

  if (!profile || error) {
    return (
      <main style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '3rem 1.5rem',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          padding: '1.75rem 2rem',
          borderRadius: 20,
          border: '1px solid rgba(248,113,113,0.75)',
          backgroundColor: 'rgba(127,29,29,0.8)',
          color: '#fee2e2',
          maxWidth: 520,
        }}>
          <h1 style={{ margin: 0, marginBottom: 8, fontSize: 20, fontWeight: 700 }}>Access error</h1>
          <p style={{ margin: 0, fontSize: 14 }}>{error || 'You are not allowed to view this page.'}</p>
        </div>
      </main>
    );
  }

  return (
    <main style={{
      maxWidth: 1400,
      margin: '0 auto',
      padding: '3rem 1.5rem',
      minHeight: '100vh',
    }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16,
        marginBottom: 24,
      }}>
        <div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 800,
            marginBottom: 4,
            backgroundImage: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 35%, #DC2626 70%, #F97316 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Admin PR Review Dashboard
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'rgba(226,232,240,0.8)' }}>
            Manage mentors, review PRs, and oversee the entire review system
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'rgba(148,163,184,0.9)' }}>
            <strong>{profile.display_name || profile.github_username || 'Admin'}</strong>
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={handleSyncContributors}
              disabled={syncingContributors}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 999,
                border: '1px solid rgba(16,185,129,0.7)',
                background: syncingContributors ? 'rgba(6,78,59,0.7)' : 'linear-gradient(135deg, rgba(16,185,129,0.85), rgba(5,150,105,0.95))',
                color: '#f0fdf4',
                fontSize: 13,
                fontWeight: 600,
                cursor: syncingContributors ? 'default' : 'pointer',
                opacity: syncingContributors ? 0.75 : 1,
              }}
            >
              {syncingContributors ? 'Syncing…' : 'Sync Contributors'}
            </button>
            <button
              type="button"
              onClick={handleSyncPremium}
              disabled={syncingPremium}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 999,
                border: '1px solid rgba(245,158,11,0.7)',
                background: syncingPremium ? 'rgba(120,53,15,0.7)' : 'linear-gradient(135deg, rgba(245,158,11,0.85), rgba(217,119,6,0.95))',
                color: '#fffbeb',
                fontSize: 13,
                fontWeight: 600,
                cursor: syncingPremium ? 'default' : 'pointer',
                opacity: syncingPremium ? 0.75 : 1,
              }}
            >
              {syncingPremium ? 'Syncing…' : 'Sync Premium Status'}
            </button>
            <button
              type="button"
              onClick={() => setShowAssignForm((prev) => !prev)}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 999,
                border: '1px solid rgba(59,130,246,0.7)',
                background: showAssignForm ? 'rgba(30,58,138,0.85)' : 'linear-gradient(135deg, rgba(59,130,246,0.8), rgba(37,99,235,0.9))',
                color: '#dbeafe',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {showAssignForm ? 'Close Manual Assign' : 'Manual Assign'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddContributorForm((prev) => !prev)}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 999,
                border: '1px solid rgba(168,85,247,0.7)',
                background: showAddContributorForm ? 'rgba(88,28,135,0.85)' : 'linear-gradient(135deg, rgba(168,85,247,0.8), rgba(147,51,234,0.9))',
                color: '#f3e8ff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {showAddContributorForm ? 'Close Add Contributor' : 'Add Contributor'}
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

      {(error || message) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {error && (
            <div style={{
              padding: '0.9rem 1rem',
              borderRadius: 16,
              border: '1px solid rgba(248,113,113,0.7)',
              backgroundColor: 'rgba(127,29,29,0.75)',
              color: '#fee2e2',
              fontSize: 13,
            }}>
              {error}
            </div>
          )}
          {message && (
            <div style={{
              padding: '0.85rem 1rem',
              borderRadius: 16,
              border: `1px solid ${message.type === 'error' ? 'rgba(248,113,113,0.7)' : 'rgba(34,197,94,0.5)'}`,
              backgroundColor: message.type === 'error' ? 'rgba(127,29,29,0.75)' : 'rgba(21,128,61,0.65)',
              color: message.type === 'error' ? '#fee2e2' : '#dcfce7',
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              {message.type === 'error' ? '⚠️' : '✅'} {message.text}
            </div>
          )}
        </div>
      )}

      {showAssignForm && (
        <section style={{
          marginBottom: 28,
          padding: '1.5rem',
          borderRadius: 20,
          border: '1px solid rgba(59,130,246,0.4)',
          background: 'linear-gradient(120deg, rgba(59,130,246,0.12), rgba(15,23,42,0.95))',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ margin: 0, marginBottom: 6, fontSize: 18, fontWeight: 700, color: '#bfdbfe' }}>Manual PR Assignment</h2>
              <p style={{ margin: 0, fontSize: 14, color: 'rgba(226,232,240,0.8)' }}>
                Use this only when an urgent premium PR needs a dedicated mentor.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                padding: '0.35rem 0.8rem',
                borderRadius: 999,
                border: '1px solid rgba(96,165,250,0.6)',
                color: '#dbeafe',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: 0.7,
              }}>
                Tooling fallback
              </div>
            </div>
          </div>

          <form onSubmit={handleCreateAssignment} style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>Mentor *</span>
                <select
                  required
                  value={selectedMentorId}
                  onChange={(e) => setSelectedMentorId(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select mentor…</option>
                  {mentors.filter((m) => m.role === 'mentor' || m.role === 'admin').map((mentor) => (
                    <option key={mentor.id} value={mentor.id}>
                      {mentor.display_name || mentor.github_username || mentor.id} ({mentor.role})
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>Contributor *</span>
                <input
                  type="text"
                  required
                  value={contributorUsername}
                  onChange={(e) => setContributorUsername(e.target.value)}
                  placeholder="github-handle"
                  style={inputStyle}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>Repository *</span>
                <input
                  type="text"
                  required
                  value={repoSlug}
                  onChange={(e) => setRepoSlug(e.target.value)}
                  placeholder="owner/repository"
                  style={inputStyle}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>PR # *</span>
                <input
                  type="number"
                  min={1}
                  required
                  value={prNumber}
                  onChange={(e) => setPrNumber(e.target.value)}
                  style={inputStyle}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>PR Title</span>
                <input type="text" value={prTitle} onChange={(e) => setPrTitle(e.target.value)} style={inputStyle} />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>PR URL</span>
                <input
                  type="url"
                  value={prUrl}
                  onChange={(e) => setPrUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo/pull/123"
                  style={inputStyle}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                <input type="checkbox" checked={isPremium} onChange={(e) => setIsPremium(e.target.checked)} />
                <span style={{ fontSize: 13, color: 'rgba(226,232,240,0.9)' }}>Is premium PR</span>
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowAssignForm(false)}
                style={{
                  padding: '0.65rem 1.25rem',
                  borderRadius: 999,
                  border: '1px solid rgba(148,163,184,0.6)',
                  background: 'rgba(15,23,42,0.85)',
                  color: 'rgba(226,232,240,0.95)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
              <button
                type="submit"
                disabled={savingAssignment}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: 999,
                  border: 'none',
                  backgroundImage: 'linear-gradient(135deg, #22c55e, #16a34a)',
                  color: '#f8fafc',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: savingAssignment ? 'default' : 'pointer',
                  opacity: savingAssignment ? 0.7 : 1,
                }}
              >
                {savingAssignment ? 'Assigning…' : 'Assign PR'}
              </button>
            </div>
          </form>
        </section>
      )}

      {showAddContributorForm && (
        <section style={{
          marginBottom: 28,
          padding: '1.5rem',
          borderRadius: 20,
          border: '1px solid rgba(168,85,247,0.4)',
          background: 'linear-gradient(120deg, rgba(168,85,247,0.12), rgba(15,23,42,0.95))',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            <div>
              <h2 style={{ margin: 0, marginBottom: 6, fontSize: 18, fontWeight: 700, color: '#e9d5ff' }}>Add Contributor</h2>
              <p style={{ margin: 0, fontSize: 14, color: 'rgba(226,232,240,0.8)' }}>
                Enter a GitHub username to fetch and add all their PRs to the system.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>GitHub Username *</span>
              <input
                type="text"
                required
                value={newContributorUsername}
                onChange={(e) => setNewContributorUsername(e.target.value)}
                placeholder="e.g., AryanVBW"
                disabled={addingContributor}
                style={{
                  padding: '0.7rem 1rem',
                  borderRadius: 12,
                  border: '1px solid rgba(148,163,184,0.4)',
                  background: 'rgba(15,23,42,0.8)',
                  color: 'rgba(226,232,240,0.95)',
                  fontSize: 14,
                  outline: 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddContributor();
                  }
                }}
              />
            </label>
            <button
              type="button"
              onClick={handleAddContributor}
              disabled={addingContributor || !newContributorUsername.trim()}
              style={{
                padding: '0.7rem 1.5rem',
                borderRadius: 12,
                border: '1px solid rgba(168,85,247,0.6)',
                background: addingContributor || !newContributorUsername.trim()
                  ? 'rgba(88,28,135,0.5)'
                  : 'linear-gradient(135deg, rgba(168,85,247,0.9), rgba(147,51,234,0.95))',
                color: '#f3e8ff',
                fontSize: 14,
                fontWeight: 600,
                cursor: addingContributor || !newContributorUsername.trim() ? 'not-allowed' : 'pointer',
                opacity: addingContributor || !newContributorUsername.trim() ? 0.6 : 1,
              }}
            >
              {addingContributor ? 'Adding...' : 'Add Contributor'}
            </button>
          </div>
        </section>
      )}

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: 8,
        marginBottom: 24,
        borderBottom: '2px solid rgba(51,65,85,0.6)',
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            style={{
              padding: '0.75rem 1.5rem',
              background: activeTab === tab.id
                ? 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(37,99,235,0.35))'
                : 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid #3B82F6' : '2px solid transparent',
              color: activeTab === tab.id ? '#E0E7FF' : 'rgba(148,163,184,0.9)',
              fontSize: 14,
              fontWeight: activeTab === tab.id ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', color: 'inherit' }}>
              {tab.icon}
            </span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {stats && (
            <>
              <section style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 20,
                padding: '1.75rem',
                borderRadius: 24,
                border: '1px solid rgba(59,130,246,0.35)',
                background: 'radial-gradient(circle at top, rgba(59,130,246,0.25), rgba(15,23,42,0.95))',
              }}>
                <div>
                  <p style={{ margin: 0, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(191,219,254,0.8)' }}>
                    Premium review health
                  </p>
                  <h2 style={{ margin: '6px 0 12px', fontSize: 30, color: '#bfdbfe' }}>
                    {premiumPRs.length} premium PR{premiumPRs.length !== 1 ? 's' : ''} in the queue
                  </h2>
                  <p style={{ margin: 0, fontSize: 14, color: 'rgba(226,232,240,0.85)' }}>
                    {reviewCompletion}% of all submissions already reviewed · {premiumCoverage}% of active work is premium.
                  </p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                    <div style={{
                      padding: '0.65rem 1rem',
                      borderRadius: 14,
                      background: 'rgba(34,197,94,0.15)',
                      border: '1px solid rgba(34,197,94,0.4)',
                      color: '#bbf7d0',
                      fontSize: 13,
                      fontWeight: 600,
                    }}>
                      {stats.reviewedPRs} reviewed
                    </div>
                    <div style={{
                      padding: '0.65rem 1rem',
                      borderRadius: 14,
                      background: 'rgba(248,113,113,0.15)',
                      border: '1px solid rgba(248,113,113,0.4)',
                      color: '#fecdd3',
                      fontSize: 13,
                      fontWeight: 600,
                    }}>
                      {stats.pendingPRs} pending
                    </div>
                    <div style={{
                      padding: '0.65rem 1rem',
                      borderRadius: 14,
                      background: 'rgba(249,115,22,0.12)',
                      border: '1px solid rgba(251,146,60,0.35)',
                      color: '#fed7aa',
                      fontSize: 13,
                      fontWeight: 600,
                    }}>
                      Avg rating {stats.avgRating.toFixed(1)}/10
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{
                    padding: '1rem',
                    borderRadius: 16,
                    border: '1px dashed rgba(148,163,184,0.4)',
                    background: 'rgba(15,23,42,0.7)',
                  }}>
                    <p style={{ margin: 0, fontSize: 12, color: 'rgba(148,163,184,0.8)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                      Quick filters
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                      {['Premium queue', 'Spam flagged', 'Idle >5d'].map((chip) => (
                        <span key={chip} style={{
                          padding: '0.45rem 0.9rem',
                          borderRadius: 999,
                          border: '1px solid rgba(148,163,184,0.5)',
                          color: 'rgba(226,232,240,0.85)',
                          fontSize: 12,
                        }}>
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('prs')}
                    style={{
                      padding: '0.9rem 1.25rem',
                      borderRadius: 18,
                      border: 'none',
                      backgroundImage: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                      color: '#f8fafc',
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    Open premium review board
                    <ArrowRight size={18} />
                  </button>
                </div>
              </section>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 20 }}>
                <StatCard title="Total PRs" value={stats.totalPRs} color="#3B82F6" />
                <StatCard title="Premium PRs" value={stats.premiumPRs} color="#F59E0B" />
                <StatCard title="Reviewed" value={stats.reviewedPRs} color="#10B981" />
                <StatCard title="Pending" value={stats.pendingPRs} color="#EF4444" />
                <StatCard title="Total Reviews" value={stats.totalReviews} color="#8B5CF6" />
                <StatCard title="Avg Rating" value={stats.avgRating.toFixed(1)} color="#EC4899" suffix="/10" />
                <StatCard title="Spam Flags" value={stats.spamFlags} color="#F43F5E" />
                <StatCard title="Active Mentors" value={stats.totalMentors} color="#06B6D4" />
              </div>
            </>
          )}

          <section style={{
            padding: '1.5rem',
            borderRadius: 24,
            border: '1px solid rgba(234,179,8,0.35)',
            background: 'linear-gradient(120deg, rgba(234,179,8,0.15), rgba(15,23,42,0.95))',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <p style={{ margin: 0, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, color: 'rgba(250,204,21,0.9)' }}>
                  Premium spotlight
                </p>
                <h3 style={{ margin: '6px 0', fontSize: 20, color: '#fef08a' }}>Top priority submissions</h3>
                <p style={{ margin: 0, fontSize: 14, color: 'rgba(226,232,240,0.85)' }}>
                  Recently synced premium PRs with mentor reviews attached.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('activity')}
                style={{
                  padding: '0.65rem 1.1rem',
                  borderRadius: 12,
                  border: '1px solid rgba(250,204,21,0.5)',
                  background: 'rgba(113,63,18,0.4)',
                  color: '#fef3c7',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View mentor logs
              </button>
            </div>

            {premiumPRs.length ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 20 }}>
                {premiumPRs.slice(0, 3).map((pr) => (
                  <PremiumPRCard key={pr.id} pr={pr} compact />
                ))}
              </div>
            ) : (
              <p style={{ marginTop: 16, fontSize: 14, color: 'rgba(226,232,240,0.75)' }}>
                No premium PRs in the queue right now. Trigger a sync to pull new submissions.
              </p>
            )}
          </section>
        </div>
      )}

      {/* PRs Tab */}
      {activeTab === 'prs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: 10,
                border: '1px solid rgba(148,163,184,0.6)',
                backgroundColor: 'rgba(15,23,42,0.85)',
                color: 'rgba(241,245,249,0.95)',
                fontSize: 14,
              }}
            >
              <option value="all">All PRs</option>
              <option value="premium">Premium Only</option>
              <option value="reviewed">Reviewed</option>
              <option value="pending">Pending Review</option>
              <option value="spam">Spam Flagged</option>
            </select>

            <input
              type="text"
              placeholder="Search by contributor, repo, or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                minWidth: 250,
                padding: '0.6rem 1rem',
                borderRadius: 10,
                border: '1px solid rgba(148,163,184,0.6)',
                backgroundColor: 'rgba(15,23,42,0.85)',
                color: 'rgba(241,245,249,0.95)',
                fontSize: 14,
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <span style={chipStyle}>Premium queue · {premiumPRs.length}</span>
            <span style={chipStyle}>Awaiting review · {stats?.pendingPRs ?? '—'}</span>
            <span style={chipStyle}>Spam flagged · {stats?.spamFlags ?? '—'}</span>
          </div>

          {premiumPRs.length > 0 && (
            <section style={{
              padding: '1.25rem',
              borderRadius: 20,
              border: '1px solid rgba(251,191,36,0.35)',
              background: 'linear-gradient(135deg, rgba(251,191,36,0.12), rgba(15,23,42,0.95))',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
                <div>
                  <p style={{ margin: 0, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, color: 'rgba(251,191,36,0.9)' }}>
                    Premium review lane
                  </p>
                  <h3 style={{ margin: '4px 0', fontSize: 18, color: '#fef3c7' }}>Mentor coverage overview</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('activity')}
                  style={{
                    padding: '0.55rem 0.95rem',
                    borderRadius: 12,
                    border: '1px solid rgba(248,250,252,0.2)',
                    background: 'rgba(15,23,42,0.6)',
                    color: '#fef3c7',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Open mentor logs
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                {premiumPRs.slice(0, 6).map((pr) => (
                  <PremiumPRCard key={`board-${pr.id}`} pr={pr} />
                ))}
              </div>
            </section>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 13,
              color: 'rgba(226,232,240,0.95)',
              backgroundColor: 'rgba(15,23,42,0.95)',
              borderRadius: 16,
              overflow: 'hidden',
            }}>
              <thead>
                <tr style={{ background: 'linear-gradient(90deg, rgba(15,23,42,0.98), rgba(30,64,175,0.85))' }}>
                  <th style={tableHeaderStyle}>Contributor</th>
                  <th style={tableHeaderStyle}>Repository</th>
                  <th style={tableHeaderStyle}>PR</th>
                  <th style={tableHeaderStyle}>Rating</th>
                  <th style={tableHeaderStyle}>Reviews</th>
                  <th style={tableHeaderStyle}>Mentor History</th>
                  <th style={tableHeaderStyle}>Status</th>
                  <th style={tableHeaderStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {prsWithReviews.map((pr) => (
                  <tr key={pr.id} style={{
                    borderBottom: '1px solid rgba(51,65,85,0.6)',
                    transition: 'background 0.2s',
                  }}>
                    <td style={tableCellStyle}>{pr.contributor_username}</td>
                    <td style={tableCellStyle}>{pr.repo_slug}</td>
                    <td style={tableCellStyle}>
                      {pr.pr_url ? (
                        <a href={pr.pr_url} target="_blank" rel="noreferrer" style={{ color: '#38BDF8', textDecoration: 'none' }}>
                          #{pr.pr_number}
                        </a>
                      ) : (
                        `#${pr.pr_number}`
                      )}
                      {pr.pr_title && <div style={{ fontSize: 11, color: 'rgba(148,163,184,0.8)', marginTop: 2 }}>{pr.pr_title}</div>}
                    </td>
                    <td style={tableCellStyle}>
                      {typeof pr.aggregate_rating === 'number' ? (
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: 999,
                          background: getRatingColor(pr.aggregate_rating),
                          fontSize: 12,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          color: '#fff7ed',
                        }}>
                          <Star size={12} strokeWidth={2} />
                          {pr.aggregate_rating}/10
                        </span>
                      ) : (
                        <span style={{ color: 'rgba(148,163,184,0.8)' }}>Not rated</span>
                      )}
                    </td>
                    <td style={tableCellStyle}>
                      <span>{pr.total_reviews} review{pr.total_reviews !== 1 ? 's' : ''}</span>
                      {pr.spam_flags > 0 && (
                        <span style={{
                          marginLeft: 8,
                          padding: '2px 6px',
                          borderRadius: 999,
                          background: 'rgba(239,68,68,0.25)',
                          border: '1px solid rgba(239,68,68,0.6)',
                          fontSize: 11,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          color: '#fecdd3',
                        }}>
                          <FlagTriangleRight size={11} />
                          {pr.spam_flags}
                        </span>
                      )}
                    </td>
                    <td style={tableCellStyle}>
                      {pr.pr_reviews && pr.pr_reviews.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {[...pr.pr_reviews]
                            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                            .slice(0, 2)
                            .map((review) => (
                              <div key={review.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                                <span style={{ color: '#E2E8F0' }}>
                                  {review.user_profiles?.display_name || review.user_profiles?.github_username || 'Mentor'}
                                </span>
                                <span style={{ color: '#fcd34d', fontWeight: 600 }}>{review.rating}/10</span>
                              </div>
                            ))}
                          {pr.pr_reviews.length > 2 && (
                            <span style={{ fontSize: 10, color: 'rgba(148,163,184,0.8)' }}>+{pr.pr_reviews.length - 2} more</span>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: 'rgba(148,163,184,0.8)' }}>Awaiting feedback</span>
                      )}
                    </td>
                    <td style={tableCellStyle}>
                      {pr.is_premium && (
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: 'linear-gradient(120deg, rgba(251,191,36,0.25), rgba(248,113,113,0.3))',
                          border: '1px solid rgba(251,191,36,0.7)',
                          color: '#fef3c7',
                          fontSize: 11,
                        }}>
                          Premium
                        </span>
                      )}
                    </td>
                    <td style={tableCellStyle}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => openReviewModal(pr)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 8,
                            border: '1px solid rgba(34,197,94,0.6)',
                            background: 'rgba(22,163,74,0.25)',
                            color: '#86efac',
                            fontSize: 11,
                            cursor: 'pointer',
                          }}
                        >
                          Review
                        </button>
                        <button
                          onClick={() => handleDeleteAssignment(pr.id)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 8,
                            border: '1px solid rgba(239,68,68,0.6)',
                            background: 'rgba(127,29,29,0.25)',
                            color: '#fca5a5',
                            fontSize: 11,
                            cursor: 'pointer',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {prsWithReviews.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ ...tableCellStyle, textAlign: 'center', color: 'rgba(148,163,184,0.9)' }}>
                      No PRs found matching your filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mentor Activity Tab */}
      {activeTab === 'activity' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <select
              value={mentorFilter}
              onChange={(e) => setMentorFilter(e.target.value)}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: 10,
                border: '1px solid rgba(148,163,184,0.6)',
                backgroundColor: 'rgba(15,23,42,0.85)',
                color: 'rgba(241,245,249,0.95)',
                fontSize: 14,
                minWidth: 220,
              }}
            >
              <option value="all">All mentors</option>
              {mentorOptions.map((mentor) => (
                <option key={mentor.id} value={mentor.id}>
                  {mentor.name}
                </option>
              ))}
            </select>

            <span style={{ ...chipStyle, background: 'rgba(34,197,94,0.18)', border: '1px solid rgba(34,197,94,0.35)' }}>
              Reviews · {filteredActivity.length}
            </span>
            <span style={{ ...chipStyle, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#fecaca' }}>
              Spam flags · {filteredActivity.filter((entry) => entry.isSpam).length}
            </span>
          </div>

          {loading && prsWithReviews.length === 0 ? (
            <div style={{
              padding: '2rem',
              borderRadius: 18,
              border: '1px dashed rgba(148,163,184,0.4)',
              color: 'rgba(148,163,184,0.8)',
              textAlign: 'center',
            }}>
              Loading mentor activity...
            </div>
          ) : filteredActivity.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {filteredActivity.map((activity) => (
                <article key={`${activity.id}-${activity.createdAt}`} style={{
                  padding: '1rem 1.25rem',
                  borderRadius: 18,
                  border: '1px solid rgba(148,163,184,0.35)',
                  background: 'rgba(15,23,42,0.9)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <strong style={{ color: '#E2E8F0', fontSize: 15 }}>{activity.mentorName}</strong>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: getRatingColor(activity.rating),
                        fontSize: 12,
                        fontWeight: 600,
                        color: '#fff7ed',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}>
                        <Star size={12} strokeWidth={2} />
                        {activity.rating}/10
                      </span>
                      {activity.isPremium && (
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: 999,
                          border: '1px solid rgba(251,191,36,0.6)',
                          color: '#fde68a',
                          fontSize: 11,
                        }}>
                          Premium
                        </span>
                      )}
                      {activity.isSpam && (
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: 999,
                          border: '1px solid rgba(239,68,68,0.6)',
                          color: '#fecaca',
                          fontSize: 11,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}>
                          <FlagTriangleRight size={12} />
                          Spam flagged
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: 12, color: 'rgba(148,163,184,0.9)' }}>{timeSince(activity.createdAt)}</span>
                  </div>

                  <div style={{ fontSize: 13, color: 'rgba(226,232,240,0.9)' }}>
                    <span style={{ color: '#EAB308' }}>#{activity.prNumber}</span> · {activity.repoSlug} · contributor <strong>{activity.contributor}</strong>
                  </div>

                  {activity.comments && (
                    <p style={{ margin: 0, fontSize: 14, color: '#E2E8F0' }}>
                      "{activity.comments}"
                    </p>
                  )}

                  {!activity.comments && (
                    <p style={{ margin: 0, fontSize: 13, color: 'rgba(148,163,184,0.9)' }}>
                      Mentor left a rating without extra comments.
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div style={{
              padding: '2rem',
              borderRadius: 18,
              border: '1px dashed rgba(148,163,184,0.4)',
              color: 'rgba(148,163,184,0.8)',
              textAlign: 'center',
            }}>
              <p style={{ margin: 0, marginBottom: 8, fontSize: 15, fontWeight: 600 }}>No mentor activity yet</p>
              <p style={{ margin: 0, fontSize: 13 }}>
                {mentorFilter === 'all'
                  ? 'Reviews will appear here once mentors start rating PRs. Try syncing contributors or manually assigning PRs to mentors.'
                  : 'This mentor hasn\'t submitted any reviews yet. Try selecting "All mentors" to see all activity.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Mentors Tab */}
      {activeTab === 'mentors' && (
        <div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 13,
              color: 'rgba(226,232,240,0.95)',
              backgroundColor: 'rgba(15,23,42,0.95)',
              borderRadius: 16,
              overflow: 'hidden',
            }}>
              <thead>
                <tr style={{ background: 'linear-gradient(90deg, rgba(15,23,42,0.98), rgba(30,64,175,0.85))' }}>
                  <th style={tableHeaderStyle}>Name</th>
                  <th style={tableHeaderStyle}>GitHub</th>
                  <th style={tableHeaderStyle}>Role</th>
                  <th style={tableHeaderStyle}>Reviews</th>
                  <th style={tableHeaderStyle}>Joined</th>
                  <th style={tableHeaderStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mentors.map((mentor) => (
                  <tr key={mentor.id} style={{ borderBottom: '1px solid rgba(51,65,85,0.6)' }}>
                    <td style={tableCellStyle}>{mentor.display_name || 'N/A'}</td>
                    <td style={tableCellStyle}>
                      {mentor.github_username ? (
                        <a
                          href={`https://github.com/${mentor.github_username}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: '#38BDF8', textDecoration: 'none' }}
                        >
                          @{mentor.github_username}
                        </a>
                      ) : (
                        'N/A'
                      )}
                    </td>

                    <td style={tableCellStyle}>
                      <select
                        value={mentor.role}
                        onChange={(e) => handleUpdateMentorRole(mentor.id, e.target.value)}
                        disabled={mentor.id === profile.id}
                        style={{
                          padding: '4px 8px',
                          borderRadius: 8,
                          border: '1px solid rgba(148,163,184,0.6)',
                          backgroundColor: 'rgba(15,23,42,0.85)',
                          color: getRoleColor(mentor.role),
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: mentor.id === profile.id ? 'default' : 'pointer',
                        }}
                      >
                        <option value="user">User</option>
                        <option value="mentor">Mentor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={tableCellStyle}>{mentor.review_count}</td>
                    <td style={tableCellStyle}>{new Date(mentor.created_at).toLocaleDateString()}</td>
                    <td style={tableCellStyle}>
                      {mentor.id !== profile.id && (
                        <span style={{ fontSize: 11, color: 'rgba(148,163,184,0.8)' }}>Can delete via DB</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {/* Review Modal */}
      {reviewingPR && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: 20,
        }} onClick={() => setReviewingPR(null)}>
          <div style={{
            maxWidth: 600,
            width: '100%',
            backgroundColor: 'rgba(15,23,42,0.98)',
            borderRadius: 20,
            border: '1px solid rgba(148,163,184,0.6)',
            padding: '2rem',
            maxHeight: '90vh',
            overflowY: 'auto',
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: 0, marginBottom: 12, fontSize: 22, fontWeight: 700, color: '#E0E7FF' }}>
              Review PR #{reviewingPR.pr_number}
            </h2>
            <p style={{ margin: 0, marginBottom: 20, fontSize: 14, color: 'rgba(148,163,184,0.9)' }}>
              Contributor: <strong>{reviewingPR.contributor_username}</strong><br />
              Repository: <strong>{reviewingPR.repo_slug}</strong>
            </p>

            {reviewingPR.pr_reviews && reviewingPR.pr_reviews.length > 0 && (
              <div style={{
                marginBottom: 20,
                padding: '1rem',
                borderRadius: 12,
                backgroundColor: 'rgba(51,65,85,0.4)',
                border: '1px solid rgba(100,116,139,0.5)',
              }}>
                <h3 style={{ margin: 0, marginBottom: 10, fontSize: 14, fontWeight: 600, color: '#E0E7FF' }}>
                  Existing Reviews ({reviewingPR.total_reviews})
                </h3>
                {reviewingPR.pr_reviews.map((review) => (
                  <div key={review.id} style={{
                    padding: '0.75rem',
                    marginBottom: 8,
                    borderRadius: 8,
                    backgroundColor: 'rgba(30,41,59,0.6)',
                    fontSize: 13,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ color: '#94A3B8' }}>
                        {review.user_profiles?.display_name || review.user_profiles?.github_username || 'Mentor'}
                      </span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: getRatingColor(review.rating),
                        fontSize: 11,
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: '#fff7ed',
                      }}>
                        <Star size={11} strokeWidth={2} />
                        {review.rating}/10
                      </span>
                    </div>
                    {review.comments && (
                      <p style={{ margin: '4px 0', color: 'rgba(226,232,240,0.9)' }}>{review.comments}</p>
                    )}
                    {review.is_spam && (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        marginTop: 4,
                        padding: '2px 6px',
                        borderRadius: 999,
                        background: 'rgba(239,68,68,0.25)',
                        border: '1px solid rgba(239,68,68,0.6)',
                        fontSize: 11,
                        color: '#fca5a5',
                      }}>
                        <FlagTriangleRight size={11} />
                        Marked as spam
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 14 }}>
                  Rating (1-10) *
                </span>
                <div style={{ display: 'flex', gap: 4, fontSize: 32 }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
                    const isFilled = star <= reviewRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                          transition: 'transform 0.15s ease',
                          color: isFilled ? '#fbbf24' : 'rgba(148,163,184,0.4)',
                        }}
                        title={`Rate ${star}/10`}
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
                <span style={{ fontSize: 13, color: 'rgba(226,232,240,0.7)' }}>
                  Selected: {reviewRating}/10
                </span>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 14 }}>
                  Comments (optional)
                </span>
                <textarea
                  value={reviewComments}
                  onChange={(e) => setReviewComments(e.target.value)}
                  rows={4}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={reviewIsSpam}
                  onChange={(e) => setReviewIsSpam(e.target.checked)}
                />
                <span style={{ fontSize: 14, color: 'rgba(226,232,240,0.9)' }}>Flag as spam</span>
              </label>

              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <button
                  onClick={handleSubmitReview}
                  disabled={submittingReview}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: 999,
                    border: 'none',
                    backgroundImage: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                    color: '#f9fafb',
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: submittingReview ? 'default' : 'pointer',
                    opacity: submittingReview ? 0.7 : 1,
                  }}
                >
                  {submittingReview ? 'Submitting…' : 'Submit Review'}
                </button>
                <button
                  onClick={() => setReviewingPR(null)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: 999,
                    border: '1px solid rgba(148,163,184,0.6)',
                    background: 'rgba(51,65,85,0.6)',
                    color: 'rgba(226,232,240,0.95)',
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

// Helper Components
function PremiumPRCard({ pr, compact = false }: { pr: PRWithReviews; compact?: boolean }) {
  const sortedReviews = [...(pr.pr_reviews ?? [])].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const displayReviews = sortedReviews.slice(0, compact ? 2 : 3);
  const extraReviews = Math.max(sortedReviews.length - displayReviews.length, 0);
  const lastUpdated = pr.created_at || '';

  return (
    <article style={{
      padding: compact ? '1rem' : '1.25rem',
      borderRadius: 18,
      border: '1px solid rgba(251,191,36,0.35)',
      background: 'rgba(15,23,42,0.85)',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 13, color: '#fde68a', fontWeight: 600 }}>#{pr.pr_number}</span>
        <span style={{ fontSize: 11, color: 'rgba(148,163,184,0.85)' }}>{timeSince(lastUpdated)}</span>
      </div>
      <h4 style={{ margin: 0, fontSize: compact ? 15 : 16, color: '#fef9c3' }}>{pr.pr_title || pr.repo_slug}</h4>
      <p style={{ margin: 0, fontSize: 12, color: 'rgba(226,232,240,0.8)' }}>
        {pr.repo_slug} · contributor <strong>{pr.contributor_username}</strong>
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        {typeof pr.aggregate_rating === 'number' ? (
          <span style={{
            padding: '4px 10px',
            borderRadius: 999,
            background: getRatingColor(pr.aggregate_rating),
            fontSize: 12,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: '#fff7ed',
          }}>
            <Star size={12} strokeWidth={2} />
            {pr.aggregate_rating}/10
          </span>
        ) : (
          <span style={{ fontSize: 12, color: 'rgba(148,163,184,0.85)' }}>Awaiting first rating</span>
        )}
        <span style={{ fontSize: 12, color: 'rgba(226,232,240,0.8)' }}>{pr.total_reviews} review{pr.total_reviews !== 1 ? 's' : ''}</span>
      </div>
      {displayReviews.length > 0 && (
        <div style={{
          marginTop: 6,
          padding: '0.65rem',
          borderRadius: 12,
          border: '1px solid rgba(148,163,184,0.3)',
          background: 'rgba(15,23,42,0.8)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}>
          {displayReviews.map((review) => (
            <div key={review.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: '#E2E8F0' }}>
                {review.user_profiles?.display_name || review.user_profiles?.github_username || 'Mentor'}
              </span>
              <span style={{ color: '#fcd34d', fontWeight: 600 }}>{review.rating}/10</span>
            </div>
          ))}
          {extraReviews > 0 && (
            <span style={{ fontSize: 11, color: 'rgba(148,163,184,0.8)' }}>+{extraReviews} more mentor note{extraReviews > 1 ? 's' : ''}</span>
          )}
        </div>
      )}
      {pr.pr_url && (
        <a
          href={pr.pr_url}
          target="_blank"
          rel="noreferrer"
          style={{
            marginTop: 4,
            fontSize: 12,
            color: '#93c5fd',
            textDecoration: 'none',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          View PR
          <ExternalLink size={14} />
        </a>
      )}
    </article>
  );
}

function StatCard({ title, value, color, suffix = '' }: { title: string; value: number | string; color: string; suffix?: string }) {
  return (
    <div style={{
      padding: '1.5rem',
      borderRadius: 16,
      border: `1px solid ${color}40`,
      background: `linear-gradient(135deg, ${color}15, rgba(15,23,42,0.95))`,
    }}>
      <h3 style={{ margin: 0, marginBottom: 8, fontSize: 13, fontWeight: 600, color: 'rgba(148,163,184,0.9)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {title}
      </h3>
      <p style={{ margin: 0, fontSize: 32, fontWeight: 800, color }}>
        {value}{suffix}
      </p>
    </div>
  );
}

// Helper Functions
function getRatingColor(rating: number): string {
  if (rating >= 8) return 'linear-gradient(120deg, rgba(34,197,94,0.3), rgba(16,185,129,0.4))';
  if (rating >= 6) return 'linear-gradient(120deg, rgba(251,191,36,0.3), rgba(245,158,11,0.4))';
  if (rating >= 4) return 'linear-gradient(120deg, rgba(251,146,60,0.3), rgba(249,115,22,0.4))';
  return 'linear-gradient(120deg, rgba(239,68,68,0.3), rgba(220,38,38,0.4))';
}

function getRoleColor(role: string): string {
  if (role === 'admin') return '#F59E0B';
  if (role === 'mentor') return '#3B82F6';
  return '#94A3B8';
}

const tableHeaderStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '12px 14px',
  borderBottom: '1px solid rgba(148,163,184,0.5)',
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: 0.7,
  fontWeight: 700,
};

const tableCellStyle: React.CSSProperties = {
  padding: '12px 14px',
};

const inputStyle: React.CSSProperties = {
  padding: '0.65rem 0.9rem',
  borderRadius: 10,
  border: '1px solid rgba(148,163,184,0.6)',
  backgroundColor: 'rgba(15,23,42,0.85)',
  color: 'rgba(241,245,249,0.95)',
  fontSize: 14,
};

const chipStyle: React.CSSProperties = {
  padding: '0.4rem 0.85rem',
  borderRadius: 999,
  border: '1px solid rgba(148,163,184,0.5)',
  background: 'rgba(15,23,42,0.7)',
  color: 'rgba(226,232,240,0.85)',
  fontSize: 12,
  fontWeight: 600,
};

function timeSince(dateString?: string | null): string {
  if (!dateString) return 'Just now';
  const now = Date.now();
  const target = new Date(dateString).getTime();
  if (Number.isNaN(target)) return 'Just now';
  const diff = Math.max(0, now - target);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(days / 365);
  return `${years}y ago`;
}
