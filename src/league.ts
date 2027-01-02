// Friends league: 4 to 8 weeks of small tournaments with one table, then a championship round for the leaders.
// The league itself is one small shared page (its rules and who is in it), at the same kind of address as a group tournament, so the same
// link, number and invite screens work. Each week is an ordinary group tournament (see cup.ts) at an address worked out from the league's
// code, set up by whoever tees off first. The table is worked out from those weeks, so there is nothing to keep in step.
import { ROTATION } from "./away";
import { okBand, type Band } from "./bands";
import { myBelts, readBelt } from "./belt";
import { enterCup, isCup, keyOf, loadCup, makeCupAt, MAX_CUP, myCups, over, readCup, type Cup, type CupBoard, type CupRow, type Entry } from "./cup";
import { newCode, readDoc, serverNow, writeDoc } from "./duelnet";
import { thisWeek } from "./weeklyOpen";

export const LEAGUE_WEEKS = [4, 6, 8] as const, NAME_MAX = 18;
export type Kind = "mix" | "home" | "away";
export interface League { name: string; by: string; /** Regular weeks, before the championship. */ wk: number; n: 9 | 18; kind: Kind; /** The Monday right after week 1. */ first: string; lock: [number, number]; seed: number; pin?: string; }
export interface Member { k: string; n: string; b?: Band; }
export interface LeagueBook { league: League; members: Member[]; ver: string; }
/** A league this phone is in. */
export interface Mine { code: string; id: string; k: string; at: number; l: League; /** What the main menu has already pointed out: 1 the championship, 2 the winner. */ seen?: 1 | 2; }

const int = (x: unknown, a: number, b: number): x is number => typeof x === "number" && Number.isInteger(x) && x >= a && x <= b;
const okLeague = (l: League): boolean => !!l && typeof l.name === "string" && l.name.length > 0 && l.name.length <= NAME_MAX && typeof l.by === "string" && l.by.length <= 14 && LEAGUE_WEEKS.includes(l.wk as 4) && (l.n === 9 || l.n === 18) && ["mix", "home", "away"].includes(l.kind) && typeof l.first === "string" && /^20\d\d-\d\d-\d\d$/.test(l.first) && Number.isFinite(Date.parse(l.first)) && Array.isArray(l.lock) && int(l.lock[0], 0, 2) && int(l.lock[1], 0, 3) && int(l.seed, 0, 2 ** 31) && (l.pin === undefined || /^[1-9][0-9]{2}$/.test(l.pin));
const okMember = (m: Member): boolean => !!m && typeof m.k === "string" && /^[0-9a-f]{12}$/.test(m.k) && typeof m.n === "string" && m.n.trim().length > 0 && m.n.length <= 14;
const cleanL = (l: League): League => ({ name: l.name, by: l.by, wk: l.wk, n: l.n, kind: l.kind, first: l.first, lock: [l.lock[0], l.lock[1]], seed: l.seed, ...(l.pin ? { pin: l.pin } : {}) });
export function readLeague(text: string | null | undefined): Omit<LeagueBook, "ver"> | null {
  try {
    const x = JSON.parse(text || "null") as { league?: League; members?: Member[] } | null; if (!x?.league || !okLeague(x.league) || !Array.isArray(x.members)) return null; const ks = new Set<string>(), ns = new Set<string>();
    return { league: cleanL(x.league), members: x.members.filter((m) => okMember(m) && !ks.has(m.k) && !ns.has(m.n.toLowerCase()) && !!ks.add(m.k) && !!ns.add(m.n.toLowerCase())).slice(0, MAX_CUP).map((m) => ({ k: m.k, n: m.n, ...(okBand(m.b) ? { b: m.b } : {}) })) };
  } catch { return null; }
}

