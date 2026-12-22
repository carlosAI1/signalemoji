import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type Database = NeonHttpDatabase<typeof schema>;

let _db: Database | null = null;

/**
 * Comprueba si Neon Postgres está configurado en el entorno actual.
 * Permite hacer fallback limpio a los arrays locales si todavía no se ha
 * ejecutado `vercel install neon` y `vercel env pull`.
 */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Inicialización diferida (lazy) del cliente Neon + Drizzle.
 * Evita errores en tiempo de build (`next build`) cuando DATABASE_URL aún no existe
 * y no usa wrappers Proxy incompatibles con adaptadores.
 */
export function getDb(): Database {
  if (!_db) {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) {
      throw new Error(
        "DATABASE_URL no está configurada. Ejecuta `vercel install neon` y `vercel env pull .env.local --yes`."
      );
    }
    const sql = neon(url);
    _db = drizzle(sql, { schema });
  }
  return _db;
}

export { schema };
