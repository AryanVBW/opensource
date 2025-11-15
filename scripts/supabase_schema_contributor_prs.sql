-- Schema for contributor PR aggregate storage
-- Run this in Supabase SQL editor for your project before running the sync script.

create table if not exists public.contributor_prs (
  id bigserial primary key,
  username text not null unique,
  total_prs integer not null default 0,
  open_prs integer not null default 0,
  closed_prs integer not null default 0,
  merged_prs integer not null default 0,
  pr_list jsonb not null,
  status_colors jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Update timestamp trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_updated_at on public.contributor_prs;
create trigger set_updated_at
before update on public.contributor_prs
for each row execute function public.set_updated_at();

-- RLS and policies
alter table public.contributor_prs enable row level security;

-- Allow read for anon/public
create policy if not exists "Allow read for anon" on public.contributor_prs
for select using (true);

-- Allow insert/update/delete for authenticated users (optional)
create policy if not exists "Allow write for authenticated" on public.contributor_prs
for all to authenticated using (true) with check (true);
