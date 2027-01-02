// How late this phone shows things. Every phone draws a little behind the real moment, some more than others, so a tap that looks perfect
// can count as late. The check measures it once, and the swing meter takes it off the second and third taps.
// This belongs to the phone, not to a style, so the ready-made styles never touch it.
const KEY = "newport-tap-lag", MAX = 120, MIN = -50, SMALL = 12;
let lag: number | null = null;
export const fitLag = (ms: number): number => Math.round(Math.max(MIN, Math.min(MAX, ms)));
/** Milliseconds to take off a tap. 0 until the check has been done. */
export function tapLag(): number { if (lag === null) { try { const n = Number(localStorage.getItem(KEY)); lag = Number.isFinite(n) ? fitLag(n) : 0; } catch { lag = 0; } } return lag; }
export function keepLag(ms: number): void { lag = fitLag(ms); try { if (lag) localStorage.setItem(KEY, String(lag)); else localStorage.removeItem(KEY); } catch { /* lasts until the game closes */ } }
export const TRIES = 8, WARM = 2;
export interface Check { /** what to take off each tap */ lag: number; /** close enough together to trust */ steady: boolean; }
/** From how late each tap was (early is negative). The first couple are for finding the rhythm. */
export function readTaps(late: number[]): Check {
  const xs = late.slice(WARM).sort((a, b) => a - b), n = xs.length; if (n < 4) return { lag: 0, steady: false };
  const mid = (xs[Math.floor((n - 1) / 2)] + xs[Math.ceil((n - 1) / 2)]) / 2, off = xs.map((x) => Math.abs(x - mid)).sort((a, b) => a - b), spread = off[Math.floor(n * .7)], steady = spread <= 38 && mid > -90 && mid < 190;
  return { lag: steady && Math.abs(mid) >= SMALL ? fitLag(mid) : 0, steady };
}
