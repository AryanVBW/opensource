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
        <header style={{ marginBottom: '2.5rem' }}>
          <p style={{ marginBottom: 16 }}>
            <Link
              href="/pr-contributors"
              style={{
                color: 'rgba(226,232,240,0.85)',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              ← Back to PR contributors
            </Link>
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: 999,
                overflow: 'hidden',
                border: '3px solid #F97316',
                boxShadow: '0 16px 40px rgba(248, 113, 113, 0.45)',
              }}
            >
              {/* GitHub avatar derived from username */}
              <img
                src={`https://github.com/${encodeURIComponent(username)}.png`}
                alt={username}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  margin: 0,
                  marginBottom: 8,
                  backgroundImage:
                    'linear-gradient(135deg, #FF6B35 0%, #F97316 40%, #FACC15 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                @{username}
              </h1>
              <a
                href={`https://github.com/${encodeURIComponent(username)}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  color: '#38BDF8',
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: 'none',
                }}
              >
                View on GitHub →
              </a>
            </div>
          </div>
        </header>

        <section
          style={{
            display: 'flex',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 28,
          }}
        >
          <div
            style={{
              flex: '1 1 160px',
              padding: '12px 16px',
              borderRadius: 16,
              background:
                'linear-gradient(135deg, rgba(248,113,113,0.24), rgba(248,113,113,0.08))',
              border: '1px solid rgba(248,113,113,0.5)',
              boxShadow: '0 18px 45px rgba(248,113,113,0.45)',
            }}
          >
            <div style={{ fontSize: 12, color: 'rgba(254,242,242,0.9)', marginBottom: 4 }}>
              Total PRs
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: '#FEF3C7',
              }}
            >
              {formatNumber(total_prs)}
            </div>
          </div>
          <div
            style={{
              flex: '1 1 160px',
              padding: '12px 16px',
              borderRadius: 16,
              background:
                'linear-gradient(135deg, rgba(129,140,248,0.24), rgba(129,140,248,0.08))',
              border: '1px solid rgba(129,140,248,0.6)',
              boxShadow: '0 18px 45px rgba(129,140,248,0.45)',
            }}
          >
            <div style={{ fontSize: 12, color: 'rgba(239,246,255,0.92)', marginBottom: 4 }}>
              Merged
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: '#C4B5FD',
              }}
            >
              {formatNumber(merged_prs)}
            </div>
          </div>
          <div
            style={{
              flex: '1 1 160px',
              padding: '12px 16px',
              borderRadius: 16,
              background:
                'linear-gradient(135deg, rgba(45,212,191,0.24), rgba(45,212,191,0.08))',
              border: '1px solid rgba(45,212,191,0.6)',
              boxShadow: '0 18px 45px rgba(45,212,191,0.45)',
            }}
          >
            <div style={{ fontSize: 12, color: 'rgba(209,250,229,0.95)', marginBottom: 4 }}>
              Open
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: '#6EE7B7',
              }}
            >
              {formatNumber(open_prs)}
            </div>
          </div>
          <div
            style={{
              flex: '1 1 160px',
              padding: '12px 16px',
              borderRadius: 16,
              background:
                'linear-gradient(135deg, rgba(248,113,113,0.24), rgba(248,113,113,0.08))',
              border: '1px solid rgba(248,113,113,0.6)',
              boxShadow: '0 18px 45px rgba(248,113,113,0.45)',
            }}
          >
            <div style={{ fontSize: 12, color: 'rgba(254,226,226,0.95)', marginBottom: 4 }}>
              Closed
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: '#FCA5A5',
              }}
            >
              {formatNumber(closed_prs)}
            </div>
          </div>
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
                        ? 'rgba(22,163,74,0.14)'
                        : pr.status === 'open'
                        ? 'rgba(37,99,235,0.12)'
                        : 'rgba(148,27,40,0.16)',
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
