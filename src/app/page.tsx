import { EmojiCatalogApp } from "@/components/EmojiCatalogApp";
import { LocaleProvider } from "@/lib/i18n";

/**
 * Página principal (Server Component).
 * Carga la aplicación con el catálogo local y persistencia de obras propias en localStorage.
 */
export default function HomePage() {
  return (
    <LocaleProvider>
      <main className="min-h-screen">
        <EmojiCatalogApp />
      </main>
    </LocaleProvider>
  );
}
