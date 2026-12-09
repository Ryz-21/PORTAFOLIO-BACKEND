import type { Env } from '../types/env';
import type { Message } from '../models/message.model';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

interface ResendPayload {
  from: string;
  to: string[];
  subject: string;
  text: string;
  reply_to?: string;
}

/**
 * Envio de correo por API HTTP (Workers no soporta SMTP).
 * Resend es el proveedor elegido por su free tier y su API simple.
 */
async function sendEmail(env: Env, payload: ResendPayload): Promise<void> {
  if (!env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY no configurada');
  }

  const response = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend ${response.status}: ${detail}`);
  }
}

/** Aviso al admin, con Reply-To apuntando al cliente. */
export async function sendAdminNotification(env: Env, message: Message): Promise<void> {
  const body = [
    'Has recibido un nuevo mensaje de contacto.',
    '',
    `Nombre: ${message.name}`,
    `Email: ${message.email}`,
    '',
    'Mensaje:',
    message.content,
    '',
    '-------------------------------------------',
    'Puedes responder directamente a este correo.',
  ].join('\n');

  await sendEmail(env, {
    from: env.MAIL_FROM,
    to: [env.ADMIN_EMAIL],
    subject: `Nuevo mensaje de: ${message.name}`,
    text: body,
    reply_to: message.email,
  });
}

/** Confirmacion automatica al cliente (el "bot" del formulario). */
export async function sendClientConfirmation(env: Env, message: Message): Promise<void> {
  const body = [
    `Hola ${message.name},`,
    '',
    'Gracias por contactarme. He recibido tu mensaje y me pondre en contacto contigo pronto.',
    '',
    'Saludos,',
    'Leo Valdivia Suasnabar',
  ].join('\n');

  await sendEmail(env, {
    from: env.MAIL_FROM,
    to: [message.email],
    subject: 'Confirmacion de mensaje recibido',
    text: body,
    // Si el visitante responde, el correo llega al admin y no rebota en no-reply@.
    reply_to: env.ADMIN_EMAIL,
  });
}