// ---- weeks ----
const DAY = 864e5, dayAfter = (d: string, n: number): string => new Date(Date.parse(d + "T12:00:00Z") + n * DAY).toISOString().slice(0, 10);
/** One minute before that Monday starts in Newport, summer or winter. */
const sundayNight = (monday: string): number => { const at = (h: number) => Date.parse(monday + "T00:00:00Z") + h * 36e5, inNH = (t: number) => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", hourCycle: "h23" }).format(t); return (inNH(at(4)) === "00" ? at(4) : at(5)) - 60_000; };
/** When a week closes, counted from 0. The one after the last is the championship. */
export const endOf = (l: Pick<League, "first">, i: number): number => sundayNight(dayAfter(l.first, 7 * i));
/** Which week it is. `wk` is the championship, and `wk + 1` means the season is over. */
export function weekNow(l: Pick<League, "first" | "wk">, now = serverNow()): number { for (let i = 0; i <= l.wk; i++) if (now <= endOf(l, i)) return i; return l.wk + 1; }
/** Week 1 runs to Sunday, or to the Sunday after when that is less than three days away. */
export function firstMonday(now = new Date()): string { const m = dayAfter(thisWeek(now), 7); return sundayNight(m) - now.getTime() < 3 * DAY ? dayAfter(m, 7) : m; }

const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
/** Where a week is played: Newport, or a different course every time. The championship is all 18 at Newport. */
export function weekCupOf(l: League, i: number): Cup {
  const last = i >= l.wk, away = !last && (l.kind === "away" || l.kind === "mix" && i % 2 === 1), list = ROTATION, k = l.kind === "mix" ? (i - 1) / 2 : i, course = away ? list[(l.seed + k * 7) % list.length].id : "";
  const n = last ? 18 : l.n, nth = l.kind === "mix" ? i / 2 : i, back = !away && n === 9 && nth % 2 === 1;
  return { name: `${l.name} ${last ? "final" : "wk " + (i + 1)}`, by: l.by, course, layout: n === 18 ? "all" : away ? (hash(`${l.seed}|nine|${i}`) % 2 ? "back" : "front") : back ? "back" : "front", back, n, seed: hash(`${l.seed}|league-week|${i}`) % 1e9, ends: endOf(l, i), lock: l.lock };
}
export async function weekCode(code: string, i: number): Promise<string> { const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${code}|league-week|${i}`))), ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; return Array.from(b.slice(0, 6)).map((x) => ABC[x % 31]).join(""); }

// ---- points ----
export const POINTS = [10, 8, 6, 4, 2], pointsFor = (place: number): number => POINTS[place - 1] ?? 1;
/** How many weeks count: one in four can be missed. */
export const counted = (wk: number): number => wk - Math.floor(wk / 4);
export interface Line { m: Member; at: number; tied: boolean; pts: number; /** Points each week so far, or null for a week not played. */ w: (number | null)[]; /** Place in each week. */ p: (number | null)[]; wins: number; played: number; }
/** Has this week's result settled? It has once the week closes, or once every member's round is in. */
export const settled = (b: Pick<CupBoard, "cup" | "rows"> | null, members: Member[], shut: boolean): boolean => shut || !!b && members.length > 1 && members.every((m) => b.rows.some((r) => r.f && r.n.toLowerCase() === m.n.toLowerCase()));
const mineIn = (b: Pick<CupBoard, "rows"> | null | undefined, m: Member): CupRow | undefined => b?.rows.find((r) => r.n.toLowerCase() === m.n.toLowerCase());
/** The season so far. `boards` holds each regular week, or null when nobody played it. Weeks that haven't settled don't count yet. */
export function table(l: League, members: Member[], boards: (Pick<CupBoard, "cup" | "rows"> | null)[], done: (i: number) => boolean): Line[] {
  const rows = members.map((m) => {
    const p: (number | null)[] = []; for (let i = 0; i < Math.min(l.wk, boards.length); i++) { if (!done(i)) continue; const f = (boards[i]?.rows ?? []).filter((r) => r.f && members.some((x) => x.n.toLowerCase() === r.n.toLowerCase())), me = mineIn({ rows: f }, m); p[i] = me ? 1 + f.filter((r) => r.p < me.p).length : null; }
    const q = Array.from(p, (x) => x ?? null), w = q.map((x) => x === null ? null : pointsFor(x)), best = w.filter((x): x is number => x !== null).sort((a, b) => b - a).slice(0, counted(l.wk));
    return { m, p: q, w, pts: best.reduce((t, x) => t + x, 0), wins: q.filter((x) => x === 1).length, played: best.length };
  });
  const above = (a: typeof rows[number], b: typeof rows[number]) => a.pts > b.pts || a.pts === b.pts && a.wins > b.wins;
  return rows.map((r) => ({ ...r, at: 1 + rows.filter((x) => above(x, r)).length, tied: rows.some((x) => x !== r && x.pts === r.pts && x.wins === r.wins) })).sort((a, b) => a.at - b.at || members.indexOf(a.m) - members.indexOf(b.m));
}
/** Who plays the championship: the top 4, or the top half of a small league. Everyone tied for the last spot gets in. */
export function finalists(t: Line[]): Line[] { const p = t.filter((x) => x.pts > 0), n = Math.min(4, Math.max(2, Math.ceil(p.length / 2))); if (p.length < 2) return []; const cut = p[Math.min(n, p.length) - 1].at; return p.filter((x) => x.at <= cut); }
/** Who won the season: the best championship round, or the leader when nobody finished one. */
export function champions(t: Line[], final: Pick<CupBoard, "rows"> | null): string[] { const f = finalists(t), r = (final?.rows ?? []).filter((x) => x.f && f.some((y) => y.m.n.toLowerCase() === x.n.toLowerCase())), low = Math.min(...r.map((x) => x.p)); return r.length ? r.filter((x) => x.p === low).map((x) => x.n) : t.filter((x) => x.at === 1 && x.pts > 0).map((x) => x.m.n); }

// ---- the shared page ----
const where = (code: string): string => "group-cup|" + code, text = (b: Omit<LeagueBook, "ver">) => JSON.stringify({ v: 1, league: b.league, members: b.members });
export async function loadLeague(code: string): Promise<LeagueBook | null> { const x = await readDoc(where(code)), b = readLeague(x?.data); return x && b ? { ...b, ver: x.ver } : null; }
/** What an invite or a number leads to. */
export async function groupAt(code: string): Promise<"cup" | "league" | "belt" | null> { const x = await readDoc(where(code)); return !x ? null : readLeague(x.data) ? "league" : readCup(x.data) ? "cup" : readBelt(x.data) ? "belt" : null; }
async function edit(code: string, change: (b: LeagueBook) => Omit<LeagueBook, "ver"> | null): Promise<LeagueBook> {
  for (let i = 0; i < 10; i++) { const b = await loadLeague(code); if (!b) throw new Error("league gone"); const n = change(b); if (!n) return b; const r = await writeDoc(where(code), text(n), b.ver); if (r !== "moved") return { ...n, ver: r.ver }; await new Promise((f) => setTimeout(f, 80 + Math.random() * 260 * (i + 1))); }
  throw new Error("league busy");
}
export async function makeLeague(l: League, pinFor: (code: string) => Promise<string>): Promise<string> {
  const code = newCode(), r = await writeDoc(where(code), text({ league: l, members: [] }), null); if (r === "moved") throw new Error("league busy");
  const pin = await pinFor(code).catch(() => ""); if (pin) await edit(code, (b) => ({ league: { ...b.league, pin }, members: b.members })).catch(() => { /* the link is enough */ }); return code;
}
/** Joins, or finds the place this player already has. */
export async function joinLeague(code: string, me: { id: string; name: string; band?: Band }): Promise<LeagueBook | "full" | "over"> {
  const k = await keyOf(me.id, code); let no: "" | "full" | "over" = "";
  const b = await edit(code, (x) => {
    no = ""; if (x.members.some((m) => m.k === k)) return null; if (weekNow(x.league) >= x.league.wk) { no = "over"; return null; } if (x.members.length >= MAX_CUP) { no = "full"; return null; }
    const taken = new Set(x.members.map((m) => m.n.toLowerCase())), base = me.name.trim(); let n = base; for (let i = 2; taken.has(n.toLowerCase()); i++) n = `${base.slice(0, 11)} ${i}`;
    return { league: x.league, members: [...x.members, { k, n, ...(me.band ? { b: me.band } : {}) }] };
  });
  if (no) return no; noteLeague({ code, id: me.id, k, at: Date.now(), l: b.league }); return b;
}
/** This player's line in a week, setting the week up if they are first. */
export async function enterWeek(code: string, b: LeagueBook, me: Mine, i: number): Promise<{ b: CupBoard; e: Entry } | "over"> {
  const m = b.members.find((x) => x.k === me.k); if (!m) throw new Error("not in it"); const c = await weekCode(code, i), cup = weekCupOf(b.league, i); if (over(cup)) return "over";
  await makeCupAt(c, cup); const r = await enterCup(c, { id: me.id, name: m.n, tee: b.league.lock[0], diff: b.league.lock[1], band: m.b, league: code }); return r === "full" ? "over" : r;
}
/** Weeks that have closed never change, so each is looked up once. */
const shut = new Map<string, CupBoard | null>();
export async function loadWeeks(code: string, l: League): Promise<(CupBoard | null)[]> {
  const now = weekNow(l), n = Math.min(l.wk, now);
  return Promise.all(Array.from({ length: n + 1 }, async (_, i) => { const c = await weekCode(code, i), had = shut.get(c); if (had !== undefined) return had; const b = await loadCup(c); if (i < now && serverNow() > endOf(l, i) + 120_000) shut.set(c, b); return b; }));
}

// ---- this phone ----
const KEY = "newport-leagues", okMine = (m: Mine): boolean => !!m && isCup(m.code) && typeof m.id === "string" && m.id.length > 0 && m.id.length <= 80 && typeof m.k === "string" && Number.isFinite(m.at) && okLeague(m.l);
export function myLeagues(): Mine[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as Mine[]; return Array.isArray(x) ? x.filter(okMine) : []; } catch { return []; } }
const save = (l: Mine[]) => { try { localStorage.setItem(KEY, JSON.stringify(l.sort((a, b) => b.at - a.at).slice(0, 8))); } catch { /* the link still opens it */ } };
export const noteLeague = (m: Mine): void => { const had = myLeagues().find((x) => x.code === m.code); save([{ ...m, ...(had ? { at: had.at } : {}), ...(had?.seen ? { seen: had.seen } : {}) }, ...myLeagues().filter((x) => x.code !== m.code)]); };
export const patchLeague = (code: string, x: Partial<Mine>): void => save(myLeagues().map((m) => m.code === code ? { ...m, ...x } : m));
export const dropLeague = (code: string): void => save(myLeagues().filter((m) => m.code !== code));
export function mergeLeagues(x: unknown): void { if (!Array.isArray(x)) return; const had = new Set(myLeagues().map((m) => m.code)); save([...myLeagues(), ...(x as Mine[]).filter((m) => okMine(m) && !had.has(m.code))]); }
/** The league a code belongs to on this phone: its own, or the one a weekly round came from. */
export const leagueOf = (code: string): string => myCups().find((e) => e.code === code)?.league ?? (myLeagues().some((m) => m.code === code) ? code : "");
/** Already in it, tournament or league. */
export const inGroup = (code: string): boolean => myCups().some((e) => e.code === code) || myLeagues().some((m) => m.code === code) || myBelts().some((m) => m.code === code);
