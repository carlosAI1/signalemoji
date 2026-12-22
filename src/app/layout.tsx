import type { Metadata } from "next";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

/** Metadatos base de la aplicación (el título de pestaña también se actualiza al cambiar idioma) */
export const metadata: Metadata = {
  title: "SeñalEmoji — Clasificación por Emojis de Advertencias de Contenido",
  description:
    "Explora, agrupa y filtra advertencias de contenido de cine, series, novelas, cómics y mangas mediante emojis claros, niveles de intensidad y modo seguro.",
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
};

/**
 * Layout raíz de Next.js App Router.
 * Establece el tema oscuro global sin dependencias de fuentes remotas en compilación.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen antialiased selection:bg-amber-500/30 selection:text-amber-100">
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
