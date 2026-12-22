"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  EmojiClusterId,
  EmojiGroupId,
  MediaType,
  Severity,
} from "@/types/content";

/** Idiomas soportados por la interfaz y el catálogo */
export type Locale = "es" | "en" | "fr" | "de" | "it";

/** Opciones mostradas en el desplegable de idioma de la cabecera */
export const LOCALES: { id: Locale; label: string; name: string; flag: string }[] = [
  { id: "es", label: "ES", name: "Español", flag: "🇪🇸" },
  { id: "en", label: "EN", name: "English", flag: "🇬🇧" },
  { id: "fr", label: "FR", name: "Français", flag: "🇫🇷" },
  { id: "de", label: "DE", name: "Deutsch", flag: "🇩🇪" },
  { id: "it", label: "IT", name: "Italiano", flag: "🇮🇹" },
];

/** Clave en localStorage para recordar el idioma elegido por el usuario */
const STORAGE_KEY = "senalemoji_locale_v1";

export interface Dictionary {
  appTitle: string;
  headerBadgeSuffix: string;
  headerSubtitleStart: string;
  safeModeHighlight: string;
  headerSubtitleEnd: string;
  addBtnShort: string;
  addBtnFull: string;
  tabByEmoji: string;
  tabCatalog: string;
  tabGlossary: string;
  searchPlaceholder: string;
  searchPlaceholderShort: string;
  filters: string;
  clear: string;
  resetFilters: string;
  format: string;
  allFormats: string;
  minIntensity: string;
  allIntensities: string;
  intensityOrHigher: string;
  onlyExtreme: string;
  filterMode: string;
  avoidMode: string;
  filterHintInclude: string;
  filterHintExclude: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  noCatalogMatchesTitle: string;
  noCatalogMatchesDesc: string;
  workSingular: string;
  workPlural: string;
  viewDetails: string;
  levelInCategory: string;
  addedByYou: string;
  // Liquid Glass bar
  lgCatalog: string;
  lgCustom: string;
  lgWatchScreen: string;
  lgExitView: string;
  lgPlay: string;
  lgReplay: string;
  lgSound: string;
  lgMute: string;
  lgToneShift: string;
  lgEvolving: string;
  lgWatchEvolution: string;
  lgPickAgeCircle: string;
  lgQuickWarnings: string;
  lgAddOwn: string;
  lgAddPlaceholder: string;
  lgAdd: string;
  lgEmptyCustomHint: string;
  lgTvMode: string;
  lgStreamingMode: string;
  lgTvDesc: string;
  lgStreamingDesc: string;
  lgStatusDocked: string;
  lgStatusClean: string;
  lgStatusDocking: string;
  lgStatusFading: string;
  lgStatusIconsOnly: string;
  lgStatusShowing: string;
  lgClose: string;
  lgLookLiquid: string;
  lgLookRtve: string;
  lgLookAtresmedia: string;
  lgRtveChannelLabel: string;
  lgAtresmediaChannelLabel: string;
  // Modal
  originalTitle: string;
  byCreator: string;
  emojiSummary: string;
  copyEmojis: string;
  copied: string;
  toneComparison: string;
  warningsBreakdown: string;
  showSpoiler: string;
  hideSpoiler: string;
  deleteWork: string;
  scaleFooter: string;
  // Glossary
  glossaryScaleTitle: string;
  glossaryScaleDesc: string;
  glossaryInCatalog: string;
  glossaryViewGroup: string;
  // Add modal
  addModalTitle: string;
  addModalDesc: string;
  mediaTypeLabel: string;
  titleLabel: string;
  creatorLabel: string;
  yearLabel: string;
  ageLabel: string;
  genresLabel: string;
  synopsisLabel: string;
  selectWarningsLabel: string;
  cancel: string;
  saveWork: string;
  // Maps
  mediaTypes: Record<MediaType, { label: string; plural: string }>;
  severities: Record<Severity, { label: string; description: string }>;
  clusters: Record<EmojiClusterId, { label: string; description: string }>;
  emojiShortLabels: Record<EmojiGroupId, string>;
  ageSounds: Record<"eri" | 0 | 7 | 12 | 16 | 18 | 21, { name: string; description: string; colorName: string }>;
  toneShiftTooltip: string;
}

