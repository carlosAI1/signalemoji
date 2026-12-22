"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AGE_RATING_RULES,
  EMOJI_CATEGORIES,
  EMOJI_CATEGORY_MAP,
  EMOJI_CLUSTERS,
  getMinAgeForCategory,
  MEDIA_TYPE_META,
  SEVERITY_META,
} from "@/data/emojiWarnings";
import {
  AGE_SOUND_META,
  AgeBracket,
  normalizeAgeBracket,
  soundEngine,
} from "@/lib/soundEngine";
import { useI18n } from "@/lib/i18n";
import { EmojiGroupId, MediaItem, Severity } from "@/types/content";
import {
  ArrowRightLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Library,
  Music2,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

interface RatingCircleStyle {
  id: string;
  numberText: string;
  numericValue: AgeBracket;
  neonBorder: string;
  neonTint: string;
  neonDeep: string;
}

const LINKED_RATING_CIRCLES: RatingCircleStyle[] = [
  {
    id: "eri",
    numberText: "ERI",
    numericValue: "eri",
    neonBorder: "rgba(249, 168, 212, 0.98)",
    neonTint: "rgba(236, 72, 153, 0.92)",
    neonDeep: "rgba(157, 23, 77, 0.96)",
  },
  {
    id: "0",
    numberText: "TP",
    numericValue: 0,
    neonBorder: "rgba(110, 231, 183, 0.98)",
    neonTint: "rgba(16, 185, 129, 0.92)",
    neonDeep: "rgba(4, 120, 87, 0.95)",
  },
  {
    id: "7",
    numberText: "7",
    numericValue: 7,
    neonBorder: "rgba(125, 211, 252, 0.98)",
    neonTint: "rgba(14, 165, 233, 0.92)",
    neonDeep: "rgba(3, 105, 161, 0.95)",
  },
  {
    id: "12",
    numberText: "12",
    numericValue: 12,
    neonBorder: "rgba(254, 240, 138, 0.98)",
    neonTint: "rgba(234, 179, 8, 0.94)",
    neonDeep: "rgba(161, 98, 7, 0.96)",
  },
  {
    id: "16",
    numberText: "16",
    numericValue: 16,
    neonBorder: "rgba(253, 186, 116, 0.98)",
    neonTint: "rgba(249, 115, 22, 0.92)",
    neonDeep: "rgba(194, 65, 12, 0.95)",
  },
  {
    id: "18",
    numberText: "18",
    numericValue: 18,
    neonBorder: "rgba(253, 164, 175, 0.98)",
    neonTint: "rgba(239, 68, 68, 0.92)",
    neonDeep: "rgba(153, 27, 27, 0.96)",
  },
];

const SEVERITY_ORDER: Severity[] = ["leve", "moderado", "intenso", "extremo"];

type BarLook = "liquid" | "rtve" | "atresmedia";
type RtveChannelId = "la1" | "la2" | "24h" | "tdp" | "clan" | "play";
type AtresmediaChannelId =
  | "antena3"
  | "lasexta"
  | "neox"
  | "nova"
  | "mega"
  | "atreseries";

interface BroadcastChannelTheme<T extends string = string> {
  id: T;
  name: string;
  logoSrc: string;
  invertForMosca: boolean;
  shadeDark: string;
  shadeSurface: string;
  primary: string;
  shadeLight: string;
}

const RTVE_CHANNELS: BroadcastChannelTheme<RtveChannelId>[] = [
  { id: "la1", name: "La 1", logoSrc: "/la1-rtve-2026.svg", invertForMosca: true, shadeDark: "#062052", shadeSurface: "#0B357E", primary: "#006EFF", shadeLight: "#5AC8FA" },
  { id: "la2", name: "La 2", logoSrc: "/la2-rtve-2026.svg", invertForMosca: true, shadeDark: "#053336", shadeSurface: "#0A5458", primary: "#00A99D", shadeLight: "#5EEAD4" },
  { id: "24h", name: "24h", logoSrc: "/24h-rtve-2026.svg", invertForMosca: true, shadeDark: "#4A0510", shadeSurface: "#7A0A1B", primary: "#E10613", shadeLight: "#FF7085" },
  { id: "tdp", name: "tdp", logoSrc: "/tdp-rtve-2026.svg", invertForMosca: true, shadeDark: "#4F1D00", shadeSurface: "#803200", primary: "#FF6600", shadeLight: "#FFB366" },
  { id: "clan", name: "Clan", logoSrc: "/clan-rtve-2026.svg", invertForMosca: true, shadeDark: "#4F042C", shadeSurface: "#820849", primary: "#E6007E", shadeLight: "#FF7CC4" },
  { id: "play", name: "RTVE Play", logoSrc: "/rtve-play-2026.svg", invertForMosca: true, shadeDark: "#241154", shadeSurface: "#3B1D85", primary: "#6D28D9", shadeLight: "#B794F4" },
];

const ATRESMEDIA_CHANNELS: BroadcastChannelTheme<AtresmediaChannelId>[] = [
  { id: "antena3", name: "Antena 3", logoSrc: "/a3-atresmedia.svg", invertForMosca: true, shadeDark: "#3D1800", shadeSurface: "#A84400", primary: "#FF6B00", shadeLight: "#FFB26B" },
  { id: "lasexta", name: "laSexta", logoSrc: "/lasexta-atresmedia.svg", invertForMosca: true, shadeDark: "#032E19", shadeSurface: "#006B38", primary: "#00A859", shadeLight: "#5CE6A0" },
  { id: "neox", name: "Neox", logoSrc: "/neox-atresmedia.svg", invertForMosca: true, shadeDark: "#3B2D00", shadeSurface: "#8C6B00", primary: "#E5B200", shadeLight: "#FFE066" },
  { id: "nova", name: "Nova", logoSrc: "/nova-atresmedia.svg", invertForMosca: true, shadeDark: "#45061E", shadeSurface: "#910E40", primary: "#D91B60", shadeLight: "#FF75A8" },
  { id: "mega", name: "Mega", logoSrc: "/mega-atresmedia.svg", invertForMosca: true, shadeDark: "#420508", shadeSurface: "#8C0B12", primary: "#CC141D", shadeLight: "#FF6E75" },
  { id: "atreseries", name: "Atreseries", logoSrc: "/atreseries-atresmedia.svg", invertForMosca: true, shadeDark: "#032842", shadeSurface: "#005E94", primary: "#008FD5", shadeLight: "#66CCFF" },
];

interface DisplayWarningChip {
  key: string;
  emoji: string;
  meaning: string;
  severity: Severity;
  tooltip: string;
}

interface PlaybackState {
  fadingOut: boolean;
  showCircle: boolean;
  showCapsule: boolean;
  visibleChips: number;
  beatTick: number;
  haloTick: number;
  sweepTick: number;
  isPlayingMelody: boolean;
  collapsed: boolean;
  expandedChipKey: string | null;
  exiting: boolean;
  docked: boolean;
  gone: boolean;
}

const EMPTY_PLAYBACK: PlaybackState = {
  fadingOut: false,
  showCircle: false,
  showCapsule: false,
  visibleChips: 0,
  beatTick: 0,
  haloTick: 0,
  sweepTick: 0,
  isPlayingMelody: false,
  collapsed: false,
  expandedChipKey: null,
  exiting: false,
  docked: false,
  gone: false,
};

function getChipClass(look: BarLook, severity: Severity): string {
  const prefix =
    look === "rtve"
      ? "bar-chip-rtve"
      : look === "atresmedia"
        ? "bar-chip-atres"
        : "bar-chip-liquid";
  return `${prefix}-${severity}`;
}

function getRatingCircleStyle(ageRating: string): RatingCircleStyle {
  const bracket = normalizeAgeBracket(ageRating);
  return (
    LINKED_RATING_CIRCLES.find((c) => c.numericValue === bracket) ??
    LINKED_RATING_CIRCLES[1]
  );
}

interface LiquidGlassRatingBarProps {
  item: MediaItem;
  catalog?: MediaItem[];
  onSelectItem?: (item: MediaItem) => void;
  variant?: "showcase" | "compact";
  defaultSoundEnabled?: boolean;
  readyToPlay?: boolean;
}

/**
 * Barra de clasificación memoizada con desvanecimientos orgánicos y fluidez continua:
 * - Fundido suave de salida (200 ms) antes de presentar otra obra, canal o diseño.
 * - Curvas naturales largas (cubic-bezier(0.16, 1, 0.3, 1)) sin cortes ni rebotes bruscos.
 * - Disolución televisiva gradual de 1.38 s con relevo cruzado a la mosca del canal.
 */
export const LiquidGlassRatingBar = memo(function LiquidGlassRatingBar({
  item,
  catalog,
  onSelectItem,
  variant = "showcase",
  defaultSoundEnabled = true,
  readyToPlay = true,
}: LiquidGlassRatingBarProps) {
  const { t } = useI18n();
  const [barMode, setBarMode] = useState<"catalog" | "custom">("catalog");
  const [barLook, setBarLook] = useState<BarLook>("liquid");
  const [lookMenuOpen, setLookMenuOpen] = useState(false);
  const lookMenuRef = useRef<HTMLDivElement | null>(null);
  const [rtveChannelId, setRtveChannelId] = useState<RtveChannelId>("la1");
  const [atresChannelId, setAtresChannelId] =
    useState<AtresmediaChannelId>("antena3");

  const [soundEnabled, setSoundEnabled] = useState(defaultSoundEnabled);
  const [prevDefaultSound, setPrevDefaultSound] = useState(defaultSoundEnabled);
  if (prevDefaultSound !== defaultSoundEnabled) {
    setPrevDefaultSound(defaultSoundEnabled);
    setSoundEnabled(defaultSoundEnabled);
  }

  const [isPlayerMode, setIsPlayerMode] = useState(false);
  const [viewerPreset, setViewerPreset] = useState<"tv" | "streaming">("tv");
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);
  const [autoAdvancePhase, setAutoAdvancePhase] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);

  // Modo personalizado
  const [customRatingId, setCustomRatingId] = useState("18");
  const [customChips, setCustomChips] = useState<DisplayWarningChip[]>([
    {
      key: "violencia",
      emoji: "🔪",
      meaning: "Violencia",
      severity: "intenso",
      tooltip: "Violencia y gore",
    },
  ]);
  const [newCustomEmoji, setNewCustomEmoji] = useState("🏎️");
  const [newCustomMeaning, setNewCustomMeaning] = useState("");
  const [newCustomSeverity, setNewCustomSeverity] =
    useState<Severity>("intenso");

  const [playback, setPlayback] = useState<PlaybackState>(EMPTY_PLAYBACK);
  const timersRef = useRef<number[]>([]);
  const chipsScrollRef = useRef<HTMLDivElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const userInteractedRef = useRef(false);
  const hasVisibleBarRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    soundEngine.setMutedSmooth(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    hasVisibleBarRef.current = playback.showCircle && !playback.gone;
  }, [playback.showCircle, playback.gone]);

  useEffect(() => {
    soundEngine.bindGlobalUnlock();
  }, []);

  useEffect(() => {
    if (!lookMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (
        lookMenuRef.current &&
        !lookMenuRef.current.contains(e.target as Node)
      ) {
        setLookMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLookMenuOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [lookMenuOpen]);

  const [prevItemId, setPrevItemId] = useState(item.id);
  if (prevItemId !== item.id) {
    setPrevItemId(item.id);
    setActivePhaseIndex(0);
    setAutoAdvancePhase(false);
  }

  const activeMode = variant === "compact" ? "catalog" : barMode;
  const phases =
    activeMode === "catalog" && item.phases && item.phases.length > 1
      ? item.phases
      : null;
  const currentPhase = phases ? phases[activePhaseIndex] ?? phases[0] : null;

  const displayChips: DisplayWarningChip[] = useMemo(() => {
    if (activeMode === "custom") {
      return customChips.map((chip) =>
        chip.key in t.emojiShortLabels
          ? { ...chip, meaning: t.emojiShortLabels[chip.key as EmojiGroupId] }
          : chip
      );
    }
    const sourceWarnings = currentPhase ? currentPhase.warnings : item.warnings;
    return [...sourceWarnings]
      .sort(
        (a, b) => SEVERITY_META[b.severity].rank - SEVERITY_META[a.severity].rank
      )
      .map((w) => {
        const cat = EMOJI_CATEGORY_MAP[w.categoryId];
        const sevLabel = t.severities[w.severity].label;
        return {
          key: w.categoryId,
          emoji: cat.emoji,
          meaning: t.emojiShortLabels[w.categoryId],
          severity: w.severity,
          tooltip: `${t.emojiShortLabels[w.categoryId]} (${sevLabel}): ${w.summary}`,
        };
      });
  }, [activeMode, customChips, currentPhase, item.warnings, t]);

  const ratingStyle: RatingCircleStyle = useMemo(() => {
    if (activeMode === "custom") {
      return (
        LINKED_RATING_CIRCLES.find((c) => c.id === customRatingId) ??
        LINKED_RATING_CIRCLES[5]
      );
    }
    return getRatingCircleStyle(
      currentPhase ? currentPhase.ageRating : item.ageRating
    );
  }, [activeMode, customRatingId, currentPhase, item.ageRating]);

  const activeRtveChannel = useMemo(
    () => RTVE_CHANNELS.find((c) => c.id === rtveChannelId) ?? RTVE_CHANNELS[0],
    [rtveChannelId]
  );
  const activeAtresChannel = useMemo(
    () =>
      ATRESMEDIA_CHANNELS.find((c) => c.id === atresChannelId) ??
      ATRESMEDIA_CHANNELS[0],
    [atresChannelId]
  );

  const isRtveLook = barLook === "rtve";
  const isAtresLook = barLook === "atresmedia";
  const activeBroadcastChannel = isAtresLook
    ? activeAtresChannel
    : activeRtveChannel;

  const customAgeBracket: AgeBracket = useMemo(() => {
    const found = LINKED_RATING_CIRCLES.find((c) => c.id === customRatingId);
    return found ? found.numericValue : 18;
  }, [customRatingId]);

  const customAgeRule = AGE_RATING_RULES[customAgeBracket];
  const allowedSeverities: Severity[] = useMemo(() => {
    const maxRank = SEVERITY_META[customAgeRule.maxSeverity].rank;
    return SEVERITY_ORDER.filter((s) => SEVERITY_META[s].rank <= maxRank);
  }, [customAgeRule.maxSeverity]);

  const clampSeverityToAge = useCallback(
    (sev: Severity, bracket: AgeBracket): Severity => {
      const maxSev = AGE_RATING_RULES[bracket].maxSeverity;
      return SEVERITY_META[sev].rank > SEVERITY_META[maxSev].rank
        ? maxSev
        : sev;
    },
    []
  );

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const triggerPlay = useCallback(() => {
    userInteractedRef.current = true;
    void soundEngine.unlock();
    setPlayNonce((n) => n + 1);
  }, []);

  const sequenceKey =
    activeMode === "custom"
      ? `custom-${readyToPlay ? "go" : "wait"}-${customRatingId}-${customChips.map((c) => `${c.key}:${c.severity}`).join(",")}-${barLook}-${rtveChannelId}-${atresChannelId}-${isPlayerMode ? viewerPreset : "std"}-${playNonce}`
      : `${item.id}-${readyToPlay ? "go" : "wait"}-${currentPhase?.id ?? "all"}-${barLook}-${rtveChannelId}-${atresChannelId}-${isPlayerMode ? viewerPreset : "std"}-${playNonce}`;

  // Partitura temporal con fundido previo suave (sin cortes bruscos al cambiar)
  useEffect(() => {
    clearTimers();
    if (!readyToPlay) {
      return clearTimers;
    }

    const shouldPlaySound =
      userInteractedRef.current || soundEngine.isReady() || variant === "compact";
    const ageNum = ratingStyle.numericValue;
    const chipStepMs = 175;
    const softLeadOut = hasVisibleBarRef.current ? 130 : 0;

    // Si ya había una barra en pantalla, se desvanece suavemente durante 130 ms antes de brotar la nueva
    if (softLeadOut > 0) {
      timersRef.current.push(
        window.setTimeout(() => {
          setPlayback((prev) => ({
            ...prev,
            fadingOut: true,
            isPlayingMelody: false,
          }));
        }, 0)
      );

      timersRef.current.push(
        window.setTimeout(() => {
          setPlayback(EMPTY_PLAYBACK);
        }, softLeadOut)
      );
    }

    // Compás 1: Aparición orgánica del distintivo + onda acústica + motivo musical
    timersRef.current.push(
      window.setTimeout(() => {
        setPlayback({
          ...EMPTY_PLAYBACK,
          showCircle: true,
          haloTick: 1,
          isPlayingMelody: true,
        });
        if (shouldPlaySound && soundEnabledRef.current) {
          soundEngine.playCirclePop(ageNum);
        }
      }, softLeadOut + 24)
    );

    // Compás 2: Despliegue sedoso de la cápsula + caricia de luz especular
    timersRef.current.push(
      window.setTimeout(() => {
        setPlayback((prev) => ({
          ...prev,
          showCapsule: true,
          sweepTick: prev.sweepTick + 1,
        }));
        if (shouldPlaySound && soundEnabledRef.current) {
          soundEngine.playGlassExpand(ageNum);
        }
      }, softLeadOut + 185)
    );

    // Compás 3: Entrada legato superpuesta de cada chip + respiración del distintivo
    displayChips.forEach((chip, index) => {
      timersRef.current.push(
        window.setTimeout(() => {
          setPlayback((prev) => ({
            ...prev,
            visibleChips: index + 1,
            beatTick: prev.beatTick + 1,
          }));
          if (shouldPlaySound && soundEnabledRef.current) {
            soundEngine.playWarningChime(
              index,
              chip.severity,
              ageNum,
              displayChips.length
            );
          }
        }, softLeadOut + 340 + index * chipStepMs)
      );
    });

    // Compás 4: Acorde arpegiado de resolución + halo suave final
    const cadenceDelay =
      softLeadOut + 340 + displayChips.length * chipStepMs + 210;
    timersRef.current.push(
      window.setTimeout(() => {
        setPlayback((prev) => ({
          ...prev,
          haloTick: prev.haloTick + 1,
          sweepTick: prev.sweepTick + 1,
        }));
        if (shouldPlaySound && soundEnabledRef.current) {
          soundEngine.playCompleteChord(ageNum);
        }
      }, cadenceDelay)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setPlayback((prev) => ({ ...prev, isPlayingMelody: false }));
      }, cadenceDelay + 900)
    );

    if (autoAdvancePhase && phases && activePhaseIndex < phases.length - 1) {
      timersRef.current.push(
        window.setTimeout(() => {
          setActivePhaseIndex((idx) => idx + 1);
          setPlayNonce((n) => n + 1);
        }, cadenceDelay + 1450)
      );
    } else {
      if (autoAdvancePhase) {
        timersRef.current.push(
          window.setTimeout(
            () => setAutoAdvancePhase(false),
            cadenceDelay + 280
          )
        );
      }

      // Compás 5: Plegado orgánico en cascada (opacidad + ancho fluido)
      if (displayChips.length > 0) {
        timersRef.current.push(
          window.setTimeout(() => {
            setPlayback((prev) => ({ ...prev, collapsed: true }));
            if (shouldPlaySound && soundEnabledRef.current && !isPlayerMode) {
              soundEngine.playGlassExit();
            }
          }, cadenceDelay + 1750)
        );
      }

      // Compás 6 (TV / Streaming): Disolución rápida y suave de 520 ms con relevo cruzado a la mosca
      if (isPlayerMode) {
        const exitStart =
          cadenceDelay + (displayChips.length > 0 ? 2800 : 1800);
        timersRef.current.push(
          window.setTimeout(() => {
            setPlayback((prev) => ({ ...prev, exiting: true }));
            if (shouldPlaySound && soundEnabledRef.current) {
              soundEngine.playGlassExit();
            }
          }, exitStart)
        );
        // A mitad de la disolución, brota suavemente el distintivo junto a la mosca del canal
        timersRef.current.push(
          window.setTimeout(() => {
            setPlayback((prev) => ({ ...prev, docked: true }));
          }, exitStart + 220)
        );
        timersRef.current.push(
          window.setTimeout(() => {
            setPlayback((prev) => ({ ...prev, gone: true }));
          }, exitStart + 540)
        );
      }
    }

    return clearTimers;
  }, [
    sequenceKey,
    readyToPlay,
    clearTimers,
    displayChips,
    ratingStyle.numericValue,
    autoAdvancePhase,
    phases,
    activePhaseIndex,
    isPlayerMode,
    variant,
  ]);

  // Auto-scroll diferido a rAF solo si la tira desborda en pantallas pequeñas
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const el = chipsScrollRef.current;
      if (!el) return;
      if (playback.collapsed) {
        if (el.scrollLeft > 0) {
          el.scrollTo({ left: 0, behavior: "smooth" });
        }
      } else if (
        playback.visibleChips > 0 &&
        el.scrollWidth > el.clientWidth + 4
      ) {
        el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [playback.visibleChips, playback.collapsed]);

  const ageSoundMeta = AGE_SOUND_META[ratingStyle.numericValue];
  const localizedSound = t.ageSounds[ratingStyle.numericValue];

  const handleSelectCustomAge = (circle: RatingCircleStyle) => {
    const nextBracket = circle.numericValue;
    const nextRule = AGE_RATING_RULES[nextBracket];
    setCustomRatingId(circle.id);
    setCustomChips((prev) =>
      prev
        .filter((chip) => {
          if (chip.key.startsWith("custom-")) return true;
          return nextRule.allowedCategories.includes(chip.key as EmojiGroupId);
        })
        .map((chip) => {
          const clamped = clampSeverityToAge(chip.severity, nextBracket);
          return clamped === chip.severity
            ? chip
            : { ...chip, severity: clamped };
        })
    );
    setNewCustomSeverity((prev) => clampSeverityToAge(prev, nextBracket));
    if (!soundEnabled) setSoundEnabled(true);
    triggerPlay();
  };

  const handleReplay = () => {
    setAutoAdvancePhase(false);
    triggerPlay();
  };

  const handlePlayToneShift = () => {
    if (!phases) return;
    setActivePhaseIndex(0);
    setAutoAdvancePhase(true);
    triggerPlay();
  };

  const handleStepItem = (direction: -1 | 1) => {
    if (!catalog || catalog.length === 0 || !onSelectItem) return;
    const currentIndex = catalog.findIndex((c) => c.id === item.id);
    const nextIndex =
      (currentIndex + direction + catalog.length) % catalog.length;
    triggerPlay();
    onSelectItem(catalog[nextIndex]);
  };

  const togglePresetCategory = (categoryId: EmojiGroupId) => {
    if (!customAgeRule.allowedCategories.includes(categoryId)) return;
    setCustomChips((prev) => {
      const activeChip = prev.find((c) => c.key === categoryId);
      if (activeChip) {
        const currIdx = allowedSeverities.indexOf(activeChip.severity);
        const nextIdx =
          currIdx === -1 ? 0 : (currIdx + 1) % allowedSeverities.length;
        const nextSev = allowedSeverities[nextIdx];
        return prev.map((chip) =>
          chip.key === categoryId
            ? {
                ...chip,
                severity: nextSev,
                tooltip: `${chip.emoji} ${chip.meaning} (${SEVERITY_META[nextSev].label})`,
              }
            : chip
        );
      }
      const cat = EMOJI_CATEGORY_MAP[categoryId];
      const defaultSev = clampSeverityToAge("moderado", customAgeBracket);
      return [
        ...prev,
        {
          key: categoryId,
          emoji: cat.emoji,
          meaning: cat.shortLabel,
          severity: defaultSev,
          tooltip: cat.label,
        },
      ];
    });
    triggerPlay();
  };

  const handleAddCustomChip = (e: React.FormEvent) => {
    e.preventDefault();
    const emoji = newCustomEmoji.trim() || "⚠️";
    const meaning = newCustomMeaning.trim();
    if (!meaning) return;
    const safeSeverity = clampSeverityToAge(
      newCustomSeverity,
      customAgeBracket
    );
    setCustomChips((prev) => [
      ...prev,
      {
        key: `custom-${Date.now()}`,
        emoji,
        meaning,
        severity: safeSeverity,
        tooltip: `${emoji} ${meaning} (${SEVERITY_META[safeSeverity].label})`,
      },
    ]);
    setNewCustomMeaning("");
    triggerPlay();
  };

  const cycleChipSeverity = (key: string) => {
    if (allowedSeverities.length <= 1) return;
    setCustomChips((prev) =>
      prev.map((chip) => {
        if (chip.key !== key) return chip;
        const currIdx = allowedSeverities.indexOf(chip.severity);
        const nextIdx =
          currIdx === -1 ? 0 : (currIdx + 1) % allowedSeverities.length;
        const nextSev = allowedSeverities[nextIdx];
        return {
          ...chip,
          severity: nextSev,
          tooltip: `${chip.emoji} ${chip.meaning} (${SEVERITY_META[nextSev].label})`,
        };
      })
    );
    triggerPlay();
  };

  const removeCustomChip = (key: string) => {
    setCustomChips((prev) => prev.filter((c) => c.key !== key));
    triggerPlay();
  };

  const capsuleStyleVars: React.CSSProperties | undefined = isRtveLook
    ? ({
        "--rtve-dark": activeRtveChannel.shadeDark,
        "--rtve-surface": activeRtveChannel.shadeSurface,
        "--rtve-primary": activeRtveChannel.primary,
        "--rtve-light": activeRtveChannel.shadeLight,
      } as React.CSSProperties)
    : isAtresLook
      ? ({
          "--atres-dark": activeAtresChannel.shadeDark,
          "--atres-mid": activeAtresChannel.shadeSurface,
          "--atres-primary": activeAtresChannel.primary,
          "--atres-light": activeAtresChannel.shadeLight,
        } as React.CSSProperties)
      : undefined;

  const badgeStyleVars = {
    "--circle-neon": ratingStyle.neonBorder,
    "--circle-tint": ratingStyle.neonTint,
    "--circle-deep": ratingStyle.neonDeep,
  } as React.CSSProperties;

  const melodicEqualizer =
    playback.isPlayingMelody && soundEnabled ? (
      <span
        aria-hidden="true"
        className="ui-view-fade ml-1 inline-flex items-end gap-0.5 h-3"
      >
        <span
          className="bar-eq-bar bg-amber-300"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="bar-eq-bar bg-amber-400"
          style={{ animationDelay: "140ms" }}
        />
        <span
          className="bar-eq-bar bg-amber-200"
          style={{ animationDelay: "280ms" }}
        />
        <span
          className="bar-eq-bar bg-amber-400"
          style={{ animationDelay: "90ms" }}
        />
      </span>
    ) : null;

  const singleLineCapsule = (
    <div
      className={`relative flex min-h-16 w-full max-w-full items-center py-1.5 ${
        playback.fadingOut ? "bar-anim-soft-out" : ""
      }`}
    >
      <div
        style={capsuleStyleVars}
        className={`relative inline-flex max-w-full items-center flex-nowrap transition-[background-color,border-color] duration-300 ${
          isRtveLook
            ? "rounded-2xl"
            : isAtresLook
              ? "rounded-xl"
              : "rounded-full"
        } ${
          displayChips.length === 0
            ? "gap-0 p-1.5"
            : "gap-2 sm:gap-2.5 px-2.5 py-2"
        } ${
          playback.showCapsule
            ? `${
                isRtveLook
                  ? "bar-look-rtve"
                  : isAtresLook
                    ? "bar-look-atres"
                    : "bar-look-liquid"
              } bar-anim-capsule`
            : "border border-transparent bg-transparent"
        }`}
      >
        {playback.showCapsule && playback.sweepTick > 0 && (
          <div className="bar-light-overlay" aria-hidden="true">
            <div key={playback.sweepTick} className="bar-light-ribbon" />
          </div>
        )}

        {playback.showCircle ? (
          <div
            title={`${ratingStyle.numberText} · ${localizedSound.name}`}
            aria-label={ratingStyle.numberText}
            style={badgeStyleVars}
            className={`${
              isRtveLook
                ? "bar-badge-rtve rounded-full"
                : isAtresLook
                  ? "bar-badge-atres rounded-lg"
                  : "bar-badge-liquid rounded-full"
            } bar-anim-pop relative z-10 flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center font-quicksand font-bold tracking-tight select-none ${
              ratingStyle.numberText.length >= 3
                ? "text-xs sm:text-sm"
                : "text-base sm:text-lg"
            }`}
          >
            {playback.haloTick > 0 && (
              <span
                key={`halo-${playback.haloTick}`}
                aria-hidden="true"
                className="bar-soundwave-ring"
              />
            )}
            <span
              key={`beat-${playback.beatTick}`}
              className={`bar-badge-text inline-flex items-center justify-center ${
                playback.beatTick > 0 ? "bar-anim-beat" : ""
              }`}
            >
              {ratingStyle.numberText}
            </span>
          </div>
        ) : (
          <div className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-full opacity-0" />
        )}

        {playback.showCapsule && displayChips.length > 0 && (
          <div
            aria-hidden="true"
            className={`h-6 w-0.5 shrink-0 transition-opacity duration-500 ${
              isRtveLook || isAtresLook
                ? "rounded-full opacity-85"
                : "bg-linear-to-b from-transparent via-white/35 to-transparent"
            }`}
            style={
              isRtveLook || isAtresLook
                ? { backgroundColor: activeBroadcastChannel.shadeLight }
                : undefined
            }
          />
        )}

        {displayChips.length > 0 && (
          <div
            ref={chipsScrollRef}
            className="relative z-10 flex min-w-0 flex-1 items-center flex-nowrap whitespace-nowrap gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pr-1"
          >
            {displayChips.slice(0, playback.visibleChips).map((chip, index) => {
              const isExpanded =
                !playback.collapsed || playback.expandedChipKey === chip.key;
              const collapseDelay =
                playback.collapsed && playback.expandedChipKey !== chip.key
                  ? `${index * 48}ms`
                  : "0ms";

              return (
                <button
                  key={chip.key}
                  type="button"
                  title={chip.tooltip}
                  aria-expanded={isExpanded}
                  onClick={() => {
                    if (
                      playback.collapsed &&
                      playback.expandedChipKey !== chip.key
                    ) {
                      setPlayback((prev) => ({
                        ...prev,
                        expandedChipKey: chip.key,
                      }));
                      if (soundEnabledRef.current) {
                        soundEngine.playWarningChime(
                          index,
                          chip.severity,
                          ratingStyle.numericValue,
                          displayChips.length
                        );
                      }
                      return;
                    }
                    if (activeMode === "custom") {
                      cycleChipSeverity(chip.key);
                    } else if (playback.collapsed) {
                      setPlayback((prev) => ({
                        ...prev,
                        expandedChipKey: null,
                      }));
                    }
                  }}
                  className={`${getChipClass(barLook, chip.severity)} bar-anim-chip inline-flex shrink-0 items-center ${
                    isRtveLook
                      ? "rounded-xl"
                      : isAtresLook
                        ? "rounded-lg"
                        : "rounded-full"
                  } px-2.5 py-1.5 text-xs font-semibold transition-transform duration-200 hover:brightness-110 active:scale-97 cursor-pointer`}
                >
                  <span
                    className="bar-anim-emoji text-base leading-none"
                    aria-hidden="true"
                  >
                    {chip.emoji}
                  </span>
                  <span
                    style={{ transitionDelay: collapseDelay }}
                    className={`bar-chip-label-wrap ${
                      isExpanded ? "" : "is-collapsed"
                    }`}
                  >
                    <span className="bar-chip-label-inner tracking-tight">
                      {chip.meaning}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const phaseSwitcherBar = phases ? (
    <div className="ui-view-fade relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/20 bg-zinc-950/65 px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
          <ArrowRightLeft className="h-3.5 w-3.5" />
          {t.lgToneShift}
        </span>
        {phases.map((phase, idx) => {
          const active = idx === activePhaseIndex;
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => {
                setAutoAdvancePhase(false);
                setActivePhaseIndex(idx);
                triggerPlay();
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-medium transition-colors duration-200 cursor-pointer ${
                active
                  ? "border-white/30 bg-white/15 text-white shadow-sm"
                  : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span>{phase.label}</span>
              <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                {phase.ageRating}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handlePlayToneShift}
        className={`inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 sm:py-1 text-[11px] font-semibold transition-colors duration-200 cursor-pointer ${
          autoAdvancePhase
            ? "border-amber-400/60 bg-amber-500/25 text-amber-100"
            : "border-amber-500/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
        }`}
      >
        <Play className="h-3 w-3 fill-current" />
        {autoAdvancePhase ? t.lgEvolving : t.lgWatchEvolution}
      </button>

      {currentPhase && (
        <p
          key={currentPhase.id}
          className="ui-view-fade w-full text-[11px] text-zinc-400"
        >
          <strong className="text-zinc-200">
            {currentPhase.label} ({currentPhase.years}):
          </strong>{" "}
          {currentPhase.toneNote}
        </p>
      )}
    </div>
  ) : null;

  if (variant === "compact") {
    return (
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            <Sparkles className="h-3 w-3 text-amber-300" />
            Liquid Glass · {ageSoundMeta.emoji} {localizedSound.name}
            {melodicEqualizer}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-700 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              <Play className="h-3 w-3 fill-current" />
              {t.lgReplay}
            </button>
            <button
              type="button"
              onClick={() => {
                void soundEngine.unlock();
                setSoundEnabled((s) => !s);
              }}
              aria-label={soundEnabled ? "Silenciar sonido" : "Activar sonido"}
              className={`rounded-lg border p-1 transition-colors duration-200 cursor-pointer ${
                soundEnabled
                  ? "border-amber-500/35 bg-amber-500/15 text-amber-200"
                  : "border-zinc-800 bg-zinc-900 text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
        {phaseSwitcherBar}
        {singleLineCapsule}
      </div>
    );
  }

  const typeMeta = MEDIA_TYPE_META[item.type];

  return (
    <section
      aria-label="Animación de advertencias de contenido"
      className="relative z-20 mb-5 sm:mb-6 overflow-visible rounded-2xl sm:rounded-3xl border border-white/10 bg-linear-to-br from-zinc-900/80 via-[#0f131d]/90 to-zinc-950/90 p-3.5 sm:p-5 shadow-2xl shadow-black/50"
    >
      <div className="relative z-30 mb-3 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div className="grid w-full grid-cols-2 rounded-xl border border-white/10 bg-zinc-950/80 p-0.5 text-xs sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => {
                setBarMode("catalog");
                triggerPlay();
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 sm:py-1 font-medium transition-colors duration-200 cursor-pointer ${
                barMode === "catalog"
                  ? "bg-white/15 text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Library className="h-3.5 w-3.5" />
              {t.lgCatalog}
            </button>
            <button
              type="button"
              onClick={() => {
                setBarMode("custom");
                triggerPlay();
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 sm:py-1 font-medium transition-colors duration-200 cursor-pointer ${
                barMode === "custom"
                  ? "bg-amber-500/20 text-amber-200"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t.lgCustom}
            </button>
          </div>

          {/* Desplegable de diseños de barra */}
          <div ref={lookMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLookMenuOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={lookMenuOpen}
              aria-label="Elegir diseño de barra"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-950/90 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:border-white/25 hover:bg-zinc-900 transition-colors duration-200 cursor-pointer"
            >
              {barLook === "liquid" ? (
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-xs transition-colors duration-300"
                  style={{
                    backgroundColor:
                      barLook === "rtve"
                        ? activeRtveChannel.primary
                        : activeAtresChannel.primary,
                  }}
                />
              )}
              <span>
                {barLook === "liquid"
                  ? t.lgLookLiquid
                  : barLook === "rtve"
                    ? t.lgLookRtve
                    : t.lgLookAtresmedia}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  lookMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {lookMenuOpen && (
              <div
                role="listbox"
                aria-label="Diseños de barra disponibles"
                className="ui-popover-in absolute left-0 z-50 mt-1.5 w-48 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-1 shadow-2xl shadow-black/80"
              >
                {(
                  [
                    { id: "liquid" as const, label: t.lgLookLiquid, dotColor: null },
                    { id: "rtve" as const, label: t.lgLookRtve, dotColor: activeRtveChannel.primary },
                    { id: "atresmedia" as const, label: t.lgLookAtresmedia, dotColor: activeAtresChannel.primary },
                  ] as const
                ).map((option) => {
                  const selected = barLook === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setBarLook(option.id);
                        setLookMenuOpen(false);
                        triggerPlay();
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        selected
                          ? "bg-white/12 text-white font-semibold"
                          : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                      }`}
                    >
                      {option.dotColor ? (
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-xs"
                          style={{ backgroundColor: option.dotColor }}
                        />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      )}
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {barMode === "catalog" ? (
            <span
              key={item.id}
              className="ui-view-fade inline-flex flex-wrap items-center gap-1.5 text-xs text-zinc-400"
            >
              <span>
                {typeMeta.emoji}{" "}
                <strong className="text-zinc-200">{item.title}</strong> (
                {item.year})
              </span>
              <span className="text-zinc-600">·</span>
              <span className="inline-flex items-center gap-1 text-amber-200/85">
                <span>{ageSoundMeta.emoji}</span>
                <span>{localizedSound.name}</span>
                {melodicEqualizer}
              </span>
            </span>
          ) : (
            <span className="ui-view-fade inline-flex flex-wrap items-center gap-1 text-xs text-amber-200/90">
              <Music2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                {ageSoundMeta.emoji} {localizedSound.name}
              </span>
              {melodicEqualizer}
              <span className="hidden sm:inline text-zinc-400">
                — {localizedSound.description}
              </span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {barMode === "catalog" &&
            catalog &&
            catalog.length > 1 &&
            onSelectItem && (
              <div className="flex w-full sm:w-auto items-center rounded-xl border border-zinc-800 bg-zinc-950/80 p-0.5">
                <button
                  type="button"
                  onClick={() => handleStepItem(-1)}
                  aria-label="Obra anterior"
                  className="rounded-lg p-2 sm:p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-200 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <select
                  aria-label="Elegir obra para la animación"
                  value={item.id}
                  onChange={(e) => {
                    const found = catalog.find((c) => c.id === e.target.value);
                    if (found) {
                      triggerPlay();
                      onSelectItem(found);
                    }
                  }}
                  className="min-w-0 flex-1 sm:flex-none sm:max-w-50 bg-transparent px-2 py-1.5 sm:py-1 text-xs font-medium text-zinc-200 focus:outline-none cursor-pointer"
                >
                  {catalog.map((c) => (
                    <option
                      key={c.id}
                      value={c.id}
                      className="bg-zinc-900 text-zinc-100"
                    >
                      {MEDIA_TYPE_META[c.type].emoji} {c.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleStepItem(1)}
                  aria-label="Siguiente obra"
                  className="rounded-lg p-2 sm:p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors duration-200 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

          <div className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlayerMode((prev) => !prev);
                triggerPlay();
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-2 sm:py-1.5 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                isPlayerMode
                  ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-100"
                  : "border-white/15 bg-white/5 text-zinc-200 hover:bg-white/15"
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {isPlayerMode ? t.lgExitView : t.lgWatchScreen}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 sm:px-3 py-2 sm:py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors duration-200 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
              <span className="truncate">{t.lgPlay}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next && !playback.isPlayingMelody) {
                  triggerPlay();
                }
              }}
              aria-label={soundEnabled ? t.lgMute : t.lgSound}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-2 sm:py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer ${
                soundEnabled
                  ? "border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.lgSound}</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.lgMute}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Selector de canales RTVE / Atresmedia */}
      {(isRtveLook || isAtresLook) && (
        <div
          key={barLook}
          className="ui-view-fade relative z-10 mb-2.5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-zinc-950/70 px-3 py-2"
        >
          <span className="mr-1 text-[11px] font-semibold text-zinc-400">
            {isAtresLook ? t.lgAtresmediaChannelLabel : t.lgRtveChannelLabel}
          </span>
          {(isAtresLook ? ATRESMEDIA_CHANNELS : RTVE_CHANNELS).map((ch) => {
            const selected = isAtresLook
              ? ch.id === atresChannelId
              : ch.id === rtveChannelId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  if (isAtresLook) {
                    setAtresChannelId(ch.id as AtresmediaChannelId);
                  } else {
                    setRtveChannelId(ch.id as RtveChannelId);
                  }
                  triggerPlay();
                }}
                style={
                  selected
                    ? {
                        borderColor: ch.shadeLight,
                        backgroundColor: ch.shadeSurface,
                      }
                    : undefined
                }
                className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors duration-200 cursor-pointer ${
                  selected
                    ? "text-white shadow-sm"
                    : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:text-zinc-100"
                }`}
              >
                <span
                  className="flex h-5 w-7 items-center justify-center rounded-md px-1"
                  style={{ backgroundColor: ch.primary }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ch.logoSrc}
                    alt={ch.name}
                    className={`max-h-3.5 max-w-full object-contain ${
                      ch.invertForMosca ? "brightness-0 invert" : ""
                    }`}
                  />
                </span>
                <span>{ch.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {phaseSwitcherBar}

      {/* Barra estándar o Vista simulada TV / Streaming */}
      {isPlayerMode ? (
        <div className="ui-view-fade mt-2 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-white/10 bg-zinc-950/85 p-0.5 text-[11px]">
              {(
                [
                  { id: "tv", label: t.lgTvMode },
                  { id: "streaming", label: t.lgStreamingMode },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setViewerPreset(preset.id);
                    triggerPlay();
                  }}
                  className={`rounded-lg px-2.5 py-1 font-medium transition-colors duration-200 cursor-pointer ${
                    viewerPreset === preset.id
                      ? "bg-white/15 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-zinc-500">
              {viewerPreset === "tv" ? t.lgTvDesc : t.lgStreamingDesc}
            </span>
          </div>

          <div
            className={`relative aspect-video max-h-105 w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-colors duration-500 ${
              viewerPreset === "streaming"
                ? "bg-linear-to-br from-[#10131e] via-[#0a0d15] to-[#06070c]"
                : "bg-linear-to-br from-[#0e1522] via-[#090d16] to-[#06080e]"
            }`}
          >
            {!playback.gone && (
              <div
                className={`absolute left-2 right-2 top-1 z-20 origin-top-left scale-[0.58] sm:left-3.5 sm:top-2 sm:scale-[0.62] md:scale-[0.66] ${
                  playback.exiting ? "bar-anim-exit pointer-events-none" : ""
                }`}
              >
                {singleLineCapsule}
              </div>
            )}

            {viewerPreset === "tv" && (
              <div
                aria-label={
                  isRtveLook || isAtresLook
                    ? activeBroadcastChannel.name
                    : "La 1 RTVE"
                }
                className="pointer-events-none absolute bottom-11 right-4 z-20 flex items-end gap-1.5 select-none opacity-90 sm:bottom-13 sm:right-5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    isRtveLook || isAtresLook
                      ? activeBroadcastChannel.logoSrc
                      : "/la1-rtve-2026.svg"
                  }
                  alt={
                    isRtveLook || isAtresLook
                      ? activeBroadcastChannel.name
                      : "La 1 de RTVE"
                  }
                  className="rtve-mosca-svg h-6 w-auto max-w-20 object-contain opacity-95 sm:h-7"
                />
                {playback.docked && (
                  <div
                    title={ratingStyle.numberText}
                    style={badgeStyleVars}
                    className={`${
                      isRtveLook
                        ? "bar-badge-rtve rounded-full"
                        : isAtresLook
                          ? "bar-badge-atres rounded-sm"
                          : "bar-badge-liquid rounded-full"
                    } bar-anim-dock mb-0.5 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center font-quicksand font-bold leading-none ${
                      ratingStyle.numberText.length >= 3
                        ? "text-[6px] sm:text-[7px]"
                        : "text-[8px] sm:text-[9px]"
                    }`}
                  >
                    <span className="bar-badge-text">
                      {ratingStyle.numberText}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center select-none">
              <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-zinc-500">
                {viewerPreset === "tv"
                  ? t.lgTvMode
                  : `${t.mediaTypes[item.type].label} · T1 E1 · 4K HDR`}
              </span>
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-white/85 sm:text-2xl">
                {activeMode === "custom" ? t.lgCustom : item.title}
              </h3>
              <p className="mt-1.5 text-[11px] text-zinc-400/85 transition-opacity duration-300">
                {playback.gone
                  ? viewerPreset === "tv"
                    ? t.lgStatusDocked
                    : t.lgStatusClean
                  : playback.exiting
                    ? viewerPreset === "tv"
                      ? t.lgStatusDocking
                      : t.lgStatusFading
                    : playback.collapsed
                      ? t.lgStatusIconsOnly
                      : t.lgStatusShowing}
              </p>
            </div>

            <div className="absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-black/80 via-black/35 to-transparent px-4 pb-2.5 pt-6">
              <div className="mb-2 flex items-center gap-2.5">
                {viewerPreset === "streaming" && (
                  <span className="font-mono text-[10px] text-zinc-400">
                    00:08
                  </span>
                )}
                <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/15">
                  <div
                    key={sequenceKey}
                    className={`bar-anim-progress h-full w-full rounded-full ${
                      viewerPreset === "tv"
                        ? "bg-sky-400/75"
                        : "bg-amber-400/85"
                    }`}
                  />
                </div>
                {viewerPreset === "streaming" && (
                  <span className="font-mono text-[10px] text-zinc-500">
                    54:20
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                <span className="truncate font-medium text-zinc-300/90">
                  {viewerPreset === "tv" ? t.lgTvMode : t.lgStreamingMode}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/8 px-2.5 py-1 text-zinc-200 hover:bg-white/15 transition-colors duration-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t.lgReplay}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlayerMode(false)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900/70 px-2.5 py-1 text-zinc-300 hover:text-white transition-colors duration-200 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    {t.lgClose}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        singleLineCapsule
      )}

      {/* Controles del Modo Personalizado */}
      {barMode === "custom" && (
        <div className="ui-view-fade relative z-10 mt-4 space-y-4 rounded-2xl border border-white/10 bg-zinc-950/65 p-4">
          <div>
            <p className="mb-2.5 text-xs font-medium text-zinc-400">
              {t.lgPickAgeCircle}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              {LINKED_RATING_CIRCLES.map((circle) => {
                const selected = customRatingId === circle.id;
                const soundMeta = AGE_SOUND_META[circle.numericValue];
                const soundText = t.ageSounds[circle.numericValue];
                return (
                  <button
                    key={circle.id}
                    type="button"
                    onClick={() => handleSelectCustomAge(circle)}
                    title={`${soundText.colorName} · ${soundText.name}`}
                    className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs transition-colors duration-200 cursor-pointer ${
                      selected
                        ? "border-white/40 bg-white/15 text-white"
                        : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <span
                      style={
                        {
                          "--circle-neon": circle.neonBorder,
                          "--circle-tint": circle.neonTint,
                          "--circle-deep": circle.neonDeep,
                        } as React.CSSProperties
                      }
                      className={`bar-badge-liquid flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-quicksand font-bold text-white ${
                        circle.numberText.length >= 3
                          ? "text-[9px]"
                          : "text-xs"
                      }`}
                    >
                      {circle.numberText}
                    </span>
                    <span className="truncate font-medium">
                      {soundMeta.emoji} {soundText.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-zinc-400">
                {t.lgQuickWarnings}{" "}
                <strong className="text-zinc-200">
                  {customAgeBracket === "eri"
                    ? "ERI"
                    : customAgeBracket === 0
                      ? "TP"
                      : `+${customAgeBracket}`}
                </strong>{" "}
                ·{" "}
                <strong className="text-zinc-200">
                  {t.severities[customAgeRule.maxSeverity].label}
                </strong>
              </p>
              {customChips.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomChips([]);
                    triggerPlay();
                  }}
                  className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  {t.clear}
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {EMOJI_CLUSTERS.map((cluster) => {
                const cats = EMOJI_CATEGORIES.filter(
                  (c) => c.clusterId === cluster.id
                );
                return (
                  <div
                    key={cluster.id}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-2.5"
                  >
                    <p className="mb-1.5 text-[11px] font-semibold text-zinc-400">
                      {t.clusters[cluster.id].label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cats.map((cat) => {
                        const allowed =
                          customAgeRule.allowedCategories.includes(cat.id);
                        const activeChip = customChips.find(
                          (c) => c.key === cat.id
                        );
                        const minAge = getMinAgeForCategory(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            disabled={!allowed}
                            title={
                              allowed
                                ? activeChip
                                  ? `${t.emojiShortLabels[cat.id]} · ${t.severities[activeChip.severity].label}`
                                  : t.emojiShortLabels[cat.id]
                                : `+${minAge}`
                            }
                            aria-label={
                              activeChip
                                ? `${t.emojiShortLabels[cat.id]}, ${t.severities[activeChip.severity].label}`
                                : t.emojiShortLabels[cat.id]
                            }
                            onClick={() => togglePresetCategory(cat.id)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-200 ${
                              !allowed
                                ? "border-zinc-800/60 bg-zinc-950/40 text-zinc-600 opacity-50 cursor-not-allowed"
                                : activeChip
                                  ? `${getChipClass("liquid", activeChip.severity)} cursor-pointer`
                                  : "border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-zinc-700 hover:text-white cursor-pointer"
                            }`}
                          >
                            <span>{cat.emoji}</span>
                            <span>{t.emojiShortLabels[cat.id]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleAddCustomChip}
            className="flex flex-wrap items-center gap-2 border-t border-zinc-800/80 pt-3"
          >
            <input
              type="text"
              value={newCustomEmoji}
              onChange={(e) => setNewCustomEmoji(e.target.value)}
              maxLength={4}
              aria-label="Emoji personalizado"
              className="w-12 rounded-xl border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-center text-base text-white focus:border-amber-400/60 focus:outline-none"
            />
            <input
              type="text"
              value={newCustomMeaning}
              onChange={(e) => setNewCustomMeaning(e.target.value)}
              placeholder={t.lgAddPlaceholder}
              className="min-w-44 flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-amber-400/60 focus:outline-none"
            />
            <select
              value={clampSeverityToAge(newCustomSeverity, customAgeBracket)}
              onChange={(e) => setNewCustomSeverity(e.target.value as Severity)}
              aria-label="Intensidad del emoji personalizado"
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-400/60 focus:outline-none"
            >
              {allowedSeverities.map((sev) => (
                <option key={sev} value={sev} className="bg-zinc-900">
                  {t.severities[sev].label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition-colors duration-200 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.lgAdd}
            </button>
          </form>

          {customChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {customChips.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/90 pl-2.5 pr-1.5 py-0.5 text-[11px] text-zinc-300"
                >
                  <span>{chip.emoji}</span>
                  <span>{chip.meaning}</span>
                  <button
                    type="button"
                    onClick={() => removeCustomChip(chip.key)}
                    aria-label={`Quitar ${chip.meaning}`}
                    className="rounded-full p-0.5 text-zinc-500 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
});
