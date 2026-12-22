# SeñalEmoji / EmojiSignal / SignalÉmoji / SegnaleEmoji 🎬📺📖💥🎌

Aplicación web en **Next.js 16 (App Router + Turbopack)** para agrupar, explorar y filtrar advertencias de contenido de **cine, series, novelas, cómics y mangas/manhwas** mediante **emojis descentralizados por bloques**, niveles de intensidad, **5 idiomas**, persistencia local en `localStorage` y una barra animada con **3 diseños intercambiables** (**Liquid Glass**, **Línea RTVE** y **Línea Atresmedia**) y sonidos sintetizados por edad.

## ✨ Funcionalidades principales

- **5 formatos de obras (47 títulos iniciales)**:
  - **🎬 Cine**, **📺 Series**, **📖 Novelas**, **💥 Cómics** (*Watchmen*, *Heartstopper*, *Saga*, *Persépolis*) y **🎌 Mangas / Manhwas** (**BJ Alex**, **Jinx**, *Berserk*, *Chainsaw Man*, *Spy × Family*).
- **Desplegable multi-idioma (`🇪🇸 Español` · `🇬🇧 English` · `🇫🇷 Français` · `🇩🇪 Deutsch` · `🇮🇹 Italiano`)**:
  - Traducción completa de la interfaz, los 6 bloques temáticos, las **29 categorías de emojis**, intensidades, sonidos y fichas de obras, con persistencia en `localStorage`.
- **3 diseños de barra seleccionables mediante desplegable**:
  - **✨ Liquid Glass**: cápsula translúcida con reflejo especular y círculos de edad en cristal neón con tipografía **Quicksand**.
  - **🟦 Línea RTVE (2026)**: diseño sólido sin difuminados con **4 tonalidades monocromáticas por canal** (**La 1**, **La 2**, **24h**, **tdp**, **Clan**, **RTVE Play**), chips de intensidad de alto contraste y logos oficiales SVG de 2026 en el modo TV.
  - **🟧 Línea Atresmedia**: diseño geométrico diagonal sólido sin difuminados con los colores y logos oficiales de **Antena 3**, **laSexta**, **Neox**, **Nova**, **Mega** y **Atreseries**.
  - Si una obra o barra personalizada no tiene advertencias, muestra **únicamente el distintivo de edad**.
- **Modos de visión en pantalla (`Ver pantalla`)**:
  - **📺 TV**: barra ultracompacta arriba a la izquierda que se desvanece suavemente y deja el **distintivo de edad miniatura acoplado a la derecha del logo oficial del canal activo (RTVE o Atresmedia)**.
  - **▶️ Streaming**: reproductor OTT (`4K HDR` y línea de tiempo) donde el aviso ultracompacto desaparece dejando la pantalla limpia.
- **Pop-up de filtros + Modo Seguro (Evitar)**:
  - Buscador rápido y modal de filtros accesible (formato, intensidad mínima, incluir o evitar emojis por bloques) con resumen de filtros activos y limpieza en un clic, dejando el catálogo a ancho completo en todas las pantallas.
- **Modo Personalizado con límites por edad**:
  - Cada franja de edad (`ERI`, `TP`, `+7`, `+12`, `+16`, `+18`, `+21`) habilita únicamente los emojis y niveles de intensidad coherentes y dispara su timbre sintetizado con **Web Audio API** (desbloqueo automático en el primer gesto).
- **Cambio de tono por etapas**: series como *Young Justice* (`+12 → +16`) y *Hora de Aventuras* (`+7 → +12`) incluyen selector de etapas, evolución en vivo y comparativa en el detalle.
- **Almacenamiento local**: catálogo inicial integrado en TypeScript con persistencia de obras personalizadas e idioma en `localStorage`.
- **Responsive y accesibilidad**:
  - Enlace «Saltar al contenido», cierre con `Escape` en todos los modales y desplegables, atributos ARIA (`role="dialog"`, `role="listbox"`, `aria-expanded`, `aria-pressed`, `aria-live="polite"`), anillos `focus-visible` y soporte para `prefers-reduced-motion: reduce`.

## 🏷️ Clasificaciones por edad, color y sonidos

| Calificación | Color | Descripción | Intensidad máx. | Sonido vinculado |
| :---: | :--- | :--- | :---: | :--- |
| **ERI** | 🌸 Rosa | Especialmente recomendada para la infancia | 🟢 Leve | 🎀 *Caja musical* |
| **TP** | 🟢 Verde | Apto para todos los públicos | 🟢 Leve | ✨ *Arpa luminosa* |
| **+7** | 🔵 Azul | Mayores de 7 años | 🟢 Leve | 🪵 *Kalimba suave* |
| **+12** | 🟡 Amarillo | Mayores de 12 años | 🟡 Moderado | 🔔 *Campana cristal* |
| **+16** | 🟠 Naranja | Mayores de 16 años | 🟠 Intenso | ⚡ *Tensión moderna* |
| **+18** | 🔴 Rojo | Solo adultos | 🔴 Extremo | 🎬 *Sub-grave cine* |
| **+21** | 🟣 Violeta | Contenido extremo | 🔴 Extremo | 🌑 *Eco profundo* |

