'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  FlagTriangleRight,
  Github,
  GraduationCap,
  Hourglass,
  Inbox,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  SquareStack,
  Star as StarIcon,
  StarHalf,
  StarOff,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { supabaseClient } from '@/lib/supabaseClient';
import type { Tables } from '@/lib/database.types';

type UserProfile = Tables<'user_profiles'>;
type Assignment = Tables<'pr_review_assignments'>;
type Review = Tables<'pr_reviews'>;

type AssignmentWithReviews = Assignment & { pr_reviews: Review[] };

type EnrichedPR = AssignmentWithReviews & {
  aggregate: {
    totalReviews: number;
    avgRating: number | null;
    spamCount: number;
    hasUserReview: boolean;
  };
  userReview: Review | null;
};

type Draft = {
  rating: string;
  isSpam: boolean;
  comments: string;
  saving: boolean;
  error: string | null;
};

type FilterType = 'all' | 'reviewed' | 'unreviewed' | 'high-rated' | 'needs-attention';

const FILTER_OPTIONS: Array<{ key: FilterType; label: string; icon: LucideIcon }> = [
  { key: 'all', label: 'All', icon: SquareStack },
  { key: 'unreviewed', label: 'Unreviewed', icon: Hourglass },
  { key: 'reviewed', label: 'Reviewed', icon: BadgeCheck },
  { key: 'high-rated', label: 'High Rated', icon: StarIcon },
  { key: 'needs-attention', label: 'Needs Attention', icon: ShieldAlert },
];

const STATS_META: Record<
  'total' | 'reviewed' | 'unreviewed' | 'needsAttention',
  { label: string; icon: LucideIcon; background: string; border: string }
> = {
  total: {
    label: 'Total Premium PRs',
    icon: SquareStack,
    background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(37,99,235,0.1))',
    border: '1px solid rgba(59,130,246,0.3)',
  },
  reviewed: {
    label: 'You Reviewed',
    icon: BadgeCheck,
    background: 'linear-gradient(135deg, rgba(34,197,94,0.2), rgba(22,163,74,0.1))',
    border: '1px solid rgba(34,197,94,0.3)',
  },
  unreviewed: {
    label: 'Not Reviewed',
    icon: Hourglass,
    background: 'linear-gradient(135deg, rgba(251,191,36,0.2), rgba(245,158,11,0.1))',
    border: '1px solid rgba(251,191,36,0.3)',
  },
  needsAttention: {
    label: 'Needs Attention',
    icon: ShieldAlert,
    background: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(220,38,38,0.1))',
    border: '1px solid rgba(239,68,68,0.3)',
  },
};

const STAR_COLOR = '#fbbf24';

function renderStarIcons(rating: number | null) {
  if (!rating) {
    return (
      <span style={{ fontSize: 12, color: '#94a3b8' }}>No ratings yet</span>
    );
  }

  const normalized = Math.max(0, Math.min(5, rating / 2));

  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {Array.from({ length: 5 }).map((_, index) => {
        const threshold = index + 1;
        if (normalized >= threshold) {
          return <StarIcon key={threshold} size={18} style={{ color: STAR_COLOR }} strokeWidth={2.1} />;
        }
        if (normalized + 0.5 >= threshold) {
          return <StarHalf key={threshold} size={18} style={{ color: STAR_COLOR }} strokeWidth={2.1} />;
        }
        return <StarOff key={threshold} size={18} style={{ color: '#475569' }} strokeWidth={2} />;
      })}
    </div>
  );
}

