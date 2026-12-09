/**
 * Contratos (interfaces) del dominio de mensajes.
 * No dependen de Hono ni de Drizzle: son puros tipos de TypeScript.
 */

export interface Message {
  id: number;
  name: string;
  email: string;
  content: string;
  createdAt: string;
}

export interface CreateMessageInput {
  name: string;
  email: string;
  content: string;
  /** Compatibilidad con el frontend actual, que envia una fecha como string. */
  date?: string;
}

export type ApiStatus = 'ok' | 'error';

export interface ApiResponse<T = unknown> {
  status: ApiStatus;
  message?: string;
  data?: T;
}

export interface CreateMessageResponseData {
  id: number;
  emailsSent: boolean;
  warning?: string;
}

export const MESSAGE_LIMITS = {
  name: 50,
  email: 100,
  content: 1000,
} as const;
