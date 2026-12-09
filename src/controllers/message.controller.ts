import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { Env } from '../types/env';
import { createMessageSchema } from '../utils/validation';
import { createMessage } from '../services/message.service';

export const messageController = new Hono<{ Bindings: Env }>();

/**
 * POST /api/send-email
 * Body: { name, email, content, date? }
 */
messageController.post(
  '/send-email',
  zValidator('json', createMessageSchema, (result, c) => {
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));

      return c.json(
        {
          status: 'error',
          message: 'Datos invalidos',
          data: issues,
        },
        400,
      );
    }

    return undefined;
  }),
  async (c) => {
    const body = c.req.valid('json');

    const result = await createMessage(c.env, {
      name: body.name,
      email: body.email,
      content: body.content,
      date: body.date,
    });

    return c.json(
      {
        status: 'ok',
        message: 'Mensaje recibido correctamente',
        data: {
          id: result.message.id,
          emailsSent: result.emailsSent,
          warning: result.warning,
        },
      },
      200,
    );
  },
);
