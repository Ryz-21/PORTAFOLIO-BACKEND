export interface Env {
  /** Binding de Cloudflare D1 (SQLite serverless). */
  DB: D1Database;

  /** Secreto: API key de Resend. Se inyecta con `wrangler secret put`. */
  RESEND_API_KEY: string;

  /** Remitente verificado en Resend. Ej: no-reply@leovaldiviasuasnabar.dev */
  MAIL_FROM: string;

  /** Buzón que recibe los mensajes del formulario. Ej: hola@leovaldiviasuasnabar.dev */
  ADMIN_EMAIL: string;

  /** Orígenes permitidos por CORS, separados por coma. */
  ALLOWED_ORIGINS: string;

  /** Máximo de envíos por ventana de tiempo e IP. */
  RATE_LIMIT_MAX: string;

  /** Tamaño de la ventana del rate limit, en segundos. */
  RATE_LIMIT_WINDOW_SECONDS: string;

  /** Opcional: KV para rate limit distribuido entre isolates. */
  RATE_LIMIT_KV?: KVNamespace;
}
