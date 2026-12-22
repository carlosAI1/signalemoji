import type { Metadata } from "next";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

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
 * Carga la fuente Quicksand (usada en los círculos de edad) y establece el tema oscuro global.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <head>
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        {/* Fuente Quicksand cargada desde Google Fonts para las calificaciones de edad */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-amber-500/30 selection:text-amber-100">
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
