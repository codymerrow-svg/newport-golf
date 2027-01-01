// Original short cues, synthesized only after the player has tapped something.
import type { Lie } from "./engine/engine";

let context: AudioContext | undefined;
let resume: Promise<unknown> | undefined;
let noise: AudioBuffer | undefined;

/** Wakes the sound up. iPhones only allow it as a finger LIFTS (touchend or click), and a request made any earlier can hang forever,
 *  so this asks again on every touch until the sound is really running, and starts over with a fresh player if the old one never wakes. */
export function unlockSound() {
  try {
    const Ctor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (context && context.state !== "running" && context.state !== "closed" && tries > 6) { void context.close().catch(() => {}); context = undefined; }
    if (!context || context.state === "closed") {
      context = new Ctor(); tries = 0; noise = undefined; crowd = undefined;
      const session = (navigator as { audioSession?: { type: string } }).audioSession; if (session) try { session.type = "ambient"; } catch { /* older phones */ } // obey the silent switch, and play along with the player's own music
      const c = context; c.addEventListener("statechange", () => { if (c.state === "running") tries = 0; if (c === context) woke.forEach((f) => f()); });
    }
    if (context.state !== "running") {
      tries++; resume = context.resume().catch(() => {});
      const o = context.createBufferSource(); o.buffer = context.createBuffer(1, 1, 22050); o.connect(context.destination); o.start(0); // older iPhones wake only when something plays
    }
  } catch { /* sound is an optional cue */ }
}
let tries = 0; const woke = new Set<() => void>();
/** Runs `f` each time the sound wakes up or stops. */
export const onSound = (f: () => void): void => { woke.add(f); };
export const soundRunning = (): boolean => context?.state === "running";
export const soundContext = (): AudioContext | undefined => context;
let listening = false, allowed = true;
/** Keeps the sound awake for as long as it's switched on: any touch, anywhere, brings it back after a call, a lock screen or another app. */
export function keepSound(on: boolean): void {
  allowed = on; if (listening) return; listening = true;
  for (const e of ["touchend", "pointerup", "click", "keydown"]) window.addEventListener(e, () => { if (allowed && context?.state !== "running") unlockSound(); }, { capture: true, passive: true });
}

function play(make: (ctx: AudioContext) => void, allowPending = false) {
  const ctx = context;
  if (!ctx) return;
  const safely = () => { try { if (ctx.state === "running") make(ctx); } catch { /* browser closed or interrupted */ } };
  if (ctx.state === "running") safely();
  else if (allowPending && resume) {
    const now = performance.now();
    void resume.then(() => { if (performance.now() - now < 160) safely(); });
  }
}

/** Every effect goes through here: loud enough for a phone speaker, and held back so two at once never crackle. */
const buses = new WeakMap<BaseAudioContext, AudioNode>();
function bus(ctx: BaseAudioContext): AudioNode {
  let b = buses.get(ctx); if (b) return b;
  const g = ctx.createGain(), c = ctx.createDynamicsCompressor(); g.gain.value = 2.6; c.threshold.value = -10; c.knee.value = 8; c.ratio.value = 8; c.attack.value = 0.002; c.release.value = 0.12;
  g.connect(c).connect(ctx.destination); b = g; buses.set(ctx, b); return b;
}

function envelope(ctx: BaseAudioContext, start: number, length: number, gain: number) {
  const n = ctx.createGain();
  n.gain.setValueAtTime(0.001, start);
  n.gain.linearRampToValueAtTime(gain, start + 0.003);
  n.gain.exponentialRampToValueAtTime(0.001, start + length);
  n.connect(bus(ctx));
  return n;
}

function tone(ctx: BaseAudioContext, t: number, length: number, freq: number, end: number, gain: number, type: OscillatorType = "sine") {
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(end, t + length);
  o.connect(envelope(ctx, t, length, gain)); o.start(t); o.stop(t + length);
}

function texture(ctx: BaseAudioContext, t: number, length: number, cutoff: number, gain: number, type: BiquadFilterType = "lowpass") {
  if (!noise) {
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.4), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const o = ctx.createBufferSource(); o.buffer = noise;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = cutoff;
  o.connect(f).connect(envelope(ctx, t, length, gain)); o.start(t); o.stop(t + length);
}

