"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import {
  EMOJI_CATEGORIES,
  EMOJI_CLUSTERS,
  MEDIA_TYPE_META,
  SEVERITY_META,
} from "@/data/emojiWarnings";
import { INITIAL_MEDIA_CATALOG } from "@/data/mediaCatalog";
import {
  localizeCategoryDescription,
  localizeMediaItem,
} from "@/data/mediaTranslations";
import { EmojiGroupId, MediaItem, MediaType, Severity } from "@/types/content";
import { LOCALES, useI18n } from "@/lib/i18n";
import { AddMediaModal } from "./AddMediaModal";
import { EmojiGlossary } from "./EmojiGlossary";
import { LiquidGlassRatingBar } from "./LiquidGlassRatingBar";
import { MediaCard } from "./MediaCard";
import { MediaDetailModal } from "./MediaDetailModal";
import { PreloadSplash } from "./PreloadSplash";
import {
  BookOpen,
  ChevronDown,
  Filter,
  Grid2x2,
  Layers,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

/** Modos de vista principales de la aplicación */
type ViewMode = "grouped" | "catalog" | "glossary";
/** Modo del filtro por emojis: incluir coincidencias o excluir (Modo Seguro) */
type EmojiFilterMode = "include" | "exclude";

/** Clave en localStorage donde se guardan las obras añadidas manualmente (modo local) */
const STORAGE_KEY = "senalemoji_custom_catalog_v1";

const EMPTY_MEDIA_ITEMS: MediaItem[] = [];
let cachedLocalRaw: string | null = null;
let cachedLocalItems: MediaItem[] = EMPTY_MEDIA_ITEMS;
const localCustomListeners = new Set<() => void>();

function subscribeLocalCustomItems(callback: () => void) {
  localCustomListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    localCustomListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getLocalCustomItemsSnapshot(): MediaItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedLocalRaw) return cachedLocalItems;
    cachedLocalRaw = raw;
    if (!raw) {
      cachedLocalItems = EMPTY_MEDIA_ITEMS;
      return cachedLocalItems;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedLocalItems = Array.isArray(parsed)
      ? (parsed as MediaItem[])
      : EMPTY_MEDIA_ITEMS;
    return cachedLocalItems;
  } catch {
    return EMPTY_MEDIA_ITEMS;
  }
}

function getServerCustomItemsSnapshot(): MediaItem[] {
  return EMPTY_MEDIA_ITEMS;
}

function writeLocalCustomItems(items: MediaItem[]) {
  try {
    const raw = JSON.stringify(items);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedLocalRaw = raw;
    cachedLocalItems = items;
  } catch {
    // Ignore storage errors
  }
  localCustomListeners.forEach((listener) => listener());
}

/**
 * Componente contenedor principal de SeñalEmoji.
 * Gestiona el catálogo local y las obras propias en localStorage,
 * el pop-up de filtros con Modo Seguro, desplegable de idiomas,
 * vista agrupada con desplegables cerrados por defecto y diseño responsive accesible.
 */
