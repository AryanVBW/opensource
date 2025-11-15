import Link from 'next/link';
import PixelBlast from '@/components/PixelBlast';

const medalPalette: Record<number, { accent: string; glow: string; label: string }> = {
  1: { accent: '#FACC15', glow: 'rgba(250, 204, 21, 0.25)', label: '🥇' },
  2: { accent: '#C7D2FE', glow: 'rgba(199, 210, 254, 0.25)', label: '🥈' },
  3: { accent: '#FDBA74', glow: 'rgba(253, 186, 116, 0.25)', label: '🥉' },
};

const formatNumber = (value: number) => value.toLocaleString('en-US');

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

  const totalMergedPRs = ranked.reduce((sum, contributor) => sum + (contributor.merged_prs ?? 0), 0);
  const totalPRs = ranked.reduce((sum, contributor) => sum + (contributor.total_prs ?? 0), 0);
  const summaryMetrics = [
    {
      label: 'Total Contributors',
      value: ranked.length,
      accent: 'linear-gradient(135deg, #38BDF8, #2563EB)',
    },
    {
      label: 'Merged Pull Requests',
      value: totalMergedPRs,
      accent: 'linear-gradient(135deg, #C084FC, #9333EA)',
    },
    {
      label: 'Total Pull Requests',
      value: totalPRs,
      accent: 'linear-gradient(135deg, #34D399, #059669)',
    },
    {
      label: 'Avg PRs / Contributor',
      value: ranked.length ? Math.round(totalPRs / ranked.length) : 0,
      accent: 'linear-gradient(135deg, #FB923C, #F97316)',
    },
  ];

  return (
    <>
      <PixelBlast
        color="#FF6B35"
        pixelSize={4}
        patternDensity={0.8}
        rippleSpeed={0.5}
        edgeFade={0.3}
        enableRipples={true}
        rippleIntensityScale={2.0}
        rippleThickness={0.15}
      />
      <main
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '3rem 1.5rem',
          minHeight: '100vh',
          position: 'relative',
          zIndex: 1,
          color: 'rgba(255, 255, 255, 0.95)',
        }}
      >
        <header
          style={{
            marginBottom: '2.5rem',
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              fontSize: 32,
              fontWeight: 800,
              marginBottom: 12,
              backgroundImage:
                'linear-gradient(135deg, #FF6B35 0%, #F97316 50%, #FFA500 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            PR Contributors Leaderboard
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              color: 'rgba(226, 232, 240, 0.8)',
            }}
          >
            Ranked by merged pull requests, with total activity shown for each contributor.
          </p>
          <section
            style={{
              marginTop: '2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {summaryMetrics.map((metric) => (
              <article
                key={metric.label}
                style={{
                  padding: '1.75rem',
                  borderRadius: 18,
                  border: '1px solid rgba(148,163,184,0.3)',
                  backgroundImage: metric.accent,
                  boxShadow: '0 20px 40px rgba(15,23,42,0.65)',
                  backdropFilter: 'blur(14px)',
                  color: 'white',
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontSize: 13,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    opacity: 0.85,
                  }}
                >
                  {metric.label}
                </p>
                <p
                  style={{
                    marginTop: 12,
                    marginBottom: 0,
                    fontSize: 32,
                    fontWeight: 800,
                  }}
                >
                  {formatNumber(metric.value)}
                </p>
              </article>
            ))}
          </section>
        </header>

        <div
          style={{
            overflowX: 'auto',
            borderRadius: 16,
            background:
              'radial-gradient(circle at top, rgba(15,23,42,0.9), rgba(15,23,42,0.98))',
            border: '1px solid rgba(148,163,184,0.35)',
            boxShadow: '0 24px 60px rgba(15,23,42,0.9)',
            backdropFilter: 'blur(20px)',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              color: 'inherit',
            }}
          >
            <thead>
              <tr
                style={{
                  background:
                    'linear-gradient(90deg, rgba(15,23,42,0.9), rgba(30,64,175,0.8))',
                }}
              >
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.4)',
                    width: 80,
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Rank
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.4)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Username
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.4)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Total
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.4)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Merged
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.4)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Open
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.4)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Closed
                </th>
                <th
                  style={{
                    textAlign: 'right',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.4)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Profile
                </th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((c) => {
                const rank = (c as any)._rank;
                const medal = medalPalette[rank];
                return (
                  <tr
                    key={c.username}
                    style={{
                      background:
                        rank % 2 === 0
                          ? 'rgba(15,23,42,0.92)'
                          : 'rgba(15,23,42,0.98)',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                      boxShadow: medal ? `0 8px 24px ${medal.glow}` : undefined,
                    }}
                  >
                    <td
                      style={{
                        padding: '14px 16px',
                        borderBottom: '1px solid rgba(30,64,118,0.6)',
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                        color: medal ? medal.accent : '#FBBF24',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <span style={{ fontSize: 20 }}>{medal?.label ?? '—'}</span>
                      <span>#{rank}</span>
                    </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                    }}
                  >
                    <Link
                      href={`/pr-contributors/${encodeURIComponent(c.username)}`}
                      style={{
                        color: '#38BDF8',
                        textDecoration: 'none',
                        fontWeight: 600,
                      }}
                    >
                      {c.username}
                    </Link>
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: 'rgba(226,232,240,0.9)',
                    }}
                  >
                    {formatNumber(c.total_prs)}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: '#C4B5FD',
                    }}
                  >
                    {formatNumber(c.merged_prs)}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: '#6EE7B7',
                    }}
                  >
                    {formatNumber(c.open_prs)}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: '#FCA5A5',
                    }}
                  >
                    {formatNumber(c.closed_prs)}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      textAlign: 'right',
                    }}
                  >
                    <Link
                      href={`/pr-contributors/${encodeURIComponent(c.username)}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 14px',
                        borderRadius: 999,
                        background:
                          'linear-gradient(135deg, rgba(56,189,248,0.25), rgba(14,165,233,0.35))',
                        border: '1px solid rgba(56,189,248,0.4)',
                        color: '#E0F2FE',
                        fontSize: 13,
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      View profile →
                    </Link>
                  </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
