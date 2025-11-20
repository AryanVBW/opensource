'use client';

import { useState, useEffect, type CSSProperties } from 'react';
import Link from 'next/link';
import PixelBlast from '@/components/PixelBlast';
import { MultiStepLoader } from '@/components/ui/multi-step-loader';

const medalPalette: Record<number, { accent: string; glow: string; label: string }> = {
  1: { accent: '#FACC15', glow: 'rgba(250, 204, 21, 0.25)', label: '🥇' },
  2: { accent: '#C7D2FE', glow: 'rgba(199, 210, 254, 0.25)', label: '🥈' },
  3: { accent: '#FDBA74', glow: 'rgba(253, 186, 116, 0.25)', label: '🥉' },
};

const sitePalette = {
  primary: '#FF6B35',
  primaryGlow: 'rgba(255, 107, 53, 0.28)',
  secondary: '#004E89',
  secondaryGlow: 'rgba(0, 78, 137, 0.28)',
  accent: '#F77F00',
  midnight: 'rgba(4, 10, 20, 0.94)',
};

const prLeaderboardLoadingStates = [
  { text: 'Syncing contributor statistics...' },
  { text: 'Ranking merged pull requests...' },
  { text: 'Polishing leaderboard medals...' },
  { text: 'Preparing profile deep-dives...' },
];

const formatNumber = (value: number) => value.toLocaleString('en-US');

interface ContributorPRRow {
  username: string;
  total_prs: number;
  open_prs: number;
  closed_prs: number;
  merged_prs: number;
}

