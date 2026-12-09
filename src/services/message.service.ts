import { createDb } from '../db/client';
import { messages } from '../db/schema';
import type { CreateMessageInput, Message } from '../models/message.model';
import type { Env } from '../types/env';
import { sendAdminNotification, sendClientConfirmation } from './email.service';

export interface CreateMessageResult {
  message: Message;
  emailsSent: boolean;
  warning?: string;
}

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value as string);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

/**
 * Guarda el mensaje y dispara los correos.
 *
 * Orden importante: primero persistimos (fuente de verdad) y despues enviamos.
 * Si Resend falla, el lead no se pierde: se responde exito con un warning.
 */
export async function createMessage(env: Env, input: CreateMessageInput): Promise<CreateMessageResult> {
  const db = createDb(env);

  const [row] = await db
    .insert(messages)
    .values({
      name: input.name,
      email: input.email,
      content: input.content,
    })
    .returning();

  if (!row) {
    throw new Error('No se pudo guardar el mensaje');
  }

  const message: Message = {
    id: row.id,
    name: row.name,
    email: row.email,
    content: row.content,
    createdAt: toIsoDate(row.createdAt),
  };

  let emailsSent = true;
  let warning: string | undefined;

  try {
    await sendAdminNotification(env, message);
    await sendClientConfirmation(env, message);
  } catch (error) {
    emailsSent = false;
    warning = error instanceof Error ? error.message : 'Fallo el envio de correo';
    console.error('[message.service] fallo el envio de correo:', error);
  }

  return { message, emailsSent, warning };
}

/** Listado basico para un futuro panel de admin. */
export async function listMessages(env: Env, limit = 50): Promise<Message[]> {
  const db = createDb(env);

  const rows = await db.select().from(messages).limit(limit);

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    content: row.content,
    createdAt: toIsoDate(row.createdAt),
  }));
}