export default function MentorPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [allPRs, setAllPRs] = useState<EnrichedPR[]>([]);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncingPRs, setSyncingPRs] = useState(false);
  const [syncingPremium, setSyncingPremium] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddContributorForm, setShowAddContributorForm] = useState(false);
  const [newContributorUsername, setNewContributorUsername] = useState('');
  const [addingContributor, setAddingContributor] = useState(false);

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

      // Fetch ALL premium PRs (not just assigned ones)
      await fetchAllPremiumPRs();

      setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function fetchAllPremiumPRs() {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession();

    if (!session?.access_token) {
      setError('Session expired. Please sign in again.');
      return;
    }

    try {
      const response = await fetch('/api/mentor/all-premium-prs', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to fetch premium PRs');
        return;
      }

      const data = await response.json();
      setAllPRs(data.prs || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch premium PRs');
    }
  }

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
    await fetchAllPremiumPRs();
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
        `Synced premium PRs in ${(durationMs / 1000).toFixed(1)}s - processed ${stats?.processed ?? 0}, new PRs ${stats?.totalNewPRs ?? 0}.`,
      );
      await refreshAssignments();
    } catch (syncError: any) {
      setSyncMessage(syncError?.message || 'Unexpected error while syncing PRs.');
    } finally {
      setSyncingPRs(false);
    }
  }

  async function handleSyncPremiumStatus() {
    setSyncMessage(null);
    setSyncingPremium(true);

    const {
      data: { session },
    } = await supabaseClient.auth.getSession();

    if (!session?.access_token) {
      setSyncMessage('Session expired. Please sign in again.');
      setSyncingPremium(false);
      return;
    }

    try {
      const response = await fetch('/api/admin/sync-premium-status', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setSyncMessage(data.error || 'Failed to sync premium status');
        return;
      }

      setSyncMessage(data.message || 'Premium status synced successfully.');
      await refreshAssignments();
    } catch (error: any) {
      setSyncMessage(error.message || 'Error syncing premium status');
    } finally {
      setSyncingPremium(false);
    }
  }

  async function handleAddContributor() {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession();

    if (!session?.access_token) {
      setSyncMessage('Session expired. Please sign in again.');
      return;
    }

    if (!newContributorUsername.trim()) {
      setSyncMessage('Please enter a GitHub username');
      return;
    }

    try {
      setAddingContributor(true);
      setSyncMessage(null);
      const response = await fetch('/api/mentor/add-contributor', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ githubUsername: newContributorUsername.trim() }),
      });

      const result = await response.json();

      if (!response.ok) {
        setSyncMessage(result.error || 'Failed to add contributor');
        return;
      }

      setSyncMessage(
        `Added ${result.results.newPRs} PRs for ${result.results.username}. ${result.results.skippedPRs} already existed.`
      );
      setNewContributorUsername('');
      setShowAddContributorForm(false);
      await refreshAssignments();
    } catch (error: any) {
      setSyncMessage(error.message || 'Error adding contributor');
    } finally {
      setAddingContributor(false);
    }
  }

  async function handleSave(assignment: EnrichedPR) {
    const draft = getDraft(assignment.id);
    const n = Number(draft.rating);

    if (!Number.isFinite(n) || n < 1 || n > 10) {
      updateDraft(assignment.id, { error: 'Rating must be between 1 and 10.' });
      return;
    }

    updateDraft(assignment.id, { saving: true, error: null });

    const {
      data: { session },
    } = await supabaseClient.auth.getSession();

    if (!session?.access_token) {
      updateDraft(assignment.id, {
        saving: false,
        error: 'Session expired, please sign in again.',
      });
      router.replace('/auth/login');
      return;
    }

    try {
      const response = await fetch('/api/mentor/rate-pr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          assignmentId: assignment.id,
          rating: n,
          isSpam: draft.isSpam,
          comments: draft.comments || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        updateDraft(assignment.id, {
          saving: false,
          error: errorData.error || 'Failed to save review',
        });
        return;
      }

      updateDraft(assignment.id, { saving: false, error: null, rating: '', comments: '' });
      await refreshAssignments();
    } catch (error: any) {
      updateDraft(assignment.id, { saving: false, error: error.message });
    }
  }

  async function handleSignOut() {
    await supabaseClient.auth.signOut();
    router.replace('/auth/login');
  }

  // Filter and search logic
  const filteredPRs = useMemo(() => {
    let filtered = allPRs;

    // Apply filter
    switch (filter) {
      case 'reviewed':
        filtered = filtered.filter((pr) => pr.aggregate.hasUserReview);
        break;
      case 'unreviewed':
        filtered = filtered.filter((pr) => !pr.aggregate.hasUserReview);
        break;
      case 'high-rated':
        filtered = filtered.filter((pr) => pr.aggregate.avgRating && pr.aggregate.avgRating >= 7);
        break;
      case 'needs-attention':
        filtered = filtered.filter(
          (pr) =>
            pr.aggregate.spamCount > 0 ||
            (pr.aggregate.avgRating && pr.aggregate.avgRating < 5) ||
            pr.aggregate.totalReviews === 0
        );
        break;
    }

    // Apply search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (pr) =>
          pr.contributor_username.toLowerCase().includes(term) ||
          pr.repo_slug.toLowerCase().includes(term) ||
          pr.pr_title?.toLowerCase().includes(term) ||
          pr.pr_number.toString().includes(term)
      );
    }

    return filtered;
  }, [allPRs, filter, searchTerm]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: allPRs.length,
      reviewed: allPRs.filter((pr) => pr.aggregate.hasUserReview).length,
      unreviewed: allPRs.filter((pr) => !pr.aggregate.hasUserReview).length,
      needsAttention: allPRs.filter(
        (pr) =>
          pr.aggregate.spamCount > 0 ||
          (pr.aggregate.avgRating && pr.aggregate.avgRating < 5) ||
          pr.aggregate.totalReviews === 0
      ).length,
    };
  }, [allPRs]);

  const syncHasError = Boolean(syncMessage && /error|fail|denied|unauthorized/i.test(syncMessage));

  if (loading) {
    return (
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, color: '#94a3b8' }}>
          <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
          <p>Loading mentor panel...</p>
        </div>
      </main>
    );
  }

  if (!profile || error) {
    return (
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          padding: 32,
          backgroundColor: 'rgba(239,68,68,0.1)',
          borderRadius: 12,
          border: '1px solid rgba(239,68,68,0.2)',
          color: '#f87171'
        }}>
          <AlertCircle size={48} />
          <div style={{ fontSize: 18, fontWeight: 600 }}>Access Error</div>
          <p style={{ textAlign: 'center', maxWidth: 400 }}>{error || 'You are not allowed to view this page.'}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 8,
              padding: '8px 16px',
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 1400, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 700,
              marginBottom: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(59,130,246,0.15)',
                borderRadius: 10,
                padding: 8,
              }}
            >
              <GraduationCap size={24} color="#60a5fa" />
            </span>
            Mentor PR Review Panel
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#94a3b8' }}>
            Review every premium PR in one place. Your ratings power the shared contributor quality score.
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
                padding: '6px 12px',
                fontSize: 12,
                backgroundColor: syncingPRs ? '#374151' : '#10B981',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: syncingPRs ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {syncingPRs ? (
                <>
                  <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  Syncing...
                </>
              ) : (
                <>
                  <RefreshCw size={14} />
                  Sync PRs
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleSyncPremiumStatus}
              disabled={syncingPremium}
              style={{
                padding: '6px 12px',
                fontSize: 12,
                backgroundColor: syncingPremium ? '#374151' : '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: syncingPremium ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {syncingPremium ? (
                <>
                  <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  Updating...
                </>
              ) : (
                <>
                  <RefreshCw size={14} />
                  Update Premium
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowAddContributorForm((prev) => !prev)}
              style={{
                padding: '6px 12px',
                fontSize: 12,
                backgroundColor: showAddContributorForm ? '#7c3aed' : '#a855f7',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {showAddContributorForm ? 'Close' : 'Add Contributor'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              style={{
                padding: '6px 12px',
                fontSize: 12,
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Statistics Dashboard */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        {Object.entries(STATS_META).map(([key, meta]) => {
          const Icon = meta.icon;
          const value = stats[key as keyof typeof stats];
          return (
            <div
              key={key}
              style={{
                padding: '16px 20px',
                borderRadius: 12,
                background: meta.background,
                border: meta.border,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94a3b8', fontSize: 12, marginBottom: 6 }}>
                <Icon size={16} />
                <span>{meta.label}</span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
            </div>
          );
        })}
      </div>

      {syncMessage && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            borderRadius: 8,
            backgroundColor: syncHasError ? '#FEE2E2' : '#D1FAE5',
            color: syncHasError ? '#991B1B' : '#065F46',
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {syncHasError ? <AlertTriangle size={16} /> : <BadgeCheck size={16} />}
          <span>{syncMessage}</span>
        </div>
      )}

      {showAddContributorForm && (
        <div style={{
          marginBottom: 24,
          padding: '1.5rem',
          borderRadius: 12,
          border: '1px solid rgba(168,85,247,0.4)',
          background: 'linear-gradient(120deg, rgba(168,85,247,0.12), rgba(15,23,42,0.95))',
        }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ margin: 0, marginBottom: 6, fontSize: 16, fontWeight: 700, color: '#e9d5ff' }}>Add Contributor</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'rgba(226,232,240,0.8)' }}>
              Enter a GitHub username to fetch and add all their PRs.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
              <span style={{ color: 'rgba(226,232,240,0.95)', fontWeight: 600, fontSize: 13 }}>GitHub Username</span>
              <input
                type="text"
                value={newContributorUsername}
                onChange={(e) => setNewContributorUsername(e.target.value)}
                placeholder="e.g., AryanVBW"
                disabled={addingContributor}
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  border: '1px solid rgba(148,163,184,0.3)',
                  background: 'rgba(15,23,42,0.8)',
                  color: 'white',
                  fontSize: 14,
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
                padding: '10px 20px',
                borderRadius: 8,
                border: 'none',
                background: addingContributor || !newContributorUsername.trim()
                  ? '#7c3aed'
                  : '#a855f7',
                color: 'white',
                fontSize: 14,
                fontWeight: 600,
                cursor: addingContributor || !newContributorUsername.trim() ? 'not-allowed' : 'pointer',
                opacity: addingContributor || !newContributorUsername.trim() ? 0.6 : 1,
              }}
            >
              {addingContributor ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          {FILTER_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isActive = filter === option.key;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => setFilter(option.key)}
                style={{
                  padding: '8px 16px',
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  backgroundColor: isActive ? '#3b82f6' : 'rgba(51,65,85,0.5)',
                  color: 'white',
                  border: isActive ? '2px solid #60a5fa' : '1px solid rgba(148,163,184,0.3)',
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Icon size={14} />
                {option.label}
              </button>
            );
          })}
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: 14, transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by username, repo, PR title, or PR number"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px 12px 42px',
              fontSize: 14,
              border: '1px solid rgba(148,163,184,0.3)',
              borderRadius: 8,
              backgroundColor: 'rgba(15,23,42,0.5)',
              color: 'white',
            }}
          />
        </div>
      </div>

      {filteredPRs.length === 0 && (
        <div
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            fontSize: 14,
            color: '#94a3b8',
            border: '1px solid rgba(148,163,184,0.3)',
            borderRadius: 12,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Inbox size={32} />
          <span>
            {allPRs.length === 0
              ? 'No premium PRs yet. Click "Sync PRs" to fetch the latest submissions.'
              : 'No PRs match your current filter or search.'}
          </span>
        </div>
      )}

      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {filteredPRs.map((assignment) => {
          const draft = getDraft(assignment.id);
          const { aggregate, userReview } = assignment;

          return (
            <li
              key={assignment.id}
              style={{
                border: '1px solid rgba(148,163,184,0.4)',
                borderRadius: 12,
                padding: '1.25rem',
                background: aggregate.hasUserReview
                  ? 'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(15,23,42,0.95))'
                  : 'linear-gradient(135deg, rgba(51,65,85,0.3), rgba(15,23,42,0.95))',
                borderLeft: aggregate.spamCount > 0 ? '4px solid #ef4444' : aggregate.hasUserReview ? '4px solid #22c55e' : undefined,
              }}
            >
              {/* PR Header */}
              <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
                    <a
                      href={`/contributors/${assignment.contributor_username}`}
                      style={{ color: '#60a5fa', textDecoration: 'none' }}
                    >
                      @{assignment.contributor_username}
                    </a>
                    {' | '}
                    <span style={{ color: '#94a3b8' }}>{assignment.repo_slug}</span>
                  </div>
                  <div style={{ fontSize: 14, marginBottom: 4 }}>
                    PR #{assignment.pr_number}
                    {assignment.pr_title && <span> - {assignment.pr_title}</span>}
                  </div>
                  {assignment.pr_url && (
                    <div style={{ fontSize: 12 }}>
                      <a
                        href={assignment.pr_url}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <Github size={14} />
                        View PR
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                  )}
                </div>

                {/* Aggregate Ratings Display */}
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: 10,
                    background: 'rgba(15,23,42,0.8)',
                    border: '1px solid rgba(148,163,184,0.3)',
                    minWidth: 220,
                  }}
                >
                  <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Combined Rating
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: aggregate.avgRating ? (aggregate.avgRating >= 7 ? '#22c55e' : aggregate.avgRating >= 5 ? '#f59e0b' : '#ef4444') : '#94a3b8' }}>
                    {aggregate.avgRating ? `${aggregate.avgRating.toFixed(1)}/10` : 'Pending'}
                  </div>
                  <div style={{ marginTop: 6 }}>{renderStarIcons(aggregate.avgRating)}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <span>
                      {aggregate.totalReviews} review{aggregate.totalReviews !== 1 ? 's' : ''}
                    </span>
                    {aggregate.spamCount > 0 && (
                      <span style={{ color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <FlagTriangleRight size={12} />
                        {aggregate.spamCount} spam flag{aggregate.spamCount !== 1 ? 's' : ''}
                      </span>
                    )}
                    {aggregate.totalReviews === 0 && <span>Awaiting first review</span>}
                  </div>
                </div>
              </div>

              {/* User's Review (if exists) */}
              {userReview && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: 'rgba(34,197,94,0.15)',
                    border: '1px solid rgba(34,197,94,0.3)',
                    marginBottom: 12,
                    fontSize: 13,
                  }}
                >
                  <div style={{ fontWeight: 600, marginBottom: 4, color: '#22c55e', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <BadgeCheck size={16} />
                    Your Review
                  </div>
                  <div>
                    Rating: <strong>{userReview.rating}/10</strong>
                    {userReview.is_spam && (
                      <span style={{ color: '#ef4444', marginLeft: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <ShieldAlert size={12} /> marked spam
                      </span>
                    )}
                  </div>
                  {userReview.comments && <div style={{ marginTop: 4 }}>Notes: {userReview.comments}</div>}
                </div>
              )}

              {/* Review Form */}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleSave(assignment);
                }}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                  alignItems: 'center',
                  fontSize: 13,
                  padding: '12px',
                  background: 'rgba(51,65,85,0.3)',
                  borderRadius: 8,
                }}
              >
                <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span style={{ fontWeight: 600 }}>Rating (1-10):</span>
                  <div style={{ display: 'flex', gap: 4, fontSize: 24 }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
                      const rating = Number(draft.rating) || 0;
                      const isFilled = star <= rating;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => updateDraft(assignment.id, { rating: String(star) })}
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
                  {draft.rating && (
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>
                      Selected: {draft.rating}/10
                    </span>
                  )}
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={draft.isSpam}
                    onChange={(event) => updateDraft(assignment.id, { isSpam: event.target.checked })}
                    style={{ width: 16, height: 16 }}
                  />
                  <span
                    style={{
                      fontWeight: 600,
                      color: draft.isSpam ? '#ef4444' : 'inherit',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <ShieldAlert size={14} />
                    Mark as Spam
                  </span>
                </label>
                <label style={{ flex: 1, minWidth: 200 }}>
                  <span style={{ fontWeight: 600, marginRight: 6 }}>Comments:</span>
                  <input
                    type="text"
                    value={draft.comments}
                    onChange={(event) => updateDraft(assignment.id, { comments: event.target.value })}
                    placeholder="Optional feedback or notes"
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      fontSize: 13,
                      borderRadius: 6,
                      border: '1px solid rgba(148,163,184,0.3)',
                      backgroundColor: 'rgba(15,23,42,0.8)',
                      color: 'white',
                      marginTop: 4,
                    }}
                  />
                </label>
                <button
                  type="submit"
                  disabled={draft.saving}
                  style={{
                    padding: '8px 16px',
                    fontSize: 13,
                    fontWeight: 600,
                    backgroundColor: draft.saving ? '#6b7280' : '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: 6,
                    cursor: draft.saving ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  {draft.saving ? (
                    <>
                      <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                      Saving...
                    </>
                  ) : (
                    <>{userReview ? 'Update Review' : 'Submit Review'}</>
                  )}
                </button>
                {draft.error && (
                  <span style={{ fontSize: 12, color: '#ef4444', width: '100%' }}>{draft.error}</span>
                )}
              </form>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