async function fetchContributorsFromSupabase(): Promise<ContributorPRRow[]> {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch contributor_prs: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export default function PRContributorsPage() {
  const [contributors, setContributors] = useState<ContributorPRRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchContributorsFromSupabase();
        setContributors(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load contributors');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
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
        <MultiStepLoader loadingStates={prLeaderboardLoadingStates} loading />
      </>
    );
  }

  if (error) {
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
        <main style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 1.5rem', minHeight: '100vh', position: 'relative', zIndex: 1, color: 'rgba(255, 255, 255, 0.95)', textAlign: 'center' }}>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: '#EF4444' }}>Error</h1>
          <p>{error}</p>
        </main>
      </>
    );
  }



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
      gradient: 'linear-gradient(135deg, #E8E8E8 0%, #C0C0C0 45%, #A8A8A8 100%)',
      shadow: '0 25px 60px rgba(192,192,192,0.35)',
      borderGradient: 'linear-gradient(45deg, rgba(192,192,192,0.9), rgba(255,255,255,0.4), rgba(168,168,168,0.9))',
      highlight: 'rgba(255,255,255,0.22)',
    },
    {
      label: 'Merged Pull Requests',
      value: totalMergedPRs,
      gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 55%, #FF8C00 100%)',
      shadow: '0 30px 70px rgba(255,215,0,0.45)',
      borderGradient: 'linear-gradient(45deg, rgba(255,215,0,0.95), rgba(255,165,0,0.8), rgba(255,215,0,0.95))',
      highlight: 'rgba(255,255,255,0.35)',
    },
    {
      label: 'Total Pull Requests',
      value: totalPRs,
      gradient: 'linear-gradient(135deg, #E8A87C 0%, #CD7F32 55%, #B8732D 100%)',
      shadow: '0 25px 65px rgba(205,127,50,0.4)',
      borderGradient: 'linear-gradient(45deg, rgba(205,127,50,0.95), rgba(232,168,124,0.8), rgba(205,127,50,0.95))',
      highlight: 'rgba(255,239,224,0.25)',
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
            marginBottom: '3rem',
            textAlign: 'center',
          }}
        >
          <style>{`
            @keyframes gradientShift {
              0%, 100% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
            }
            @keyframes cardHover {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-4px); }
            }
            @keyframes shimmer {
              0% { background-position: -200% center; }
              100% { background-position: 200% center; }
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
          <h1
            style={{
              fontSize: 48,
              fontWeight: 900,
              marginBottom: 16,
              backgroundImage:
                'linear-gradient(135deg, #FF6B35 0%, #F97316 50%, #FFA500 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundSize: '200% 200%',
              animation: 'gradientShift 4s ease infinite',
              letterSpacing: '-0.02em',
            }}
          >
            🏆 PR Contributors Leaderboard
          </h1>
          <p
            style={{
              margin: '0 auto',
              fontSize: 16,
              maxWidth: 600,
              lineHeight: 1.6,
              color: 'rgba(226, 232, 240, 0.9)',
              fontWeight: 500,
            }}
          >
            Ranked by merged pull requests. Showcasing the most active contributors
            across all repositories.
          </p>
          <style>{`
            @keyframes gradientShift {
              0%, 100% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
            }
            @keyframes cardHover {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-4px); }
            }
            @keyframes shimmer {
              0% { background-position: -200% center; }
              100% { background-position: 200% center; }
            }
            @keyframes summaryBorderGlow {
              0% { opacity: 0.25; }
              50% { opacity: 0.65; }
              100% { opacity: 0.25; }
            }
            .summary-metric-card {
              position: relative;
              overflow: hidden;
              border-radius: 20px;
              border: none;
              box-shadow: var(--summary-card-shadow, 0 25px 50px rgba(15,23,42,0.75));
              transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .summary-metric-card::before {
              content: '';
              position: absolute;
              inset: -3px;
              border-radius: 22px;
              padding: 3px;
              background: var(--summary-border-gradient, rgba(255,255,255,0.2));
              -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
              -webkit-mask-composite: xor;
              mask-composite: exclude;
              animation: summaryBorderGlow 4s ease-in-out infinite;
            }
            .summary-metric-card::after {
              content: '';
              position: absolute;
              inset: 0;
              background: linear-gradient(120deg, transparent, var(--summary-highlight, rgba(255,255,255,0.2)), transparent);
              opacity: 0.4;
              pointer-events: none;
            }
            .summary-metric-card:hover {
              transform: translateY(-14px) scale(1.03);
              box-shadow: 0 40px 90px rgba(0,0,0,0.55), 0 0 50px var(--summary-highlight, rgba(255,255,255,0.3));
            }
          `}</style>
          <section
            style={{
              marginTop: '2.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {summaryMetrics.map((metric) => (
              <article
                key={metric.label}
                className="summary-metric-card"
                style={{
                  padding: '2rem 1.5rem',
                  borderRadius: 20,
                  background: metric.gradient,
                  backdropFilter: 'blur(16px)',
                  color: 'white',
                  cursor: 'pointer',
                  ['--summary-border-gradient' as string]: metric.borderGradient,
                  ['--summary-highlight' as string]: metric.highlight,
                  ['--summary-card-shadow' as string]: metric.shadow,
                } as CSSProperties}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(120deg, rgba(255,255,255,0.22), transparent, rgba(255,255,255,0.08))',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 3s infinite',
                    pointerEvents: 'none',
                  }}
                />
                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    letterSpacing: 1.2,
                    textTransform: 'uppercase',
                    opacity: 0.95,
                    fontWeight: 700,
                  }}
                >
                  {metric.label}
                </p>
                <p
                  style={{
                    marginTop: 14,
                    marginBottom: 0,
                    fontSize: 36,
                    fontWeight: 900,
                    textShadow: '0 2px 10px rgba(0,0,0,0.3)',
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
            borderRadius: 22,
            background: 'linear-gradient(145deg, rgba(4,10,20,0.96), rgba(9,22,38,0.98))',
            border: '1px solid rgba(255,107,53,0.22)',
            boxShadow: '0 35px 90px rgba(0,0,0,0.65)',
            backdropFilter: 'blur(28px)',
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
                    'linear-gradient(90deg, rgba(255,107,53,0.95), rgba(255,142,90,0.9), rgba(255,186,140,0.85))',
                }}
              >
                {['Rank', 'Username', 'Total', 'Merged', 'Open', 'Closed', 'Profile'].map((heading, index) => (
                  <th
                    key={heading}
                    style={{
                      textAlign: index <= 1 ? 'left' : 'right',
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(255,255,255,0.15)',
                      width: heading === 'Rank' ? 80 : undefined,
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.06,
                      color: 'rgba(255,247,239,0.95)',
                    }}
                  >
                    {heading}
                  </th>
                ))}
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
                          ? 'rgba(5,13,27,0.92)'
                          : 'rgba(7,18,36,0.96)',
                      borderBottom: '1px solid rgba(255,107,53,0.08)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: medal ? `0 8px 24px ${medal.glow}` : 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.01) translateY(-2px)';
                      e.currentTarget.style.background = 'rgba(255,107,53,0.08)';
                      e.currentTarget.style.boxShadow = medal
                        ? `0 16px 36px ${medal.glow}, 0 0 25px ${sitePalette.primaryGlow}`
                        : `0 12px 32px ${sitePalette.primaryGlow}`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1) translateY(0)';
                      e.currentTarget.style.background = rank % 2 === 0
                        ? 'rgba(5,13,27,0.92)'
                        : 'rgba(7,18,36,0.96)';
                      e.currentTarget.style.boxShadow = medal ? `0 8px 24px ${medal.glow}` : 'none';
                    }}
                  >
                    <td
                      style={{
                        padding: '14px 16px',
                        borderBottom: '1px solid rgba(255,107,53,0.08)',
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                        color: medal ? medal.accent : '#FBBF24',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <span style={{
                        fontSize: medal ? 28 : 20,
                        filter: medal ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' : 'none',
                        transition: 'all 0.3s ease',
                      }}>{medal?.label ?? '🎯'}</span>
                      <span style={{
                        fontSize: medal ? 18 : 16,
                        fontWeight: medal ? 800 : 700,
                      }}>#{rank}</span>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255,107,53,0.08)',
                      }}
                    >
                      <Link
                        href={`/pr-contributors/${encodeURIComponent(c.username)}`}
                        style={{
                          color: '#FFD1B3',
                          textDecoration: 'none',
                          fontWeight: 600,
                          fontSize: 15,
                          transition: 'all 0.3s ease',
                          display: 'inline-block',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#FFE6DA';
                          e.currentTarget.style.textDecoration = 'underline';
                          e.currentTarget.style.transform = 'translateX(4px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = '#FFD1B3';
                          e.currentTarget.style.textDecoration = 'none';
                          e.currentTarget.style.transform = 'translateX(0)';
                        }}
                      >
                        {c.username}
                      </Link>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255,107,53,0.08)',
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                        color: 'rgba(255,255,255,0.9)',
                        fontWeight: 600,
                      }}
                    >
                      {formatNumber(c.total_prs)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255,107,53,0.08)',
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                        color: '#FFD4A3',
                        fontWeight: 700,
                        fontSize: 15,
                      }}
                    >
                      {formatNumber(c.merged_prs)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255,107,53,0.08)',
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                        color: '#8EC5FF',
                        fontWeight: 600,
                      }}
                    >
                      {formatNumber(c.open_prs)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255,107,53,0.08)',
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums',
                        color: '#FFAB9F',
                        fontWeight: 600,
                      }}
                    >
                      {formatNumber(c.closed_prs)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255,107,53,0.08)',
                        textAlign: 'right',
                      }}
                    >
                      <Link
                        href={`/pr-contributors/${encodeURIComponent(c.username)}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '8px 16px',
                          borderRadius: 999,
                          background:
                            'linear-gradient(135deg, rgba(255,139,92,0.95), rgba(255,107,53,0.9))',
                          border: '1px solid rgba(255,166,124,0.6)',
                          color: '#2B0F02',
                          fontWeight: 700,
                          fontSize: 13,
                          textDecoration: 'none',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255,165,117,1), rgba(255,107,53,1))';
                          e.currentTarget.style.border = '1px solid rgba(255,197,164,0.9)';
                          e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                          e.currentTarget.style.boxShadow = '0 10px 24px rgba(255,107,53,0.45)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255,139,92,0.95), rgba(255,107,53,0.9))';
                          e.currentTarget.style.border = '1px solid rgba(255,166,124,0.6)';
                          e.currentTarget.style.transform = 'translateY(0) scale(1)';
                          e.currentTarget.style.boxShadow = 'none';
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
