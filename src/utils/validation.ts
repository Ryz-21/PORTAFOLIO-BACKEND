import { z } from 'zod';
import { MESSAGE_LIMITS } from '../models/message.model';

export const createMessageSchema = z.object({
  name: z
    .string({ error: 'El nombre es obligatorio' })
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(MESSAGE_LIMITS.name, `El nombre no puede superar ${MESSAGE_LIMITS.name} caracteres`),
  email: z
    .string({ error: 'El email es obligatorio' })
    .trim()
    .email('El email no es valido')
    .max(MESSAGE_LIMITS.email, `El email no puede superar ${MESSAGE_LIMITS.email} caracteres`),
  content: z
    .string({ error: 'El mensaje es obligatorio' })
    .trim()
    .min(1, 'El mensaje es obligatorio')
    .max(MESSAGE_LIMITS.content, `El mensaje no puede superar ${MESSAGE_LIMITS.content} caracteres`),
  date: z.string().trim().max(64).optional(),
});

export type CreateMessageBody = z.infer<typeof createMessageSchema>;
