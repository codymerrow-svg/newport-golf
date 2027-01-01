// Group tournament: one link for a whole group chat. Everyone plays the same course, pins and wind at their own pace and shares a leaderboard.
// It works like Newport Weekly: the round is a one-seat match of its own, and the board is one small page where each phone changes only its own
// line, over the exact version it last saw. Guests can play. A random id kept on the phone gives each of them one round.
import { okBand, type Band } from "./bands";
import { newDuel, newPlayer, toParOf, type Duel } from "./duel";
import { newCode, pull, push, readDoc, serverNow, writeDoc, type Seen } from "./duelnet";
import type { WeekRow } from "./weeklyOpen";

export const MAX_CUP = 24, CUP_RE = /^[A-HJKMNP-Z2-9]{6}$/, OPEN_DAYS = [1, 3, 7] as const;
export const isCup = (week: string | undefined): week is string => !!week && CUP_RE.test(week);
export interface Cup { name: string; /** Who set it up. */ by: string; course: string; map?: 2030; layout: string; back: boolean; /** Holes. */ n: number; seed: number; /** When it closes, server time. */ ends: number; /** Everyone plays these tees and this level. */ lock?: [number, number]; /** Three digits, for typing in. */ pin?: string; }
export interface CupRow extends WeekRow { tee: number; diff: number; /** The round is finished. */ f?: true; }
export interface CupBoard { cup: Cup; rows: CupRow[]; ver: string; }
/** A tournament this phone is in. The id opens this player's round, so it never leaves the phone except in their own profile. */
export interface Entry { code: string; id: string; k: string; name: string; at: number; ends: number; /** This player's round is in. */ done?: boolean; /** They've seen who won. */ seen?: boolean; /** The friends league this week belongs to. */ league?: string; }

const int = (x: unknown, a: number, b: number): x is number => typeof x === "number" && Number.isInteger(x) && x >= a && x <= b;
const okRow = (r: CupRow): boolean => !!r && typeof r.n === "string" && r.n.length > 0 && r.n.length <= 14 && typeof r.k === "string" && /^[0-9a-f]{12}$/.test(r.k) && int(r.p, -54, 360) && int(r.t, 0, 18) && int(r.tee, 0, 2) && int(r.diff, 0, 3);
const okCup = (c: Cup): boolean => !!c && typeof c.name === "string" && c.name.length > 0 && c.name.length <= 24 && typeof c.by === "string" && c.by.length <= 14 && typeof c.course === "string" && /^[a-z0-9]{0,20}$/.test(c.course) && (c.map === undefined || c.map === 2030 && !c.course) && ["quick", "front", "back", "all", "twice"].includes(c.layout) && typeof c.back === "boolean" && [3, 9, 18].includes(c.n) && int(c.seed, 0, 2 ** 31) && Number.isFinite(c.ends) && (c.lock === undefined || Array.isArray(c.lock) && int(c.lock[0], 0, 2) && int(c.lock[1], 0, 3)) && (c.pin === undefined || /^[1-9][0-9]{2}$/.test(c.pin));
export function readCup(text: string | null | undefined): Omit<CupBoard, "ver"> | null {
  try {
    const x = JSON.parse(text || "null") as { cup?: Cup; rows?: CupRow[] } | null; if (!x?.cup || !okCup(x.cup) || !Array.isArray(x.rows)) return null; const seen = new Set<string>(), c = x.cup;
    return { cup: { name: c.name, by: c.by, course: c.course, ...(c.map ? { map: c.map } : {}), layout: c.layout, back: c.back, n: c.n, seed: c.seed, ends: c.ends, ...(c.lock ? { lock: c.lock } : {}), ...(c.pin ? { pin: c.pin } : {}) },
      rows: x.rows.filter((r) => okRow(r) && !seen.has(r.k) && !!seen.add(r.k)).slice(0, MAX_CUP).map((r) => ({ k: r.k, n: r.n, p: r.p, t: r.t, tee: r.tee, diff: r.diff, ...(r.f ? { f: true as const } : {}), ...(okBand(r.b) ? { b: r.b } : {}) })) };
  } catch { return null; }
}
const where = (code: string): string => "group-cup|" + code, text = (b: Omit<CupBoard, "ver">) => JSON.stringify({ v: 1, cup: b.cup, rows: b.rows });
const hex = async (s: string): Promise<string> => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((x) => x.toString(16).padStart(2, "0")).join("");
export const keyOf = async (id: string, code: string): Promise<string> => (await hex(`${id}|cup-row|${code}`)).slice(0, 12);
/** The address of this player's own round. */
const roundOf = async (id: string, code: string): Promise<string> => { const h = await hex(`${id}|cup-round|${code}`), ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; return Array.from({ length: 6 }, (_, i) => ABC[parseInt(h.slice(i * 2, i * 2 + 2), 16) % 31]).join(""); };
export const over = (c: Pick<Cup, "ends">): boolean => serverNow() > c.ends;