const ES: Dictionary = {
  appTitle: "SeñalEmoji",
  headerBadgeSuffix: "Cine, Series, Novelas, Cómics y Mangas",
  headerSubtitleStart:
    "Clasificación visual por emojis de advertencias de contenido con",
  safeModeHighlight: "Modo Seguro",
  headerSubtitleEnd: "y barra Liquid Glass con sonido por edad.",
  addBtnShort: "Añadir",
  addBtnFull: "Clasificar obra",
  tabByEmoji: "Por Emoji",
  tabCatalog: "Catálogo",
  tabGlossary: "Glosario",
  searchPlaceholder: "Buscar título, autor o aviso...",
  searchPlaceholderShort: "Buscar título, autor, aviso...",
  filters: "Filtros",
  clear: "Limpiar",
  resetFilters: "Restablecer filtros",
  format: "Formato",
  allFormats: "Todos",
  minIntensity: "Intensidad mínima",
  allIntensities: "Todas las intensidades",
  intensityOrHigher: "o superior",
  onlyExtreme: "Solo Extremo",
  filterMode: "Filtrar",
  avoidMode: "Evitar",
  filterHintInclude: "Marca emojis para ver esos grupos:",
  filterHintExclude: "Marca emojis que prefieres ocultar:",
  noMatchesTitle: "No hay obras que coincidan con estos filtros",
  noMatchesDesc:
    "Ajusta el formato, la intensidad mínima o los emojis en el panel lateral.",
  noCatalogMatchesTitle: "Ninguna obra cumple los criterios actuales",
  noCatalogMatchesDesc:
    "Ajusta tu búsqueda o desactiva alguno de los filtros activos.",
  workSingular: "obra",
  workPlural: "obras",
  viewDetails: "Ver detalle",
  levelInCategory: "Nivel en esta categoría",
  addedByYou: "Añadida por ti",
  lgCatalog: "Catálogo",
  lgCustom: "Personalizado",
  lgWatchScreen: "Ver pantalla",
  lgExitView: "Salir vista",
  lgPlay: "Reproducir",
  lgReplay: "Repetir",
  lgSound: "Sonido",
  lgMute: "Silencio",
  lgToneShift: "Cambio de tono:",
  lgEvolving: "Evolucionando...",
  lgWatchEvolution: "Ver evolución",
  lgPickAgeCircle:
    "Elige un círculo de edad (cada edad tiene su propio color neón y sonido vinculado):",
  lgQuickWarnings:
    "Advertencias por bloque (haz clic en un chip de la barra superior para cambiar su intensidad):",
  lgAddOwn: "Añadir propia:",
  lgAddPlaceholder: "Ej. Velocidad, Esclavitud, Intriga...",
  lgAdd: "Añadir",
  lgEmptyCustomHint: "Elige al menos una advertencia abajo...",
  lgTvMode: "📺 TV · La 1",
  lgStreamingMode: "▶️ Streaming",
  lgTvDesc: "Emisión TV: la edad queda fija a la derecha de La 1",
  lgStreamingDesc: "Plataforma streaming: aviso discreto que desaparece",
  lgStatusDocked: "Calificación fija junto a La 1 · Pantalla despejada",
  lgStatusClean: "Aviso retirado · Pantalla completamente limpia",
  lgStatusDocking: "Anclando edad junto al logo de La 1...",
  lgStatusFading: "Desvaneciendo aviso de contenido...",
  lgStatusIconsOnly: "Mostrando solo iconos antes de retirarse...",
  lgStatusShowing: "Mostrando calificación y advertencias...",
  lgClose: "Cerrar",
  lgLookLiquid: "Liquid Glass",
  lgLookRtve: "Línea RTVE",
  lgLookAtresmedia: "Línea Atresmedia",
  lgRtveChannelLabel: "Canal RTVE:",
  lgAtresmediaChannelLabel: "Canal Atresmedia:",
  originalTitle: "Título original:",
  byCreator: "Por",
  emojiSummary: "Resumen en emojis",
  copyEmojis: "Copiar emojis",
  copied: "¡Copiado!",
  toneComparison: "Comparativa de cambio de tono",
  warningsBreakdown: "Desglose de advertencias",
  showSpoiler: "Mostrar contexto detallado (posible spoiler)",
  hideSpoiler: "Ocultar contexto detallado",
  deleteWork: "Eliminar obra",
  scaleFooter: "Escala: 🟢 Leve · 🟡 Moderado · 🟠 Intenso · 🔴 Extremo",
  glossaryScaleTitle: "Escala de intensidad por color",
  glossaryScaleDesc:
    "Cada emoji de advertencia se acompaña de un indicador de intensidad para ayudarte a decidir rápidamente si una obra se ajusta a tu sensibilidad.",
  glossaryInCatalog: "en el catálogo",
  glossaryViewGroup: "Ver grupo",
  addModalTitle: "Clasificar nueva obra con emojis",
  addModalDesc:
    "Agrega una película, serie, novela, cómic o manga y se agrupará automáticamente en cada emoji seleccionado.",
  mediaTypeLabel: "Tipo de obra",
  titleLabel: "Título *",
  creatorLabel: "Director / Creador / Autor *",
  yearLabel: "Año",
  ageLabel: "Edad",
  genresLabel: "Géneros (comas)",
  synopsisLabel: "Sinopsis breve",
  selectWarningsLabel: "Selecciona los emojis de advertencia *",
  cancel: "Cancelar",
  saveWork: "Guardar obra",
  mediaTypes: {
    cine: { label: "Cine", plural: "Cine" },
    serie: { label: "Serie", plural: "Series" },
    novela: { label: "Novela", plural: "Novelas" },
    comic: { label: "Cómic", plural: "Cómics" },
    manga: { label: "Manga", plural: "Mangas" },
  },
  severities: {
    leve: {
      label: "Leve",
      description:
        "Menciones breves, referencias indirectas o escenas muy estilizadas.",
    },
    moderado: {
      label: "Moderado",
      description:
        "Presencia notable en escenas puntuales, sin excesivo detalle gráfico.",
    },
    intenso: {
      label: "Intenso",
      description:
        "Escenas frecuentes, emocionalmente duras o visualmente explícitas.",
    },
    extremo: {
      label: "Extremo",
      description:
        "Tema central, contenido muy gráfico o potencialmente muy perturbador.",
    },
  },
  clusters: {
    "emocional-romance": {
      label: "Romance, Spicy y Emocional",
      description: "Tensión romántica, contenido adulto, salud mental y duelo.",
    },
    "terror-oscuridad": {
      label: "Terror, Cultos y Oscuridad",
      description:
        "Sustos, horror sobrenatural, sectas, fobias y estímulos intensos.",
    },
    accion: {
      label: "Violencia, Armas y Peligro",
      description:
        "Violencia física, tiroteos, combate bélico, desastres y accidentes.",
    },
    "sociedad-poder": {
      label: "Sociedad, Crimen y Poder",
      description:
        "Temáticas sociales, mafias, intriga política, cautiverio y lenguaje.",
    },
    "psicologia-vulnerabilidad": {
      label: "Psicología y Vulnerabilidad",
      description: "Manipulación, peligro a menores, embarazo y deudas.",
    },
    "cuerpo-entorno": {
      label: "Cuerpo, Sustancias y Entorno",
      description:
        "Adicciones, contenido médico, TCA, canibalismo y bienestar animal.",
    },
  },
  emojiShortLabels: {
    spicy: "Spicy",
    sexual: "Sexual",
    "relaciones-toxicas": "Rel. tóxicas",
    "salud-mental": "Salud mental",
    perdida: "Duelo",
    terror: "Terror",
    sobrenatural: "Sobrenatural",
    sectas: "Sectas",
    fobias: "Fobias",
    sensorial: "Sensorial",
    violencia: "Violencia",
    armas: "Armas",
    guerra: "Guerra",
    desastres: "Desastres",
    accidentes: "Accidentes",
    social: "Social",
    poder: "Poder",
    crimen: "Crimen",
    cautiverio: "Cautiverio",
    lenguaje: "Lenguaje",
    manipulacion: "Manipulación",
    menores: "Menores",
    embarazo: "Embarazo",
    apuestas: "Deudas",
    sustancias: "Sustancias",
    medico: "Médico",
    alimentacion: "TCA/Cuerpo",
    canibalismo: "Canibalismo",
    animales: "Animales",
  },
  ageSounds: {
    eri: { name: "Caja musical", description: "Melodía dulce especialmente recomendada para la infancia", colorName: "Rosa (ERI)" },
    0: { name: "Arpa luminosa", description: "Arpegio cristalino y ligero para todos los públicos", colorName: "Verde (TP)" },
    7: { name: "Kalimba suave", description: "Doble pulso cálido de madera y notas alegres", colorName: "Azul (+7)" },
    12: { name: "Campana cristal", description: "Timbre limpio de vidrio con armónicos nítidos", colorName: "Amarillo (+12)" },
    16: { name: "Tensión moderna", description: "Pulso firme con armónico menor de advertencia", colorName: "Naranja (+16)" },
    18: { name: "Sub-grave cine", description: "Impacto grave cinematográfico y campana oscura", colorName: "Rojo (+18)" },
    21: { name: "Eco profundo", description: "Doble sub-grave resonante y brillo metálico intenso", colorName: "Violeta (+21)" },
  },
  toneShiftTooltip: "Esta obra cambia de tono entre etapas",
};

