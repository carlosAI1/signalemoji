import { EmojiCatalogApp } from "@/components/EmojiCatalogApp";
import { LocaleProvider } from "@/lib/i18n";
import { getCatalogFromStorage } from "@/lib/catalogRepository";

/**
 * Página principal (Server Component).
 * Carga el catálogo desde Neon Postgres si DATABASE_URL está disponible y poblada,
 * o hace fallback automático a los arrays TypeScript locales.
 */
export default async function HomePage() {
  const { items, source } = await getCatalogFromStorage();

  return (
    <LocaleProvider>
      <main className="min-h-screen">
        <EmojiCatalogApp initialCatalog={items} storageSource={source} />
      </main>
    </LocaleProvider>
  );
}
