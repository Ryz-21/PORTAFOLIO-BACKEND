import type { Context, Next } from 'hono';
import type { Env } from '../types/env';

interface Bucket {
  count: number;
  resetAt: number;
}

/** Fallback en memoria: vive por isolate, suficiente para un portafolio. */
const memoryBuckets = new Map<string, Bucket>();

function clientIp(c: Context<{ Bindings: Env }>): string {
  return (
    c.req.header('cf-connecting-ip') ??
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

/**
 * Rate limit simple por IP.
 * Si existe el binding KV, el contador es compartido entre isolates.
 * Si no, cae a memoria (per isolate) y se documenta esa limitacion.
 */
export function rateLimit() {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const max = Number(c.env.RATE_LIMIT_MAX ?? '5');
    const windowSeconds = Number(c.env.RATE_LIMIT_WINDOW_SECONDS ?? '3600');

    if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(windowSeconds) || windowSeconds <= 0) {
      await next();
      return;
    }

    const key = `rate:${clientIp(c)}`;
    const now = Date.now();
    const windowMs = windowSeconds * 1000;

    let count: number;
    let resetAt: number;

    if (c.env.RATE_LIMIT_KV) {
      const raw = await c.env.RATE_LIMIT_KV.get(key);
      const bucket: Bucket = raw ? (JSON.parse(raw) as Bucket) : { count: 0, resetAt: now + windowMs };

      if (now > bucket.resetAt) {
        bucket.count = 0;
        bucket.resetAt = now + windowMs;
      }

      bucket.count += 1;
      count = bucket.count;
      resetAt = bucket.resetAt;

      await c.env.RATE_LIMIT_KV.put(key, JSON.stringify(bucket), {
        expirationTtl: Math.max(60, Math.ceil(windowSeconds)),
      });
    } else {
      const bucket = memoryBuckets.get(key) ?? { count: 0, resetAt: now + windowMs };

      if (now > bucket.resetAt) {
        bucket.count = 0;
        bucket.resetAt = now + windowMs;
      }

      bucket.count += 1;
      memoryBuckets.set(key, bucket);
      count = bucket.count;
      resetAt = bucket.resetAt;
    }

    c.header('X-RateLimit-Limit', String(max));
    c.header('X-RateLimit-Remaining', String(Math.max(0, max - count)));
    c.header('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)));

    if (count > max) {
      return c.json(
        {
          status: 'error',
          message: 'Demasiadas solicitudes. Intenta nuevamente mas tarde.',
        },
        429,
      );
    }

    await next();
  };
}
