import Link from 'next/link';
import PixelBlast from '@/components/PixelBlast';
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

function formatNumber(value: number | null | undefined) {
  if (value == null) return '0';
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return value.toString();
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

export default async function ContributorDetailPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const row = await fetchContributorPRAggregate(username);

  if (!row) {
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
            maxWidth: 1000,
            margin: '0 auto',
            padding: '3rem 1.5rem',
            minHeight: '100vh',
            position: 'relative',
            zIndex: 1,
            color: 'rgba(255, 255, 255, 0.95)',
          }}
        >
          <div
            style={{
              maxWidth: 640,
              margin: '0 auto',
              padding: '2.5rem 2rem',
              borderRadius: 24,
              background:
                'radial-gradient(circle at top, rgba(15,23,42,0.96), rgba(15,23,42,0.98))',
              border: '1px solid rgba(148,163,184,0.5)',
              boxShadow: '0 24px 60px rgba(15,23,42,0.9)',
            }}
          >
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                marginBottom: 12,
                backgroundImage:
                  'linear-gradient(135deg, #F97316 0%, #FACC15 50%, #F97316 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Contributor not found
            </h1>
            <p style={{ marginTop: 8, marginBottom: 20, fontSize: 14, color: 'rgba(226,232,240,0.85)' }}>
              We could not find any data for <strong>{username}</strong>.
            </p>
            <p style={{ marginTop: 4 }}>
              <Link
                href="/pr-contributors"
                style={{
                  color: '#38BDF8',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                ← Back to PR contributors
              </Link>
            </p>
          </div>
        </main>
      </>
    );
  }

  const { total_prs, merged_prs, open_prs, closed_prs, pr_list, status_colors } = row;
  const colors = status_colors || { open: '#00C853', closed: '#D50000', merged: '#6A1B9A' };
  const uniqueRepositories = new Set((pr_list || []).map((pr) => pr.repository?.full_name).filter(Boolean)).size;
  const lastActivity = pr_list?.[0]?.updated_at || pr_list?.[0]?.created_at;
  const mergedRatio = total_prs ? Math.round((merged_prs / total_prs) * 100) : 0;
  const statHighlights = [
    {
      label: 'Repositories',
      value: uniqueRepositories || 0,
      meta: 'Touched in total',
      accent: 'linear-gradient(135deg, rgba(59,130,246,0.35), rgba(14,165,233,0.25))',
    },
    {
      label: 'Merged success rate',
      value: `${mergedRatio}%`,
      meta: `${formatNumber(merged_prs)} of ${formatNumber(total_prs || 0)} PRs`,
      accent: 'linear-gradient(135deg, rgba(192,132,252,0.35), rgba(147,51,234,0.25))',
    },
    {
      label: 'Last activity',
      value: formatDate(lastActivity),
      meta: 'Latest PR update',
      accent: 'linear-gradient(135deg, rgba(34,197,94,0.32), rgba(16,185,129,0.22))',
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
        <header style={{ marginBottom: '2.75rem' }}>
          <p style={{ marginBottom: 16 }}>
            <Link
              href="/pr-contributors"
              style={{
                color: 'rgba(226,232,240,0.75)',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 500,
                letterSpacing: 0.5,
              }}
            >
              ← Back to PR contributors
            </Link>
          </p>
          <div
            style={{
              padding: '1.75rem',
              borderRadius: 28,
              border: '1px solid rgba(255,255,255,0.08)',
              background:
                'linear-gradient(135deg, rgba(255,107,53,0.25), rgba(15,23,42,0.85)), radial-gradient(circle at 10% 10%, rgba(249,115,22,0.25), transparent 45%)',
              boxShadow: '0 35px 80px rgba(0,0,0,0.45)',
              display: 'flex',
              gap: 24,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 110,
                height: 110,
                borderRadius: '26% 74% 32% 68% / 41% 32% 68% 59%',
                overflow: 'hidden',
                border: '3px solid rgba(255,255,255,0.35)',
                boxShadow: '0 20px 40px rgba(249,115,22,0.45)',
              }}
            >
              <img
                src={`https://github.com/${encodeURIComponent(username)}.png`}
                alt={username}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 240 }}>
              <p style={{ margin: 0, textTransform: 'uppercase', fontSize: 12, letterSpacing: 1.2, color: 'rgba(255,255,255,0.7)' }}>
                Contributor profile
              </p>
              <h1
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  margin: '8px 0 4px',
                  backgroundImage:
                    'linear-gradient(120deg, #FFE259 0%, #FFA751 45%, #FF6B35 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                @{username}
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>
                Fueling the open-source revolution every PR merged, closed, or in progress drives our journey forward
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 160 }}>
              <a
                href={`https://github.com/${encodeURIComponent(username)}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '0.85rem 1.5rem',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #38BDF8, #2563EB)',
                  color: '#F8FAFC',
                  fontWeight: 600,
                  textDecoration: 'none',
                  boxShadow: '0 12px 30px rgba(37,99,235,0.35)',
                }}
              >
                View on GitHub →
              </a>
              <div
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: 18,
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(15,23,42,0.45)',
                  color: 'rgba(255,255,255,0.8)',
                  fontSize: 13,
                }}
              >
                Last update: <strong>{formatDate(lastActivity)}</strong>
              </div>
            </div>
          </div>
        </header>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 18,
            marginBottom: 32,
          }}
        >
          {[{
            label: 'Total PRs',
            value: formatNumber(total_prs),
            accent: 'linear-gradient(135deg, rgba(248,113,113,0.24), rgba(248,113,113,0.08))',
          },
          {
            label: 'Merged',
            value: formatNumber(merged_prs),
            accent: 'linear-gradient(135deg, rgba(129,140,248,0.24), rgba(129,140,248,0.08))',
          },
          {
            label: 'Open',
            value: formatNumber(open_prs),
            accent: 'linear-gradient(135deg, rgba(45,212,191,0.24), rgba(45,212,191,0.08))',
          },
          {
            label: 'Closed',
            value: formatNumber(closed_prs),
            accent: 'linear-gradient(135deg, rgba(248,113,113,0.18), rgba(248,113,113,0.05))',
          }].map((card) => (
            <div
              key={card.label}
              style={{
                padding: '1.35rem',
                borderRadius: 20,
                border: '1px solid rgba(255,255,255,0.08)',
                background: card.accent,
                boxShadow: '0 18px 45px rgba(0,0,0,0.35)',
              }}
            >
              <p style={{ margin: 0, fontSize: 12, letterSpacing: 1, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' }}>
                {card.label}
              </p>
              <p style={{ margin: '8px 0 0', fontSize: 30, fontWeight: 800, color: '#F8FAFC' }}>
                {card.value}
              </p>
            </div>
          ))}
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 18,
            marginBottom: 36,
          }}
        >
          {statHighlights.map((highlight) => (
            <div
              key={highlight.label}
              style={{
                padding: '1.5rem',
                borderRadius: 22,
                border: '1px solid rgba(255,255,255,0.08)',
                background: highlight.accent,
                boxShadow: '0 20px 45px rgba(15,23,42,0.55)',
              }}
            >
              <p style={{ margin: 0, fontSize: 12, letterSpacing: 1, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' }}>
                {highlight.label}
              </p>
              <p style={{ margin: '10px 0 4px', fontSize: 26, fontWeight: 800, color: '#F8FAFC' }}>
                {highlight.value}
              </p>
              <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>{highlight.meta}</p>
            </div>
          ))}
        </section>

        <div
          style={{
            overflowX: 'auto',
            borderRadius: 18,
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
                    borderBottom: '1px solid rgba(148,163,184,0.5)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Repository
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.5)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  PR
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.5)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.5)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Created
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.5)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Updated
                </th>
                <th
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(148,163,184,0.5)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: 0.06,
                    color: 'rgba(226,232,240,0.9)',
                  }}
                >
                  Merged/Closed
                </th>
              </tr>
            </thead>
            <tbody>
              {(pr_list || []).map((pr) => (
                <tr
                  key={pr.url}
                  style={{
                    background:
                      pr.status === 'merged'
                        ? 'linear-gradient(90deg, rgba(22,163,74,0.15), rgba(34,197,94,0.08))'
                        : pr.status === 'open'
                        ? 'linear-gradient(90deg, rgba(37,99,235,0.18), rgba(59,130,246,0.08))'
                        : 'linear-gradient(90deg, rgba(239,68,68,0.18), rgba(248,113,113,0.08))',
                    borderBottom: '1px solid rgba(30,64,118,0.45)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  }}
                >
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                    }}
                  >
                    {pr.repository?.full_name ? (
                      <a
                        href={
                          pr.repository.url ||
                          `https://github.com/${pr.repository.full_name}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          color: '#38BDF8',
                          textDecoration: 'none',
                          fontSize: 13,
                        }}
                      >
                        {pr.repository.full_name}
                      </a>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                    }}
                  >
                    <a
                      href={pr.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: 'rgba(248,250,252,0.98)',
                        textDecoration: 'none',
                        fontWeight: 600,
                      }}
                    >
                      #{pr.number} — {pr.title}
                    </a>
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                    }}
                  >
                    <StatusBadge pr={pr} fallback={colors} />
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      fontSize: 13,
                      color: 'rgba(226,232,240,0.88)',
                    }}
                  >
                    {formatDate(pr.created_at)}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      fontSize: 13,
                      color: 'rgba(226,232,240,0.88)',
                    }}
                  >
                    {formatDate(pr.updated_at)}
                  </td>
                  <td
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(30,64,118,0.6)',
                      fontSize: 13,
                      color: 'rgba(226,232,240,0.88)',
                    }}
                  >
                    {formatDate(pr.merged_at || pr.closed_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
