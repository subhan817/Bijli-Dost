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
app.use(securityHeaders);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / server-to-server requests without an Origin header
      if (!origin) return callback(null, true);
      if (env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.use('/api', apiRouter);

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
      ? 'File exceeds the 10 MB maximum size limit.'
      : err.message || 'An unexpected server error occurred.';
  res.status(status).json({ error: message });
});

export default app;
