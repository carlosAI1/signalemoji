import type { Metadata } from "next";
import { Quicksand } from "next/font/google";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-quicksand",
  display: "swap",
});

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
    <html lang="es" className={`dark ${quicksand.variable}`}>
      <body className="min-h-screen antialiased selection:bg-amber-500/30 selection:text-amber-100">
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
