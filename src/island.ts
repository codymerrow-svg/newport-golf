// Island Green Challenge: ten balls at one green in the water. The wind climbs with every ball.
import { mulberry, type Pt } from "./engine/engine";
import { fetchBoard, claim, mine, type Feat } from "./feats";

export const BALLS = 10;
export const ISLAND_BOARD = (tee: number, diff: number): string => `island-${tee}-${diff}`;
export interface Shot { pts: number; hit: boolean; ft: number; ace: boolean; note: string; }
/** Wind for ball k: 2 mph on the first, 20 on the last, from a direction drawn once per game that swings a little. */
export function islandWind(seed: number, k: number): { mph: number; from: number } {
  const r = mulberry((seed ^ 0x51ed) >>> 0), base = r() * 360, swing = Array.from({ length: BALLS }, () => (r() - .5) * 70);
  return { mph: 2 * (k + 1), from: Math.round((base + swing[k] + 360) % 360) };
}
export function islandPin(seed: number, k: number, pins: number): number { const r = mulberry((seed + k * 7919) >>> 0); r(); return Math.floor(r() * pins); }
/** On the green: 100, up to 500 more for how close, 25 for each hit in a row before it. A hole in one adds 500. Off the green scores nothing. */
export function islandScore(hit: boolean, yards: number, streak: number, ace: boolean): number {
  return hit ? Math.round(100 + 500 * Math.max(0, 1 - yards / 20) + 25 * streak + (ace ? 500 : 0)) : 0;
}
export function islandShot(end: Pt, cup: Pt, onGreen: boolean, holed: boolean, wet: boolean, streak: number): Shot {
  const yd = holed ? 0 : Math.hypot(end[0] - cup[0], end[1] - cup[1]), hit = holed || onGreen, pts = islandScore(hit, yd, streak, holed), ft = Math.round(yd * 3);
  return { pts, hit, ft, ace: holed, note: holed ? "HOLE IN ONE!" : hit ? `${ft} ft from the cup` : wet ? "Splash" : "Dry, but off the green" };
}
export const totals = (s: Shot[]) => { let run = 0, best = 0; for (const x of s) { run = x.hit ? run + 1 : 0; best = Math.max(best, run); } return { pts: s.reduce((t, x) => t + x.pts, 0), hits: s.filter((x) => x.hit).length, streak: run, best }; };
export const islandBest = (tee: number, diff: number): number => mine()[ISLAND_BOARD(tee, diff)]?.value ?? 0;
export const saveIsland = (tee: number, diff: number, f: Feat): boolean => f.value > 0 && claim(ISLAND_BOARD(tee, diff), f);
export const fetchIsland = (tee: number, diff: number): Promise<Feat[]> => fetchBoard(ISLAND_BOARD(tee, diff), 10);
