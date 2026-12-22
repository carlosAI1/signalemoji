import { eq } from "drizzle-orm";
import { getDb, schema } from "../src/db";
import {
  AGE_RATING_RULES,
  EMOJI_CATEGORIES,
  EMOJI_CLUSTERS,
} from "../src/data/emojiWarnings";
import { INITIAL_MEDIA_CATALOG } from "../src/data/mediaCatalog";
import {
  CATEGORY_DESC_DE,
  CATEGORY_DESC_EN,
  CATEGORY_DESC_FR,
  CATEGORY_DESC_IT,
  MEDIA_DE,
  MEDIA_EN,
  MEDIA_FR,
  MEDIA_IT,
} from "../src/data/mediaTranslations";
import type { EmojiGroupId } from "../src/types/content";

/**
 * Script idempotente para trasladar todos los arrays estáticos de src/data/*
 * a Neon Postgres (Vercel Storage).
 *
 * Uso:
 *   npm run db:push
 *   npm run db:seed
 */
async function seed() {
  const db = getDb();

  console.log("🚀 Iniciando traslado de arrays TypeScript a Neon Postgres...");

  // 1. Clusters temáticos de emojis
  for (let i = 0; i < EMOJI_CLUSTERS.length; i++) {
    const cluster = EMOJI_CLUSTERS[i];
    await db
      .insert(schema.emojiClusters)
      .values({
        id: cluster.id,
        label: cluster.label,
        description: cluster.description,
        sortOrder: i,
      })
      .onConflictDoUpdate({
        target: schema.emojiClusters.id,
        set: {
          label: cluster.label,
          description: cluster.description,
          sortOrder: i,
        },
      });
  }
  console.log(`✅ ${EMOJI_CLUSTERS.length} clusters migrados.`);

  // 2. Categorías de advertencia por emoji
  for (let i = 0; i < EMOJI_CATEGORIES.length; i++) {
    const cat = EMOJI_CATEGORIES[i];
    await db
      .insert(schema.emojiCategories)
      .values({
        id: cat.id,
        clusterId: cat.clusterId,
        emoji: cat.emoji,
        label: cat.label,
        shortLabel: cat.shortLabel,
        description: cat.description,
        examples: cat.examples,
        accentHex: cat.accentHex,
        pillClasses: cat.pillClasses,
        cardBorderClasses: cat.cardBorderClasses,
        sortOrder: i,
      })
      .onConflictDoUpdate({
        target: schema.emojiCategories.id,
        set: {
          clusterId: cat.clusterId,
          emoji: cat.emoji,
          label: cat.label,
          shortLabel: cat.shortLabel,
          description: cat.description,
          examples: cat.examples,
          accentHex: cat.accentHex,
          pillClasses: cat.pillClasses,
          cardBorderClasses: cat.cardBorderClasses,
          sortOrder: i,
        },
      });
  }
  console.log(`✅ ${EMOJI_CATEGORIES.length} categorías de emoji migradas.`);

  // 3. Reglas de edad (ERI, TP/0, 7, 12, 16, 18, 21)
  const ageBrackets = ["eri", "0", "7", "12", "16", "18", "21"] as const;
  for (let i = 0; i < ageBrackets.length; i++) {
    const key = ageBrackets[i];
    const rule =
      key === "eri"
        ? AGE_RATING_RULES.eri
        : AGE_RATING_RULES[Number(key) as 0 | 7 | 12 | 16 | 18 | 21];

    await db
      .insert(schema.ageRatingRules)
      .values({
        bracket: key,
        maxSeverity: rule.maxSeverity,
        allowedCategories: rule.allowedCategories,
        sortOrder: i,
      })
      .onConflictDoUpdate({
        target: schema.ageRatingRules.bracket,
        set: {
          maxSeverity: rule.maxSeverity,
          allowedCategories: rule.allowedCategories,
          sortOrder: i,
        },
      });
  }
  console.log(`✅ ${ageBrackets.length} reglas de edad migradas.`);

  // 4. Catálogo de obras + advertencias + fases tonales
  let totalWarnings = 0;
  let totalPhases = 0;

  for (let i = 0; i < INITIAL_MEDIA_CATALOG.length; i++) {
    const item = INITIAL_MEDIA_CATALOG[i];

    await db
      .insert(schema.mediaItems)
      .values({
        id: item.id,
        title: item.title,
        originalTitle: item.originalTitle ?? null,
        type: item.type,
        year: item.year,
        creator: item.creator,
        genres: item.genres,
        ageRating: item.ageRating,
        synopsis: item.synopsis,
        isCustom: Boolean(item.isCustom),
        sortOrder: i,
      })
      .onConflictDoUpdate({
        target: schema.mediaItems.id,
        set: {
          title: item.title,
          originalTitle: item.originalTitle ?? null,
          type: item.type,
          year: item.year,
          creator: item.creator,
          genres: item.genres,
          ageRating: item.ageRating,
          synopsis: item.synopsis,
          sortOrder: i,
        },
      });

    // Reemplaza advertencias de la obra para garantizar idempotencia
    await db
      .delete(schema.mediaWarnings)
      .where(eq(schema.mediaWarnings.mediaId, item.id));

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
      totalWarnings += item.warnings.length;
    }

    // Fases tonales (ej. Young Justice, Hora de Aventuras)
    if (item.phases && item.phases.length > 0) {
      for (let pIdx = 0; pIdx < item.phases.length; pIdx++) {
        const phase = item.phases[pIdx];
        await db
          .insert(schema.mediaPhases)
          .values({
            mediaId: item.id,
            phaseId: phase.id,
            label: phase.label,
            years: phase.years,
            ageRating: phase.ageRating,
            toneNote: phase.toneNote,
            warnings: phase.warnings,
            sortOrder: pIdx,
          })
          .onConflictDoUpdate({
            target: [schema.mediaPhases.mediaId, schema.mediaPhases.phaseId],
            set: {
              label: phase.label,
              years: phase.years,
              ageRating: phase.ageRating,
              toneNote: phase.toneNote,
              warnings: phase.warnings,
              sortOrder: pIdx,
            },
          });
        totalPhases++;
      }
    }
  }
  console.log(
    `✅ ${INITIAL_MEDIA_CATALOG.length} obras, ${totalWarnings} advertencias y ${totalPhases} fases migradas.`
  );

  // 5. Traducciones de obras (EN, FR, DE e IT)
  const validMediaIds = new Set(INITIAL_MEDIA_CATALOG.map((m) => m.id));
  const translationSets = [
    { locale: "en", map: MEDIA_EN },
    { locale: "fr", map: MEDIA_FR },
    { locale: "de", map: MEDIA_DE },
    { locale: "it", map: MEDIA_IT },
  ] as const;

  let totalMediaTranslations = 0;
  for (const { locale, map } of translationSets) {
    for (const [mediaId, patch] of Object.entries(map)) {
      if (!validMediaIds.has(mediaId)) continue;
      await db
        .insert(schema.mediaTranslations)
        .values({
          mediaId,
          locale,
          title: patch.title ?? null,
          genres: patch.genres ?? null,
          synopsis: patch.synopsis ?? null,
          warnings: patch.warnings ?? null,
          phases: patch.phases ?? null,
        })
        .onConflictDoUpdate({
          target: [
            schema.mediaTranslations.mediaId,
            schema.mediaTranslations.locale,
          ],
          set: {
            title: patch.title ?? null,
            genres: patch.genres ?? null,
            synopsis: patch.synopsis ?? null,
            warnings: patch.warnings ?? null,
            phases: patch.phases ?? null,
          },
        });
      totalMediaTranslations++;
    }
  }
  console.log(`✅ ${totalMediaTranslations} traducciones de obras migradas.`);

  // 6. Traducciones de descripciones de categorías (EN, FR, DE e IT)
  const categoryTranslationSets = [
    { locale: "en", map: CATEGORY_DESC_EN },
    { locale: "fr", map: CATEGORY_DESC_FR },
    { locale: "de", map: CATEGORY_DESC_DE },
    { locale: "it", map: CATEGORY_DESC_IT },
  ] as const;

  let totalCatTranslations = 0;
  for (const { locale, map } of categoryTranslationSets) {
    for (const [categoryId, description] of Object.entries(map)) {
      if (!description) continue;
      await db
        .insert(schema.categoryTranslations)
        .values({
          categoryId: categoryId as EmojiGroupId,
          locale,
          description,
        })
        .onConflictDoUpdate({
          target: [
            schema.categoryTranslations.categoryId,
            schema.categoryTranslations.locale,
          ],
          set: {
            description,
          },
        });
      totalCatTranslations++;
    }
  }
  console.log(
    `✅ ${totalCatTranslations} traducciones de categorías migradas.`
  );

  console.log("🎉 Migración inicial a Neon Postgres completada con éxito.");
}

seed().catch((err) => {
  console.error("❌ Error al ejecutar el seed en Neon:", err);
  process.exit(1);
});