/** Soft swing beats: 0 takeaway, 1 top, 2 impact. */
export function playBeat(n: number) {
  play((ctx) => tone(ctx, ctx.currentTime, 0.04, [330, 440, 660][n], [320, 430, 640][n], 0.035), true);
}

export function playStrike(clubId: string, good: boolean) {
  play((ctx) => {
    const t = ctx.currentTime, g = good ? 1 : 0.76;
    if (clubId === "P") {
      // Soft milled putter tap
      texture(ctx, t, 0.028, 380, 0.11 * g);
      tone(ctx, t, 0.042, 235, 130, 0.06 * g);
    } else if (clubId === "D" || /^[35]W$/.test(clubId)) {
      // Crisp titanium driver/wood crack + low punch
      texture(ctx, t, 0.048, 3400, 0.19 * g, "bandpass");
      tone(ctx, t, 0.095, 1350, 720, 0.095 * g, "triangle");
      tone(ctx, t, 0.06, 165, 85, 0.065 * g);
    } else {
      // Forged iron click + light turf brush
      texture(ctx, t, 0.04, 2100, 0.18 * g, "bandpass");
      tone(ctx, t, 0.052, 520, 210, 0.08 * g, "triangle");
      texture(ctx, t + 0.012, 0.045, 680, 0.09 * g);
    }
  }, true);
}

/** Every surface has its own sound. `v` nudges the pitch a little, so two shots into the same grass never sound copied. */
export function landSound(ctx: BaseAudioContext, t: number, lie: Lie, v = 1) {
  const thud = (at: number, len: number, f: number, end: number, gain: number) => { tone(ctx, at, len, f, end, gain); tone(ctx, at, len * 0.7, f * 3.4, end * 3.4, gain * 0.55, "triangle"); }; // phone speakers can't play the low half, so the upper half carries it
  const blades = (n: number, gap: number, freq: number, gain: number) => { for (let i = 0; i < n; i++) texture(ctx, t + 0.012 + i * gap, 0.05, freq * v * (1 + (i % 3) * 0.16), gain * (1 - i / (n + 1)), "bandpass"); };
  switch (lie) {
    case "water": // plunk, spray, then bubbles coming up
      tone(ctx, t, 0.16, 430 * v, 95, 0.15); texture(ctx, t + 0.01, 0.34, 1900 * v, 0.17, "bandpass"); texture(ctx, t + 0.05, 0.3, 4200, 0.05, "highpass");
      for (const [at, f] of [[0.24, 380], [0.33, 520], [0.41, 460], [0.52, 640]]) tone(ctx, t + at, 0.06, f * v, f * 1.7, 0.045);
      break;
    case "sand": // dead thump, then a spray of dry grains
      thud(t, 0.08, 105 * v, 48, 0.12); texture(ctx, t + 0.004, 0.1, 6500 * v, 0.07, "highpass");
      for (let i = 0; i < 13; i++) texture(ctx, t + 0.03 + i * 0.017 + (i % 4) * 0.004, 0.016, 7200 - i * 180, 0.075 * (1 - i / 16), "highpass");
      break;
    case "trees": // knock on wood, then leaves
      tone(ctx, t, 0.05, 780 * v, 560, 0.13, "triangle"); tone(ctx, t + 0.075, 0.045, 610 * v, 450, 0.08, "triangle"); texture(ctx, t + 0.05, 0.32, 3400 * v, 0.1, "bandpass"); texture(ctx, t + 0.17, 0.2, 4800, 0.06, "bandpass");
      break;
    case "green": // firm, tight thump with a little ring to it
      thud(t, 0.09, 175 * v, 88, 0.17); tone(ctx, t, 0.03, 420 * v, 300, 0.05, "triangle"); texture(ctx, t, 0.025, 700, 0.07);
      break;
    case "fringe": // the green's thump under a short brush
      thud(t, 0.075, 155 * v, 80, 0.12); texture(ctx, t + 0.006, 0.06, 1100 * v, 0.1, "bandpass");
      break;
    case "rough": // soft thud and a swish of grass
      thud(t, 0.06, 118 * v, 62, 0.1); blades(2, 0.085, 1050, 0.22);
      break;
    case "tall": // barely a thud, a long rustle
      thud(t, 0.05, 90 * v, 55, 0.05); blades(8, 0.036, 2500, 0.14);
      break;
    case "ob": // two hollow taps on a stake
      tone(ctx, t, 0.07, 330 * v, 290, 0.13, "square"); tone(ctx, t, 0.09, 240 * v, 200, 0.12, "triangle"); tone(ctx, t + 0.14, 0.1, 210 * v, 170, 0.13, "triangle");
      break;
    default: // fairway and tee: a clean bounce on short grass, then a smaller one
      thud(t, 0.06, 138 * v, 74, 0.12); texture(ctx, t, 0.04, 520 * v, 0.13); thud(t + 0.15, 0.045, 150 * v, 84, 0.05); texture(ctx, t + 0.15, 0.03, 560 * v, 0.05);
  }
}
/** For the test button in Options: a drive, then a bounce on the fairway. */
export function playTest(): void { playStrike("D", true); play((ctx) => landSound(ctx, ctx.currentTime + 0.7, "fairway"), true); }
export function playLand(lie: Lie) { play((ctx) => landSound(ctx, ctx.currentTime, lie, 0.94 + Math.random() * 0.12)); }