const EN: Dictionary = {
  appTitle: "EmojiSignal",
  headerBadgeSuffix: "Movies, Series, Novels, Comics & Manga",
  headerSubtitleStart:
    "Visual emoji classification of content warnings with",
  safeModeHighlight: "Safe Mode",
  headerSubtitleEnd: "and an age-synced Liquid Glass bar.",
  addBtnShort: "Add",
  addBtnFull: "Rate a work",
  tabByEmoji: "By Emoji",
  tabCatalog: "Catalog",
  tabGlossary: "Glossary",
  searchPlaceholder: "Search title, author, or warning...",
  searchPlaceholderShort: "Search title, author, warning...",
  filters: "Filters",
  clear: "Clear",
  resetFilters: "Reset filters",
  format: "Format",
  allFormats: "All",
  minIntensity: "Minimum intensity",
  allIntensities: "All intensities",
  intensityOrHigher: "or higher",
  onlyExtreme: "Extreme only",
  filterMode: "Filter",
  avoidMode: "Avoid",
  filterHintInclude: "Select emojis to show those groups:",
  filterHintExclude: "Select emojis you want to hide:",
  noMatchesTitle: "No works match these filters",
  noMatchesDesc:
    "Adjust the format, minimum intensity, or selected emojis in the sidebar.",
  noCatalogMatchesTitle: "No works match your current criteria",
  noCatalogMatchesDesc: "Adjust your search or clear one of the active filters.",
  workSingular: "work",
  workPlural: "works",
  viewDetails: "Details",
  levelInCategory: "Level in this category",
  addedByYou: "Added by you",
  lgCatalog: "Catalog",
  lgCustom: "Custom",
  lgWatchScreen: "Screen view",
  lgExitView: "Exit view",
  lgPlay: "Play",
  lgReplay: "Replay",
  lgSound: "Sound",
  lgMute: "Muted",
  lgToneShift: "Tone shift:",
  lgEvolving: "Evolving...",
  lgWatchEvolution: "Watch evolution",
  lgPickAgeCircle:
    "Pick an age circle (each age has its own neon color and linked sound):",
  lgQuickWarnings:
    "Warnings by group (click any chip in the bar above to cycle its intensity):",
  lgAddOwn: "Add custom:",
  lgAddPlaceholder: "e.g. Speed, Intrigue, Captivity...",
  lgAdd: "Add",
  lgEmptyCustomHint: "Choose at least one warning below...",
  lgTvMode: "📺 TV · La 1",
  lgStreamingMode: "▶️ Streaming",
  lgTvDesc: "TV broadcast: age badge docks to the right of La 1",
  lgStreamingDesc: "Streaming player: discreet advisory that fades out",
  lgStatusDocked: "Age rating docked next to La 1 · Clear screen",
  lgStatusClean: "Advisory cleared · Completely clean screen",
  lgStatusDocking: "Docking age badge next to La 1 logo...",
  lgStatusFading: "Fading out content advisory...",
  lgStatusIconsOnly: "Showing icons only before fading...",
  lgStatusShowing: "Displaying rating and content warnings...",
  lgClose: "Close",
  lgLookLiquid: "Liquid Glass",
  lgLookRtve: "RTVE Line",
  lgLookAtresmedia: "Atresmedia Line",
  lgRtveChannelLabel: "RTVE Channel:",
  lgAtresmediaChannelLabel: "Atresmedia Channel:",
  originalTitle: "Original title:",
  byCreator: "By",
  emojiSummary: "Emoji summary",
  copyEmojis: "Copy emojis",
  copied: "Copied!",
  toneComparison: "Tone-shift comparison",
  warningsBreakdown: "Content warnings breakdown",
  showSpoiler: "Show detailed context (possible spoiler)",
  hideSpoiler: "Hide detailed context",
  deleteWork: "Delete work",
  scaleFooter: "Scale: 🟢 Mild · 🟡 Moderate · 🟠 Intense · 🔴 Extreme",
  glossaryScaleTitle: "Color intensity scale",
  glossaryScaleDesc:
    "Each warning emoji includes an intensity indicator so you can quickly decide if a work fits your comfort level.",
  glossaryInCatalog: "in catalog",
  glossaryViewGroup: "View group",
  addModalTitle: "Rate a new work with emojis",
  addModalDesc:
    "Add a movie, series, novel, comic, or manga and it will automatically appear under each selected emoji.",
  mediaTypeLabel: "Work type",
  titleLabel: "Title *",
  creatorLabel: "Director / Creator / Author *",
  yearLabel: "Year",
  ageLabel: "Age",
  genresLabel: "Genres (comma-separated)",
  synopsisLabel: "Short synopsis",
  selectWarningsLabel: "Select warning emojis *",
  cancel: "Cancel",
  saveWork: "Save work",
  mediaTypes: {
    cine: { label: "Movie", plural: "Movies" },
    serie: { label: "Series", plural: "Series" },
    novela: { label: "Novel", plural: "Novels" },
    comic: { label: "Comic", plural: "Comics" },
    manga: { label: "Manga", plural: "Manga" },
  },
  severities: {
    leve: {
      label: "Mild",
      description: "Brief mentions, indirect references, or stylized scenes.",
    },
    moderado: {
      label: "Moderate",
      description: "Notable moments without excessive graphic detail.",
    },
    intenso: {
      label: "Intense",
      description: "Frequent, emotionally heavy, or visually explicit scenes.",
    },
    extremo: {
      label: "Extreme",
      description: "Central theme, highly graphic, or deeply distressing.",
    },
  },
  clusters: {
    "emocional-romance": {
      label: "Romance, Spicy & Emotional",
      description: "Romantic tension, adult content, mental health, and grief.",
    },
    "terror-oscuridad": {
      label: "Horror, Cults & Darkness",
      description: "Scares, supernatural horror, cults, phobias, and strobes.",
    },
    accion: {
      label: "Violence, Weapons & Danger",
      description: "Physical violence, gunfire, warfare, disasters, and crashes.",
    },
    "sociedad-poder": {
      label: "Society, Crime & Power",
      description: "Social issues, organized crime, politics, and captivity.",
    },
    "psicologia-vulnerabilidad": {
      label: "Psychology & Vulnerability",
      description: "Manipulation, minors in danger, pregnancy, and debt.",
    },
    "cuerpo-entorno": {
      label: "Body, Substances & Nature",
      description: "Addiction, medical content, EDs, cannibalism, and animals.",
    },
  },
  emojiShortLabels: {
    spicy: "Spicy",
    sexual: "Sexual",
    "relaciones-toxicas": "Toxic rel.",
    "salud-mental": "Mental health",
    perdida: "Grief",
    terror: "Horror",
    sobrenatural: "Supernatural",
    sectas: "Cults",
    fobias: "Phobias",
    sensorial: "Sensory",
    violencia: "Violence",
    armas: "Firearms",
    guerra: "Warfare",
    desastres: "Disasters",
    accidentes: "Accidents",
    social: "Social",
    poder: "Power",
    crimen: "Crime",
    cautiverio: "Captivity",
    lenguaje: "Language",
    manipulacion: "Gaslighting",
    menores: "Minors",
    embarazo: "Pregnancy",
    apuestas: "Debt",
    sustancias: "Substances",
    medico: "Medical",
    alimentacion: "ED / Body",
    canibalismo: "Cannibalism",
    animales: "Animals",
  },
  ageSounds: {
    eri: { name: "Music Box", description: "Gentle chime especially recommended for children", colorName: "Pink (ERI)" },
    0: { name: "Bright Harp", description: "Light crystalline arpeggio for all audiences", colorName: "Green (TP)" },
    7: { name: "Soft Kalimba", description: "Warm wooden double-tap with upbeat notes", colorName: "Blue (+7)" },
    12: { name: "Crystal Bell", description: "Clean glass bell tone with crisp harmonics", colorName: "Yellow (+12)" },
    16: { name: "Modern Tension", description: "Firm pulse with minor warning harmonic", colorName: "Orange (+16)" },
    18: { name: "Cinema Sub-Bass", description: "Deep cinematic impact with dark bell", colorName: "Red (+18)" },
    21: { name: "Deep Echo", description: "Dual resonant sub-drop with metallic sheen", colorName: "Violet (+21)" },
  },
  toneShiftTooltip: "This work shifts in tone across seasons",
};

