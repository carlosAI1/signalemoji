import { defineConfig } from "drizzle-kit";

/**
 * Configuración de Drizzle Kit para migrar y gestionar el esquema en Neon Postgres.
 * Usa `dotenv -e .env.local` desde los scripts de package.json para cargar DATABASE_URL.
 */
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