export function playCup(toPar: number) {
  play((ctx) => {
    const t = ctx.currentTime;
    // Multi-tap cup rattle + bottom-of-cup drop
    tone(ctx, t, 0.034, 920, 660, 0.085, "triangle");
    tone(ctx, t + 0.042, 0.044, 760, 440, 0.078, "triangle");
    tone(ctx, t + 0.088, 0.038, 610, 350, 0.06, "triangle");
    tone(ctx, t + 0.122, 0.085, 205, 108, 0.115);
    if (toPar <= -2) {
      tone(ctx, t + 0.17, 0.2, 523.25, 523.25, 0.038);
      tone(ctx, t + 0.23, 0.2, 659.25, 659.25, 0.038);
      tone(ctx, t + 0.29, 0.24, 783.99, 783.99, 0.042);
    } else if (toPar < 0) {
      tone(ctx, t + 0.17, 0.18, 523.25, 523.25, 0.035);
      tone(ctx, t + 0.24, 0.18, 659.25, 659.25, 0.035);
    }
  });
}

// The crowd: a held murmur with a slow thump under it, and one-off reactions. Level 0 fades it out.
let hush: { stop: () => void } | undefined, crowd: AudioBuffer | undefined;
function murmur(ctx: AudioContext): AudioBuffer {
  if (!crowd || crowd.sampleRate !== ctx.sampleRate) { crowd = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = crowd.getChannelData(0); let a = 0; for (let i = 0; i < d.length; i++) { a = a * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = a; } }
  return crowd;
}
function voices(ctx: AudioContext, freq: number, q: number): { src: AudioBufferSourceNode; f: BiquadFilterNode; g: GainNode } {
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = murmur(ctx); src.loop = true;
  f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; src.connect(f).connect(g).connect(bus(ctx)); return { src, f, g };
}
export function playCrowd(level: number, beatMs = 1000) {
  hush?.stop(); hush = undefined; if (!level) return;
  play((ctx) => {
    const v = voices(ctx, 480, 0.6), t = ctx.currentTime, loud = [0, 0.035, 0.06, 0.095][level] ?? 0.035;
    v.g.gain.setValueAtTime(0.0001, t); v.g.gain.linearRampToValueAtTime(loud, t + 0.9); v.src.start(t, Math.random() * 2);
    const thump = () => { if (ctx.state === "running") tone(ctx, ctx.currentTime, 0.2, 105, 52, 0.05 + level * 0.03, "triangle"); }, timer = window.setInterval(thump, beatMs);
    hush = { stop: () => { window.clearInterval(timer); try { const n = ctx.currentTime; v.g.gain.cancelScheduledValues(n); v.g.gain.setValueAtTime(loud, n); v.g.gain.linearRampToValueAtTime(0.0001, n + 0.35); v.src.stop(n + 0.4); } catch { /* already gone */ } } };
  }, true);
}
export function playReaction(kind: "roar" | "cheer" | "groan", big: number) {
  play((ctx) => {
    const t = ctx.currentTime, long = kind === "roar" ? 1.6 + big * 0.7 : kind === "cheer" ? 1.3 : 1.1, top = (kind === "roar" ? 0.13 : kind === "cheer" ? 0.08 : 0.09) * (0.7 + big * 0.2);
    for (const [freq, share] of kind === "groan" ? [[330, 1]] : [[820, 1], [1900, 0.45]]) {
      const v = voices(ctx, freq, kind === "groan" ? 1.4 : 0.7);
      v.g.gain.setValueAtTime(0.0001, t); v.g.gain.linearRampToValueAtTime(top * share, t + (kind === "groan" ? 0.22 : 0.14)); v.g.gain.setValueAtTime(top * share, t + long * 0.3); v.g.gain.exponentialRampToValueAtTime(0.0005, t + long);
      if (kind === "groan") v.f.frequency.linearRampToValueAtTime(210, t + long); else v.f.frequency.linearRampToValueAtTime(freq * 1.25, t + 0.35);
      v.src.start(t, Math.random() * 2); v.src.stop(t + long);
    }
  });
}