const FR: Dictionary = {
  appTitle: "SignalÉmoji",
  headerBadgeSuffix: "Cinéma, Séries, Romans, BD & Mangas",
  headerSubtitleStart:
    "Classification visuelle par émojis des avertissements de contenu avec",
  safeModeHighlight: "Mode Sûr",
  headerSubtitleEnd: "et barre Liquid Glass sonore selon l'âge.",
  addBtnShort: "Ajouter",
  addBtnFull: "Classer une œuvre",
  tabByEmoji: "Par Émoji",
  tabCatalog: "Catalogue",
  tabGlossary: "Glossaire",
  searchPlaceholder: "Rechercher titre, auteur ou avertissement...",
  searchPlaceholderShort: "Titre, auteur, avertissement...",
  filters: "Filtres",
  clear: "Effacer",
  resetFilters: "Réinitialiser les filtres",
  format: "Format",
  allFormats: "Tous",
  minIntensity: "Intensité minimale",
  allIntensities: "Toutes les intensités",
  intensityOrHigher: "ou plus",
  onlyExtreme: "Extrême uniquement",
  filterMode: "Filtrer",
  avoidMode: "Éviter",
  filterHintInclude: "Sélectionnez des emojis pour afficher ces groupes :",
  filterHintExclude: "Sélectionnez les emojis à masquer :",
  noMatchesTitle: "Aucune œuvre ne correspond à ces filtres",
  noMatchesDesc:
    "Ajustez le format, l'intensité minimale ou les emojis sélectionnés.",
  noCatalogMatchesTitle: "Aucune œuvre ne correspond aux critères",
  noCatalogMatchesDesc:
    "Modifiez votre recherche ou désactivez un filtre actif.",
  workSingular: "œuvre",
  workPlural: "œuvres",
  viewDetails: "Détails",
  levelInCategory: "Niveau dans cette catégorie",
  addedByYou: "Ajoutée par vous",
  lgCatalog: "Catalogue",
  lgCustom: "Personnalisé",
  lgWatchScreen: "Vue écran",
  lgExitView: "Quitter",
  lgPlay: "Lire",
  lgReplay: "Rejouer",
  lgSound: "Son",
  lgMute: "Muet",
  lgToneShift: "Changement de ton :",
  lgEvolving: "Évolution...",
  lgWatchEvolution: "Voir l'évolution",
  lgPickAgeCircle:
    "Choisissez un cercle d'âge (chaque âge a sa couleur néon et son timbre) :",
  lgQuickWarnings:
    "Avertissements par bloc (cliquez sur une puce en haut pour changer son intensité) :",
  lgAddOwn: "Ajouter :",
  lgAddPlaceholder: "Ex. Vitesse, Intrigue, Captivité...",
  lgAdd: "Ajouter",
  lgEmptyCustomHint: "Choisissez au moins un avertissement ci-dessous...",
  lgTvMode: "📺 TV · La 1",
  lgStreamingMode: "▶️ Streaming",
  lgTvDesc: "Diffusion TV : l'âge reste fixé à droite du logo La 1",
  lgStreamingDesc: "Streaming : bandeau discret qui disparaît",
  lgStatusDocked: "Âge fixé à côté de La 1 · Écran dégagé",
  lgStatusClean: "Avertissement retiré · Écran totalement libre",
  lgStatusDocking: "Ancrage de l'âge à côté de La 1...",
  lgStatusFading: "Disparition du bandeau d'avertissement...",
  lgStatusIconsOnly: "Icônes seules avant disparition...",
  lgStatusShowing: "Affichage de la classification et des alertes...",
  lgClose: "Fermer",
  lgLookLiquid: "Liquid Glass",
  lgLookRtve: "Ligne RTVE",
  lgLookAtresmedia: "Ligne Atresmedia",
  lgRtveChannelLabel: "Chaîne RTVE :",
  lgAtresmediaChannelLabel: "Chaîne Atresmedia :",
  originalTitle: "Titre original :",
  byCreator: "Par",
  emojiSummary: "Résumé en emojis",
  copyEmojis: "Copier",
  copied: "Copié !",
  toneComparison: "Comparatif du changement de ton",
  warningsBreakdown: "Détail des avertissements",
  showSpoiler: "Afficher le contexte détaillé (spoiler possible)",
  hideSpoiler: "Masquer le contexte détaillé",
  deleteWork: "Supprimer",
  scaleFooter: "Échelle : 🟢 Léger · 🟡 Modéré · 🟠 Intense · 🔴 Extrême",
  glossaryScaleTitle: "Échelle d'intensité par couleur",
  glossaryScaleDesc:
    "Chaque emoji est accompagné d'un indicateur d'intensité pour évaluer rapidement la sensibilité d'une œuvre.",
  glossaryInCatalog: "au catalogue",
  glossaryViewGroup: "Voir le groupe",
  addModalTitle: "Classer une nouvelle œuvre",
  addModalDesc:
    "Ajoutez un film, une série, un roman, une BD ou un manga pour le regrouper automatiquement par emoji.",
  mediaTypeLabel: "Type d'œuvre",
  titleLabel: "Titre *",
  creatorLabel: "Réalisateur / Créateur / Auteur *",
  yearLabel: "Année",
  ageLabel: "Âge",
  genresLabel: "Genres (virgules)",
  synopsisLabel: "Synopsis bref",
  selectWarningsLabel: "Sélectionnez les emojis d'avertissement *",
  cancel: "Annuler",
  saveWork: "Enregistrer",
  mediaTypes: {
    cine: { label: "Film", plural: "Cinéma" },
    serie: { label: "Série", plural: "Séries" },
    novela: { label: "Roman", plural: "Romans" },
    comic: { label: "BD / Comic", plural: "BD / Comics" },
    manga: { label: "Manga", plural: "Mangas" },
  },
  severities: {
    leve: {
      label: "Léger",
      description: "Mentions brèves, références indirectes ou scènes stylisées.",
    },
    moderado: {
      label: "Modéré",
      description: "Présence ponctuelle sans excès graphique.",
    },
    intenso: {
      label: "Intense",
      description: "Scènes fréquentes, éprouvantes ou visuellement explicites.",
    },
    extremo: {
      label: "Extrême",
      description: "Thème central, très graphique ou particulièrement éprouvant.",
    },
  },
  clusters: {
    "emocional-romance": {
      label: "Romance, Spicy et Émotions",
      description: "Tension romantique, contenu adulte, santé mentale et deuil.",
    },
    "terror-oscuridad": {
      label: "Horreur, Sectes et Obscurité",
      description: "Frayeurs, surnaturel, sectes, phobies et flashs lumineux.",
    },
    accion: {
      label: "Violence, Armes et Danger",
      description: "Violence physique, armes à feu, guerre et catastrophes.",
    },
    "sociedad-poder": {
      label: "Société, Crime et Pouvoir",
      description: "Sujets sociaux, mafias, politique, captivité et langage.",
    },
    "psicologia-vulnerabilidad": {
      label: "Psychologie et Vulnérabilité",
      description: "Manipulation, mineurs en danger, grossesse et dettes.",
    },
    "cuerpo-entorno": {
      label: "Corps, Substances et Animaux",
      description: "Addictions, médical, TCA, cannibalisme et animaux.",
    },
  },
  emojiShortLabels: {
    spicy: "Spicy",
    sexual: "Sexuel",
    "relaciones-toxicas": "Rel. toxiques",
    "salud-mental": "Santé mentale",
    perdida: "Deuil",
    terror: "Horreur",
    sobrenatural: "Surnaturel",
    sectas: "Sectes",
    fobias: "Phobies",
    sensorial: "Sensoriel",
    violencia: "Violence",
    armas: "Armes",
    guerra: "Guerre",
    desastres: "Catastrophes",
    accidentes: "Accidents",
    social: "Social",
    poder: "Pouvoir",
    crimen: "Crime",
    cautiverio: "Captivité",
    lenguaje: "Langage",
    manipulacion: "Manipulation",
    menores: "Mineurs",
    embarazo: "Grossesse",
    apuestas: "Dettes",
    sustancias: "Substances",
    medico: "Médical",
    alimentacion: "TCA / Corps",
    canibalismo: "Cannibalisme",
    animales: "Animaux",
  },
  ageSounds: {
    eri: { name: "Boîte à musique", description: "Mélodie douce spécialement recommandée pour l'enfance", colorName: "Rose (ERI)" },
    0: { name: "Harpe lumineuse", description: "Arpège cristallin et léger tout public", colorName: "Vert (TP)" },
    7: { name: "Kalimba douce", description: "Double impulsion boisée aux notes joyeuses", colorName: "Bleu (+7)" },
    12: { name: "Cloche cristal", description: "Timbre pur de verre aux harmoniques nettes", colorName: "Jaune (+12)" },
    16: { name: "Tension moderne", description: "Impulsion ferme aux harmoniques mineures", colorName: "Orange (+16)" },
    18: { name: "Sous-grave cinéma", description: "Impact grave cinématographique et cloche sombre", colorName: "Rouge (+18)" },
    21: { name: "Écho profond", description: "Double sous-grave résonant et éclat métallique", colorName: "Violet (+21)" },
  },
  toneShiftTooltip: "Cette œuvre change de ton au fil des saisons",
};

