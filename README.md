# SeñalEmoji / EmojiSignal / SignalÉmoji / SegnaleEmoji 🎬📺📖💥🎌

Aplicación web en **Next.js 16 (App Router + Turbopack)** para agrupar, explorar y filtrar advertencias de contenido de **cine, series, novelas, cómics y mangas/manhwas** mediante **emojis descentralizados por bloques**, niveles de intensidad, **5 idiomas**, persistencia en **Vercel Storage con Neon Postgres** y una barra animada con **3 diseños intercambiables** (**Liquid Glass**, **Línea RTVE** y **Línea Atresmedia**) y sonidos sintetizados por edad.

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
- **Almacenamiento en Vercel Storage con Neon Postgres (`@neondatabase/serverless` + Drizzle ORM)**:
  - Esquema normalizado de 8 tablas en Postgres, script idempotente `npm run db:seed`, API routes `/api/catalog` y `/api/catalog/[id]` y **respaldo automático local** si `DATABASE_URL` no está definida.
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
- [Neon Postgres (`@neondatabase/serverless`)](https://neon.tech/) + [Drizzle ORM](https://orm.drizzle.team/) (Vercel Storage)
- [Lucide React](https://lucide.dev/)
- Web Audio API (síntesis de sonido en tiempo real)
- `@vercel/analytics` y `@vercel/speed-insights`

## 📁 Estructura del proyecto

```text
drizzle.config.ts                # Configuración de Drizzle Kit para Neon Postgres
.env.example                     # Plantilla de DATABASE_URL para Vercel Storage (Neon)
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
└── atreseries-atresmedia.svg
scripts/
└── seed.ts                      # Script idempotente para migrar src/data/* a Neon Postgres
src/
├── app/
│   ├── api/catalog/
│   │   ├── route.ts             # GET (catálogo) y POST (guardar obra personalizada en Neon)
│   │   └── [id]/route.ts        # DELETE (eliminar obra personalizada en Neon)
│   ├── icon.svg                 # Icono de pestaña del navegador
│   ├── globals.css              # Liquid Glass, Línea RTVE, Línea Atresmedia y prefers-reduced-motion
│   ├── layout.tsx               # Layout raíz, favicon, Quicksand, Analytics y Speed Insights
│   └── page.tsx                 # Server Component que precarga desde Neon o respaldo local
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
├── db/
│   ├── index.ts                 # Cliente Neon + Drizzle con inicialización lazy segura para build
│   └── schema.ts                # Esquema relacional Postgres (8 tablas)
├── lib/
│   ├── catalogRepository.ts     # Capa de datos Neon Postgres con fallback automático a arrays locales
│   ├── i18n.tsx                 # Contexto multi-idioma (ES / EN / FR / DE / IT)
│   └── soundEngine.ts           # Motor de síntesis Web Audio API vinculado a cada edad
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

Abre [http://localhost:3000](http://localhost:3000) en tu navegador. Si no defines `DATABASE_URL`, la app funciona automáticamente en modo local con respaldo en `localStorage`.

### 🗄️ Configuración de Neon Postgres (Vercel Storage)

```bash
# 1. Provisionar Neon desde Vercel Marketplace
vercel install neon

# 2. Descargar DATABASE_URL a .env.local
vercel env pull .env.local --yes

# 3. Aplicar el esquema de tablas en Neon
npm run db:push

# 4. Migrar o actualizar el catálogo y traducciones en Neon
npm run db:seed

# (Opcional) Inspeccionar tablas en el navegador
npm run db:studio
```

### Otros scripts

```bash
# Compilar para producción
npm run build

# Ejecutar la compilación de producción
npm run start

# Comprobar tipos de TypeScript
npx tsc --noEmit
```
