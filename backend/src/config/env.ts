import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');
const BACKEND_ROOT = path.resolve(PROJECT_ROOT, 'backend');

const envCandidates = [
  path.resolve(PROJECT_ROOT, '.env.local'),
  path.resolve(PROJECT_ROOT, '.env'),
  path.resolve(BACKEND_ROOT, '.env'),
];

for (const envPath of envCandidates) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}

type NonEmptyString = string & { __brand?: 'non-empty' };

function requireEnv(key: string, fallback?: string): NonEmptyString {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value as NonEmptyString;
}

export function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !(serviceRoleKey || anonKey)) {
    throw new Error('Supabase credentials missing. Provide SUPABASE_URL and a service role or anon key.');
  }
  return { url, key: (serviceRoleKey || anonKey) as NonEmptyString };
}

export function getGitHubToken(): NonEmptyString {
  return requireEnv('GITHUB_TOKEN', process.env.NEXT_PUBLIC_GITHUB_TOKEN);
}

export function getCronSecret(): string | null {
  return process.env.CRON_SECRET ?? null;
}

export function getPort(): number {
  return Number(process.env.PORT ?? 4000);
}
