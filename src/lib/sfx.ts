import { useStore } from "./store";

export type SfxKind =
  | "click"
  | "nav"
  | "toggle"
  | "cursor"
  | "hint"
  | "success"
  | "error"
  | "complete"
  | "achievement";

let ctx: AudioContext | null = null;
/** 1 = volume 50% di Pengaturan. */
let loudness = 1;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!ctx) ctx = new Ctor();
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  ac: AudioContext,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.08,
  endFreq?: number,
) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak * loudness), start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** Efek suara ringan berbasis Web Audio API (100% offline, tanpa file audio). */
export function playSfx(kind: SfxKind, force = false): void {
  const { sfx, sfxVolume } = useStore.getState();
  if ((!force && !sfx) || sfxVolume === 0) return;
  loudness = sfxVolume / 50;
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime;
  try {
    switch (kind) {
      case "click":
        tone(ac, 520, t, 0.045, "triangle", 0.055, 360);
        break;
      case "nav":
        tone(ac, 440, t, 0.05, "sine", 0.045, 560);
        break;
      case "toggle":
        tone(ac, 390, t, 0.045, "triangle", 0.045, 620);
        break;
      case "cursor":
        tone(ac, 780, t, 0.024, "sine", 0.03, 660);
        break;
      case "hint":
        tone(ac, 660, t, 0.09, "sine", 0.055);
        tone(ac, 880, t + 0.06, 0.14, "sine", 0.045);
        break;
      case "success":
        tone(ac, 523.25, t, 0.09, "triangle", 0.07);
        tone(ac, 659.25, t + 0.07, 0.11, "triangle", 0.075);
        tone(ac, 783.99, t + 0.14, 0.22, "sine", 0.07);
        break;
      case "error":
        tone(ac, 240, t, 0.11, "sawtooth", 0.04, 185);
        tone(ac, 190, t + 0.09, 0.16, "sawtooth", 0.038, 150);
        break;
      case "complete":
        tone(ac, 440, t, 0.12, "triangle", 0.065);
        tone(ac, 554.37, t + 0.08, 0.14, "triangle", 0.065);
        tone(ac, 659.25, t + 0.16, 0.16, "triangle", 0.065);
        tone(ac, 880, t + 0.24, 0.34, "sine", 0.075);
        break;
      case "achievement":
        tone(ac, 523.25, t, 0.1, "triangle", 0.07);
        tone(ac, 659.25, t + 0.07, 0.1, "triangle", 0.07);
        tone(ac, 783.99, t + 0.14, 0.11, "triangle", 0.075);
        tone(ac, 1046.5, t + 0.22, 0.42, "sine", 0.085);
        tone(ac, 1318.5, t + 0.3, 0.38, "sine", 0.045);
        break;
    }
  } catch {
    // Abaikan jika browser/WebView membatasi audio otomatis.
  }
}
