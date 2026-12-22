"use client";

import { Severity } from "@/types/content";

/** Franjas de calificación soportadas (de ERI a +21) */
export type AgeBracket = "eri" | 0 | 7 | 12 | 16 | 18 | 21;

/** Metadatos visibles del timbre musical real asociado a cada franja de edad */
export interface AgeSoundMeta {
  bracket: AgeBracket;
  name: string;
  emoji: string;
  description: string;
}

export interface AudioDiagnosticStatus {
  ok: boolean;
  contextState: string;
  loadedFiles: number;
  decodedBuffers: number;
  failedFiles: number;
  totalFiles: number;
}

export const AGE_SOUND_META: Record<AgeBracket, AgeSoundMeta> = {
  eri: {
    bracket: "eri",
    name: "Caja musical",
    emoji: "🎀",
    description: "Muestras reales de caja de música en pentatónica mayor",
  },
  0: {
    bracket: 0,
    name: "Arpa luminosa",
    emoji: "✨",
    description: "Arpa de concierto real en glissando luminoso de Sol mayor",
  },
  7: {
    bracket: 7,
    name: "Kalimba suave",
    emoji: "🪵",
    description: "Kalimba acústica real con melodía cálida de madera",
  },
  12: {
    bracket: 12,
    name: "Campana cristal",
    emoji: "🔔",
    description: "Celesta real con armónicos cristalinos en Re mayor séptima",
  },
  16: {
    bracket: 16,
    name: "Tensión moderna",
    emoji: "⚡",
    description: "Vibráfono y colchón atmosférico real en Mi menor novena",
  },
  18: {
    bracket: 18,
    name: "Sub-grave cine",
    emoji: "🎬",
    description: "Timbal sinfónico, violonchelo y campana tubular en La menor",
  },
  21: {
    bracket: 21,
    name: "Eco profundo",
    emoji: "🌑",
    description: "Contrabajo, coro oscuro y campana grave en cadencia abisal",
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

type SampleId =
  | "eri_c5"
  | "eri_g5"
  | "tp_c4"
  | "tp_g4"
  | "age7_c4"
  | "age7_g4"
  | "age12_c5"
  | "age12_g5"
  | "age16_vibra_e4"
  | "age16_vibra_b4"
  | "age16_atmos_e3"
  | "age18_timpani_a2"
  | "age18_cello_a2"
  | "age18_cello_e3"
  | "age18_bell_a4"
  | "age21_choir_d3"
  | "age21_choir_a3"
  | "age21_bass_d2"
  | "age21_bell_d4"
  | "ui_expand"
  | "ui_collapse";

interface SampleSpec {
  id: SampleId;
  url: string;
  rootMidi: number;
}

const SAMPLE_CATALOG: Record<SampleId, SampleSpec> = {
  eri_c5: { id: "eri_c5", url: "/sounds/eri-musicbox-c5.mp3", rootMidi: 72 },
  eri_g5: { id: "eri_g5", url: "/sounds/eri-musicbox-g5.mp3", rootMidi: 79 },
  tp_c4: { id: "tp_c4", url: "/sounds/tp-harp-c4.mp3", rootMidi: 60 },
  tp_g4: { id: "tp_g4", url: "/sounds/tp-harp-g4.mp3", rootMidi: 67 },
  age7_c4: { id: "age7_c4", url: "/sounds/age7-kalimba-c4.mp3", rootMidi: 60 },
  age7_g4: { id: "age7_g4", url: "/sounds/age7-kalimba-g4.mp3", rootMidi: 67 },
  age12_c5: { id: "age12_c5", url: "/sounds/age12-celesta-c5.mp3", rootMidi: 72 },
  age12_g5: { id: "age12_g5", url: "/sounds/age12-celesta-g5.mp3", rootMidi: 79 },
  age16_vibra_e4: { id: "age16_vibra_e4", url: "/sounds/age16-vibra-e4.mp3", rootMidi: 64 },
  age16_vibra_b4: { id: "age16_vibra_b4", url: "/sounds/age16-vibra-b4.mp3", rootMidi: 71 },
  age16_atmos_e3: { id: "age16_atmos_e3", url: "/sounds/age16-atmos-e3.mp3", rootMidi: 52 },
  age18_timpani_a2: { id: "age18_timpani_a2", url: "/sounds/age18-timpani-a2.mp3", rootMidi: 45 },
  age18_cello_a2: { id: "age18_cello_a2", url: "/sounds/age18-cello-a2.mp3", rootMidi: 45 },
  age18_cello_e3: { id: "age18_cello_e3", url: "/sounds/age18-cello-e3.mp3", rootMidi: 52 },
  age18_bell_a4: { id: "age18_bell_a4", url: "/sounds/age18-bell-a4.mp3", rootMidi: 69 },
  age21_choir_d3: { id: "age21_choir_d3", url: "/sounds/age21-choir-d3.mp3", rootMidi: 50 },
  age21_choir_a3: { id: "age21_choir_a3", url: "/sounds/age21-choir-a3.mp3", rootMidi: 57 },
  age21_bass_d2: { id: "age21_bass_d2", url: "/sounds/age21-bass-d2.mp3", rootMidi: 38 },
  age21_bell_d4: { id: "age21_bell_d4", url: "/sounds/age21-bell-d4.mp3", rootMidi: 62 },
  ui_expand: { id: "ui_expand", url: "/sounds/ui-expand.mp3", rootMidi: 60 },
  ui_collapse: { id: "ui_collapse", url: "/sounds/ui-collapse.mp3", rootMidi: 60 },
};

const ALL_SAMPLE_IDS = Object.keys(SAMPLE_CATALOG) as SampleId[];
export const TOTAL_SOUND_SAMPLES = ALL_SAMPLE_IDS.length;

const PRIMARY_POOLS: Record<AgeBracket, SampleId[]> = {
  eri: ["eri_c5", "eri_g5"],
  0: ["tp_c4", "tp_g4"],
  7: ["age7_c4", "age7_g4"],
  12: ["age12_c5", "age12_g5"],
  16: ["age16_vibra_e4", "age16_vibra_b4"],
  18: ["age18_cello_a2", "age18_cello_e3", "age18_bell_a4"],
  21: ["age21_choir_d3", "age21_choir_a3", "age21_bell_d4"],
};

const MELODIC_LINES: Record<AgeBracket, number[]> = {
  eri: [76, 79, 81, 84, 86, 88, 91, 93],
  0: [62, 67, 69, 71, 74, 76, 79, 81],
  7: [65, 69, 72, 74, 77, 79, 81, 84],
  12: [74, 78, 81, 83, 85, 86, 90, 93],
  16: [64, 66, 67, 71, 74, 76, 78, 79],
  18: [57, 60, 64, 65, 69, 71, 72, 76],
  21: [50, 53, 57, 58, 62, 65, 67, 69],
};

const CADENCE_CHORDS: Record<AgeBracket, number[]> = {
  eri: [72, 76, 79, 84],
  0: [67, 71, 74, 81],
  7: [65, 69, 72, 77],
  12: [74, 78, 81, 85],
  16: [64, 67, 71, 78],
  18: [45, 52, 57, 60],
  21: [38, 50, 53, 57],
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

async function runInBatches<T, R>(
  items: readonly T[],
  batchSize: number,
  task: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = [];
  for (let index = 0; index < items.length; index += batchSize) {
    const batch = items.slice(index, index + batchSize);
    results.push(...(await Promise.all(batch.map(task))));
  }
  return results;
}

/**
 * Sampler melódico Web Audio API con precarga monitorizada, pre-decodificación completa
 * en la pantalla de bienvenida y ruta rápida síncrona durante las animaciones (0 ms de bloqueo).
 */
class MelodicSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private isMuted = false;
  private unlockBound = false;
  private preloadPromise: Promise<number> | null = null;
  private contextUnavailable = false;

  private rawBytes = new Map<SampleId, Promise<ArrayBuffer | null>>();
  private loadedSamples = new Set<SampleId>();
  private failedLoads = new Set<SampleId>();
  private progressListeners = new Set<(loaded: number, total: number) => void>();

  private decodedBuffers = new Map<SampleId, AudioBuffer>();
  private decodingPromises = new Map<SampleId, Promise<AudioBuffer | null>>();
  private failedDecodes = new Set<SampleId>();

  /** Atenúa o recupera el volumen maestro con una transición orgánica sin cortes bruscos */
  setMutedSmooth(muted: boolean) {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.92, now, 0.065);
  }

  /** Indica si el AudioContext ya fue desbloqueado por el usuario y está en "running" */
  isReady(): boolean {
    return this.ctx?.state === "running";
  }

  /** Devuelve el estado diagnóstico actual del motor de sonido */
  getDiagnostics(): AudioDiagnosticStatus {
    const state =
      this.ctx?.state ?? (this.contextUnavailable ? "unavailable" : "uninitialized");
    const failedFiles = new Set([...this.failedLoads, ...this.failedDecodes]).size;
    return {
      ok:
        state === "running" &&
        this.decodedBuffers.size === TOTAL_SOUND_SAMPLES &&
        failedFiles === 0,
      contextState: state,
      loadedFiles: this.loadedSamples.size,
      decodedBuffers: this.decodedBuffers.size,
      failedFiles,
      totalFiles: TOTAL_SOUND_SAMPLES,
    };
  }

  private notifyProgress() {
    for (const cb of this.progressListeners) {
      cb(this.loadedSamples.size, TOTAL_SOUND_SAMPLES);
    }
  }

  private loadSampleBytes(id: SampleId): Promise<ArrayBuffer | null> {
    const cached = this.rawBytes.get(id);
    if (cached) return cached;

    const spec = SAMPLE_CATALOG[id];
    const request = (async () => {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const response = await fetch(spec.url, { cache: "force-cache" });
          if (!response.ok) {
            throw new Error(`Audio sample request failed: ${response.status}`);
          }

          const bytes = await response.arrayBuffer();
          this.failedLoads.delete(id);
          if (!this.loadedSamples.has(id)) {
            this.loadedSamples.add(id);
            this.notifyProgress();
          }
          return bytes;
        } catch {
          if (attempt === 2) {
            this.failedLoads.add(id);
            return null;
          }
          await new Promise((resolve) =>
            window.setTimeout(resolve, 200 * (attempt + 1))
          );
        }
      }
      return null;
    })();

    this.rawBytes.set(id, request);
    void request.then((bytes) => {
      if (!bytes && this.rawBytes.get(id) === request) {
        this.rawBytes.delete(id);
      }
    });
    return request;
  }

  /**
   * Precarga todos los archivos MP3 en RAM notificando el progreso en tiempo real (0..21).
   */
  preloadWithProgress(
    onProgress?: (loaded: number, total: number) => void
  ): Promise<number> {
    if (typeof window === "undefined") return Promise.resolve(0);

    if (onProgress) {
      this.progressListeners.add(onProgress);
      onProgress(this.loadedSamples.size, TOTAL_SOUND_SAMPLES);
    }

    if (!this.preloadPromise) {
      const pending = runInBatches(
        ALL_SAMPLE_IDS,
        4,
        (id) => this.loadSampleBytes(id)
      ).then(() => this.loadedSamples.size);
      this.preloadPromise = pending;
      void pending.then(() => {
        if (this.preloadPromise === pending) this.preloadPromise = null;
      });
    }

    return this.preloadPromise.finally(() => {
      if (onProgress) {
        this.progressListeners.delete(onProgress);
      }
    });
  }

  preload() {
    void this.preloadWithProgress();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    this.preload();

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      let ctx: AudioContext;
      try {
        ctx = new AudioCtx();
      } catch {
        this.contextUnavailable = true;
        return null;
      }
      this.contextUnavailable = false;
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.22;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.isMuted ? 0.0001 : 0.92;
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);
      this.masterGain = masterGain;

      const dry = ctx.createGain();
      dry.gain.value = 0.88;
      dry.connect(compressor);
      this.dryBus = dry;

      const send = ctx.createGain();
      send.gain.value = 0.3;

      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.175;
      const delayR = ctx.createDelay(1.0);
      delayR.delayTime.value = 0.255;

      const toneFilter = ctx.createBiquadFilter();
      toneFilter.type = "lowpass";
      toneFilter.frequency.value = 2300;

      const feedback = ctx.createGain();
      feedback.gain.value = 0.29;

      const wetOut = ctx.createGain();
      wetOut.gain.value = 0.74;

      send.connect(toneFilter);
      toneFilter.connect(delayL);
      delayL.connect(delayR);
      delayR.connect(feedback);
      feedback.connect(toneFilter);

      delayL.connect(wetOut);
      delayR.connect(wetOut);
      wetOut.connect(compressor);
      this.reverbSend = send;
    }

    return this.ctx;
  }

  private decodeSample(
    ctx: AudioContext,
    id: SampleId
  ): Promise<AudioBuffer | null> {
    const existing = this.decodedBuffers.get(id);
    if (existing) return Promise.resolve(existing);

    const inflight = this.decodingPromises.get(id);
    if (inflight) return inflight;

    const rawPromise = this.loadSampleBytes(id);

    const decodePromise = rawPromise
      .then(async (ab) => {
        if (!ab) return null;
        try {
          const decoded = await ctx.decodeAudioData(ab.slice(0));
          this.failedDecodes.delete(id);
          this.decodedBuffers.set(id, decoded);
          return decoded;
        } catch {
          this.failedDecodes.add(id);
          return null;
        }
      })
      .finally(() => {
        if (this.decodingPromises.get(id) === decodePromise) {
          this.decodingPromises.delete(id);
        }
      });

    this.decodingPromises.set(id, decodePromise);
    return decodePromise;
  }

  private decodeAll(ctx: AudioContext): Promise<(AudioBuffer | null)[]> {
    return runInBatches(ALL_SAMPLE_IDS, 4, (id) =>
      this.decodeSample(ctx, id)
    );
  }

  /**
   * Desbloquea el AudioContext dentro de un gesto de usuario y lanza la decodificación.
   */
  unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(false);

    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignorar
    }

    if (ctx.state === "running") {
      return Promise.resolve(true);
    }

    return ctx
      .resume()
      .then(() => ctx.state === "running")
      .catch(() => false);
  }

  /**
   * Prepara el motor antes de cerrar la pantalla de precarga:
   * desbloquea el AudioContext y espera a que los 21 AudioBuffers estén decodificados en RAM,
   * garantizando que las barras animen a máxima velocidad sin decodificar durante la animación.
   */
  async prepareForEntry(): Promise<AudioDiagnosticStatus> {
    const ctx = this.ensureContext();
    if (!ctx) return this.getDiagnostics();

    await Promise.all([this.unlock(), this.decodeAll(ctx)]);
    return this.getDiagnostics();
  }

  /**
   * Botón «Probar sonido» de la pantalla de precarga:
   * activa el contexto, decodifica las muestras, reproduce un acorde luminoso de verificación
   * (Arpa de concierto + Celesta de cristal) y devuelve el diagnóstico real.
   */
  async verifyAndPlayTestSound(
    bracket: AgeBracket = 0
  ): Promise<AudioDiagnosticStatus> {
    const status = await this.prepareForEntry();
    if (status.contextState === "running") {
      this.playCirclePop(bracket);
      this.playCompleteChord(bracket);
    }
    return this.getDiagnostics();
  }

  bindGlobalUnlock() {
    if (typeof window === "undefined") return;
    this.preload();

    if (this.unlockBound) return;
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

  private chooseClosestSample(pool: SampleId[], targetMidi: number): SampleSpec {
    let best = SAMPLE_CATALOG[pool[0]];
    let bestDist = Math.abs(targetMidi - best.rootMidi);
    for (let i = 1; i < pool.length; i++) {
      const cand = SAMPLE_CATALOG[pool[i]];
      const dist = Math.abs(targetMidi - cand.rootMidi);
      if (dist < bestDist) {
        best = cand;
        bestDist = dist;
      }
    }
    return best;
  }

  private playWarmFallback(
    ctx: AudioContext,
    midi: number,
    delaySec: number,
    duration: number,
    gainPeak: number,
    pan: number
  ) {
    if (!this.dryBus) return;
    const start = ctx.currentTime + 0.01 + delaySec;
    const freq = midiToFreq(midi);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();
    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(freq, start);
    osc2.frequency.setValueAtTime(freq * 2, start);

    const g2 = ctx.createGain();
    g2.gain.value = 0.18;

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gainPeak * 0.45, start + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);

    this.routeWithPan(ctx, env, pan, true);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + duration + 0.03);
    osc2.stop(start + duration + 0.03);
  }

  private routeWithPan(
    ctx: AudioContext,
    node: AudioNode,
    pan: number,
    sendToReverb: boolean
  ) {
    if (!this.dryBus) return;
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      node.connect(panner);
      panner.connect(this.dryBus);
      if (sendToReverb && this.reverbSend) {
        panner.connect(this.reverbSend);
      }
    } else {
      node.connect(this.dryBus);
      if (sendToReverb && this.reverbSend) {
        node.connect(this.reverbSend);
      }
    }
  }

  private triggerSample(opts: {
    sampleId: SampleId;
    targetMidi?: number;
    delaySec?: number;
    duration?: number;
    gain?: number;
    pan?: number;
    reverb?: boolean;
  }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const spec = SAMPLE_CATALOG[opts.sampleId];
    const targetMidi = opts.targetMidi ?? spec.rootMidi;
    const delaySec = opts.delaySec ?? 0;
    const duration = opts.duration ?? 1.45;
    const gainValue = opts.gain ?? 0.55;
    const pan = opts.pan ?? 0;
    const useReverb = opts.reverb ?? true;

    const playDecoded = (buffer: AudioBuffer | null) => {
      if (ctx.state !== "running") return;
      if (!buffer || !this.dryBus) {
        this.playWarmFallback(
          ctx,
          targetMidi,
          delaySec,
          Math.min(0.7, duration),
          gainValue,
          pan
        );
        return;
      }

      const start = ctx.currentTime + 0.008 + delaySec;
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const semitones = targetMidi - spec.rootMidi;
      src.playbackRate.setValueAtTime(Math.pow(2, semitones / 12), start);

      // Envolvente sedosa: ataque orgánico de 18 ms y caída exponencial larga y natural
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.00008, start);
      env.gain.linearRampToValueAtTime(gainValue, start + 0.018);
      env.gain.setValueAtTime(
        gainValue,
        start + Math.max(0.06, duration * 0.38)
      );
      env.gain.exponentialRampToValueAtTime(0.00008, start + duration);

      src.connect(env);
      this.routeWithPan(ctx, env, pan, useReverb);

      src.start(start);
      src.stop(start + duration + 0.06);
      src.onended = () => {
        src.disconnect();
        env.disconnect();
      };
    };

    // Ruta ultrarrápida síncrona (0 promesas cuando ya pasó por la pantalla de precarga)
    const cached = this.decodedBuffers.get(opts.sampleId);
    if (ctx.state === "running" && cached) {
      playDecoded(cached);
      return;
    }

    Promise.all([
      ctx.state === "running"
        ? Promise.resolve()
        : ctx.resume().catch(() => {}),
      this.decodeSample(ctx, opts.sampleId),
    ])
      .then(([, buf]) => playDecoded(buf))
      .catch(() => {});
  }

  private triggerPoolNote(
    bracket: AgeBracket,
    targetMidi: number,
    opts: {
      delaySec?: number;
      duration?: number;
      gain?: number;
      pan?: number;
    } = {}
  ) {
    const spec = this.chooseClosestSample(PRIMARY_POOLS[bracket], targetMidi);
    this.triggerSample({
      sampleId: spec.id,
      targetMidi,
      delaySec: opts.delaySec,
      duration: opts.duration,
      gain: opts.gain,
      pan: opts.pan,
      reverb: true,
    });
  }

  playCirclePop(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);

    switch (bracket) {
      case "eri":
        this.triggerPoolNote("eri", 79, { delaySec: 0, duration: 1.15, gain: 0.48, pan: -0.15 });
        this.triggerPoolNote("eri", 84, { delaySec: 0.065, duration: 1.25, gain: 0.52, pan: 0.05 });
        this.triggerPoolNote("eri", 88, { delaySec: 0.13, duration: 1.4, gain: 0.44, pan: 0.2 });
        break;
      case 0:
        [67, 71, 74, 81].forEach((midi, i) => {
          this.triggerPoolNote(0, midi, {
            delaySec: i * 0.048,
            duration: 1.5,
            gain: 0.46 - i * 0.03,
            pan: -0.2 + i * 0.13,
          });
        });
        break;
      case 7:
        this.triggerPoolNote(7, 65, { delaySec: 0, duration: 1.1, gain: 0.55, pan: -0.12 });
        this.triggerPoolNote(7, 72, { delaySec: 0.068, duration: 1.2, gain: 0.5, pan: 0.12 });
        this.triggerPoolNote(7, 74, { delaySec: 0.14, duration: 1.3, gain: 0.44, pan: 0.2 });
        break;
      case 12:
        this.triggerPoolNote(12, 74, { delaySec: 0, duration: 1.3, gain: 0.5, pan: -0.15 });
        this.triggerPoolNote(12, 81, { delaySec: 0.065, duration: 1.35, gain: 0.48, pan: 0.15 });
        this.triggerPoolNote(12, 78, { delaySec: 0.135, duration: 1.45, gain: 0.44, pan: 0.05 });
        break;
      case 16:
        this.triggerSample({
          sampleId: "age16_atmos_e3",
          targetMidi: 52,
          delaySec: 0,
          duration: 1.75,
          gain: 0.42,
          pan: 0,
        });
        this.triggerPoolNote(16, 64, { delaySec: 0.015, duration: 1.3, gain: 0.48, pan: -0.16 });
        this.triggerPoolNote(16, 71, { delaySec: 0.088, duration: 1.35, gain: 0.46, pan: 0.14 });
        break;
      case 18:
        this.triggerSample({
          sampleId: "age18_timpani_a2",
          targetMidi: 45,
          delaySec: 0,
          duration: 1.65,
          gain: 0.68,
          pan: 0,
        });
        this.triggerSample({
          sampleId: "age18_cello_a2",
          targetMidi: 45,
          delaySec: 0.025,
          duration: 1.55,
          gain: 0.44,
          pan: -0.12,
        });
        this.triggerSample({
          sampleId: "age18_bell_a4",
          targetMidi: 64,
          delaySec: 0.075,
          duration: 1.6,
          gain: 0.36,
          pan: 0.16,
        });
        break;
      case 21:
        this.triggerSample({
          sampleId: "age21_bass_d2",
          targetMidi: 38,
          delaySec: 0,
          duration: 1.85,
          gain: 0.66,
          pan: 0,
        });
        this.triggerSample({
          sampleId: "age21_choir_d3",
          targetMidi: 50,
          delaySec: 0.035,
          duration: 1.8,
          gain: 0.46,
          pan: -0.18,
        });
        this.triggerSample({
          sampleId: "age21_bell_d4",
          targetMidi: 62,
          delaySec: 0.095,
          duration: 1.75,
          gain: 0.36,
          pan: 0.18,
        });
        break;
    }
  }

  playGlassExpand(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);
    this.triggerSample({
      sampleId: "ui_expand",
      targetMidi: 60,
      duration: 0.75,
      gain: 0.28,
      pan: -0.1,
      reverb: false,
    });

    const pedalNote = MELODIC_LINES[bracket][0];
    this.triggerPoolNote(bracket, pedalNote, {
      delaySec: 0.025,
      duration: 1.0,
      gain: 0.22,
      pan: -0.15,
    });
  }

  playWarningChime(
    index: number,
    severity: Severity,
    ageInput: AgeBracket | number | string,
    totalChips = 5
  ) {
    const bracket = normalizeAgeBracket(ageInput);
    const line = MELODIC_LINES[bracket];
    const midi = line[index % line.length];

    const severityDynamics =
      severity === "extremo"
        ? 0.62
        : severity === "intenso"
          ? 0.54
          : severity === "moderado"
            ? 0.47
            : 0.41;

    const progress =
      totalChips > 1 ? Math.min(1, index / (totalChips - 1)) : 0.5;
    const pan = -0.28 + progress * 0.56;

    this.triggerPoolNote(bracket, midi, {
      duration: 1.25,
      gain: severityDynamics,
      pan,
    });

    if (severity === "extremo" || severity === "intenso") {
      if (bracket === 18) {
        this.triggerSample({
          sampleId: "age18_timpani_a2",
          targetMidi: 45,
          delaySec: 0.01,
          duration: 1.0,
          gain: severity === "extremo" ? 0.32 : 0.2,
          pan: 0,
        });
      } else if (bracket === 21) {
        this.triggerSample({
          sampleId: "age21_bass_d2",
          targetMidi: 38,
          delaySec: 0.01,
          duration: 1.15,
          gain: severity === "extremo" ? 0.34 : 0.22,
          pan: 0,
        });
      } else if (bracket === 16) {
        this.triggerSample({
          sampleId: "age16_atmos_e3",
          targetMidi: 52,
          delaySec: 0.01,
          duration: 1.1,
          gain: 0.22,
          pan: 0,
        });
      } else {
        this.triggerPoolNote(bracket, midi + 12, {
          delaySec: 0.03,
          duration: 0.95,
          gain: 0.19,
          pan: -pan * 0.5,
        });
      }
    }
  }

  playCompleteChord(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);
    const chord = CADENCE_CHORDS[bracket];

    chord.forEach((midi, idx) => {
      const pan = -0.24 + (idx / Math.max(1, chord.length - 1)) * 0.48;
      this.triggerPoolNote(bracket, midi, {
        delaySec: idx * 0.04,
        duration: 1.75,
        gain: 0.34 - idx * 0.02,
        pan,
      });
    });
  }

  playGlassExit() {
    this.triggerSample({
      sampleId: "ui_collapse",
      targetMidi: 60,
      duration: 0.85,
      gain: 0.28,
      pan: 0.1,
      reverb: true,
    });
  }
}

export const soundEngine = new MelodicSoundEngine();
