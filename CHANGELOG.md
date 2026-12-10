# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
El proyecto sigue [Semantic Versioning](https://semver.org/lang/es/).

## [No publicado]

### Documentado

- Changelog inicial del backend Hono.
- Nota de deploy: las variables y secrets del dashboard se aplican al
  desplegar una version nueva. Un push a `master` dispara Workers Builds.

## [0.1.0] - 2026-12-09

### Anadido

- Backend en Hono + TypeScript + Drizzle ORM sobre Cloudflare Workers.
- `POST /api/send-email`: valida el body con Zod, persiste el mensaje en D1
  y envia la notificacion por Resend.
- `GET /health` para verificacion de estado.
- Rate limit por IP en `/api/*` (memoria por isolate, KV opcional).
- CORS configurable por `ALLOWED_ORIGINS`.
- Migracion D1 `migrations/0000_create_messages.sql`.
- Configuracion de deploy para Workers Builds (`wrangler.toml`).

### Cambiado

- `.dev.vars.example` deja de trackearse; `.dev.vars` queda ignorado.
