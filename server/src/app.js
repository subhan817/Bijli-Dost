import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { securityHeaders } from './middleware/security.js';
import apiRouter from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.disable('x-powered-by');
// Vercel's proxy supplies the visitor's real IP, which the rate limiter needs
if (process.env.VERCEL) {
  app.set('trust proxy', 1);
}
app.use(securityHeaders);

const corsMiddleware = cors((req, callback) => {
  const origin = req.headers.origin ? req.headers.origin.replace(/\/+$/, '') : '';
  const forwardedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  const sameOriginCandidates = forwardedHost
    ? [`https://${forwardedHost}`, `http://${forwardedHost}`]
    : [];

  const isAllowed =
    !origin ||
    env.allowedOrigins.includes(origin) ||
    sameOriginCandidates.includes(origin);

  if (isAllowed) {
    return callback(null, {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Demo-Session'],
      optionsSuccessStatus: 204,
    });
  }

  return callback(
    Object.assign(new Error('Origin not allowed by CORS policy'), { status: 403 })
  );
});

app.use(corsMiddleware);
app.options('/{*splat}', corsMiddleware);
app.use(express.json({ limit: '2mb' }));

app.use('/api', apiRouter);
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Serve built frontend in standalone Node production if present
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Safe error handler (never exposes secrets or stack details to clients)
app.use((err, _req, res, _next) => {
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);
  const message =
    err.code === 'LIMIT_FILE_SIZE'
      ? 'File exceeds the 4 MB maximum size limit.'
      : err.message || 'An unexpected server error occurred.';
  res.status(status).json({ error: message });
});

export default app;
