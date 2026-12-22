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

/** Bancos principales por franja para elegir siempre la muestra raíz más cercana al tono pedido */
const PRIMARY_POOLS: Record<AgeBracket, SampleId[]> = {
  eri: ["eri_c5", "eri_g5"],
  0: ["tp_c4", "tp_g4"],
  7: ["age7_c4", "age7_g4"],
  12: ["age12_c5", "age12_g5"],
  16: ["age16_vibra_e4", "age16_vibra_b4"],
  18: ["age18_cello_a2", "age18_cello_e3", "age18_bell_a4"],
  21: ["age21_choir_d3", "age21_choir_a3", "age21_bell_d4"],
};

/** Frases melódicas (notas MIDI) que progresan musicalmente a medida que entra cada chip */
const MELODIC_LINES: Record<AgeBracket, number[]> = {
  // Do mayor pentatónica luminosa (E5 G5 A5 C6 D6 E6 G6 A6)
  eri: [76, 79, 81, 84, 86, 88, 91, 93],
  // Sol mayor add9 arpegiado en arpa (D4 G4 A4 B4 D5 E5 G5 A5)
  0: [62, 67, 69, 71, 74, 76, 79, 81],
  // Fa mayor cálida en kalimba (F4 A4 C5 D5 F5 G5 A5 C6)
  7: [65, 69, 72, 74, 77, 79, 81, 84],
  // Re mayor séptima / lidia en celesta (D5 F#5 A5 B5 C#6 D6 F#6 A6)
  12: [74, 78, 81, 83, 85, 86, 90, 93],
  // Mi menor novena moderna en vibráfono (E4 F#4 G4 B4 D5 E5 F#5 G5)
  16: [64, 66, 67, 71, 74, 76, 78, 79],
  // La menor / frigia cinematográfica (A3 C4 E4 F4 A4 B4 C5 E5)
  18: [57, 60, 64, 65, 69, 71, 72, 76],
  // Re menor oscura / abisal (D3 F3 A3 Bb3 D4 F4 G4 A4)
  21: [50, 53, 57, 58, 62, 65, 67, 69],
};

