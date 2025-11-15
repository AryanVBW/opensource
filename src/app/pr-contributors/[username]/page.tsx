import Link from 'next/link';
import { fetchContributorPRAggregate, type PullRequestItem } from '@/lib/supabase-contributor-prs';

function formatDate(input?: string | null) {
  if (!input) return '-';
  try {
    const d = new Date(input);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
  } catch {
    return '-';
  }
}

function StatusBadge({ pr, fallback }: { pr: PullRequestItem; fallback: Record<string, string> }) {
  const color = pr.status_color || fallback[pr.status] || '#6b7280';
  const bg = `${color}20`;
  return (
    <span style={{
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 700,
      color,
      backgroundColor: bg,
      border: `1px solid ${color}40`,
    }}>
      {pr.status.toUpperCase()}
    </span>
  );
}

export default async function ContributorDetailPage({ params }: { params: { username: string } }) {
  const { username } = params;
  const row = await fetchContributorPRAggregate(username);

  if (!row) {
    return (
      <main style={{ maxWidth: 1000, margin: '0 auto', padding: '2rem' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Contributor not found</h1>
        <p style={{ marginTop: 12 }}>
          We could not find any data for <strong>{username}</strong>.
        </p>
        <p style={{ marginTop: 16 }}>
          <Link href="/pr-contributors" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Back to Contributors</Link>
        </p>
      </main>
    );
  }

  const { total_prs, merged_prs, open_prs, closed_prs, pr_list, status_colors } = row;
  const colors = status_colors || { open: '#00C853', closed: '#D50000', merged: '#6A1B9A' };

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>{username}</h1>
        <a href={`https://github.com/${encodeURIComponent(username)}`} target="_blank" rel="noreferrer" style={{ color: '#374151', fontSize: 14 }}>
          View on GitHub →
        </a>
      </div>
      <p style={{ marginBottom: 20 }}>
        <Link href="/pr-contributors" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>← All contributors</Link>
      </p>

      <section style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={{ padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 10 }}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Total PRs</div>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{total_prs}</div>
        </div>
        <div style={{ padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 10 }}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Merged</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#6A1B9A' }}>{merged_prs}</div>
        </div>
        <div style={{ padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 10 }}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Open</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#00C853' }}>{open_prs}</div>
        </div>
        <div style={{ padding: '10px 14px', border: '1px solid #e5e7eb', borderRadius: 10 }}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Closed</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#D50000' }}>{closed_prs}</div>
        </div>
      </section>

      <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: 8 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              <th style={{ textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Repository</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>PR</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Status</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Created</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Updated</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Merged/Closed</th>
            </tr>
          </thead>
          <tbody>
            {(pr_list || []).map((pr) => (
              <tr key={pr.url}>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>
                  {pr.repository?.full_name ? (
                    <a href={pr.repository.url || `https://github.com/${pr.repository.full_name}`} target="_blank" rel="noreferrer" style={{ color: '#2563eb', textDecoration: 'none' }}>
                      {pr.repository.full_name}
                    </a>
                  ) : '-'}
                </td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>
                  <a href={pr.url} target="_blank" rel="noreferrer" style={{ color: '#111827', textDecoration: 'none', fontWeight: 600 }}>
                    #{pr.number} — {pr.title}
                  </a>
                </td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>
                  <StatusBadge pr={pr} fallback={colors} />
                </td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>{formatDate(pr.created_at)}</td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>{formatDate(pr.updated_at)}</td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>{formatDate(pr.merged_at || pr.closed_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
