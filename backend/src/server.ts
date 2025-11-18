import express, { type Request, type Response } from 'express';

import { assertCronSecret, runContributorSync } from './services/contributorSync';
import { getPort } from './config/env';

const app = express();

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'opensource-backend', timestamp: new Date().toISOString() });
});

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

const port = getPort();
app.listen(port, () => {
  console.log(`[backend] listening on port ${port}`);
});
