// Newport Weekly: one tournament a week, open to every signed-in player. The Monday date decides the course, pins and wind, so every phone
// gets the same setup. Each player's own round is saved like a head to head match (see duelnet), which is what allows one try and finishing
// later on any phone. The leaderboard is one shared page per week: every phone changes only its own line, over the exact version it last saw.
import { AWAY } from "./away";
import { bandHex, okBand, type Band } from "./bands";
import { nameKey } from "./career";
import { newDuel, newPlayer, toParOf, type Duel } from "./duel";
import { pull, push, readDoc, writeDoc, type Seen } from "./duelnet";
import { weekKey } from "./weekly";

export interface WeekRow { /** Name key. */ k: string; n: string; /** Strokes to par. */ p: number; /** Holes finished. */ t: number; b?: Band; /** Finished, in a shorter round. */ f?: true; }
export interface WeekBoard { rows: WeekRow[]; ver: string; }
export const WEEK_TEE = 1, WEEK_DIFF = 2, WEEK_CARRY = 250, WEEK_RE = /^20\d\d-\d\d-\d\d$/;
/** Weeks turn over at midnight Sunday in Newport, wherever the player is. */
export const thisWeek = (now = new Date()): string => weekKey(new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" })));
export const weekBefore = (w: string): string => new Date(Date.parse(w + "T12:00:00Z") - 7 * 864e5).toISOString().slice(0, 10);
const index = (w: string): number => Math.floor(Date.parse(w + "T12:00:00Z") / 6048e5);
/** Newport every other week, and a different Play Away course in between. "" is Newport. */
export function weekCourse(w: string): string { const i = index(w) - index("2026-12-28"); if (i % 2 === 0) return ""; const l = AWAY.filter((c) => c.holes === 18 && c.id !== "patchwork"), k = (i - 1) / 2; return l[((k * 7) % l.length + l.length) % l.length].id; }
const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const weekSeed = (w: string): number => hash("newport-open-week|" + w) % 1e9;
/** This player's own round for the week. The same sign-in always leads to the same one, so there is only ever one try. */
export async function weekCode(login: string, w: string): Promise<string> { const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${login}|newport-weekly|${w}`))), ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; return Array.from(b.slice(0, 6)).map((x) => ABC[x % 31]).join(""); }
export async function openWeek(login: { id: string; name: string }, w: string, band: Band | null, idOf: (course: string, tag: string) => string): Promise<Seen> {
  const code = await weekCode(login.id, w);
  for (let i = 0; i < 3; i++) {
    const had = await pull(code); if (had) return { ...had, d: { ...had.d, seat: 0 } };
    const course = weekCourse(w), me = { ...newPlayer(login.name.slice(0, 14), WEEK_TEE, WEEK_DIFF, WEEK_CARRY, 18), ...(band ? { band } : {}) }, d: Duel = { ...newDuel({ id: idOf(course, code.toLowerCase() + "wk"), game: "stroke", seed: weekSeed(w), course, back: false, by: "own", players: [me, newPlayer("", WEEK_TEE, WEEK_DIFF, WEEK_CARRY, 18)] }), code, week: w };
    const r = await push(d, null); if (r !== "moved") return { d: { ...d, seat: 0 }, ver: r.ver };
  }
  throw new Error("weekly busy");
}
const int = (x: unknown, a: number, b: number): x is number => typeof x === "number" && Number.isInteger(x) && x >= a && x <= b;
const okRow = (r: WeekRow): boolean => !!r && typeof r.n === "string" && r.n.length > 0 && r.n.length <= 20 && r.k === nameKey(r.n) && int(r.p, -54, 180) && int(r.t, 0, 18);
const tidy = (r: WeekRow): WeekRow => ({ k: r.k, n: r.n, p: r.p, t: r.t, ...(okBand(r.b) ? { b: r.b } : {}) });
export const MAX_ROWS = 800;
export function readRows(text: string | null): WeekRow[] { try { const x = JSON.parse(text || "null") as { rows?: WeekRow[] } | null, seen = new Set<string>(); return x && Array.isArray(x.rows) ? x.rows.filter((r) => okRow(r) && !seen.has(r.k) && !!seen.add(r.k)).slice(0, MAX_ROWS).map(tidy) : []; } catch { return []; } }
const where = (w: string): string => "weekly-board|" + w;
export async function loadWeek(w: string): Promise<WeekBoard> { const x = await readDoc(where(w)); return { rows: readRows(x?.data ?? null), ver: x?.ver ?? "" }; }
/** A round only moves forward: a late save from an older screen never takes holes away. */
export function withRow(rows: WeekRow[], me: WeekRow): WeekRow[] { const i = rows.findIndex((r) => r.k === me.k); if (i < 0) return rows.length < MAX_ROWS ? [...rows, me] : rows; return rows[i].t > me.t ? rows : rows.map((r, k) => k === i ? me : r); }
/** Puts this player's line on the board. Someone else saving at the same moment means look again and retry. */
export async function postRow(w: string, me: WeekRow): Promise<WeekBoard> {
  for (let i = 0; i < 8; i++) {
    const x = await readDoc(where(w)), had = readRows(x?.data ?? null), rows = withRow(had, me), same = had.find((r) => r.k === me.k);
    if (x && same && (same.t > me.t || JSON.stringify(same) === JSON.stringify(tidy(me)))) return { rows: had, ver: x.ver };
    const r = await writeDoc(where(w), JSON.stringify({ v: 1, rows }), x ? x.ver : null); if (r !== "moved") return { rows, ver: r.ver };
    await new Promise((f) => setTimeout(f, 80 + Math.random() * 300 * (i + 1)));
  }
  throw new Error("weekly busy");
}
export const rowOf = (d: Duel, name: string, pars: number[]): WeekRow => ({ k: nameKey(name), n: name, p: toParOf(d.players[0], pars), t: d.players[0].holes.filter((h) => h.score !== null).length, ...(d.players[0].band ? { b: d.players[0].band } : {}) });
export interface Placed { r: WeekRow; /** "1", "T3", or "" before the first hole. */ at: string; i: number; }
/** Best first. Players who haven't finished a hole wait at the bottom. */
export function ranked(rows: WeekRow[]): Placed[] {
  const l = [...rows].sort((a, b) => Number(!a.t) - Number(!b.t) || a.p - b.p || b.t - a.t || a.n.localeCompare(b.n)), out = l.filter((r) => r.t);
  return l.map((r, i) => { if (!r.t) return { r, at: "", i }; const n = 1 + out.filter((x) => x.p < r.p).length; return { r, at: (out.filter((x) => x.p === r.p).length > 1 ? "T" : "") + n, i }; });
}
/** The best finished round, or everyone who tied for it. */
export function winners(rows: WeekRow[]): WeekRow[] { const f = rows.filter((r) => r.t === 18), low = Math.min(...f.map((r) => r.p)); return f.filter((r) => r.p === low); }
export const colorOf = (r: WeekRow, i: number): string => r.b ? bandHex(r.b[0]) : i % 2 ? "#1a2342" : "#222d54";