/** Acordes finales de resolución (arpegio suave de cadencia) */
const CADENCE_CHORDS: Record<AgeBracket, number[]> = {
  eri: [72, 76, 79, 84], // C5 E5 G5 C6
  0: [67, 71, 74, 81], // G4 B4 D5 A5 (Gadd9)
  7: [65, 69, 72, 77], // F4 A4 C5 F5
  12: [74, 78, 81, 85], // D5 F#5 A5 C#6 (Dmaj7)
  16: [64, 67, 71, 78], // E4 G4 B4 F#5 (Em9)
  18: [45, 52, 57, 60], // A2 E3 A3 C4 (Am)
  21: [38, 50, 53, 57], // D2 D3 F3 A3 (Dm grave)
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Sampler melódico Web Audio API con muestras reales precargadas desde `/sounds/*.mp3`,
 * bus de eco espacial cálido, paneo estéreo progresivo, compresor maestro
 * y síntesis armónica de respaldo instantáneo si un archivo aún se está decodificando.
 */
class MelodicSoundEngine {
  private ctx: AudioContext | null = null;
  private dryBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private unlockBound = false;
  private preloadStarted = false;

  private rawBytes = new Map<SampleId, Promise<ArrayBuffer | null>>();
  private decodedBuffers = new Map<SampleId, AudioBuffer>();
  private decodingPromises = new Map<SampleId, Promise<AudioBuffer | null>>();

  /**
   * Descarga en segundo plano los 21 archivos MP3 (~366 KB en total) a memoria RAM
   * nada más cargar la página, sin necesitar todavía un AudioContext activo.
   */
  preload() {
    if (typeof window === "undefined" || this.preloadStarted) return;
    this.preloadStarted = true;

    for (const spec of Object.values(SAMPLE_CATALOG)) {
      const p = fetch(spec.url, { cache: "force-cache" })
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .catch(() => null);
      this.rawBytes.set(spec.id, p);
    }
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

      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Compresor suave maestro para acordes ricos sin saturación
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.22;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.92;
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Bus seco principal
      const dry = ctx.createGain();
      dry.gain.value = 0.9;
      dry.connect(compressor);
      this.dryBus = dry;

      // Bus de resonancia / eco cálido tipo sala
      const send = ctx.createGain();
      send.gain.value = 0.28;

      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.165;
      const delayR = ctx.createDelay(1.0);
      delayR.delayTime.value = 0.235;

      const toneFilter = ctx.createBiquadFilter();
      toneFilter.type = "lowpass";
      toneFilter.frequency.value = 2500;

      const feedback = ctx.createGain();
      feedback.gain.value = 0.26;

      const wetOut = ctx.createGain();
      wetOut.gain.value = 0.72;

      send.connect(toneFilter);
      toneFilter.connect(delayL);
      delayL.connect(delayR);
      delayR.connect(feedback);
      feedback.connect(toneFilter);

      delayL.connect(wetOut);
      delayR.connect(wetOut);
      wetOut.connect(compressor);
      this.reverbSend = send;

      // Lanza decodificación anticipada de todos los buffers ya descargados
      this.decodeAllInBackground(ctx);
    }

    return this.ctx;
  }

  private decodeSample(ctx: AudioContext, id: SampleId): Promise<AudioBuffer | null> {
    const existing = this.decodedBuffers.get(id);
    if (existing) return Promise.resolve(existing);

    const inflight = this.decodingPromises.get(id);
    if (inflight) return inflight;

    const rawPromise =
      this.rawBytes.get(id) ??
      fetch(SAMPLE_CATALOG[id].url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .catch(() => null);

    const decodePromise = rawPromise
      .then(async (ab) => {
        if (!ab) return null;
        // slice(0) evita detached ArrayBuffer si se reintenta
        const decoded = await ctx.decodeAudioData(ab.slice(0));
        this.decodedBuffers.set(id, decoded);
        return decoded;
      })
      .catch(() => null);

    this.decodingPromises.set(id, decodePromise);
    return decodePromise;
  }

  private decodeAllInBackground(ctx: AudioContext) {
    for (const id of Object.keys(SAMPLE_CATALOG) as SampleId[]) {
      void this.decodeSample(ctx, id);
    }
  }

  /**
   * Desbloquea el AudioContext dentro del gesto del usuario y decodifica las muestras.
   */
  unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(false);

    this.decodeAllInBackground(ctx);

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

  /** Precarga los MP3 al montar y mantiene captura de gestos hasta que el audio esté en "running" */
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

  /** Respaldo armónico cálido solo si un MP3 aún no terminó de decodificarse en el primer milisegundo */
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

  /**
   * Reproduce una muestra real afinada exactamente a `targetMidi`, con envolvente suave y paneo.
   */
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
        this.playWarmFallback(ctx, targetMidi, delaySec, Math.min(0.7, duration), gainValue, pan);
        return;
      }

      const start = ctx.currentTime + 0.008 + delaySec;
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const semitones = targetMidi - spec.rootMidi;
      src.playbackRate.setValueAtTime(Math.pow(2, semitones / 12), start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gainValue, start + 0.008);
      env.gain.setValueAtTime(gainValue, start + Math.max(0.05, duration * 0.55));
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      src.connect(env);
      this.routeWithPan(ctx, env, pan, useReverb);

      src.start(start);
      src.stop(start + duration + 0.04);
      src.onended = () => {
        src.disconnect();
        env.disconnect();
      };
    };

    const cached = this.decodedBuffers.get(opts.sampleId);
    if (ctx.state === "running" && cached) {
      playDecoded(cached);
      return;
    }

    // Si aún está reanudando o decodificando en el primer clic, espera ambos y reproduce al instante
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

  /**
   * 1. Motivo melódico de firma al aparecer el distintivo de edad.
   */
  playCirclePop(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);

    switch (bracket) {
      case "eri":
        // Caja musical: floreo dulce de 3 notas (G5 -> C6 -> E6)
        this.triggerPoolNote("eri", 79, { delaySec: 0, duration: 1.2, gain: 0.48, pan: -0.15 });
        this.triggerPoolNote("eri", 84, { delaySec: 0.075, duration: 1.3, gain: 0.52, pan: 0.05 });
        this.triggerPoolNote("eri", 88, { delaySec: 0.155, duration: 1.5, gain: 0.44, pan: 0.2 });
        break;

      case 0:
        // Arpa de concierto: pequeño glissando luminoso (G4 -> B4 -> D5 -> A5)
        [67, 71, 74, 81].forEach((midi, i) => {
          this.triggerPoolNote(0, midi, {
            delaySec: i * 0.055,
            duration: 1.6,
            gain: 0.46 - i * 0.03,
            pan: -0.2 + i * 0.13,
          });
        });
        break;

      case 7:
        // Kalimba acústica: doble nota cálida con quinta y sexta (F4 -> C5 -> D5)
        this.triggerPoolNote(7, 65, { delaySec: 0, duration: 1.15, gain: 0.55, pan: -0.12 });
        this.triggerPoolNote(7, 72, { delaySec: 0.08, duration: 1.25, gain: 0.5, pan: 0.12 });
        this.triggerPoolNote(7, 74, { delaySec: 0.165, duration: 1.35, gain: 0.44, pan: 0.2 });
        break;

      case 12:
        // Celesta de cristal: motivo brillante en cuarta/séptima mayor (D5 -> A5 -> F#5)
        this.triggerPoolNote(12, 74, { delaySec: 0, duration: 1.35, gain: 0.5, pan: -0.15 });
        this.triggerPoolNote(12, 81, { delaySec: 0.075, duration: 1.4, gain: 0.48, pan: 0.15 });
        this.triggerPoolNote(12, 78, { delaySec: 0.16, duration: 1.55, gain: 0.44, pan: 0.05 });
        break;

      case 16:
        // Tensión moderna: colchón atmosférico E3 + motivo de vibráfono (E4 -> B4 -> F#5)
        this.triggerSample({
          sampleId: "age16_atmos_e3",
          targetMidi: 52,
          delaySec: 0,
          duration: 1.9,
          gain: 0.42,
          pan: 0,
        });
        this.triggerPoolNote(16, 64, { delaySec: 0.02, duration: 1.35, gain: 0.48, pan: -0.16 });
        this.triggerPoolNote(16, 71, { delaySec: 0.105, duration: 1.4, gain: 0.46, pan: 0.14 });
        break;

      case 18:
        // Sub-grave cine: golpe de timbal sinfónico A2 + violonchelo A2 + campana oscura E4
        this.triggerSample({
          sampleId: "age18_timpani_a2",
          targetMidi: 45,
          delaySec: 0,
          duration: 1.75,
          gain: 0.68,
          pan: 0,
        });
        this.triggerSample({
          sampleId: "age18_cello_a2",
          targetMidi: 45,
          delaySec: 0.03,
          duration: 1.65,
          gain: 0.44,
          pan: -0.12,
        });
        this.triggerSample({
          sampleId: "age18_bell_a4",
          targetMidi: 64, // E4 oscura
          delaySec: 0.09,
          duration: 1.7,
          gain: 0.36,
          pan: 0.16,
        });
        break;

      case 21:
        // Eco profundo: contrabajo D2 + coro oscuro en quinta (D3 + A3) + campana grave D4
        this.triggerSample({
          sampleId: "age21_bass_d2",
          targetMidi: 38,
          delaySec: 0,
          duration: 2.0,
          gain: 0.66,
          pan: 0,
        });
        this.triggerSample({
          sampleId: "age21_choir_d3",
          targetMidi: 50,
          delaySec: 0.04,
          duration: 1.95,
          gain: 0.46,
          pan: -0.18,
        });
        this.triggerSample({
          sampleId: "age21_bell_d4",
          targetMidi: 62,
          delaySec: 0.11,
          duration: 1.85,
          gain: 0.36,
          pan: 0.18,
        });
        break;
    }
  }

  /**
   * 2. Despliegue sedoso de la cápsula (efecto cristal CC0 + armónico suave en tono).
   */
  playGlassExpand(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);
    this.triggerSample({
      sampleId: "ui_expand",
      targetMidi: 60,
      duration: 0.85,
      gain: 0.28,
      pan: -0.1,
      reverb: false,
    });

    const pedalNote = MELODIC_LINES[bracket][0];
    this.triggerPoolNote(bracket, pedalNote, {
      delaySec: 0.03,
      duration: 1.1,
      gain: 0.24,
      pan: -0.15,
    });
  }

  /**
   * 3. Frase melódica progresiva sincronizada con cada chip que entra en la barra.
   */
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

    // Paneo espacial suave de izquierda a derecha acompañando la aparición visual del chip
    const progress = totalChips > 1 ? Math.min(1, index / (totalChips - 1)) : 0.5;
    const pan = -0.28 + progress * 0.56;

    this.triggerPoolNote(bracket, midi, {
      duration: 1.35,
      gain: severityDynamics,
      pan,
    });

    // Si la advertencia es intensa o extrema, añade una octava / quinta armónica sutil de refuerzo
    if (severity === "extremo" || severity === "intenso") {
      if (bracket === 18) {
        this.triggerSample({
          sampleId: "age18_timpani_a2",
          targetMidi: 45,
          delaySec: 0.01,
          duration: 1.1,
          gain: severity === "extremo" ? 0.34 : 0.22,
          pan: 0,
        });
      } else if (bracket === 21) {
        this.triggerSample({
          sampleId: "age21_bass_d2",
          targetMidi: 38,
          delaySec: 0.01,
          duration: 1.25,
          gain: severity === "extremo" ? 0.36 : 0.24,
          pan: 0,
        });
      } else if (bracket === 16) {
        this.triggerSample({
          sampleId: "age16_atmos_e3",
          targetMidi: 52,
          delaySec: 0.01,
          duration: 1.2,
          gain: 0.24,
          pan: 0,
        });
      } else {
        // Armónico de octava cristalina en edades suaves/medias
        this.triggerPoolNote(bracket, midi + 12, {
          delaySec: 0.035,
          duration: 1.05,
          gain: 0.2,
          pan: -pan * 0.5,
        });
      }
    }
  }

  /**
   * 4. Cadencia armónica final: acorde arpegiado de resolución al completarse la barra.
   */
  playCompleteChord(ageInput: AgeBracket | number | string) {
    const bracket = normalizeAgeBracket(ageInput);
    const chord = CADENCE_CHORDS[bracket];

    chord.forEach((midi, idx) => {
      const pan = -0.24 + (idx / Math.max(1, chord.length - 1)) * 0.48;
      this.triggerPoolNote(bracket, midi, {
        delaySec: idx * 0.048,
        duration: 1.85,
        gain: 0.34 - idx * 0.02,
        pan,
      });
    });
  }

  /**
   * 5. Susurro cristalino al plegarse las etiquetas o disolverse la barra en modo TV / Streaming.
   */
  playGlassExit() {
    this.triggerSample({
      sampleId: "ui_collapse",
      targetMidi: 60,
      duration: 0.9,
      gain: 0.3,
      pan: 0.1,
      reverb: true,
    });
  }
}

export const soundEngine = new MelodicSoundEngine();