const DE: Dictionary = {
  appTitle: "EmojiSignal",
  headerBadgeSuffix: "Filme, Serien, Romane, Comics & Manga",
  headerSubtitleStart:
    "Visuelle Emoji-Inhaltswarnungen mit",
  safeModeHighlight: "Sicherheitsmodus",
  headerSubtitleEnd: "und Liquid-Glass-Leiste mit Alterston.",
  addBtnShort: "Hinzufügen",
  addBtnFull: "Werk bewerten",
  tabByEmoji: "Nach Emoji",
  tabCatalog: "Katalog",
  tabGlossary: "Glossar",
  searchPlaceholder: "Titel, Autor oder Warnung suchen...",
  searchPlaceholderShort: "Titel, Autor, Warnung...",
  filters: "Filter",
  clear: "Leeren",
  resetFilters: "Filter zurücksetzen",
  format: "Format",
  allFormats: "Alle",
  minIntensity: "Mindestintensität",
  allIntensities: "Alle Intensitäten",
  intensityOrHigher: "oder höher",
  onlyExtreme: "Nur Extrem",
  filterMode: "Filtern",
  avoidMode: "Vermeiden",
  filterHintInclude: "Wähle Emojis, um diese Gruppen zu sehen:",
  filterHintExclude: "Wähle Emojis, die du ausblenden möchtest:",
  noMatchesTitle: "Keine Werke entsprechen diesen Filtern",
  noMatchesDesc:
    "Passe Format, Mindestintensität oder ausgewählte Emojis an.",
  noCatalogMatchesTitle: "Kein Werk erfüllt die aktuellen Kriterien",
  noCatalogMatchesDesc:
    "Ändere deine Suche oder deaktiviere aktive Filter.",
  workSingular: "Werk",
  workPlural: "Werke",
  viewDetails: "Details ansehen",
  levelInCategory: "Stufe in dieser Kategorie",
  addedByYou: "Von dir hinzugefügt",
  lgCatalog: "Katalog",
  lgCustom: "Benutzerdefiniert",
  lgWatchScreen: "Bildschirm-Vorschau",
  lgExitView: "Ansicht beenden",
  lgPlay: "Abspielen",
  lgReplay: "Wiederholen",
  lgSound: "Ton",
  lgMute: "Stumm",
  lgToneShift: "Tonwechsel:",
  lgEvolving: "Entwicklung läuft...",
  lgWatchEvolution: "Entwicklung ansehen",
  lgPickAgeCircle:
    "Wähle einen Alterskreis (jedes Alter hat seine eigene Neonfarbe und seinen Klang):",
  lgQuickWarnings:
    "Warnungen nach Block (klicke auf einen Chip oben, um die Intensität zu ändern):",
  lgAddOwn: "Eigene hinzufügen:",
  lgAddPlaceholder: "z. B. Geschwindigkeit, Intrige...",
  lgAdd: "Hinzufügen",
  lgEmptyCustomHint: "Wähle unten mindestens eine Warnung aus...",
  lgTvMode: "📺 TV · La 1",
  lgStreamingMode: "▶️ Streaming",
  lgTvDesc: "TV-Ausstrahlung: Alterskennzeichen bleibt rechts neben dem Logo",
  lgStreamingDesc: "Streaming-Plattform: dezenter Hinweis, der verschwindet",
  lgStatusDocked: "Altersfreigabe fixiert · Freier Bildschirm",
  lgStatusClean: "Hinweis ausgeblendet · Freier Bildschirm",
  lgStatusDocking: "Alterskennzeichen wird am Logo angedockt...",
  lgStatusFading: "Inhaltswarnung wird ausgeblendet...",
  lgStatusIconsOnly: "Nur Symbole vor dem Ausblenden...",
  lgStatusShowing: "Altersfreigabe und Warnungen werden angezeigt...",
  lgClose: "Schließen",
  lgLookLiquid: "Liquid Glass",
  lgLookRtve: "RTVE-Linie",
  lgLookAtresmedia: "Atresmedia-Linie",
  lgRtveChannelLabel: "RTVE-Kanal:",
  lgAtresmediaChannelLabel: "Atresmedia-Kanal:",
  originalTitle: "Originaltitel:",
  byCreator: "Von",
  emojiSummary: "Emoji-Zusammenfassung",
  copyEmojis: "Emojis kopieren",
  copied: "Kopiert!",
  toneComparison: "Tonwechsel-Vergleich",
  warningsBreakdown: "Aufschlüsselung der Warnungen",
  showSpoiler: "Detaillierten Kontext anzeigen (möglicher Spoiler)",
  hideSpoiler: "Detaillierten Kontext ausblenden",
  deleteWork: "Werk löschen",
  scaleFooter: "Skala: 🟢 Leicht · 🟡 Mittel · 🟠 Intensiv · 🔴 Extrem",
  glossaryScaleTitle: "Farbskala der Intensität",
  glossaryScaleDesc:
    "Jedes Warn-Emoji zeigt eine Intensitätsstufe, damit du schnell entscheiden kannst, ob ein Werk zu dir passt.",
  glossaryInCatalog: "im Katalog",
  glossaryViewGroup: "Gruppe ansehen",
  addModalTitle: "Neues Werk mit Emojis bewerten",
  addModalDesc:
    "Füge einen Film, eine Serie, einen Roman, einen Comic oder einen Manga hinzu.",
  mediaTypeLabel: "Werktyp",
  titleLabel: "Titel *",
  creatorLabel: "Regisseur / Schöpfer / Autor *",
  yearLabel: "Jahr",
  ageLabel: "Alter",
  genresLabel: "Genres (kommagetrennt)",
  synopsisLabel: "Kurze Zusammenfassung",
  selectWarningsLabel: "Warn-Emojis auswählen *",
  cancel: "Abbrechen",
  saveWork: "Werk speichern",
  mediaTypes: {
    cine: { label: "Film", plural: "Filme" },
    serie: { label: "Serie", plural: "Serien" },
    novela: { label: "Roman", plural: "Romane" },
    comic: { label: "Comic", plural: "Comics" },
    manga: { label: "Manga", plural: "Manga" },
  },
  severities: {
    leve: {
      label: "Leicht",
      description: "Kurze Erwähnungen, indirekte Hinweise oder stilisierte Szenen.",
    },
    moderado: {
      label: "Mittel",
      description: "Deutliche Präsenz in einzelnen Szenen ohne extreme Darstellung.",
    },
    intenso: {
      label: "Intensiv",
      description: "Häufige, emotional harte oder visuell explizite Szenen.",
    },
    extremo: {
      label: "Extrem",
      description: "Zentrales Thema, sehr grafisch oder stark verstörend.",
    },
  },
  clusters: {
    "emocional-romance": {
      label: "Romantik, Spicy & Emotionen",
      description: "Romantische Spannung, erwachsene Inhalte, psychische Gesundheit und Trauer.",
    },
    "terror-oscuridad": {
      label: "Horror, Kulte & Dunkelheit",
      description: "Schockmomente, übernatürlicher Horror, Sekten, Phobien und Reize.",
    },
    accion: {
      label: "Gewalt, Waffen & Gefahr",
      description: "Physische Gewalt, Schusswaffen, Krieg, Katastrophen und Unfälle.",
    },
    "sociedad-poder": {
      label: "Gesellschaft, Kriminalität & Macht",
      description: "Gesellschaftsthemen, Mafia, politische Intrigen, Gefangenschaft und Sprache.",
    },
    "psicologia-vulnerabilidad": {
      label: "Psychologie & Verletzlichkeit",
      description: "Manipulation, Gefahr für Minderjährige, Schwangerschaft und Schulden.",
    },
    "cuerpo-entorno": {
      label: "Körper, Substanzen & Umwelt",
      description: "Sucht, Medizin, Essstörungen, Kannibalismus und Tierwohl.",
    },
  },
  emojiShortLabels: {
    spicy: "Spicy",
    sexual: "Sexuell",
    "relaciones-toxicas": "Tox. Bez.",
    "salud-mental": "Psyche",
    perdida: "Trauer",
    terror: "Horror",
    sobrenatural: "Übernatürlich",
    sectas: "Sekten",
    fobias: "Phobien",
    sensorial: "Sensorisch",
    violencia: "Gewalt",
    armas: "Waffen",
    guerra: "Krieg",
    desastres: "Katastrophen",
    accidentes: "Unfälle",
    social: "Gesellschaft",
    poder: "Macht",
    crimen: "Kriminalität",
    cautiverio: "Gefangenschaft",
    lenguaje: "Sprache",
    manipulacion: "Manipulation",
    menores: "Minderjährige",
    embarazo: "Schwangersch.",
    apuestas: "Schulden",
    sustancias: "Substanzen",
    medico: "Medizin",
    alimentacion: "Essstörung",
    canibalismo: "Kannibalismus",
    animales: "Tiere",
  },
  ageSounds: {
    eri: { name: "Spieluhr", description: "Sanfte Melodie speziell für Kinder empfohlen", colorName: "Rosa (ERI)" },
    0: { name: "Leuchtende Harfe", description: "Kristalliner Akkord für alle Altersgruppen", colorName: "Grün (TP)" },
    7: { name: "Sanfte Kalimba", description: "Fröhlicher doppelter Holzimpuls", colorName: "Blau (+7)" },
    12: { name: "Kristallglocke", description: "Klarer Glasglockenklang mit reinen Obertönen", colorName: "Gelb (+12)" },
    16: { name: "Moderne Spannung", description: "Fester Impuls in Moll-Harmonien", colorName: "Orange (+16)" },
    18: { name: "Kino-Subbass", description: "Tiefer Kino-Impuls mit dunkler Glocke", colorName: "Rot (+18)" },
    21: { name: "Tiefes Echo", description: "Resonanter Doppel-Subbass mit Metallglanz", colorName: "Violett (+21)" },
  },
  toneShiftTooltip: "Dieses Werk wechselt zwischen den Staffeln seinen Ton",
};