export async function loadCup(code: string): Promise<CupBoard | null> { const x = await readDoc(where(code)), b = readCup(x?.data); return x && b ? { ...b, ver: x.ver } : null; }
/** Changes the board and saves it, looking again if someone else saved first. The change returns null to leave it as it is. */
async function edit(code: string, change: (b: CupBoard) => Omit<CupBoard, "ver"> | null): Promise<CupBoard> {
  for (let i = 0; i < 10; i++) {
    const b = await loadCup(code); if (!b) throw new Error("cup gone"); const n = change(b); if (!n) return b;
    const r = await writeDoc(where(code), text(n), b.ver); if (r !== "moved") return { ...n, ver: r.ver }; await new Promise((f) => setTimeout(f, 80 + Math.random() * 260 * (i + 1)));
  }
  throw new Error("cup busy");
}
export async function makeCup(cup: Cup, pinFor: (code: string) => Promise<string>): Promise<{ code: string; b: CupBoard }> {
  const code = newCode(), r = await writeDoc(where(code), text({ cup, rows: [] }), null); if (r === "moved") throw new Error("cup busy");
  const pin = await pinFor(code).catch(() => ""); // the link is enough without a number
  return { code, b: pin ? await edit(code, (b) => ({ ...b, cup: { ...b.cup, pin } })) : { cup, rows: [], ver: r.ver } };
}
/** The same, at an address worked out beforehand. If someone else got there first, theirs stands. */
export async function makeCupAt(code: string, cup: Cup): Promise<void> { if (!await loadCup(code)) await writeDoc(where(code), text({ cup, rows: [] }), null); }
/** Takes a line on the board. Someone already on it keeps theirs. */
export async function enterCup(code: string, me: { id: string; name: string; tee: number; diff: number; band?: Band; league?: string }): Promise<{ b: CupBoard; e: Entry } | "full" | "over"> {
  const k = await keyOf(me.id, code); let no: "" | "full" | "over" = "";
  const b = await edit(code, (x) => {
    no = ""; if (x.rows.some((r) => r.k === k)) return null; if (over(x.cup)) { no = "over"; return null; } if (x.rows.length >= MAX_CUP) { no = "full"; return null; }
    const taken = new Set(x.rows.map((r) => r.n.toLowerCase())); let n = me.name; for (let i = 2; taken.has(n.toLowerCase()); i++) n = `${me.name.slice(0, 11)} ${i}`;
    return { cup: x.cup, rows: [...x.rows, { k, n, p: 0, t: 0, tee: x.cup.lock?.[0] ?? me.tee, diff: x.cup.lock?.[1] ?? me.diff, ...(me.band ? { b: me.band } : {}) }] };
  });
  if (no) return no; const e: Entry = { code, id: me.id, k, name: b.cup.name, at: Date.now(), ends: b.cup.ends, ...(me.league ? { league: me.league } : {}) }; noteCup(e); return { b, e };
}
/** This player's line after a hole. It only moves forward, and only while the tournament is open. */
export async function postCup(code: string, me: CupRow): Promise<CupBoard> {
  return edit(code, (b) => { const had = b.rows.find((r) => r.k === me.k); if (!had || over(b.cup) || had.t > me.t || had.t === me.t && had.p === me.p && !!had.f === !!me.f) return null; return { cup: b.cup, rows: b.rows.map((r) => r.k === me.k ? { ...me, n: r.n } : r) }; });
}
export async function openCup(e: Entry, b: CupBoard, idOf: (c: Cup, tag: string) => string, tr?: number): Promise<Seen> {
  const code = await roundOf(e.id, e.code), row = b.rows.find((r) => r.k === e.k), c = b.cup; if (!row) throw new Error("cup gone");
  for (let i = 0; i < 3; i++) {
    const had = await pull(code); if (had) return { ...had, d: { ...had.d, seat: 0 } };
    const me = { ...newPlayer(row.n, row.tee, row.diff, 0, c.n), ...(row.b ? { band: row.b } : {}), ...(tr ? { tr } : {}) };
    const d: Duel = { ...newDuel({ id: idOf(c, code.toLowerCase() + "cp"), game: "stroke", seed: c.seed, course: c.course, back: c.back, by: "own", ...(c.map ? { map: c.map } : {}), players: [me, newPlayer("", row.tee, row.diff, 0, c.n)] }), code, week: e.code };
    const r = await push(d, null); if (r !== "moved") return { d: { ...d, seat: 0 }, ver: r.ver };
  }
  throw new Error("cup busy");
}
export const cupRow = (d: Duel, k: string, pars: number[]): CupRow => { const p = d.players[0], t = p.holes.filter((h) => h.score !== null).length; return { k, n: p.name, p: toParOf(p, pars), t, tee: p.tee, diff: p.diff, ...(t === p.holes.length ? { f: true as const } : {}), ...(p.band ? { b: p.band } : {}) }; };

