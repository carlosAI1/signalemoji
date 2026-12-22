import { and, asc, desc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured, schema } from "@/db";
import { INITIAL_MEDIA_CATALOG } from "@/data/mediaCatalog";
import type { MediaItem, MediaPhase, MediaWarning } from "@/types/content";

export type CatalogStorageSource = "neon" | "local";

export interface CatalogFetchResult {
  items: MediaItem[];
  source: CatalogStorageSource;
}

/**
 * Lee el catálogo completo desde Neon Postgres (obras + advertencias + fases).
 * Si DATABASE_URL no está configurada o la tabla aún no se ha poblado con `db:seed`,
 * devuelve los arrays TypeScript locales como respaldo automático.
 */
export async function getCatalogFromStorage(): Promise<CatalogFetchResult> {
  if (!isDatabaseConfigured()) {
    return { items: INITIAL_MEDIA_CATALOG, source: "local" };
  }

  try {
    const db = getDb();

    // Carga paralela de las 3 tablas relacionadas para evitar waterfalls N+1
    const [rawItems, rawWarnings, rawPhases] = await Promise.all([
      db
        .select()
        .from(schema.mediaItems)
        .orderBy(
          desc(schema.mediaItems.isCustom),
          asc(schema.mediaItems.sortOrder),
          desc(schema.mediaItems.createdAt)
        ),
      db
        .select()
        .from(schema.mediaWarnings)
        .orderBy(asc(schema.mediaWarnings.sortOrder)),
      db
        .select()
        .from(schema.mediaPhases)
        .orderBy(asc(schema.mediaPhases.sortOrder)),
    ]);

    // Si la base de datos está conectada pero aún vacía (antes de `npm run db:seed`),
    // usamos los arrays locales para que la app siga mostrando el catálogo.
    if (rawItems.length === 0) {
      return { items: INITIAL_MEDIA_CATALOG, source: "local" };
    }

    const warningsByMedia = new Map<string, MediaWarning[]>();
    for (const w of rawWarnings) {
      const list = warningsByMedia.get(w.mediaId) ?? [];
      list.push({
        categoryId: w.categoryId,
        severity: w.severity,
        summary: w.summary,
        ...(w.spoilerContext ? { spoilerContext: w.spoilerContext } : {}),
      });
      warningsByMedia.set(w.mediaId, list);
    }

    const phasesByMedia = new Map<string, MediaPhase[]>();
    for (const p of rawPhases) {
      const list = phasesByMedia.get(p.mediaId) ?? [];
      list.push({
        id: p.phaseId,
        label: p.label,
        years: p.years,
        ageRating: p.ageRating,
        toneNote: p.toneNote,
        warnings: p.warnings,
      });
      phasesByMedia.set(p.mediaId, list);
    }

    const items: MediaItem[] = rawItems.map((row) => {
      const phases = phasesByMedia.get(row.id);
      return {
        id: row.id,
        title: row.title,
        ...(row.originalTitle ? { originalTitle: row.originalTitle } : {}),
        type: row.type,
        year: row.year,
        creator: row.creator,
        genres: row.genres,
        ageRating: row.ageRating,
        synopsis: row.synopsis,
        warnings: warningsByMedia.get(row.id) ?? [],
        ...(phases && phases.length > 0 ? { phases } : {}),
        ...(row.isCustom ? { isCustom: true } : {}),
      };
    });

    return { items, source: "neon" };
  } catch (error) {
    console.error(
      "[catalogRepository] Error leyendo Neon Postgres, usando fallback local:",
      error
    );
    return { items: INITIAL_MEDIA_CATALOG, source: "local" };
  }
}

/**
 * Inserta una nueva obra personalizada (y sus advertencias) en Neon Postgres.
 */
export async function createCustomMediaItemInDb(
  item: MediaItem
): Promise<MediaItem> {
  const db = getDb();

  await db.insert(schema.mediaItems).values({
    id: item.id,
    title: item.title,
    originalTitle: item.originalTitle ?? null,
    type: item.type,
    year: item.year,
    creator: item.creator,
    genres: item.genres,
    ageRating: item.ageRating,
    synopsis: item.synopsis,
    isCustom: true,
    sortOrder: -1,
  });

  if (item.warnings.length > 0) {
    await db.insert(schema.mediaWarnings).values(
      item.warnings.map((w, idx) => ({
        mediaId: item.id,
        categoryId: w.categoryId,
        severity: w.severity,
        summary: w.summary,
        spoilerContext: w.spoilerContext ?? null,
        sortOrder: idx,
      }))
    );
  }

  return { ...item, isCustom: true };
}

/**
 * Elimina una obra personalizada por ID en Neon Postgres.
 * Solo borra filas con `isCustom = true` para proteger el catálogo base.
 */
export async function deleteCustomMediaItemInDb(id: string): Promise<boolean> {
  const db = getDb();
  const deleted = await db
    .delete(schema.mediaItems)
    .where(and(eq(schema.mediaItems.id, id), eq(schema.mediaItems.isCustom, true)))
    .returning({ id: schema.mediaItems.id });

  return deleted.length > 0;
}
