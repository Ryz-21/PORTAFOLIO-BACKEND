import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';
import type { Env } from '../types/env';

/**
 * Crea una instancia de Drizzle atada al binding D1 de la request.
 * En Workers no hay pool global: la conexion vive por request.
 */
export function createDb(env: Env) {
  return drizzle(env.DB, { schema });
}

export type AppDatabase = ReturnType<typeof createDb>;
