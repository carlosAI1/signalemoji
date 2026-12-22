import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type {
  EmojiClusterId,
  EmojiGroupId,
  MediaType,
  MediaWarning,
  Severity,
} from "@/types/content";

/** Tipo serializado para traducciones de fases tonales (ej. Young Justice) */
export interface LocalizedPhaseRecord {
  label: string;
  toneNote: string;
  warnings?: Partial<Record<EmojiGroupId, string>>;
}

/**
 * 1. Agrupaciones temáticas de categorías (EMOJI_CLUSTERS).
 */
export const emojiClusters = pgTable("emoji_clusters", {
  id: text("id").$type<EmojiClusterId>().primaryKey(),
  label: text("label").notNull(),
  description: text("description").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

/**
 * 2. Categorías de advertencia por emoji (EMOJI_CATEGORIES).
 */
export const emojiCategories = pgTable("emoji_categories", {
  id: text("id").$type<EmojiGroupId>().primaryKey(),
  clusterId: text("cluster_id")
    .$type<EmojiClusterId>()
    .notNull()
    .references(() => emojiClusters.id, { onDelete: "cascade" }),
  emoji: text("emoji").notNull(),
  label: text("label").notNull(),
  shortLabel: text("short_label").notNull(),
  description: text("description").notNull(),
  examples: jsonb("examples").$type<string[]>().notNull().default([]),
  accentHex: text("accent_hex").notNull(),
  pillClasses: text("pill_classes").notNull(),
  cardBorderClasses: text("card_border_classes").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

/**
 * 3. Reglas de clasificación por tramo de edad (AGE_RATING_RULES).
 */
export const ageRatingRules = pgTable("age_rating_rules", {
  bracket: text("bracket").primaryKey(),
  maxSeverity: text("max_severity").$type<Severity>().notNull(),
  allowedCategories: jsonb("allowed_categories")
    .$type<EmojiGroupId[]>()
    .notNull()
    .default([]),
  sortOrder: integer("sort_order").notNull().default(0),
});

/**
 * 4. Catálogo principal de obras: cine, series, novelas, cómics y mangas (INITIAL_MEDIA_CATALOG + personalizadas).
 */
export const mediaItems = pgTable("media_items", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  originalTitle: text("original_title"),
  type: text("type").$type<MediaType>().notNull(),
  year: integer("year").notNull(),
  creator: text("creator").notNull(),
  genres: jsonb("genres").$type<string[]>().notNull().default([]),
  ageRating: text("age_rating").notNull(),
  synopsis: text("synopsis").notNull(),
  isCustom: boolean("is_custom").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * 5. Advertencias de contenido asociadas a cada obra.
 */
export const mediaWarnings = pgTable("media_warnings", {
  id: serial("id").primaryKey(),
  mediaId: text("media_id")
    .notNull()
    .references(() => mediaItems.id, { onDelete: "cascade" }),
  categoryId: text("category_id")
    .$type<EmojiGroupId>()
    .notNull()
    .references(() => emojiCategories.id, { onDelete: "cascade" }),
  severity: text("severity").$type<Severity>().notNull(),
  summary: text("summary").notNull(),
  spoilerContext: text("spoiler_context"),
  sortOrder: integer("sort_order").notNull().default(0),
});

/**
 * 6. Fases o cambios de tono por temporadas (ej. Young Justice, Hora de Aventuras).
 */
export const mediaPhases = pgTable(
  "media_phases",
  {
    mediaId: text("media_id")
      .notNull()
      .references(() => mediaItems.id, { onDelete: "cascade" }),
    phaseId: text("phase_id").notNull(),
    label: text("label").notNull(),
    years: text("years").notNull(),
    ageRating: text("age_rating").notNull(),
    toneNote: text("tone_note").notNull(),
    warnings: jsonb("warnings").$type<MediaWarning[]>().notNull().default([]),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.mediaId, table.phaseId] })]
);

/**
 * 7. Traducciones de obras (EN, FR, DE e IT) migradas desde mediaTranslations.ts.
 */
export const mediaTranslations = pgTable(
  "media_translations",
  {
    mediaId: text("media_id")
      .notNull()
      .references(() => mediaItems.id, { onDelete: "cascade" }),
    locale: text("locale").notNull(), // "en" | "fr" | "de" | "it"
    title: text("title"),
    genres: jsonb("genres").$type<string[]>(),
    synopsis: text("synopsis"),
    warnings: jsonb("warnings").$type<Partial<Record<EmojiGroupId, string>>>(),
    phases: jsonb("phases").$type<Record<string, LocalizedPhaseRecord>>(),
  },
  (table) => [primaryKey({ columns: [table.mediaId, table.locale] })]
);

/**
 * 8. Traducciones de descripciones de categorías de emoji (EN, FR, DE e IT).
 */
export const categoryTranslations = pgTable(
  "category_translations",
  {
    categoryId: text("category_id")
      .$type<EmojiGroupId>()
      .notNull()
      .references(() => emojiCategories.id, { onDelete: "cascade" }),
    locale: text("locale").notNull(), // "en" | "fr" | "de" | "it"
    description: text("description").notNull(),
  },
  (table) => [primaryKey({ columns: [table.categoryId, table.locale] })]
);