/** The sound under a cutscene: wind and birds at dawn, or a crowd. Returns how to stop it. */
export function playFilm(kind: "dawn" | "crowd" | "dusk"): () => void {
  let stop = () => {}; play((ctx) => {
    const t = ctx.currentTime, v = voices(ctx, kind === "crowd" ? 520 : 260, kind === "crowd" ? 0.6 : 0.35), loud = kind === "crowd" ? 0.05 : 0.028; v.g.gain.setValueAtTime(0.0001, t); v.g.gain.linearRampToValueAtTime(loud, t + 1.1); v.src.start(t, Math.random() * 2);
    const bird = () => { if (ctx.state !== "running") return; const f = 2600 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(ctx, ctx.currentTime + i * .13, .08, f * (1 + (i % 2) * .16), f * .86, .012 + Math.random() * .01); }, timer = kind === "dawn" ? window.setInterval(bird, 900) : 0;
    stop = () => { window.clearInterval(timer); try { const n = ctx.currentTime; v.g.gain.cancelScheduledValues(n); v.g.gain.setValueAtTime(loud, n); v.g.gain.linearRampToValueAtTime(0.0001, n + 0.5); v.src.stop(n + 0.55); } catch { /* already gone */ } };
  }, true); return () => stop();
}
/** One low hit, as the title lands. */
export function playHit() { play((ctx) => { const t = ctx.currentTime; tone(ctx, t, 1.5, 74, 36, 0.24); tone(ctx, t, .7, 148, 60, 0.09, "triangle"); texture(ctx, t, .3, 420, 0.07); }, true); }

/** A soft tick when the aim line finds the hole, for phones that can't buzz. */
export function playLine() { play((ctx) => { tone(ctx, ctx.currentTime, .03, 1250, 900, .05, "triangle"); }, true); }

/** Sound for the two celebrations: a falling cry for the bird; a climb, a dive, the cup, then the bang and the crowd for a hole in one. */
export function playShow(kind: "eagle" | "albatross" | "ace") {
  play((ctx) => {
    const t = ctx.currentTime;
    if (kind !== "ace") { for (const [at, from, to, len] of [[.75, 2500, 1500, .55], [1.45, 2300, 1350, .7]]) { tone(ctx, t + at, len, from, to, .035, "triangle"); tone(ctx, t + at, len, from * 1.51, to * 1.5, .012); } return; }
    for (let i = 0; i < 26; i++) texture(ctx, t + i * .1, .14, i < 19 ? 300 + i * 110 : 2400 - (i - 19) * 260, .03 + i * .002, "bandpass");
    tone(ctx, t + .05, 1.8, 90, 420, .05, "triangle"); tone(ctx, t + 1.95, .75, 1500, 180, .05, "triangle");
    tone(ctx, t + 2.76, .05, 900, 640, .09, "triangle"); tone(ctx, t + 2.83, .09, 210, 110, .12); // in the cup
    tone(ctx, t + 3.05, .9, 110, 32, .26); tone(ctx, t + 3.05, .5, 64, 38, .2, "triangle"); for (let i = 0; i < 7; i++) texture(ctx, t + 3.05 + i * .07, .14, 900 - i * 90, .16 - i * .02);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone(ctx, t + 3.4 + i * .16, i === 3 ? 1.1 : .3, f, f, .055, "triangle"); if (i === 3) tone(ctx, t + 3.88, 1.1, f / 1.5, f / 1.5, .04, "triangle"); });
    window.setTimeout(() => playReaction("roar", 3), 3100);
  });
}

export function vibrate(pattern: number | number[]) {
  try { navigator.vibrate?.(pattern); } catch { /* unsupported or disabled */ }
}
