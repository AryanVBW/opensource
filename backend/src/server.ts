import express, { type Request, type Response } from 'express';

import { assertCronSecret, runContributorSync } from './services/contributorSync';
import { getPort, getSupabaseConfig } from './config/env';

const app = express();

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'opensource-backend', timestamp: new Date().toISOString() });
});

// Cron endpoint (protected by CRON_SECRET)
app.post('/tasks/sync-contributors', async (req: Request, res: Response) => {
  try {
    assertCronSecret(req.header('authorization') || null);
  } catch (error: any) {
    const status = error?.status ?? 500;
    return res.status(status).json({ error: error?.message ?? 'Unauthorized' });
  }

  const startedAt = Date.now();
  try {
    const result = await runContributorSync();
    return res.json({
      ok: true,
      durationMs: Date.now() - startedAt,
      stats: result.stats,
      sampleLogs: result.logs.slice(0, 25),
    });
  } catch (error: any) {
    console.error('sync-contributors failed', error);
    return res.status(500).json({ error: error?.message ?? 'Unknown error' });
  }
});

// Manual admin trigger endpoint (protected by Supabase auth)
app.post('/admin/sync-contributors', async (req: Request, res: Response) => {
  const authHeader = req.header('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing access token' });
  }

  const token = authHeader.slice(7);
  
  // Verify Supabase token
  try {
    const { url: SUPABASE_URL, key: SUPABASE_KEY } = getSupabaseConfig();
    const verifyResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': SUPABASE_KEY,
      },
    });

    if (!verifyResponse.ok) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    const userData = await verifyResponse.json();
    
    // Check if user is admin
    const profileResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/user_profiles?id=eq.${userData.id}&select=role`,
      {
        headers: {
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'apikey': SUPABASE_KEY,
        },
      }
    );

    if (!profileResponse.ok) {
      return res.status(403).json({ error: 'Unable to verify user role' });
    }

    const profiles = await profileResponse.json();
    if (!profiles.length || profiles[0].role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

  } catch (error: any) {
    console.error('Auth verification failed:', error);
    return res.status(401).json({ error: 'Authentication failed' });
  }

  const startedAt = Date.now();
  try {
    const result = await runContributorSync();
    return res.json({
      ok: true,
      durationMs: Date.now() - startedAt,
      stats: result.stats,
      sampleLogs: result.logs.slice(0, 25),
    });
  } catch (error: any) {
    console.error('Manual sync-contributors failed', error);
    return res.status(500).json({ error: error?.message ?? 'Unknown error' });
  }
});

const port = getPort();
app.listen(port, () => {
  console.log(`[backend] listening on port ${port}`);
});
