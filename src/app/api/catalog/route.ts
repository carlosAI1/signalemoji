import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import {
  createCustomMediaItemInDb,
  getCatalogFromStorage,
} from "@/lib/catalogRepository";
import type { MediaItem } from "@/types/content";

/**
 * GET /api/catalog
 * Devuelve el catálogo desde Neon Postgres (o respaldo local si DATABASE_URL no existe).
 */
export async function GET() {
  const result = await getCatalogFromStorage();
  return NextResponse.json(result);
}

/**
 * POST /api/catalog
 * Persiste una nueva obra personalizada en Neon Postgres.
 */
export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Neon Postgres no está configurado todavía (DATABASE_URL ausente).",
        source: "local",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Partial<MediaItem>;

    if (
      !body.id ||
      !body.title?.trim() ||
      !body.type ||
      typeof body.year !== "number" ||
      !body.creator?.trim() ||
      !body.ageRating?.trim() ||
      !body.synopsis?.trim()
    ) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios para guardar la obra." },
        { status: 400 }
      );
    }

    const saved = await createCustomMediaItemInDb({
      id: body.id,
      title: body.title.trim(),
      originalTitle: body.originalTitle?.trim() || undefined,
      type: body.type,
      year: body.year,
      creator: body.creator.trim(),
      genres: Array.isArray(body.genres) ? body.genres : [],
      ageRating: body.ageRating.trim(),
      synopsis: body.synopsis.trim(),
      warnings: Array.isArray(body.warnings) ? body.warnings : [],
      isCustom: true,
    });

    return NextResponse.json({ item: saved, source: "neon" }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/catalog] Error guardando en Neon:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la obra en Neon Postgres." },
      { status: 500 }
    );
  }
}