const IT: Dictionary = {
  appTitle: "SegnaleEmoji",
  headerBadgeSuffix: "Film, Serie, Romanzi, Fumetti e Manga",
  headerSubtitleStart:
    "Avvisi visivi sui contenuti tramite emoji con",
  safeModeHighlight: "Modalità Sicura",
  headerSubtitleEnd: "e barra Liquid Glass con suono per età.",
  addBtnShort: "Aggiungi",
  addBtnFull: "Classifica opera",
  tabByEmoji: "Per Emoji",
  tabCatalog: "Catalogo",
  tabGlossary: "Glossario",
  searchPlaceholder: "Cerca titolo, autore o avviso...",
  searchPlaceholderShort: "Cerca titolo, autore, avviso...",
  filters: "Filtri",
  clear: "Pulisci",
  resetFilters: "Reimposta filtri",
  format: "Formato",
  allFormats: "Tutti",
  minIntensity: "Intensità minima",
  allIntensities: "Tutte le intensità",
  intensityOrHigher: "o superiore",
  onlyExtreme: "Solo Estremo",
  filterMode: "Filtra",
  avoidMode: "Evita",
  filterHintInclude: "Seleziona le emoji per vedere quei gruppi:",
  filterHintExclude: "Seleziona le emoji che preferisci nascondere:",
  noMatchesTitle: "Nessuna opera corrisponde a questi filtri",
  noMatchesDesc:
    "Modifica formato, intensità minima o emoji nel pannello laterale.",
  noCatalogMatchesTitle: "Nessuna opera soddisfa i criteri attuali",
  noCatalogMatchesDesc:
    "Modifica la ricerca o disattiva uno dei filtri attivi.",
  workSingular: "opera",
  workPlural: "opere",
  viewDetails: "Vedi dettagli",
  levelInCategory: "Livello in questa categoria",
  addedByYou: "Aggiunta da te",
  lgCatalog: "Catalogo",
  lgCustom: "Personalizzato",
  lgWatchScreen: "Anteprima schermo",
  lgExitView: "Esci vista",
  lgPlay: "Riproduci",
  lgReplay: "Ripeti",
  lgSound: "Audio",
  lgMute: "Muto",
  lgToneShift: "Cambio di tono:",
  lgEvolving: "Evoluzione...",
  lgWatchEvolution: "Vedi evoluzione",
  lgPickAgeCircle:
    "Scegli un cerchio d'età (ogni età ha colore neon e suono dedicati):",
  lgQuickWarnings:
    "Avvisi per blocco (clicca su un chip in alto per cambiare l'intensità):",
  lgAddOwn: "Aggiungi proprio:",
  lgAddPlaceholder: "Es. Velocità, Intrigo...",
  lgAdd: "Aggiungi",
  lgEmptyCustomHint: "Scegli almeno un avviso qui sotto...",
  lgTvMode: "📺 TV · La 1",
  lgStreamingMode: "▶️ Streaming",
  lgTvDesc: "Trasmissione TV: età fissa accanto al logo del canale",
  lgStreamingDesc: "Piattaforma streaming: avviso discreto che scompare",
  lgStatusDocked: "Classificazione fissata · Schermo pulito",
  lgStatusClean: "Avviso rimosso · Schermo completamente pulito",
  lgStatusDocking: "Ancoraggio età accanto al logo...",
  lgStatusFading: "Dissolvenza avviso sui contenuti...",
  lgStatusIconsOnly: "Solo icone prima di scomparire...",
  lgStatusShowing: "Visualizzazione classificazione e avvisi...",
  lgClose: "Chiudi",
  lgLookLiquid: "Liquid Glass",
  lgLookRtve: "Linea RTVE",
  lgLookAtresmedia: "Linea Atresmedia",
  lgRtveChannelLabel: "Canale RTVE:",
  lgAtresmediaChannelLabel: "Canale Atresmedia:",
  originalTitle: "Titolo originale:",
  byCreator: "Di",
  emojiSummary: "Riepilogo emoji",
  copyEmojis: "Copia emoji",
  copied: "Copiato!",
  toneComparison: "Confronto cambio di tono",
  warningsBreakdown: "Dettaglio degli avvisi",
  showSpoiler: "Mostra contesto dettagliato (possibile spoiler)",
  hideSpoiler: "Nascondi contesto dettagliato",
  deleteWork: "Elimina opera",
  scaleFooter: "Scala: 🟢 Lieve · 🟡 Moderato · 🟠 Intenso · 🔴 Estremo",
  glossaryScaleTitle: "Scala di intensità cromatica",
  glossaryScaleDesc:
    "Ogni emoji di avviso è accompagnata da un livello di intensità per aiutarti a scegliere in base alla tua sensibilità.",
  glossaryInCatalog: "nel catalogo",
  glossaryViewGroup: "Vedi gruppo",
  addModalTitle: "Classifica una nuova opera con emoji",
  addModalDesc:
    "Aggiungi un film, una serie, un romanzo, un fumetto o un manga.",
  mediaTypeLabel: "Tipo di opera",
  titleLabel: "Titolo *",
  creatorLabel: "Regista / Creatore / Autore *",
  yearLabel: "Anno",
  ageLabel: "Età",
  genresLabel: "Generi (separati da virgola)",
  synopsisLabel: "Breve sinossi",
  selectWarningsLabel: "Seleziona le emoji di avviso *",
  cancel: "Annulla",
  saveWork: "Salva opera",
  mediaTypes: {
    cine: { label: "Film", plural: "Film" },
    serie: { label: "Serie", plural: "Serie" },
    novela: { label: "Romanzo", plural: "Romanzi" },
    comic: { label: "Fumetto", plural: "Fumetti" },
    manga: { label: "Manga", plural: "Manga" },
  },
  severities: {
    leve: {
      label: "Lieve",
      description: "Menzioni brevi, riferimenti indiretti o scene stilizzate.",
    },
    moderado: {
      label: "Moderato",
      description: "Presenza notevole in alcune scene senza eccessi grafici.",
    },
    intenso: {
      label: "Intenso",
      description: "Scene frequenti, emotivamente dure o visivamente esplicite.",
    },
    extremo: {
      label: "Estremo",
      description: "Tema centrale, molto grafico o fortemente disturbante.",
    },
  },
  clusters: {
    "emocional-romance": {
      label: "Romanticismo, Spicy ed Emozioni",
      description: "Tensione romantica, contenuti adulti, salute mentale e lutto.",
    },
    "terror-oscuridad": {
      label: "Horror, Sette e Oscurità",
      description: "Spaventi, horror soprannaturale, sette, fobie e stimoli forti.",
    },
    accion: {
      label: "Violenza, Armi e Pericolo",
      description: "Violenza fisica, sparatorie, guerra, disastri e incidenti.",
    },
    "sociedad-poder": {
      label: "Società, Crimine e Potere",
      description: "Temi sociali, mafia, intrighi politici, prigionia e linguaggio.",
    },
    "psicologia-vulnerabilidad": {
      label: "Psicologia e Vulnerabilità",
      description: "Manipolazione, pericolo per minori, gravidanza e debiti.",
    },
    "cuerpo-entorno": {
      label: "Corpo, Sostanze e Ambiente",
      description: "Dipendenze, medicina, disturbi alimentari, cannibalismo e animali.",
    },
  },
  emojiShortLabels: {
    spicy: "Spicy",
    sexual: "Sessuale",
    "relaciones-toxicas": "Rel. tossiche",
    "salud-mental": "Salute ment.",
    perdida: "Lutto",
    terror: "Horror",
    sobrenatural: "Soprannat.",
    sectas: "Sette",
    fobias: "Fobie",
    sensorial: "Sensoriale",
    violencia: "Violenza",
    armas: "Armi",
    guerra: "Guerra",
    desastres: "Disastri",
    accidentes: "Incidenti",
    social: "Sociale",
    poder: "Potere",
    crimen: "Crimine",
    cautiverio: "Prigionia",
    lenguaje: "Linguaggio",
    manipulacion: "Manipolaz.",
    menores: "Minori",
    embarazo: "Gravidanza",
    apuestas: "Debiti",
    sustancias: "Sostanze",
    medico: "Medico",
    alimentacion: "DCA / Corpo",
    canibalismo: "Cannibalismo",
    animales: "Animali",
  },
  ageSounds: {
    eri: { name: "Carillon", description: "Melodia dolce consigliata per l'infanzia", colorName: "Rosa (ERI)" },
    0: { name: "Arpa luminosa", description: "Arpeggio cristallino per tutti", colorName: "Verde (TP)" },
    7: { name: "Kalimba dolce", description: "Doppio impulso legnoso allegro", colorName: "Blu (+7)" },
    12: { name: "Campana di cristallo", description: "Timbro di vetro puro con armoniche chiare", colorName: "Giallo (+12)" },
    16: { name: "Tensione moderna", description: "Impulso deciso con armoniche minori", colorName: "Arancione (+16)" },
    18: { name: "Sub-basso cinema", description: "Impatto grave cinematografico e campana scura", colorName: "Rosso (+18)" },
    21: { name: "Eco profondo", description: "Doppio sub-basso risonante con bagliore metallico", colorName: "Viola (+21)" },
  },
  toneShiftTooltip: "Quest'opera cambia tono tra una stagione e l'altra",
};

const DICTIONARIES: Record<Locale, Dictionary> = {
  es: ES,
  en: EN,
  fr: FR,
  de: DE,
  it: IT,
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "es",
  setLocale: () => {},
  t: ES,
});

const VALID_LOCALES = new Set<Locale>(["es", "en", "fr", "de", "it"]);

const localeListeners = new Set<() => void>();

function subscribeLocale(callback: () => void) {
  localeListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    localeListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getLocaleSnapshot(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (saved && VALID_LOCALES.has(saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return "es";
}

function getServerLocaleSnapshot(): Locale {
  return "es";
}

/**
 * Proveedor global de internacionalización (ES / EN / FR / DE / IT).
 * Recupera la preferencia desde localStorage y sincroniza <html lang> y document.title.
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getServerLocaleSnapshot
  );

  useEffect(() => {
    document.documentElement.classList.remove("light");
    document.documentElement.lang = locale;
    document.title = `${DICTIONARIES[locale].appTitle} — ${DICTIONARIES[locale].headerBadgeSuffix}`;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
    localeListeners.forEach((listener) => listener());
  }, []);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: DICTIONARIES[locale],
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
