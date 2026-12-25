// The caddie's notebook: how this player really misses, by kind of club and swing style. Kept on this phone.
import type { Club, Pt, ShotResult } from "./engine/engine";
import { dist, expCarry, pickClub, type Lie } from "./engine/engine";
import type { Advice } from "./engine/engine";

const KEY = "newport-misses-v1", KEEP = 30;
export const NEED = 8;
export type Group = "driver" | "woods" | "irons" | "wedges";
export const GROUPS: [Group, string][] = [["driver", "Driver"], ["woods", "Woods and hybrids"], ["irons", "Irons"], ["wedges", "Wedges"]];
export const groupOf = (id: string): Group | null => id === "P" ? null : id === "D" ? "driver" : /^\d+w$|w$|h$/i.test(id) && !/^(PW|GW|SW|LW|AW)$/.test(id) ? "woods" : /^(PW|GW|SW|LW|AW)$/.test(id) ? "wedges" : "irons";
/** Sideways miss as a share of carry, and (approaches only) how far past or short of the pin it finished. */
interface Miss { s: number; l: number | null; }
export type Book = Record<string, Miss[]>;
export function readBook(): Book { try { const x = JSON.parse(localStorage.getItem(KEY) || "{}"); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch { return {}; } }
export function noteMiss(b: Book, mode: string, club: Club, r: ShotResult, aim: Pt, cup: Pt): Book {
  const g = groupOf(club.id), f = r.fx; if (!g || !f || r.putt || f.clipped || f.carry < 30) return b;
  const D = dist(r.from, cup), atPin = dist(aim, cup) < Math.max(6, D * .05) && !r.penalty && D > 30;
  const u: Pt = [(cup[0] - r.from[0]) / D, (cup[1] - r.from[1]) / D], past = (r.end[0] - r.from[0]) * u[0] + (r.end[1] - r.from[1]) * u[1] - D;
  const k = mode + ":" + g, list = Array.isArray(b[k]) ? b[k] : [];
  const next = { ...b, [k]: list.concat({ s: Math.round((f.push + f.stray) / f.carry * 1e4) / 1e4, l: atPin && Math.abs(past / D) < .3 ? Math.round(past / D * 1e4) / 1e4 : null }).slice(-KEEP) };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* optional */ }
  return next;
}
/** Average miss, but only when there are enough shots and the pattern is clearly more than luck. */
function lean(xs: number[]): number {
  if (xs.length < NEED) return 0; const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const se = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1) / xs.length);
  return Math.abs(m) >= .015 && Math.abs(m) > 2 * se ? m : 0;
}
export interface Habit { n: number; side: number; len: number; }
export function habit(b: Book, mode: string, g: Group): Habit {
  const list = (Array.isArray(b[mode + ":" + g]) ? b[mode + ":" + g] : []).filter((m) => m && Number.isFinite(m.s));
  return { n: list.length, side: lean(list.map((m) => m.s)), len: lean(list.flatMap((m) => typeof m.l === "number" && Number.isFinite(m.l) ? [m.l] : [])) };
}
export function habitText(h: Habit): string {
  if (h.n < NEED) return `Still learning, ${h.n} of ${NEED} shots`;
  const per = (v: number) => Math.max(1, Math.round(Math.abs(v) * 100)), out: string[] = [];
  if (h.side) out.push(`${per(h.side)} yd ${h.side > 0 ? "right" : "left"}`); if (h.len) out.push(`${per(h.len)} yd ${h.len > 0 ? "long" : "short"}`);
  return out.length ? `Misses ${out.join(" and ")} per 100 yd` : "No pattern. Nice.";
}
/** The caddie's advice, shifted the other way from the usual miss. Null when there's nothing to correct. */
export function adjust(a: Advice, h: Habit, clubs: Club[], from: Pt, cup: Pt, lie: Lie): { a: Advice; say: string } | null {
  const c = clubs[a.idx]; if (!c || c.id === "P" || (!h.side && !h.len)) return null;
  const D = dist(from, a.aim); if (D < 30) return null;
  const u: Pt = [(a.aim[0] - from[0]) / D, (a.aim[1] - from[1]) / D], off = -Math.max(-.1, Math.min(.1, h.side)) * D;
  const len = dist(a.aim, cup) < Math.max(6, D * .05) ? Math.max(-.1, Math.min(.1, h.len)) : 0;
  const aim: Pt = [a.aim[0] + u[1] * off, a.aim[1] - u[0] * off], pk = len ? pickClub(clubs, expCarry(c, lie) * a.power / 100 / (1 + len), lie) : { idx: a.idx, power: a.power };
  const parts: string[] = [];
  const shown = Math.abs(off) * Math.min(1, expCarry(c, lie) / D); // yards off line where the ball comes down
  if (shown >= 1) parts.push(`aims ${Math.round(shown)} yd ${off > 0 ? "right" : "left"}`);
  if (len && (pk.idx !== a.idx || pk.power !== a.power)) parts.push(`plays ${clubs[pk.idx].name}${pk.power < 100 ? ` at ${pk.power}%` : ""}`);
  return parts.length ? { a: { ...a, aim, idx: pk.idx, power: pk.power }, say: `For your usual miss, this ${parts.join(" and ")}.` } : null;
}
