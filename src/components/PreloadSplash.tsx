"use client";

import { useEffect, useRef, useState } from "react";
import {
  AGE_SOUND_META,
  AgeBracket,
  AudioDiagnosticStatus,
  soundEngine,
  TOTAL_SOUND_SAMPLES,
} from "@/lib/soundEngine";
import { LOCALES, Locale, useI18n } from "@/lib/i18n";
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

interface PreloadSplashProps {
  onStartBar: (options: { soundEnabled: boolean }) => void;
  onComplete: () => void;
}

const SPLASH_COPY: Record<
  Locale,
  {
    subtitle: string;
    loadingSamples: string;
    readySamples: string;
    statusIdle: string;
    statusVerified: string;
    statusBlocked: string;
    statusSamplesFailed: string;
    samplesLoaded: string;
    samplesDecoded: string;
    samplesFailed: string;
    testBtn: string;
    testingLabel: string;
    tryBracketsHint: string;
    enterWithSound: string;
    enterMuted: string;
    preparingBtn: string;
  }
> = {
  es: {
    subtitle: "Precarga acústica y calibración del motor de barras",
    loadingSamples: "Descargando muestras reales de instrumentos...",
    readySamples: "Banco acústico precargado en memoria",
    statusIdle:
      "Pulsa «Probar sonido» o cualquiera de las edades para verificar tus altavoces",
    statusVerified:
      "Sonido verificado · Web Audio API activo y 21 buffers en RAM",
    statusBlocked:
      "El navegador mantiene el audio suspendido · Revisa el volumen o permisos",
    statusSamplesFailed:
      "Algunas muestras no están disponibles · Se usarán tonos sintetizados de respaldo",
    samplesLoaded: "descargadas",
    samplesDecoded: "decodificadas",
    samplesFailed: "fallidas",
    testBtn: "Probar sonido",
    testingLabel: "Sonando...",
    tryBracketsHint: "Prueba rápida de los 7 timbres por edad:",
    enterWithSound: "Entrar con sonido",
    enterMuted: "Entrar en silencio",
    preparingBtn: "Abriendo...",
  },
  en: {
    subtitle: "Acoustic preload & rating bar engine calibration",
    loadingSamples: "Downloading real instrument samples...",
    readySamples: "Acoustic bank preloaded in memory",
    statusIdle:
      "Click “Test sound” or any age badge below to verify your speakers",
    statusVerified:
      "Audio verified · Web Audio API running with 21 buffers in RAM",
    statusBlocked: "Browser kept audio suspended · Check tab mute or volume",
    statusSamplesFailed:
      "Some samples are unavailable · Synthesized backup tones will be used",
    samplesLoaded: "loaded",
    samplesDecoded: "decoded",
    samplesFailed: "failed",
    testBtn: "Test sound",
    testingLabel: "Playing...",
    tryBracketsHint: "Quick test for all 7 age timbres:",
    enterWithSound: "Enter with sound",
    enterMuted: "Enter muted",
    preparingBtn: "Opening...",
  },
  fr: {
    subtitle: "Préchargement acoustique et calibrage des barres",
    loadingSamples: "Téléchargement des échantillons d’instruments...",
    readySamples: "Banque acoustique préchargée en mémoire",
    statusIdle:
      "Cliquez sur « Tester le son » ou un âge pour vérifier l’audio",
    statusVerified: "Audio vérifié · Web Audio API actif (21 tampons en RAM)",
    statusBlocked: "Audio suspendu par le navigateur · Vérifiez le volume",
    statusSamplesFailed:
      "Certains échantillons sont indisponibles · Des sons synthétisés seront utilisés",
    samplesLoaded: "chargés",
    samplesDecoded: "décodés",
    samplesFailed: "échecs",
    testBtn: "Tester le son",
    testingLabel: "Lecture...",
    tryBracketsHint: "Test rapide des 7 timbres d’âge :",
    enterWithSound: "Entrer avec le son",
    enterMuted: "Entrer en silence",
    preparingBtn: "Ouverture...",
  },
  de: {
    subtitle: "Akustisches Preloading & Leisten-Kalibrierung",
    loadingSamples: "Echte Instrumenten-Samples werden geladen...",
    readySamples: "Akustik-Bank im Speicher vorgeladen",
    statusIdle: "Klicke auf „Ton testen“ oder eine Altersstufe zur Überprüfung",
    statusVerified: "Audio bestätigt · Web Audio API aktiv (21 Puffer im RAM)",
    statusBlocked: "Audio vom Browser blockiert · Lautstärke prüfen",
    statusSamplesFailed:
      "Einige Samples sind nicht verfügbar · Synthetische Ersatztöne werden verwendet",
    samplesLoaded: "geladen",
    samplesDecoded: "dekodiert",
    samplesFailed: "fehlgeschlagen",
    testBtn: "Ton testen",
    testingLabel: "Spielt...",
    tryBracketsHint: "Schnelltest der 7 Altersklänge:",
    enterWithSound: "Mit Ton starten",
    enterMuted: "Stumm starten",
    preparingBtn: "Öffnet...",
  },
  it: {
    subtitle: "Precaricamento acustico e calibrazione delle barre",
    loadingSamples: "Download dei campioni reali degli strumenti...",
    readySamples: "Banco acustico precaricato in memoria",
    statusIdle:
      "Premi «Prova audio» o una fascia d’età per verificare l’audio",
    statusVerified: "Audio verificato · Web Audio API attivo (21 buffer in RAM)",
    statusBlocked: "Audio sospeso dal browser · Controlla il volume",
    statusSamplesFailed:
      "Alcuni campioni non sono disponibili · Verranno usati toni sintetizzati",
    samplesLoaded: "caricati",
    samplesDecoded: "decodificati",
    samplesFailed: "non riusciti",
    testBtn: "Prova audio",
    testingLabel: "In riproduzione...",
    tryBracketsHint: "Prova rapida dei 7 timbri per età:",
    enterWithSound: "Entra con audio",
    enterMuted: "Entra in silenzio",
    preparingBtn: "Apertura...",
  },
};

