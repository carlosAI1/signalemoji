import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";
import { deleteCustomMediaItemInDb } from "@/lib/catalogRepository";

/**
 * DELETE /api/catalog/[id]
 * Elimina una obra personalizada de Neon Postgres.
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Neon Postgres no está configurado todavía.", source: "local" },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const removed = await deleteCustomMediaItemInDb(id);

    if (!removed) {
      return NextResponse.json(
        { error: "Obra personalizada no encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("[DELETE /api/catalog/[id]] Error eliminando en Neon:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar la obra en Neon Postgres." },
      { status: 500 }
    );
  }
}
