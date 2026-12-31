// Music for the menus only. It plays through Web Audio, which follows an iPhone's silent switch, and never during a round.
import { soundContext, unlockSound } from "./audio";
const TUNES = ["clubhouse", "porch", "eighties", "nineties", "gameday"], LOUD = 0.3, KEY = "newport-music";
export const musicPref = (): boolean => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const setMusicPref = (on: boolean): void => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* optional */ } };

let want = false, ear = false, turn = 0, job = 0, order = [0, ...shuffle([1, 2, 3, 4])];
let tune: { n: number; data: AudioBuffer } | null = null, at = 0; // the tune in hand, and how far in we stopped
let live: { src: AudioBufferSourceNode; g: GainNode; from: number } | null = null;
function shuffle(a: number[]): number[] { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

async function start(): Promise<void> {
  const ctx = soundContext(); if (!want || live || document.hidden || ctx?.state !== "running") return;
  const me = ++job, n = order[turn % order.length];
  try {
    if (tune?.n !== n) { tune = null; const r = await fetch(`./music/${TUNES[n]}.mp3`); if (!r.ok) return; const bytes = await r.arrayBuffer(); const data = await new Promise<AudioBuffer>((ok, no) => { void ctx.decodeAudioData(bytes, ok, no); }); if (me !== job) return; tune = { n, data }; at = 0; }
    if (me !== job || !want || live || document.hidden || ctx.state !== "running") return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; src.buffer = tune.data; src.connect(g).connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(LOUD, t + 0.8); src.start(t, at);
    const mine = live = { src, g, from: t - at };
    src.onended = () => { if (live !== mine) return; live = null; at = 0; turn++; if (turn % order.length === 0) { const last = order[order.length - 1]; do shuffle(order); while (order[0] === last); } window.setTimeout(() => void start(), 900); };
  } catch { /* music is optional */ }
}
function stop(fade: number): void {
  job++; if (!live) return; const { src, g, from } = live, ctx = g.context, t = ctx.currentTime; live = null; at = Math.max(0, t - from); if (tune && at > tune.data.duration - 2) { at = 0; turn++; }
  try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + fade); src.stop(t + fade + 0.02); } catch { /* already over */ }
}
/** Starts now, or as soon as the browser lets sound through. */
function begin(): void { const c = soundContext(); if (c && c.state !== "running") c.addEventListener("statechange", () => void start(), { once: true }); else void start(); }
/** Browsers allow sound only after a tap, so the first tap on a menu starts it. */
function wake(): void { if (!want || live) return; unlockSound(); begin(); }
/** Say whether the player is in the menus with music on. Leaving fades it out quickly, and coming back picks up where it stopped. */
export function menuMusic(on: boolean): void {
  want = on; if (!on) { stop(0.35); return; }
  if (!ear) { ear = true; for (const e of ["pointerup", "touchend", "keydown"]) window.addEventListener(e, wake, { capture: true, passive: true }); document.addEventListener("visibilitychange", () => { if (document.hidden) stop(0.05); else void start(); }); }
  begin();
}
/** For tests: what is playing now. */
export const nowPlaying = (): string => live && tune ? TUNES[tune.n] : "";
