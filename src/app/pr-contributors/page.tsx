import Link from 'next/link';

interface ContributorPRRow {
  username: string;
  total_prs: number;
  open_prs: number;
  closed_prs: number;
  merged_prs: number;
}

async function fetchContributorsFromSupabase(): Promise<ContributorPRRow[]> {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase credentials not configured');
  }

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/contributor_prs?select=username,total_prs,open_prs,closed_prs,merged_prs&order=merged_prs.desc,total_prs.desc`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      next: { revalidate: 300 },
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch contributor_prs: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export default async function PRContributorsPage() {
  const contributors = await fetchContributorsFromSupabase();

  // Ensure strict ranking by merged PRs desc (tie-breaker: total PRs desc)
  const ranked = [...contributors]
    .sort((a, b) => {
      if (b.merged_prs !== a.merged_prs) return b.merged_prs - a.merged_prs;
      return b.total_prs - a.total_prs;
    })
    .map((c, idx) => ({ ...c, _rank: idx + 1 } as ContributorPRRow & { _rank: number }));

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16 }}>
        Contributors ranked by Merged PRs
      </h1>

      <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: 8 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              <th style={{ textAlign: 'right', padding: '12px 16px', borderBottom: '1px solid #e5e7eb', width: 80 }}>Rank</th>
              <th style={{ textAlign: 'left', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Username</th>
              <th style={{ textAlign: 'right', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Total</th>
              <th style={{ textAlign: 'right', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Merged</th>
              <th style={{ textAlign: 'right', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Open</th>
              <th style={{ textAlign: 'right', padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>Closed</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((c) => (
              <tr key={c.username}>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontWeight: 700 }}>{(c as any)._rank}</td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb' }}>
                  <Link href={`/pr-contributors/${encodeURIComponent(c.username)}`} style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>
                    {c.username}
                  </Link>
                </td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{c.total_prs}</td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', color: '#6A1B9A', fontVariantNumeric: 'tabular-nums' }}>{c.merged_prs}</td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', color: '#00C853', fontVariantNumeric: 'tabular-nums' }}>{c.open_prs}</td>
                <td style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', textAlign: 'right', color: '#D50000', fontVariantNumeric: 'tabular-nums' }}>{c.closed_prs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
