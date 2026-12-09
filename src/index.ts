import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { HTTPException } from 'hono/http-exception';
import { messageController } from './controllers/message.controller';
import { rateLimit } from './middleware/rateLimit';
import type { Env } from './types/env';

const app = new Hono<{ Bindings: Env }>();

app.use('*', logger());

// CORS restringido a los dominios configurados (ya no "*").
app.use('*', async (c, next) => {
  const allowed = (c.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const middleware = cors({
    origin: (origin) => (allowed.length === 0 || allowed.includes(origin) ? origin : null),
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Accept', 'X-Requested-With'],
    maxAge: 3600,
    credentials: false,
  });

  return middleware(c, next);
});

app.get('/health', (c) =>
  c.json({
    status: 'ok',
    service: 'portafolio-backend-hono',
    time: new Date().toISOString(),
  }),
);

// Rate limit solo sobre la API publica (no sobre /health).
app.use('/api/*', rateLimit());

app.route('/api', messageController);

app.notFound((c) => c.json({ status: 'error', message: 'Ruta no encontrada' }, 404));

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json(
      {
        status: 'error',
        message: error.message || 'Solicitud invalida',
      },
      error.status,
    );
  }

  console.error('[onError]', error);
  return c.json({ status: 'error', message: 'Error interno del servidor' }, 500);
});

export default app;