const PREVIEW_BADGES: Array<{
  bracket: AgeBracket;
  label: string;
  bg: string;
  border: string;
}> = [
  { bracket: "eri", label: "ERI", bg: "#be185d", border: "#f9a8d4" },
  { bracket: 0, label: "TP", bg: "#047857", border: "#6ee7b7" },
  { bracket: 7, label: "7", bg: "#0369a1", border: "#7dd3fc" },
  { bracket: 12, label: "12", bg: "#a16207", border: "#fef08a" },
  { bracket: 16, label: "16", bg: "#c2410c", border: "#fdba74" },
  { bracket: 18, label: "18", bg: "#991b1b", border: "#fda4af" },
  { bracket: 21, label: "21", bg: "#6b21a8", border: "#d8b4fe" },
];

export function PreloadSplash({ onStartBar, onComplete }: PreloadSplashProps) {
  const { locale, setLocale, t } = useI18n();
  const copy = SPLASH_COPY[locale];

  const [loadedCount, setLoadedCount] = useState(0);
  const [diag, setDiag] = useState<AudioDiagnosticStatus | null>(null);
  const [activeBracket, setActiveBracket] = useState<AgeBracket | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    let mounted = true;
    const timers = timersRef.current;
    void soundEngine
      .preloadWithProgress((loaded) => {
        if (mounted) {
          setLoadedCount(loaded);
        }
      })
      .then(() => {
        if (mounted && soundEngine.getDiagnostics().failedFiles > 0) {
          setDiag(soundEngine.getDiagnostics());
        }
      });
    return () => {
      mounted = false;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const progressPct = Math.min(
    100,
    Math.round((loadedCount / TOTAL_SOUND_SAMPLES) * 100)
  );
  const filesReady = loadedCount >= TOTAL_SOUND_SAMPLES;

  const handleTestSound = async (bracket: AgeBracket = 0) => {
    if (isPreparing || isFadingOut) return;
    soundEngine.setMutedSmooth(false);
    setActiveBracket(bracket);
    setIsPlayingPreview(true);
    const status = await soundEngine.verifyAndPlayTestSound(bracket);
    setDiag(status);
    timersRef.current.push(
      window.setTimeout(() => {
        setIsPlayingPreview(false);
      }, 950)
    );
  };

  const runSmoothExit = (soundEnabled: boolean) => {
    setIsFadingOut(true);
    // Inicia el florecimiento de la barra debajo a mitad del fundido cruzado
    timersRef.current.push(
      window.setTimeout(() => {
        onStartBar({ soundEnabled });
      }, 100)
    );
    // Desmonta el velo cuando la opacidad ya llegó suavemente a 0
    timersRef.current.push(
      window.setTimeout(() => {
        onComplete();
      }, 280)
    );
  };

  const handleEnterWithSound = async () => {
    if (isPreparing || isFadingOut) return;
    setIsPreparing(true);
    soundEngine.setMutedSmooth(false);
    await soundEngine.prepareForEntry();
    runSmoothExit(true);
  };

  const handleEnterMuted = () => {
    if (isPreparing || isFadingOut) return;
    setIsPreparing(true);
    soundEngine.setMutedSmooth(true);
    runSmoothExit(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preload-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#090b10]/96 p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isFadingOut ? "opacity-0 pointer-events-none" : "ui-backdrop-in opacity-100"
      }`}
    >
      <div
        className={`w-full max-w-lg rounded-3xl border border-zinc-800 bg-[#10141e] p-5 sm:p-7 shadow-2xl shadow-black/80 transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isFadingOut
            ? "opacity-0 -translate-y-2 scale-[0.98]"
            : "ui-sheet-in opacity-100 translate-y-0 scale-100"
        }`}
      >
        {/* Cabecera: Logo + selector rápido de idioma */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt={t.appTitle}
              className="h-11 w-11 shrink-0 rounded-2xl shadow-lg"
            />
            <div>
              <h1
                id="preload-title"
                className="text-xl font-extrabold tracking-tight text-white sm:text-2xl"
              >
                {t.appTitle}
              </h1>
              <p className="text-xs text-zinc-400">{copy.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-1">
            {LOCALES.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setLocale(loc.id)}
                title={loc.label}
                aria-label={loc.label}
                className={`rounded-lg px-1.5 py-1 text-xs transition-colors duration-200 cursor-pointer ${
                  locale === loc.id
                    ? "bg-white/15 text-white font-semibold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {loc.flag}
              </button>
            ))}
          </div>
        </div>

        {/* Barra de progreso fluida de las 21 muestras MP3 */}
        <div className="mt-5 rounded-2xl border border-zinc-800/90 bg-zinc-950/75 p-4">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-zinc-200">
              {filesReady ? copy.readySamples : copy.loadingSamples}
            </span>
            <span className="font-mono font-semibold text-amber-300">
              {loadedCount}/{TOTAL_SOUND_SAMPLES} ({progressPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-linear-to-r from-amber-400 via-emerald-400 to-cyan-400 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${Math.max(6, progressPct)}%` }}
            />
          </div>

          {/* Estado diagnóstico de Web Audio API */}
          <div
            aria-live="polite"
            className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors duration-300 ${
              diag === null
                ? "border-zinc-800 bg-zinc-900/70 text-zinc-300"
                : diag.ok
                  ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-200"
                  : "border-amber-500/40 bg-amber-500/12 text-amber-200"
            }`}
          >
            {diag === null ? (
              <Volume2 className="h-4 w-4 shrink-0 text-amber-300" />
            ) : diag.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            )}
            <span className="flex-1 leading-snug">
              {diag === null
                ? copy.statusIdle
                : diag.ok
                  ? copy.statusVerified
                  : diag.failedFiles > 0
                    ? copy.statusSamplesFailed
                    : copy.statusBlocked}
            </span>
            {isPlayingPreview && (
              <span
                aria-hidden="true"
                className="inline-flex items-end gap-0.5 h-3 shrink-0"
              >
                <span
                  className="bar-eq-bar bg-emerald-300"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="bar-eq-bar bg-emerald-400"
                  style={{ animationDelay: "120ms" }}
                />
                <span
                  className="bar-eq-bar bg-emerald-200"
                  style={{ animationDelay: "240ms" }}
                />
              </span>
            )}
          </div>
          {diag && (
            <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">
              {diag.loadedFiles}/{diag.totalFiles} {copy.samplesLoaded} ·{" "}
              {diag.decodedBuffers}/{diag.totalFiles} {copy.samplesDecoded} ·{" "}
              {diag.failedFiles} {copy.samplesFailed}
            </p>
          )}
        </div>

        {/* Probador interactivo de los 7 timbres reales por edad */}
        <div className="mt-4 rounded-2xl border border-zinc-800/80 bg-zinc-950/50 p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-400">
              {copy.tryBracketsHint}
            </span>
            <button
              type="button"
              onClick={() => void handleTestSound(activeBracket ?? 0)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors duration-200 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {isPlayingPreview ? copy.testingLabel : copy.testBtn}
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {PREVIEW_BADGES.map((b) => {
              const isSelected = activeBracket === b.bracket;
              const soundText = t.ageSounds[b.bracket];
              const soundMeta = AGE_SOUND_META[b.bracket];
              return (
                <button
                  key={String(b.bracket)}
                  type="button"
                  onClick={() => void handleTestSound(b.bracket)}
                  title={`${b.label} · ${soundMeta.emoji} ${soundText.name}`}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 transition-[border-color,background-color,transform] duration-200 active:scale-95 cursor-pointer ${
                    isSelected
                      ? "border-white/50 bg-white/12"
                      : "border-zinc-800/90 bg-zinc-900/70 hover:border-zinc-700"
                  }`}
                >
                  <span
                    style={{
                      backgroundColor: b.bg,
                      borderColor: b.border,
                    }}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] font-quicksand font-bold text-white ${
                      b.label.length >= 3 ? "text-[9px]" : "text-xs"
                    }`}
                  >
                    {b.label}
                  </span>
                  <span className="text-[11px] leading-none" aria-hidden="true">
                    {soundMeta.emoji}
                  </span>
                </button>
              );
            })}
          </div>

          {activeBracket !== null && (
            <p
              key={String(activeBracket)}
              className="ui-view-fade mt-2 text-center text-[11px] text-zinc-300"
            >
              {AGE_SOUND_META[activeBracket].emoji}{" "}
              <strong className="text-white">
                {t.ageSounds[activeBracket].name}
              </strong>{" "}
              <span className="text-zinc-400">
                — {t.ageSounds[activeBracket].description}
              </span>
            </p>
          )}
        </div>

        {/* Acciones de entrada */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => void handleEnterWithSound()}
            disabled={isPreparing || isFadingOut}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300 disabled:opacity-60 transition-colors duration-200 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            {isPreparing ? copy.preparingBtn : copy.enterWithSound}
          </button>

          <button
            type="button"
            onClick={handleEnterMuted}
            disabled={isPreparing || isFadingOut}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-xs font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white disabled:opacity-60 transition-colors duration-200 cursor-pointer"
          >
            <VolumeX className="h-3.5 w-3.5" />
            {copy.enterMuted}
          </button>
        </div>
      </div>
    </div>
  );
}