export function EmojiCatalogApp() {
  const { locale, setLocale, t } = useI18n();
  const baseCatalog = INITIAL_MEDIA_CATALOG;
  const customItems = useSyncExternalStore(
    subscribeLocalCustomItems,
    getLocalCustomItemsSnapshot,
    getServerCustomItemsSnapshot
  );
  const [viewMode, setViewMode] = useState<ViewMode>("grouped");
  const [mediaFilter, setMediaFilter] = useState<MediaType | "todos">("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmojis, setSelectedEmojis] = useState<EmojiGroupId[]>([]);
  const [emojiFilterMode, setEmojiFilterMode] =
    useState<EmojiFilterMode>("include");
  const [minSeverity, setMinSeverity] = useState<Severity | "todas">("todas");
  // Accordions closed by default for fast rendering & clean scanning
  const [expandedGroups, setExpandedGroups] = useState<
    Record<string, boolean>
  >({});
  const [closingGroups, setClosingGroups] = useState<Record<string, boolean>>(
    {}
  );
  const [, startTransition] = useTransition();
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [activeItem, setActiveItem] = useState<MediaItem | null>(null);
  const [featuredItemId, setFeaturedItemId] = useState<string>(
    "serie-young-justice"
  );
  const [splashMounted, setSplashMounted] = useState(true);
  const [barReadyToPlay, setBarReadyToPlay] = useState(false);
  const [initialSoundEnabled, setInitialSoundEnabled] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filtersClosing, setFiltersClosing] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  // Cierra el desplegable de idiomas al hacer clic fuera o pulsar Escape
  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLangMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [langMenuOpen]);

  const closeFiltersSmooth = useCallback(() => {
    setFiltersClosing(true);
    window.setTimeout(() => {
      setFiltersOpen(false);
      setFiltersClosing(false);
    }, 150);
  }, []);

  // Cierra el pop-up de filtros al pulsar Escape con desvanecimiento suave
  useEffect(() => {
    if (!filtersOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFiltersSmooth();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [filtersOpen, closeFiltersSmooth]);

  const activeLocaleObj =
    LOCALES.find((l) => l.id === locale) ?? LOCALES[0];

  const catalog = useMemo(
    () =>
      [...customItems, ...baseCatalog].map((item) =>
        localizeMediaItem(item, locale)
      ),
    [customItems, baseCatalog, locale]
  );

  const activeItemLocalized = useMemo(
    () => (activeItem ? localizeMediaItem(activeItem, locale) : null),
    [activeItem, locale]
  );

  const featuredItem = useMemo(
    () => catalog.find((i) => i.id === featuredItemId) ?? catalog[0],
    [catalog, featuredItemId]
  );

  const handleAddItem = (newItem: MediaItem) => {
    const updated = [newItem, ...customItems];
    writeLocalCustomItems(updated);
  };

  const handleDeleteCustom = (id: string) => {
    const updated = customItems.filter((item) => item.id !== id);
    writeLocalCustomItems(updated);
  };

  const handleSelectItem = useCallback((item: MediaItem) => {
    setActiveItem(item);
  }, []);

  const handleSelectFeaturedItem = useCallback((selected: MediaItem) => {
    setFeaturedItemId(selected.id);
  }, []);

  const handlePreloadStartBar = useCallback(
    ({ soundEnabled }: { soundEnabled: boolean }) => {
      setInitialSoundEnabled(soundEnabled);
      setBarReadyToPlay(true);
    },
    []
  );

  const handlePreloadUnmount = useCallback(() => {
    setSplashMounted(false);
  }, []);

  const toggleAccordionGroup = useCallback((categoryId: string) => {
    setExpandedGroups((prev) => {
      const currentlyOpen = !!prev[categoryId];
      if (currentlyOpen) {
        setClosingGroups((c) => ({ ...c, [categoryId]: true }));
        window.setTimeout(() => {
          setExpandedGroups((inner) => ({ ...inner, [categoryId]: false }));
          setClosingGroups((c) => {
            const next = { ...c };
            delete next[categoryId];
            return next;
          });
        }, 150);
        return prev;
      }
      return { ...prev, [categoryId]: true };
    });
  }, []);

  const toggleEmoji = (id: EmojiGroupId) => {
    startTransition(() => {
      setSelectedEmojis((prev) =>
        prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
      );
    });
  };

  const resetFilters = () => {
    setSearchQuery("");
    startTransition(() => {
      setMediaFilter("todos");
      setSelectedEmojis([]);
      setEmojiFilterMode("include");
      setMinSeverity("todas");
    });
  };

  const hasActiveFilters =
    mediaFilter !== "todos" ||
    searchQuery.trim() !== "" ||
    selectedEmojis.length > 0 ||
    minSeverity !== "todas";

  const activeFilterCount =
    (mediaFilter !== "todos" ? 1 : 0) +
    (searchQuery.trim() !== "" ? 1 : 0) +
    (minSeverity !== "todas" ? 1 : 0) +
    selectedEmojis.length;

  const minSeverityRank =
    minSeverity === "todas" ? 0 : SEVERITY_META[minSeverity].rank;

  // Filtra el catálogo usando búsqueda diferida (useDeferredValue) para evitar bloqueos al escribir
  const filteredItems = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();

    return catalog.filter((item) => {
      if (mediaFilter !== "todos" && item.type !== mediaFilter) {
        return false;
      }

      if (q) {
        const inTitle = item.title.toLowerCase().includes(q);
        const inOriginal =
          item.originalTitle?.toLowerCase().includes(q) ?? false;
        const inCreator = item.creator.toLowerCase().includes(q);
        const inGenres = item.genres.some((g) => g.toLowerCase().includes(q));
        const inWarnings = item.warnings.some((w) =>
          w.summary.toLowerCase().includes(q)
        );
        if (
          !inTitle &&
          !inOriginal &&
          !inCreator &&
          !inGenres &&
          !inWarnings
        ) {
          return false;
        }
      }

      if (minSeverityRank > 0) {
        const hasMatchingSeverity = item.warnings.some(
          (w) => SEVERITY_META[w.severity].rank >= minSeverityRank
        );
        if (!hasMatchingSeverity) return false;
      }

      if (selectedEmojis.length > 0) {
        const itemCats = new Set(item.warnings.map((w) => w.categoryId));
        if (emojiFilterMode === "include") {
          const hasAny = selectedEmojis.some((id) => itemCats.has(id));
          if (!hasAny) return false;
        } else {
          const hasForbidden = selectedEmojis.some((id) => itemCats.has(id));
          if (hasForbidden) return false;
        }
      }

      return true;
    });
  }, [
    catalog,
    mediaFilter,
    deferredSearchQuery,
    minSeverityRank,
    selectedEmojis,
    emojiFilterMode,
  ]);

  // Agrupa las obras filtradas bajo cada categoría de emoji y las ordena por severidad descendente
  const emojiGroups = useMemo(() => {
    const visibleCategories = EMOJI_CATEGORIES.filter((cat) => {
      if (selectedEmojis.length === 0) return true;
      if (emojiFilterMode === "include") {
        return selectedEmojis.includes(cat.id);
      }
      return !selectedEmojis.includes(cat.id);
    });

    return visibleCategories
      .map((category) => {
        const items = filteredItems
          .filter((item) =>
            item.warnings.some(
              (w) =>
                w.categoryId === category.id &&
                SEVERITY_META[w.severity].rank >= minSeverityRank
            )
          )
          .sort((a, b) => {
            const sevA =
              a.warnings.find((w) => w.categoryId === category.id)?.severity ??
              "leve";
            const sevB =
              b.warnings.find((w) => w.categoryId === category.id)?.severity ??
              "leve";
            return SEVERITY_META[sevB].rank - SEVERITY_META[sevA].rank;
          });

        return { category, items };
      })
      .filter((group) => group.items.length > 0);
  }, [filteredItems, selectedEmojis, emojiFilterMode, minSeverityRank]);

  // Pre-compute category counts once per catalog/mediaFilter for faster mobile renders
  const countsByCategory = useMemo(() => {
    const counts = {} as Record<EmojiGroupId, number>;
    for (const item of catalog) {
      if (mediaFilter !== "todos" && item.type !== mediaFilter) continue;
      for (const w of item.warnings) {
        counts[w.categoryId] = (counts[w.categoryId] ?? 0) + 1;
      }
    }
    return counts;
  }, [catalog, mediaFilter]);

  const handleExploreFromGlossary = (categoryId: EmojiGroupId) => {
    startTransition(() => {
      setEmojiFilterMode("include");
      setSelectedEmojis([categoryId]);
      setExpandedGroups((prev) => ({ ...prev, [categoryId]: true }));
      setViewMode("grouped");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto w-full max-w-400 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 xl:px-10">
      {splashMounted && (
        <PreloadSplash
          onStartBar={handlePreloadStartBar}
          onComplete={handlePreloadUnmount}
        />
      )}
      {/* Enlace accesible para saltar directamente al contenido principal */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-zinc-950 focus:shadow-xl"
      >
        Saltar al contenido
      </a>
      {/* Full-width responsive top bar */}
      <header className="relative z-30 mb-5 flex flex-col gap-3.5 border-b border-zinc-800/80 pb-4 sm:mb-6 sm:gap-4 sm:pb-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start justify-between gap-3 xl:block">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.svg"
                alt={t.appTitle}
                className="h-8 w-8 shrink-0 rounded-xl shadow-md sm:h-10 sm:w-10"
              />
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-3xl">
                {t.appTitle}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-200 sm:px-2.5 sm:text-[11px]">
                <Sparkles className="h-3 w-3 shrink-0" />
                {EMOJI_CATEGORIES.length} emojis · {t.headerBadgeSuffix}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-400 sm:text-sm">
              {t.headerSubtitleStart}{" "}
              <span className="font-medium text-emerald-300">
                {t.safeModeHighlight}
              </span>{" "}
              {t.headerSubtitleEnd}
            </p>
          </div>

          {/* Mobile quick CTA */}
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-colors cursor-pointer sm:hidden"
          >
            <Plus className="h-4 w-4" />
            {t.addBtnShort}
          </button>
        </div>

        {/* Navigation tabs + language switcher + desktop CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 xl:justify-end">
          {/* Language Dropdown */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={langMenuOpen}
              aria-label="Seleccionar idioma"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:border-zinc-700 hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <span aria-hidden="true">{activeLocaleObj.flag}</span>
              <span>{activeLocaleObj.name}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                  langMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label="Idiomas disponibles"
                className="ui-popover-in absolute left-0 z-50 mt-1.5 w-44 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-1.5 shadow-2xl shadow-black/85 xl:left-auto xl:right-0"
              >
                {LOCALES.map((loc) => {
                  const selected = locale === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setLocale(loc.id);
                        setLangMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 sm:py-2 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                        selected
                          ? "bg-amber-500/20 text-amber-200 font-semibold"
                          : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true">{loc.flag}</span>
                        <span>{loc.name}</span>
                      </span>
                      <span className="text-[10px] uppercase text-zinc-500">
                        {loc.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <nav
            aria-label="Modos de visualización"
            className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-1 sm:inline-flex sm:w-auto"
          >
            <button
              type="button"
              onClick={() => startTransition(() => setViewMode("grouped"))}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer sm:px-3 sm:py-1.5 ${
                viewMode === "grouped"
                  ? "bg-zinc-100 text-zinc-950 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t.tabByEmoji}</span>
            </button>
            <button
              type="button"
              onClick={() => startTransition(() => setViewMode("catalog"))}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer sm:px-3 sm:py-1.5 ${
                viewMode === "catalog"
                  ? "bg-zinc-100 text-zinc-950 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <Grid2x2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t.tabCatalog}</span>
            </button>
            <button
              type="button"
              onClick={() => startTransition(() => setViewMode("glossary"))}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer sm:px-3 sm:py-1.5 ${
                viewMode === "glossary"
                  ? "bg-zinc-100 text-zinc-950 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t.tabGlossary}</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {t.addBtnFull}
          </button>
        </div>
      </header>

      {/* Barra superior responsive de búsqueda + botón Pop-up de Filtros (visible en todas las pantallas) */}
      {viewMode !== "glossary" && (
        <div className="mb-5 space-y-2.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={t.searchPlaceholder}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/80 py-2.5 pl-10 pr-9 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:border-amber-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t.clear}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={filtersOpen}
                className={`inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  filtersOpen || activeFilterCount > 0
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                    : "border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span>{t.filters}</span>
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold leading-none text-zinc-950">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-900/70 px-3 py-2.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.clear}</span>
                </button>
              )}
            </div>
          </div>

          {/* Resumen accesible de filtros activos */}
          <div aria-live="polite" className="sr-only">
            {filteredItems.length}{" "}
            {filteredItems.length === 1 ? t.workSingular : t.workPlural}
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5">
              {mediaFilter !== "todos" && (
                <button
                  type="button"
                  onClick={() => setMediaFilter("todos")}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                >
                  <span>
                    {MEDIA_TYPE_META[mediaFilter].emoji}{" "}
                    {t.mediaTypes[mediaFilter].plural}
                  </span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {minSeverity !== "todas" && (
                <button
                  type="button"
                  onClick={() => setMinSeverity("todas")}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                >
                  <span>
                    {SEVERITY_META[minSeverity].emoji}{" "}
                    {t.severities[minSeverity].label}+
                  </span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {selectedEmojis.map((id) => {
                const cat = EMOJI_CATEGORIES.find((c) => c.id === id);
                if (!cat) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleEmoji(id)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      emojiFilterMode === "exclude"
                        ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200 line-through"
                        : `${cat.pillClasses}`
                    }`}
                  >
                    <span>
                      {cat.emoji} {t.emojiShortLabels[id]}
                    </span>
                    <X className="h-3 w-3" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Pop-up modal de filtros con desvanecimiento suave de apertura y cierre */}
      {filtersOpen && viewMode !== "glossary" && (
        <div
          className={`fixed inset-0 z-50 flex items-end justify-center bg-black/82 p-0 sm:items-center sm:p-4 ${
            filtersClosing ? "ui-backdrop-out" : "ui-backdrop-in"
          }`}
          onClick={closeFiltersSmooth}
          role="dialog"
          aria-modal="true"
          aria-labelledby="filters-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-zinc-800 bg-[#11141c] shadow-2xl shadow-black/80 sm:rounded-3xl ${
              filtersClosing ? "ui-sheet-out" : "ui-sheet-in"
            }`}
          >
            {/* Cabecera fija del pop-up */}
            <div className="flex items-center justify-between border-b border-zinc-800/90 px-5 py-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <h2
                  id="filters-modal-title"
                  className="text-base font-bold text-white"
                >
                  {t.filters}
                </h2>
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:border-zinc-700 hover:text-amber-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.clear}
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeFiltersSmooth}
                  aria-label={t.lgClose}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:border-zinc-700 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Cuerpo con scroll interno */}
            <div className="space-y-5 overflow-y-auto p-5">
              {/* Formato + Intensidad mínima */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {t.format}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        "todos",
                        "cine",
                        "serie",
                        "novela",
                        "comic",
                        "manga",
                      ] as const
                    ).map((m) => {
                      const active = mediaFilter === m;
                      const label =
                        m === "todos"
                          ? t.allFormats
                          : `${MEDIA_TYPE_META[m].emoji} ${t.mediaTypes[m].plural}`;
                      return (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setMediaFilter(m)}
                          className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                            active
                              ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
                              : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="filters-min-severity"
                    className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
                  >
                    {t.minIntensity}
                  </label>
                  <select
                    id="filters-min-severity"
                    value={minSeverity}
                    onChange={(e) =>
                      setMinSeverity(e.target.value as Severity | "todas")
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 px-3 py-2.5 text-xs font-medium text-zinc-200 focus:border-amber-400/60 focus:outline-none cursor-pointer"
                  >
                    <option value="todas">{t.allIntensities}</option>
                    <option value="moderado">
                      🟡 {t.severities.moderado.label} {t.intensityOrHigher}
                    </option>
                    <option value="intenso">
                      🟠 {t.severities.intenso.label} {t.intensityOrHigher}
                    </option>
                    <option value="extremo">🔴 {t.onlyExtreme}</option>
                  </select>
                </div>
              </div>

              {/* Filtrar vs Modo Seguro (Evitar) */}
              <div className="border-t border-zinc-800/80 pt-4">
                <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/90 p-1 text-xs">
                  <button
                    type="button"
                    aria-pressed={emojiFilterMode === "include"}
                    onClick={() => setEmojiFilterMode("include")}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition-colors cursor-pointer ${
                      emojiFilterMode === "include"
                        ? "bg-amber-500/20 text-amber-200"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {t.filterMode}
                  </button>
                  <button
                    type="button"
                    aria-pressed={emojiFilterMode === "exclude"}
                    onClick={() => setEmojiFilterMode("exclude")}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition-colors cursor-pointer ${
                      emojiFilterMode === "exclude"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.avoidMode}
                  </button>
                </div>

                <p className="mb-3 text-xs text-zinc-400">
                  {emojiFilterMode === "include"
                    ? t.filterHintInclude
                    : t.filterHintExclude}
                </p>

                <div className="space-y-4">
                  {EMOJI_CLUSTERS.map((cluster) => {
                    const clusterCats = EMOJI_CATEGORIES.filter(
                      (c) => c.clusterId === cluster.id
                    );
                    return (
                      <div key={cluster.id}>
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                          {t.clusters[cluster.id].label}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {clusterCats.map((cat) => {
                            const isSelected = selectedEmojis.includes(cat.id);
                            const count = countsByCategory[cat.id] ?? 0;

                            let buttonStyle =
                              "border-zinc-800 bg-zinc-950/75 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900";
                            if (isSelected && emojiFilterMode === "include") {
                              buttonStyle = `${cat.pillClasses} ring-1 ring-white/30 font-semibold`;
                            } else if (
                              isSelected &&
                              emojiFilterMode === "exclude"
                            ) {
                              buttonStyle =
                                "border-emerald-500/45 bg-emerald-500/15 text-emerald-200 line-through decoration-emerald-400/70";
                            }

                            return (
                              <button
                                key={cat.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => toggleEmoji(cat.id)}
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${buttonStyle}`}
                              >
                                <span
                                  className="text-sm leading-none"
                                  aria-hidden="true"
                                >
                                  {cat.emoji}
                                </span>
                                <span>{t.emojiShortLabels[cat.id]}</span>
                                <span className="rounded bg-black/30 px-1 py-0.5 text-[10px] text-zinc-400">
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Pie fijo del pop-up */}
            <div className="flex items-center justify-end gap-2 border-t border-zinc-800/90 bg-zinc-950/70 px-5 py-3.5">
              <button
                type="button"
                onClick={closeFiltersSmooth}
                className="w-full sm:w-auto rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                {t.lgClose}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lienzo principal a ancho completo */}
      <div id="main-content" className="w-full min-w-0">
          {/* Liquid Glass Single-Line Animated Rating Bar */}
          {featuredItem && (
            <LiquidGlassRatingBar
              item={featuredItem}
              catalog={catalog}
              onSelectItem={handleSelectFeaturedItem}
              variant="showcase"
              defaultSoundEnabled={initialSoundEnabled}
              readyToPlay={barReadyToPlay}
            />
          )}

          {/* VIEW 1: GROUPED BY EMOJI */}
          {viewMode === "grouped" && (
            <div className="ui-view-fade space-y-5">
              {emojiGroups.length === 0 ? (
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-10">
                  <p className="text-3xl" aria-hidden="true">
                    🔍
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-white">
                    {t.noMatchesTitle}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    {t.noMatchesDesc}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-xl bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-100 hover:bg-zinc-700 cursor-pointer"
                  >
                    {t.resetFilters}
                  </button>
                </div>
              ) : (
                emojiGroups.map(({ category, items }) => {
                  const isExpanded = !!expandedGroups[category.id];
                  const isClosingGroup = !!closingGroups[category.id];
                  const isVisuallyOpen = isExpanded && !isClosingGroup;
                  const cineCount = items.filter((i) => i.type === "cine").length;
                  const serieCount = items.filter(
                    (i) => i.type === "serie"
                  ).length;
                  const novelaCount = items.filter(
                    (i) => i.type === "novela"
                  ).length;
                  const comicCount = items.filter(
                    (i) => i.type === "comic"
                  ).length;
                  const mangaCount = items.filter(
                    (i) => i.type === "manga"
                  ).length;

                  return (
                    <section
                      key={category.id}
                      className={`cv-auto overflow-hidden rounded-3xl border bg-linear-to-b ${category.cardBorderClasses} bg-zinc-950/40 transition-colors duration-300`}
                    >
                      <button
                        type="button"
                        aria-expanded={isVisuallyOpen}
                        onClick={() => toggleAccordionGroup(category.id)}
                        className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left transition-colors duration-200 hover:bg-white/3 cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950/90 text-2xl shadow-inner"
                            aria-hidden="true"
                          >
                            {category.emoji}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-base font-bold text-white sm:text-lg">
                                {locale === "es"
                                  ? category.label
                                  : t.emojiShortLabels[category.id]}
                              </h2>
                              <span className="rounded-full border border-zinc-700/80 bg-zinc-900 px-2.5 py-0.5 text-xs font-semibold text-zinc-200">
                                {items.length}{" "}
                                {items.length === 1
                                  ? t.workSingular
                                  : t.workPlural}
                              </span>
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                              {localizeCategoryDescription(category, locale)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <div className="hidden items-center gap-2 rounded-xl border border-zinc-800/80 bg-zinc-950/70 px-3 py-1 text-xs text-zinc-300 sm:flex">
                            {cineCount > 0 && <span>🎬 {cineCount}</span>}
                            {serieCount > 0 && <span>📺 {serieCount}</span>}
                            {novelaCount > 0 && <span>📖 {novelaCount}</span>}
                            {comicCount > 0 && <span>💥 {comicCount}</span>}
                            {mangaCount > 0 && <span>🎌 {mangaCount}</span>}
                          </div>
                          <span className="rounded-xl border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400">
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                isVisuallyOpen ? "rotate-180" : ""
                              }`}
                            />
                          </span>
                        </div>
                      </button>

                      {isExpanded && (
                        <div
                          className={`border-t border-zinc-800/60 p-3.5 sm:p-5 pt-4 ${
                            isClosingGroup
                              ? "ui-accordion-out"
                              : "ui-accordion-in"
                          }`}
                        >
                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 sm:gap-4">
                            {items.map((item) => (
                              <MediaCard
                                key={`${category.id}-${item.id}`}
                                item={item}
                                highlightedCategoryId={category.id}
                                onSelect={handleSelectItem}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })
              )}
            </div>
          )}

          {/* VIEW 2: FLAT CATALOG */}
          {viewMode === "catalog" && (
            <div className="ui-view-fade">
              {filteredItems.length === 0 ? (
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-10">
                  <p className="text-3xl" aria-hidden="true">
                    🛡️
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-white">
                    {t.noCatalogMatchesTitle}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    {t.noCatalogMatchesDesc}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-xl bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-100 hover:bg-zinc-700 cursor-pointer"
                  >
                    {t.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 sm:gap-4">
                  {filteredItems.map((item) => (
                    <MediaCard
                      key={item.id}
                      item={item}
                      onSelect={handleSelectItem}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: EMOJI GLOSSARY */}
          {viewMode === "glossary" && (
            <div className="ui-view-fade">
              <EmojiGlossary
                catalog={catalog}
                onExploreCategory={handleExploreFromGlossary}
              />
            </div>
          )}
      </div>

      {/* Modals */}
      <MediaDetailModal
        item={activeItemLocalized}
        onClose={() => setActiveItem(null)}
        onDeleteCustom={handleDeleteCustom}
      />

      <AddMediaModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddItem}
      />
    </div>
  );
}
