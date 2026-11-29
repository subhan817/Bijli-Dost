const hits = new Map();

/**
 * Sets baseline HTTP security headers without external dependencies.
 */
export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

/**
 * In-memory sliding-window rate limiter per IP + route bucket.
 */
export function createRateLimiter({ windowMs = 60_000, max = 60, keyPrefix = 'api' } = {}) {
  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const record = hits.get(key) || [];
    const recent = record.filter((ts) => now - ts < windowMs);

    if (recent.length >= max) {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
