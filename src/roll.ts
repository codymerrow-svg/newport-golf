// How a putt is drawn. The physics decides where it goes; this turns its samples into a smooth roll that ends in the cup.
import { dist, type Pt, type ShotResult } from "./engine/engine";

const STEP = 0.04; // seconds between physics samples
const PACE = 0.72; // shown a little quicker than real life
export const DROP = 0.36; // seconds for the ball to fall in

/** The line shown while aiming: exactly where the ball rolls, up to the edge of the hole. Nothing is bent toward the cup. */
export const aimLine = (path: Pt[], holed: boolean): Pt[] => holed && path.length > 2 ? path.slice(0, -1) : path;
/** A putt that catches the edge slides to the middle of the hole as it drops. */
export function rollLine(path: Pt[], holed: boolean): Pt[] {
  if (!holed || path.length < 3) return path;
  if (path.length < 16) { const a = path[0], z = path[path.length - 1]; return Array.from({ length: 24 }, (_, i): Pt => { const k = i / 23, e = k * (1.5 - 0.5 * k); return [a[0] + (z[0] - a[0]) * e, a[1] + (z[1] - a[1]) * e]; }); } // a tap-in counts almost at once: roll it in anyway
  const p = path.slice(0, -1), cup = path[path.length - 1], last = p[p.length - 1], off: Pt = [cup[0] - last[0], cup[1] - last[1]], miss = Math.hypot(off[0], off[1]);
  const to = new Array<number>(p.length).fill(0); for (let i = p.length - 2; i >= 0; i--) to[i] = to[i + 1] + dist(p[i], p[i + 1]);
  const S = Math.min(to[0], Math.max(.3, miss * 2.5)); if (S < 0.05) return path;
  return p.map((q, i): Pt => { const k = Math.max(0, 1 - to[i] / S), e = k * k * (3 - 2 * k); return [q[0] + off[0] * e, q[1] + off[1] * e]; });
}
/** Seconds the roll takes on screen, from the drawn line. */
export const rollTime = (line: Pt[]): number => Math.max(0.4, (line.length - 1) * STEP * PACE);
/** Where the ball is at k (0 to 1) of the roll. Samples are even in time, so the ball slows once, the way the physics says. */
export function rollAt(line: Pt[], k: number): Pt {
  const f = Math.max(0, Math.min(1, k)) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)); if (line.length < 2) return line[0];
  const a = line[i], b = line[i + 1], t = f - i; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
export const isPuttRoll = (r: ShotResult): boolean => !!(r.putt && r.path && r.path.length > 1);
