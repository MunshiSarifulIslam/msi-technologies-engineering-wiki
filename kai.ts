import express from 'express';
import { execFile } from 'node:child_process';
import path from 'node:path';

export function mountKai(app: express.Express, root: string) {
  const cwd = process.env.KAI_ROOT || path.resolve(root, '../Project-KAI');
  let busy = false;
  app.post('/api/kai', express.json({ limit: '96kb' }), (req, res) => {
    res.set('Cache-Control', 'no-store');
    const origin = req.get('origin');
    if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '') ||
        !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(req.get('host') || '') ||
        (origin && origin !== 'http://' + req.get('host'))) {
      return res.status(403).json({ error: 'Open the Wiki on localhost to use KAI.' });
    }
    const question = typeof req.body?.question === 'string' && req.body.question.trim();
    if (!req.is('application/json') || !question || question.length > 2000)
      return res.status(400).json({ error: 'Enter a question of up to 2,000 characters.' });
    const history = req.body.history === undefined ? [] : req.body.history;
    if (!Array.isArray(history) || history.length > 3 || history.some(turn =>
      typeof turn?.question !== 'string' || !turn.question.trim() || turn.question.length > 2000 ||
      typeof turn.answer !== 'string' || !turn.answer.trim() || turn.answer.length > 2000 ||
      Object.keys(turn).some(key => !['question', 'answer'].includes(key))
    )) return res.status(400).json({ error: 'Invalid conversation history. Start a new chat.' });
    if (busy) return res.status(429).json({ error: 'KAI is answering another question. Try again shortly.' });
    busy = true;
    const worker = execFile(path.join(cwd, '.venv/bin/python'), ['wiki_bridge.py'],
      { cwd, timeout: 240000, maxBuffer: 1024 * 1024 }, (err, output) => {
        busy = false;
        if (res.destroyed) return;
        if (!err) {
          try { return res.json(JSON.parse(output)); } catch { /* malformed worker output */ }
        }
        res.status(503).json({ error: 'KAI could not finish. Check the Python environment and Gemini availability, then retry.' });
      });
    res.on('close', () => { if (!res.writableEnded) worker.kill(); });
    worker.stdin?.on('error', () => { /* process failure handled above */ });
    worker.stdin?.end(JSON.stringify({ question, history }));
  });
}