const KEY = "newport-cups", ID = "newport-guest-id";
const okEntry = (e: Entry): boolean => !!e && typeof e.code === "string" && CUP_RE.test(e.code) && typeof e.id === "string" && e.id.length > 0 && e.id.length <= 80 && typeof e.k === "string" && typeof e.name === "string" && Number.isFinite(e.at) && Number.isFinite(e.ends) && (e.league === undefined || isCup(e.league));
/** Tournaments this phone is in, newest first. */
export function myCups(): Entry[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as Entry[]; return Array.isArray(x) ? x.filter(okEntry) : []; } catch { return []; } }
const save = (l: Entry[]) => { try { localStorage.setItem(KEY, JSON.stringify(l.sort((a, b) => b.at - a.at).slice(0, 24))); } catch { /* the link still opens it */ } };
export function noteCup(e: Entry): void { const had = myCups().find((x) => x.code === e.code); save([{ ...e, ...(had ? { at: had.at } : {}), ...(had?.done ? { done: true } : {}), ...(had?.seen ? { seen: true } : {}) }, ...myCups().filter((x) => x.code !== e.code)]); }
export const patchCup = (code: string, x: Partial<Entry>): void => save(myCups().map((e) => e.code === code ? { ...e, ...x } : e));
export const dropCup = (code: string): void => save(myCups().filter((e) => e.code !== code));
export function mergeCups(x: unknown): void { if (!Array.isArray(x)) return; const had = new Set(myCups().map((e) => e.code)); save([...myCups(), ...(x as Entry[]).filter((e) => okEntry(e) && !had.has(e.code))]); }
/** Signed-in players keep one id everywhere. A guest gets one for this phone. */
export function playerId(login: string | undefined): string {
  if (login) return login; try { const had = localStorage.getItem(ID); if (had && /^[0-9a-f]{24}$/.test(had)) return had; const n = Array.from(crypto.getRandomValues(new Uint8Array(12))).map((x) => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem(ID, n); return n; } catch { return "guest-" + Math.random().toString(36).slice(2); }
}
