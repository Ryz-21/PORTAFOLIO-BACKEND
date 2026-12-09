import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * Entidad ORM de `messages` (Drizzle + D1 / SQLite).
 *
 * Se corrigen los limites que tenia el backend Spring:
 *  - content pasa de 100 a 1000 (100 cortaba mensajes normales).
 *  - email pasa de 50 a 100.
 *  - createdAt es un timestamp real, no un string.
 */
export const messages = sqliteTable('messages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  content: text('content').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type MessageRow = typeof messages.$inferSelect;
export type NewMessageRow = typeof messages.$inferInsert;
