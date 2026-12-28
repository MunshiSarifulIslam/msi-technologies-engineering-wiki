import { mountKai } from './kai';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { extractFullKnowledgeCorpus } from './src/lib/extractor';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  mountKai(app, __dirname);

  // Machine-readable documentation API for KAI and external knowledge consumers.
  // Returns strictly public fictional documentation fields with zero secrets or config exposure.
  app.get('/api/knowledge-corpus', (_req, res) => {
    try {
      const payload = extractFullKnowledgeCorpus();
      res
        .status(200)
        .setHeader('Content-Type', 'application/json; charset=utf-8')
        .setHeader('X-Content-Type-Options', 'nosniff')
        .setHeader('Cache-Control', 'public, max-age=60')
        .send(JSON.stringify(payload));
    } catch {
      res
        .status(500)
        .setHeader('Content-Type', 'application/json; charset=utf-8')
        .setHeader('X-Content-Type-Options', 'nosniff')
        .json({
          error: 'Unable to serialize knowledge corpus.',
        });
    }
  });

  // Return JSON 404 for unknown API paths instead of falling through to SPA HTML.
  app.use('/api', (_req, res) => {
    res
      .status(404)
      .setHeader('Content-Type', 'application/json; charset=utf-8')
      .setHeader('X-Content-Type-Options', 'nosniff')
      .json({
        error: 'API endpoint not found.',
      });
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');

    app.use(express.static(distDir, { index: false }));

    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
      } else {
        res.status(404).type('text/plain').send('Build output not found.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`MSI Technologies Wiki server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error instanceof Error ? error.message : 'Unknown error');
  process.exit(1);
});
