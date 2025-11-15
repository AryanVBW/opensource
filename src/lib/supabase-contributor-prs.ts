export interface PullRequestItem {
  number: number;
  title: string;
  url: string;
  status: 'open' | 'closed' | 'merged';
  status_color?: string;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  merged_at: string | null;
  repository?: {
    name?: string | null;
    full_name?: string | null;
    url?: string | null;
    owner?: string | null;
  };
}

export interface ContributorPRAggregate {
  username: string;
  total_prs: number;
  open_prs: number;
  closed_prs: number;
  merged_prs: number;
  pr_list: PullRequestItem[];
  status_colors?: { open: string; closed: string; merged: string };
}

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase credentials not configured');
  return { url, key };
}

export async function fetchPRContributors(): Promise<Pick<ContributorPRAggregate, 'username' | 'total_prs' | 'open_prs' | 'closed_prs' | 'merged_prs'>[]> {
  const { url, key } = getSupabaseEnv();
  const res = await fetch(
    `${url}/rest/v1/contributor_prs?select=username,total_prs,open_prs,closed_prs,merged_prs&order=total_prs.desc`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 300 },
    }
  );
  if (!res.ok) throw new Error(`Failed to fetch contributor_prs: ${res.status} ${res.statusText}`);
  return res.json();
}

export async function fetchContributorPRAggregate(username: string): Promise<ContributorPRAggregate | null> {
  const { url, key } = getSupabaseEnv();
  const res = await fetch(
    `${url}/rest/v1/contributor_prs?username=eq.${encodeURIComponent(username)}&select=*`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 120 },
    }
  );
  if (!res.ok) throw new Error(`Failed to fetch contributor_prs row: ${res.status} ${res.statusText}`);
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const row = rows[0];
  // Ensure pr_list is an array and sort by created_at desc
  const pr_list: PullRequestItem[] = Array.isArray(row.pr_list) ? row.pr_list : [];
  pr_list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return { ...row, pr_list } as ContributorPRAggregate;
}
