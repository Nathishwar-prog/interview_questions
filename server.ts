import express from 'express';
import fs from 'fs';
import path from 'path';
import {
  ensureDatabaseReady,
  getAppState,
  pool,
  resetMasteredProgress,
  restoreSampleQuestions,
  saveImportedQuestions,
  toggleProgressFlag,
} from './server/db.ts';
import type { InterviewQuestion } from './src/types/interview.ts';

const isProd =
  process.argv.includes('--prod') ||
  (process.env.NODE_ENV === 'production' && !process.argv.includes('--dev'));

const PORT = Number(process.env.PORT ?? 3000);

async function createApp() {
  await ensureDatabaseReady();

  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ ok: true, database: 'connected' });
    } catch (error) {
      console.error('Health check failed:', error);
      res.status(500).json({ ok: false, error: 'Database connection failed' });
    }
  });

  app.get('/api/state', async (_req, res) => {
    try {
      const state = await getAppState();
      res.json(state);
    } catch (error) {
      console.error('GET /api/state failed:', error);
      res.status(500).json({ error: 'Failed to load state from database' });
    }
  });

  app.put('/api/questions', async (req, res) => {
    try {
      const { questions, mode } = req.body as {
        questions?: InterviewQuestion[];
        mode?: 'replace' | 'merge';
      };

      if (!Array.isArray(questions) || (mode !== 'replace' && mode !== 'merge')) {
        res.status(400).json({ error: 'Invalid request body' });
        return;
      }

      const result = await saveImportedQuestions(questions, mode);
      res.json(result);
    } catch (error) {
      console.error('PUT /api/questions failed:', error);
      res.status(500).json({ error: 'Failed to save questions' });
    }
  });

  app.post('/api/questions/restore', async (_req, res) => {
    try {
      const state = await restoreSampleQuestions();
      res.json(state);
    } catch (error) {
      console.error('POST /api/questions/restore failed:', error);
      res.status(500).json({ error: 'Failed to restore sample questions' });
    }
  });

  app.post('/api/progress/mastered/toggle', async (req, res) => {
    try {
      const { questionId } = req.body as { questionId?: string };
      if (!questionId || typeof questionId !== 'string') {
        res.status(400).json({ error: 'questionId is required' });
        return;
      }
      const result = await toggleProgressFlag(questionId, 'is_mastered');
      res.json(result);
    } catch (error) {
      console.error('POST /api/progress/mastered/toggle failed:', error);
      res.status(500).json({ error: 'Failed to toggle mastered status' });
    }
  });

  app.delete('/api/progress/mastered', async (_req, res) => {
    try {
      await resetMasteredProgress();
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/progress/mastered failed:', error);
      res.status(500).json({ error: 'Failed to reset mastered progress' });
    }
  });

  app.post('/api/progress/bookmarked/toggle', async (req, res) => {
    try {
      const { questionId } = req.body as { questionId?: string };
      if (!questionId || typeof questionId !== 'string') {
        res.status(400).json({ error: 'questionId is required' });
        return;
      }
      const result = await toggleProgressFlag(questionId, 'is_bookmarked');
      res.json(result);
    } catch (error) {
      console.error('POST /api/progress/bookmarked/toggle failed:', error);
      res.status(500).json({ error: 'Failed to toggle bookmark status' });
    }
  });

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run `npm run build` first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app;
}

createApp()
  .then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server listening on http://localhost:${PORT} (${isProd ? 'production' : 'development'})`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
