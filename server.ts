import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { connectDatabase } from './server/db.ts';
import apiRouter from './server/routes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

for (const envPath of [
  path.resolve(__dirname, '.env'),
  path.resolve(__dirname, 'src/.env'),
]) {
  if (existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '100kb' }));

  // Mount REST API routes
  app.use('/api', apiRouter);

  // Explicit 404 JSON response for unmatched API routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // API error handler
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (!req.path.startsWith('/api')) {
      next(err);
      return;
    }
    const errObj = err as { name?: string; message?: string; status?: number };
    if (
      errObj?.name === 'MongooseError' ||
      errObj?.name === 'MongoNetworkError' ||
      errObj?.message?.includes('buffering timed out')
    ) {
      console.warn('[Server] Database temporarily unavailable');
      res.status(503).json({ error: 'Database temporarily unavailable' });
      return;
    }
    console.error('[Server] API error:', errObj?.message || 'Unexpected error');
    res.status(errObj?.status || 500).json({ error: 'Internal server error' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      try {
        const url = req.originalUrl;
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = await fs.readFile(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  await connectDatabase();

  app.listen(port, '0.0.0.0', () => {
    console.info(`[Server] Full-stack portfolio server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