## 🧩 Bloques y categorías de emojis (29)

1. **Romance, Spicy y Emocional**: `🌶️` Spicy · `🔞` Sexual · `💔` Rel. tóxicas · `🌀` Salud mental · `🥀` Duelo
2. **Terror, Cultos y Oscuridad**: `😱` Terror · `👹` Sobrenatural · `🕯️` Sectas · `🕷️` Fobias · `⚡` Sensorial
3. **Violencia, Armas y Peligro**: `🔪` Violencia · `🔫` Armas · `⚔️` Guerra · `🌋` Desastres · `🚨` Accidentes
4. **Sociedad, Crimen y Poder**: `🪧` Social · `♟️` Poder · `⚖️` Crimen · `⛓️` Cautiverio · `🤬` Lenguaje
5. **Psicología y Vulnerabilidad**: `🎭` Manipulación · `🧒` Menores · `🤰` Embarazo · `🎰` Deudas
6. **Cuerpo, Sustancias y Entorno**: `💊` Sustancias · `💉` Médico · `🍽️` TCA/Cuerpo · `🩸` Canibalismo · `🐾` Animales

## 🛠️ Tecnologías

- [Next.js 16](https://nextjs.org/) (App Router + Turbopack)
- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)
- Web Audio API (síntesis de sonido en tiempo real)
- `@vercel/analytics` y `@vercel/speed-insights`

## 📁 Estructura del proyecto

```text
public/
├── logo.svg                     # Logo general de SeñalEmoji (cabecera y favicon)
├── la1-rtve-2026.svg            # Logos oficiales 2026 de RTVE (La 1, La 2, 24h, tdp, Clan, Play)
├── la2-rtve-2026.svg
├── 24h-rtve-2026.svg
├── tdp-rtve-2026.svg
├── clan-rtve-2026.svg
├── rtve-play-2026.svg
├── a3-atresmedia.svg            # Logos oficiales de Atresmedia (Antena 3, laSexta, Neox, Nova, Mega, Atreseries)
├── lasexta-atresmedia.svg
├── neox-atresmedia.svg
├── nova-atresmedia.svg
├── mega-atresmedia.svg
├── atreseries-atresmedia.svg
└── sounds/                      # 21 muestras MP3 reales (caja musical, arpa, kalimba, celesta, vibráfono, chelo, timbal, coro y cristal)
src/
├── app/
│   ├── icon.svg                 # Icono de pestaña del navegador
│   ├── globals.css              # Liquid Glass, Línea RTVE, Línea Atresmedia y prefers-reduced-motion
│   ├── layout.tsx               # Layout raíz, favicon, Quicksand, Analytics y Speed Insights
│   └── page.tsx                 # Server Component principal
├── components/
│   ├── AddMediaModal.tsx        # Modal para clasificar y guardar obras (5 formatos)
│   ├── EmojiCatalogApp.tsx      # Cabecera con logo, desplegable de idiomas y pop-up de filtros
│   ├── EmojiGlossary.tsx        # Glosario descentralizado en 6 bloques
│   ├── LiquidGlassRatingBar.tsx # Barra con desplegable de diseños (Liquid Glass / RTVE / Atresmedia)
│   ├── MediaCard.tsx            # Tarjeta memoizada con insignias y salto de edad
│   └── MediaDetailModal.tsx     # Detalle completo, comparativa de tono y copia en emojis
├── data/
│   ├── emojiWarnings.ts         # 6 bloques, 29 categorías, 5 formatos y reglas por edad
│   ├── mediaCatalog.ts          # Catálogo inicial de 47 obras (cine, series, novelas, cómics y mangas)
│   └── mediaTranslations.ts     # Traducciones EN, FR, DE e IT de obras y categorías
├── lib/
│   ├── i18n.tsx                 # Contexto multi-idioma (ES / EN / FR / DE / IT)
│   └── soundEngine.ts           # Sampler melódico Web Audio API con muestras reales precargadas por edad
└── types/
    └── content.ts               # Tipos TypeScript (MediaType, MediaItem, etc.)
```

## 🚀 Instalación y ejecución

Requisitos: **Node.js 20+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo con Turbopack
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador. Las obras personalizadas y el idioma seleccionado se guardan localmente en `localStorage`.

### Otros scripts

```bash
# Compilar para producción
npm run build

# Ejecutar la compilación de producción
npm run start

# Comprobar tipos de TypeScript
npx tsc --noEmit
```
