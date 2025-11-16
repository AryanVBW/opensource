'use client';

import { useMemo, useState } from 'react';
import type { PullRequestItem } from '@/lib/supabase-contributor-prs';

type FilterKey = 'all' | 'merged' | 'open' | 'closed';

type StatusColorMap = Record<'merged' | 'open' | 'closed', string>;

const DEFAULT_COLORS: StatusColorMap = {
  merged: '#16a34a',
  open: '#2563eb',
  closed: '#dc2626',
};

const formatDate = (input?: string | null) => {
  if (!input) return '-';
  try {
    const date = new Date(input);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
  } catch {
    return '-';
  }
};

function StatusBadge({ color, label }: { color: string; label: string }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 8px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 700,
        color,
        backgroundColor: `${color}20`,
        border: `1px solid ${color}40`,
      }}
    >
      {label.toUpperCase()}
    </span>
  );
}

export function ContributorPRTable({
  prs,
  colors: incomingColors,
}: {
  prs: PullRequestItem[];
  colors: Partial<StatusColorMap>;
}) {
  const colors: StatusColorMap = {
    merged: incomingColors.merged || DEFAULT_COLORS.merged,
    open: incomingColors.open || DEFAULT_COLORS.open,
    closed: incomingColors.closed || DEFAULT_COLORS.closed,
  };

  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const { grouped, counts } = useMemo(() => {
    const groupedByStatus: Record<'merged' | 'open' | 'closed', PullRequestItem[]> = {
      merged: [],
      open: [],
      closed: [],
    };

    prs.forEach((pr) => {
      if (pr.status === 'merged' || pr.status === 'open' || pr.status === 'closed') {
        groupedByStatus[pr.status].push(pr);
      }
    });

    return {
      grouped: groupedByStatus,
      counts: {
        all: prs.length,
        merged: groupedByStatus.merged.length,
        open: groupedByStatus.open.length,
        closed: groupedByStatus.closed.length,
      },
    };
  }, [prs]);

  const filteredPRs = activeFilter === 'all' ? prs : grouped[activeFilter];

  const filterDefinitions: { key: FilterKey; label: string; color: string }[] = [
    { key: 'all', label: 'All', color: '#f97316' },
    { key: 'merged', label: 'Merged', color: colors.merged },
    { key: 'open', label: 'Open', color: colors.open },
    { key: 'closed', label: 'Closed', color: colors.closed },
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 18,
        }}
      >
        {filterDefinitions.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => setActiveFilter(filter.key)}
            style={{
              cursor: 'pointer',
              borderRadius: 999,
              padding: '0.45rem 1rem',
              border: `1px solid ${activeFilter === filter.key ? filter.color : 'rgba(148,163,184,0.5)'}`,
              background:
                activeFilter === filter.key
                  ? `${filter.color}22`
                  : 'linear-gradient(135deg, rgba(15,23,42,0.85), rgba(15,23,42,0.65))',
              color: activeFilter === filter.key ? '#fff' : 'rgba(226,232,240,0.85)',
              fontWeight: activeFilter === filter.key ? 700 : 500,
              fontSize: 13,
              letterSpacing: 0.5,
              textTransform: 'uppercase',
              transition: 'all 0.2s ease',
              boxShadow:
                activeFilter === filter.key
                  ? `0 10px 25px ${filter.color}55`
                  : '0 6px 18px rgba(15,23,42,0.45)',
            }}
          >
            {filter.label} ({counts[filter.key] ?? 0})
          </button>
        ))}
      </div>

      <div
        style={{
          overflowX: 'auto',
          borderRadius: 18,
          background: 'radial-gradient(circle at top, rgba(15,23,42,0.9), rgba(15,23,42,0.98))',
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
                background: 'linear-gradient(90deg, rgba(15,23,42,0.9), rgba(30,64,175,0.8))',
              }}
            >
              {['Repository', 'PR', 'Status', 'Created', 'Updated', 'Merged/Closed'].map((heading) => (
                <th
                  key={heading}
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
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredPRs.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    padding: '24px 16px',
                    textAlign: 'center',
                    color: 'rgba(226,232,240,0.7)',
                    fontSize: 14,
                  }}
                >
                  No pull requests in this category yet.
                </td>
              </tr>
            ) : (
              filteredPRs.map((pr) => (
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
                          pr.repository.url || `https://github.com/${pr.repository.full_name}`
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
                    <StatusBadge color={colors[pr.status as keyof StatusColorMap]} label={pr.status} />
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
