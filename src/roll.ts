// How a putt is drawn. The physics decides where it goes; this turns its samples into a smooth roll that ends in the cup.
import { dist, type Pt, type ShotResult } from "./engine/engine";

const STEP = 0.04; // seconds between physics samples
const PACE = 0.88, LONGEST = 6; // shown a touch quicker than real life, and a very long one never drags
export const DROP = 0.36; // seconds for the ball to fall in when the hole is too small on screen to see how

/** The line shown while aiming: exactly where the ball rolls, up to the edge of the hole. Nothing is bent toward the cup. */
export const aimLine = (path: Pt[], holed: boolean): Pt[] => holed && path.length > 2 ? path.slice(0, -1) : path;
/** How a holed putt meets the hole. `size` is how wide the hole plays on this level, in yards. */
export function dropOf(path: Pt[], size: number): { kind: "soft" | "firm" | "edge"; side: number; u: Pt; v: number } {
  const n = path.length, cup = path[n - 1], b = path[n - 2] ?? cup, a = path[n - 3] ?? path[0], L = dist(a, b), v = L / STEP, far = dist(path[0], cup);
  const u: Pt = L > 1e-4 ? [(b[0] - a[0]) / L, (b[1] - a[1]) / L] : far > 1e-4 ? [(cup[0] - path[0][0]) / far, (cup[1] - path[0][1]) / far] : [0, 1];
  const side = Math.max(-.92, Math.min(.92, -((cup[0] - b[0]) * u[1] - (cup[1] - b[1]) * u[0]) / Math.max(size, .01)));
  return { kind: Math.abs(side) > .55 && v > .35 ? "edge" : v > 1.05 ? "firm" : "soft", side, u, v };
}
/** A putt that catches the edge slides over as it reaches the hole. It ends on the lip where it drops, `r` from the middle and `side` of it. */
export function rollLine(whole: Pt[], holed: boolean, r = 0, d?: { side: number; u: Pt }): Pt[] {
  if (!holed || whole.length < 3) return whole;
  const c = whole[whole.length - 1], f = d ? Math.sqrt(1 - d.side * d.side) * r : 0, path: Pt[] = d ? [...whole.slice(0, -1), [c[0] - d.u[0] * f + d.u[1] * d.side * r, c[1] - d.u[1] * f - d.u[0] * d.side * r]] : whole;
  if (path.length < 16) { const a = path[0], z = path[path.length - 1]; return Array.from({ length: 24 }, (_, i): Pt => { const k = i / 23, e = k * (1.5 - 0.5 * k); return [a[0] + (z[0] - a[0]) * e, a[1] + (z[1] - a[1]) * e]; }); } // a tap-in counts almost at once: roll it in anyway
  const p = path.slice(0, -1), cup = path[path.length - 1], last = p[p.length - 1], off: Pt = [cup[0] - last[0], cup[1] - last[1]], miss = Math.hypot(off[0], off[1]);
  const to = new Array<number>(p.length).fill(0); for (let i = p.length - 2; i >= 0; i--) to[i] = to[i + 1] + dist(p[i], p[i + 1]);
  const S = Math.min(to[0], Math.max(.3, miss * 2.5)); if (S < 0.05) return path;
  return p.map((q, i): Pt => { const k = Math.max(0, 1 - to[i] / S), e = k * k * (3 - 2 * k); return [q[0] + off[0] * e, q[1] + off[1] * e]; });
}
/** Seconds the roll takes on screen, from the drawn line. */
export const rollTime = (line: Pt[]): number => Math.min(LONGEST, Math.max(0.4, (line.length - 1) * STEP * PACE));
/** Where the ball is at k (0 to 1) of the roll. Samples are even in time, so the ball slows once, the way the physics says. */
export function rollAt(line: Pt[], k: number): Pt {
  const f = Math.max(0, Math.min(1, k)) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)); if (line.length < 2) return line[0];
  const a = line[i], b = line[i + 1], t = f - i; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
export const isPuttRoll = (r: ShotResult): boolean => !!(r.putt && r.path && r.path.length > 1);
