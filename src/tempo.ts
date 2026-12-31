// Swing tempo for the meter, from measured tour swings. Full swings run 3:1, back to down, with a downswing of about a
// quarter second (Tour Tempo frame counts 21/7, 24/8, 27/9; Grober measured 0.73 s and 0.26 s). Putts and short shots run 2:1.
// The time to the top is the same for every length of swing, as it is for good players; only the size of the swing changes.
export type Shot = "full" | "short" | "putt";
const FULL: Record<string, number> = { Beginner: 0.4, Amateur: 0.333, Pro: 0.267, Tour: 0.233 }; // downswing, seconds
const PUTT: Record<string, number> = { Beginner: 0.45, Amateur: 0.4, Pro: 0.35, Tour: 0.3 };
/** Seconds either side of impact that still count as a pure strike. */
export const WINDOW: Record<string, number> = { Beginner: 0.123, Amateur: 0.077, Pro: 0.046, Tour: 0.0275 };
/** At the top: a stop within this share of the aimed power counts as right on it, and a miss is measured from the edge. */
export const TOP: Record<string, number> = { Beginner: 0.035, Amateur: 0.025, Pro: 0.018, Tour: 0.012 };
export const atTop = (p: number, aim: number, diff: string): number => { const e = p - aim, w = aim * (TOP[diff] ?? 0.018); return Math.abs(e) <= w ? aim : p - Math.sign(e) * w; };
/** The three tempos measured most on tour, by frames of 30-a-second film from the first move to the top and from the top to the ball. Always 3 to 1, and 2 to 1 around the green. */
export const PACES = { quick: [21, 7], medium: [24, 8], smooth: [27, 9] } as const; export type Pace = keyof typeof PACES | "level";
export interface Tempo { back: number; down: number; ratio: number; }
export function tempo(diff: string, shot: Shot, pace: Pace = "level"): Tempo { const down = pace !== "level" ? PACES[pace][1] / 30 : (shot === "putt" ? PUTT : FULL)[diff] ?? 0.267, ratio = shot === "full" ? 3 : 2; return { back: down * ratio, down, ratio }; }

/** Your tempo in plain words, from the seconds back and down. */
export function tempoText(back: number, down: number, ideal: Tempo): string {
  const b = back / ideal.back - 1, d = down / ideal.down - 1, r = (back / Math.max(0.05, down)).toFixed(1);
  const word = Math.abs(b) < 0.08 && Math.abs(d) < 0.12 ? "on tempo" : Math.abs(b) > Math.abs(d) ? (b < 0 ? "quick going back" : "slow going back") : d < 0 ? "quick coming down" : "slow coming down";
  return `${r} to 1, ${word}`;
}

export const LO = -0.25, HI = 1.2;
/** Marker on the way back, `t` seconds in: eases away from the ball, slows into the top, reaches the target at exactly `back`. */
export function backPos(t: number, back: number, target: number): number {
  const x = Math.max(0, t / back), T = Math.max(0.05, target);
  return Math.min(HI, x <= 1 ? T * (x - 0.06 * Math.sin(2 * Math.PI * x)) : T * (1 + 0.62 * (x - 1) + 2 * (x - 1) ** 2));
}
/** Marker on the way down, `t` seconds after the top: speeds up through impact (0 at exactly `down`), then eases out. */
export function downPos(t: number, down: number, top: number): number {
  const r = down - t, V = 1.15 * top / down;
  return r >= 0 ? V * r + (top - V * down) * (r / down) ** 2 : LO * (1 - Math.exp(V * r / -LO));
}
