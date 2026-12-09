# Portafolio Backend — Hono + Drizzle (Cloudflare Workers)

Version del backend del portafolio reescrita para Cloudflare Workers.
Reemplaza funcionalmente a `PORTAFOLIO-BACKEND` (Spring Boot) exponiendo el
mismo endpoint de contacto: `POST /api/send-email`.

## Stack

| Pieza | Eleccion | Por que |
|---|---|---|
| Framework | **Hono 5** | El estandar para Workers, liviano y tipado |
| Runtime | **Cloudflare Workers** | Sin servidor, sin cold start, free tier amplio |
| Base de datos | **D1** (SQLite serverless) | Gratis, integrada al runtime |
| ORM | **Drizzle ORM** | El que mejor soporta D1: tipado, migraciones y bundle mínimo |
| Validacion | **Zod 4** | Contratos en runtime, sin sorpresas |
| Correo | **Resend** (API HTTP) | Workers no soporta SMTP |

## Estructura

```
src/
├── controllers/     endpoints (Hono)
├── entitys/         definicion ORM (Drizzle / D1)
├── services/        logica de negocio y acceso externo
├── models/          interfaces y contratos del dominio
├── middleware/      rate limit
├── db/              cliente Drizzle y punto de esquema
├── utils/           validacion (Zod)
├── types/           tipos de bindings (Env)
└── index.ts         app, CORS, health, manejo de errores
```

## Endpoints

| Metodo | Ruta | Descripcion |
|---|---|---|
| `POST` | `/api/send-email` | Guarda el mensaje y envia los correos |
| `GET` | `/health` | Health check |

### Ejemplo

```bash
curl -X POST http://localhost:8787/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ana Torres",
    "email": "ana@empresa.pe",
    "content": "Quiero cotizar uniformes para 40 personas."
  }'
```

```json
{
  "status": "ok",
  "message": "Mensaje recibido correctamente",
  "data": { "id": 1, "emailsSent": true }
}
```

## Puesta en marcha

```bash
# 1. Dependencias
npm install

# 2. Crear la base D1 (una sola vez)
npx wrangler d1 create portafolio-db
#    Copiar el database_id en wrangler.toml

# 3. Variables locales
copy .dev.vars.example .dev.vars      # Windows
# cp .dev.vars.example .dev.vars      # Unix

# 4. Migraciones locales
npm run db:migrate:local

# 5. Desarrollo
npm run dev
```

## Despliegue

```bash
# Migraciones en produccion
npm run db:migrate:remote

# Secreto: la API key NUNCA va en el repo
npx wrangler secret put RESEND_API_KEY

# Deploy
npm run deploy
```

## Configuracion de correo (Resend)

1. Crear cuenta en <https://resend.com>.
2. Verificar el dominio `leovaldiviasuasnabar.dev`
   (agregar los registros SPF y DKIM que indica Resend en el DNS de Cloudflare).
3. Crear una API key y cargarla con `wrangler secret put RESEND_API_KEY`.
4. `MAIL_FROM` debe ser un remitente del dominio verificado.

## Diferencias con el backend Spring

| Spring Boot | Este backend |
|---|---|
| `messages.content` length 100 | **1000** (100 cortaba mensajes reales) |
| `messages.email` length 50 | **100** |
| `date` como `String` | `created_at` real con `unixepoch()` |
| CORS `allowedOriginPatterns("*")` | Origenes explicitos por variable |
| Sin rate limit | Rate limit por IP (5/hora por defecto) |
| Gmail SMTP | Resend (API HTTP) |
| Respuestas a `no-reply` rebotaban | `Reply-To: ADMIN_EMAIL` en la confirmación |
| 500 si falla el correo | Guarda igual y devuelve `emailsSent: false` |

## Notas

- El rate limit usa KV si existe el binding `RATE_LIMIT_KV`; si no, es en
  memoria por isolate (suficiente para un portafolio).
- `wrangler.toml` trae valores por defecto para desarrollo local.
