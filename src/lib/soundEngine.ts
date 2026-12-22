"use client";

import { Severity } from "@/types/content";

/** Franjas de calificación soportadas (de ERI a +21) */
export type AgeBracket = "eri" | 0 | 7 | 12 | 16 | 18 | 21;

/** Metadatos visibles del timbre sintetizado asociado a cada franja de edad */
export interface AgeSoundMeta {
  bracket: AgeBracket;
  name: string;
  emoji: string;
  description: string;
}

export const AGE_SOUND_META: Record<AgeBracket, AgeSoundMeta> = {
  eri: {
    bracket: "eri",
    name: "Caja musical",
    emoji: "🎀",
    description: "Melodía dulce y cristalina especialmente para la infancia",
  },
  0: {
    bracket: 0,
    name: "Arpa luminosa",
    emoji: "✨",
    description: "Arpegio cristalino y ligero para todos los públicos",
  },
  7: {
    bracket: 7,
    name: "Kalimba suave",
    emoji: "🪵",
    description: "Doble pulso cálido de madera y notas alegres",
  },
  12: {
    bracket: 12,
    name: "Campana cristal",
    emoji: "🔔",
    description: "Timbre limpio de vidrio con armónicos nítidos",
  },
  16: {
    bracket: 16,
    name: "Tensión moderna",
    emoji: "⚡",
    description: "Pulso firme con armónico menor de advertencia",
  },
  18: {
    bracket: 18,
    name: "Sub-grave cine",
    emoji: "🎬",
    description: "Impacto grave cinematográfico y campana oscura",
  },
  21: {
    bracket: 21,
    name: "Eco profundo",
    emoji: "🌑",
    description: "Doble sub-grave resonante y brillo metálico intenso",
  },
};

export function normalizeAgeBracket(ageInput: number | string): AgeBracket {
  if (typeof ageInput === "string") {
    const upper = ageInput.trim().toUpperCase();
    if (upper === "ERI") return "eri";
    const digits = upper.replace(/\D/g, "");
    const num = digits ? parseInt(digits, 10) : 0;
    return normalizeAgeBracket(num);
  }
  if (ageInput >= 21) return 21;
  if (ageInput >= 18) return 18;
  if (ageInput >= 16) return 16;
  if (ageInput >= 12) return 12;
  if (ageInput >= 7) return 7;
  return 0;
}

const WARNING_SCALES: Record<AgeBracket, number[]> = {
  eri: [783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98],
  0: [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51],
  7: [440, 523.25, 659.25, 783.99, 880, 1046.5],
  12: [392, 493.88, 587.33, 739.99, 783.99, 987.77],
  16: [329.63, 392, 493.88, 587.33, 659.25, 783.99],
  18: [220, 261.63, 329.63, 392, 440, 523.25],
  21: [164.81, 196, 246.94, 293.66, 329.63, 392],
};

const COMPLETE_CHORDS: Record<AgeBracket, number[]> = {
  eri: [783.99, 987.77, 1174.66, 1567.98],
  0: [523.25, 659.25, 783.99, 1046.5],
  7: [440, 554.37, 659.25, 880],
  12: [392, 493.88, 587.33, 783.99],
  16: [329.63, 392, 493.88, 659.25],
  18: [220, 261.63, 329.63, 440],
  21: [146.83, 174.61, 220, 293.66],
};

/**
 * Motor de síntesis Web Audio API reconstruido desde cero.
 * - Un único AudioContext + GainNode maestro con limitación suave.
 * - Desbloqueo fiable en el primer gesto real del usuario (click/pointer/touch/key).
 * - Lookahead de 10 ms para evitar cortes o chasquidos en la primera reproducción.
 */
class RatingSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private unlockBound = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  /**
   * Desbloquea el AudioContext dentro de un gesto de usuario.
   * Devuelve una promesa que se resuelve en `true` cuando el audio está activo.
   */
  unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(false);

    // Pulso silencioso de 1 muestra para despertar el hardware de audio (Safari/Windows)
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignorar si ya está activo
    }

    if (ctx.state === "running") {
      return Promise.resolve(true);
    }

    return ctx
      .resume()
      .then(() => ctx.state === "running")
      .catch(() => false);
  }

  /** Mantiene listeners globales en captura hasta confirmar que el audio está en "running" */
  bindGlobalUnlock() {
    if (typeof window === "undefined" || this.unlockBound) return;
    this.unlockBound = true;

    const events = ["click", "pointerdown", "touchstart", "keydown"] as const;

    const cleanup = () => {
      for (const ev of events) {
        window.removeEventListener(ev, onGesture, true);
      }
    };

    const onGesture = () => {
      void this.unlock().then((ready) => {
        if (ready) cleanup();
      });
    };

    for (const ev of events) {
      window.addEventListener(ev, onGesture, { capture: true, passive: true });
    }
  }

  /** Ejecuta la síntesis solo cuando el contexto está activo, con 10 ms de lookahead */
  private schedule(
    fn: (ctx: AudioContext, dest: AudioNode, t: number) => void
  ) {
    const ctx = this.ensureContext();
    const dest = this.masterGain;
    if (!ctx || !dest) return;

    const run = () => {
      if (ctx.state !== "running") return;
      fn(ctx, dest, ctx.currentTime + 0.01);
    };

    if (ctx.state === "running") {
      run();
    } else {
      ctx.resume().then(run).catch(() => {});
    }
  }

  /** Helper limpio para una nota con envolvente ADSR rápida y liberación automática */
  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    opts: {
      type: OscillatorType;
      freq: number;
      endFreq?: number;
      start: number;
      duration: number;
      peak: number;
      attack?: number;
    }
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const attack = opts.attack ?? 0.012;

    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.freq, opts.start);
    if (opts.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.endFreq),
        opts.start + opts.duration
      );
    }

    gain.gain.setValueAtTime(0.0001, opts.start);
    gain.gain.linearRampToValueAtTime(opts.peak, opts.start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, opts.start + opts.duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(opts.start);
    osc.stop(opts.start + opts.duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  /** Timbre característico al aparecer el distintivo de edad */
  playCirclePop(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);
    this.schedule((ctx, dest, t) => {
      switch (bracket) {
        case "eri":
          this.playTone(ctx, dest, { type: "sine", freq: 1046.5, start: t, duration: 0.28, peak: 0.14 });
          this.playTone(ctx, dest, { type: "triangle", freq: 1567.98, start: t + 0.06, duration: 0.34, peak: 0.1 });
          break;
        case 0:
          this.playTone(ctx, dest, { type: "sine", freq: 523.25, start: t, duration: 0.28, peak: 0.14 });
          this.playTone(ctx, dest, { type: "sine", freq: 783.99, start: t + 0.05, duration: 0.32, peak: 0.11 });
          break;
        case 7:
          this.playTone(ctx, dest, { type: "triangle", freq: 440, start: t, duration: 0.24, peak: 0.15 });
          this.playTone(ctx, dest, { type: "sine", freq: 659.25, start: t + 0.055, duration: 0.28, peak: 0.1 });
          break;
        case 12:
          this.playTone(ctx, dest, { type: "sine", freq: 587.33, start: t, duration: 0.36, peak: 0.15 });
          this.playTone(ctx, dest, { type: "triangle", freq: 1174.66, start: t + 0.015, duration: 0.26, peak: 0.07 });
          break;
        case 16:
          this.playTone(ctx, dest, { type: "triangle", freq: 329.63, endFreq: 293.66, start: t, duration: 0.34, peak: 0.16 });
          this.playTone(ctx, dest, { type: "sine", freq: 493.88, start: t + 0.04, duration: 0.3, peak: 0.1 });
          break;
        case 18:
          this.playTone(ctx, dest, { type: "sine", freq: 110, endFreq: 55, start: t, duration: 0.45, peak: 0.24, attack: 0.008 });
          this.playTone(ctx, dest, { type: "triangle", freq: 220, start: t + 0.02, duration: 0.35, peak: 0.11 });
          break;
        case 21:
          this.playTone(ctx, dest, { type: "sine", freq: 82.41, endFreq: 41.2, start: t, duration: 0.55, peak: 0.26, attack: 0.008 });
          this.playTone(ctx, dest, { type: "sawtooth", freq: 164.81, endFreq: 146.83, start: t + 0.03, duration: 0.38, peak: 0.06 });
          break;
      }
    });
  }

  /** Brillo breve al desplegarse la cápsula */
  playGlassExpand(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);
    const baseFreq =
      bracket === "eri"
        ? 987.77
        : bracket === 0
          ? 783.99
          : bracket === 7
            ? 659.25
            : bracket === 12
              ? 587.33
              : bracket === 16
                ? 440
                : bracket === 18
                  ? 329.63
                  : 246.94;

    this.schedule((ctx, dest, t) => {
      this.playTone(ctx, dest, {
        type: "sine",
        freq: baseFreq * 0.85,
        endFreq: baseFreq * 1.15,
        start: t,
        duration: 0.22,
        peak: 0.07,
      });
    });
  }

  /** Nota de entrada de cada chip de advertencia */
  playWarningChime(
    index: number,
    severity: Severity,
    ageInput: AgeBracket | number | string
  ) {
    const bracket = normalizeAgeBracket(ageInput);
    const scale = WARNING_SCALES[bracket];
    const freq = scale[index % scale.length];
    const severityBoost =
      severity === "extremo"
        ? 1.15
        : severity === "intenso"
          ? 1.05
          : severity === "moderado"
            ? 0.95
            : 0.85;

    this.schedule((ctx, dest, t) => {
      this.playTone(ctx, dest, {
        type: severity === "extremo" ? "triangle" : "sine",
        freq,
        start: t,
        duration: 0.22,
        peak: 0.095 * severityBoost,
      });
    });
  }

  /** Acorde suave al completar la secuencia */
  playCompleteChord(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);
    const chord = COMPLETE_CHORDS[bracket];
    this.schedule((ctx, dest, t) => {
      chord.forEach((freq, idx) => {
        this.playTone(ctx, dest, {
          type: "sine",
          freq,
          start: t + idx * 0.025,
          duration: 0.42,
          peak: 0.055,
        });
      });
    });
  }

  /** Desvanecimiento suave al ocultar la barra en modo TV / Streaming */
  playGlassExit() {
    this.schedule((ctx, dest, t) => {
      this.playTone(ctx, dest, {
        type: "sine",
        freq: 523.25,
        endFreq: 261.63,
        start: t,
        duration: 0.28,
        peak: 0.06,
      });
    });
  }
}

export const soundEngine = new RatingSoundEngine();
