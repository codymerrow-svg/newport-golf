// The belt: one for a whole group of friends. Beat whoever holds it and it's yours. It lives on one small shared page, the same kind a
// league uses, so the same link, number and invite screens work. A title match is an ordinary match at each player's own pace, with both
// names already in it: the challenger tees off when they like, and the holder has a day to start once the challenger has.
// Any phone that looks settles a finished match, and saving over the exact version it last saw means it only ever counts once.
import { myBand, okBand, type Band } from "./bands";
import { isCup, keyOf, MAX_CUP } from "./cup";
import { neverBegan, newDuel, newPlayer, started, type Duel, type DuelPlayer } from "./duel";
import { inviteNow, matches, newCode, noteMatch, pull, push, readDoc, serverNow, settleLate, writeDoc, type Seen } from "./duelnet";
import { sentSign } from "./sign";
import { pickedTracer } from "./tracer";

export const BELT_NAME = 18, DAY = 864e5, KEEP_DAYS = 14;
export interface Belt { name: string; by: string; n: 9 | 18; /** Everyone plays these tees and this level. */ lock: [number, number]; pin?: string; }
export interface Holder { k: string; n: string; b?: Band; }
/** One stretch of holding it. */
export interface Reign { k: string; at: number; /** How they got it. */ how: string; /** Times they kept it. */ d: number; }
export interface BeltBook { belt: Belt; members: Holder[]; log: Reign[]; /** When it was last won or kept. */ last: number; /** The title match being played. */ bout?: { code: string; k: string; at: number }; /** Somebody the holder never answered. */ duck?: { k: string; at: number }; ver: string; }
/** A belt this phone plays for. */
export interface MyBelt { code: string; id: string; k: string; at: number; name: string; /** Since when this player has held it, or 0. */ held: number; /** Who has it, and since when, for the page before a match. */ who: string; since: number; d: number; }

const int = (x: unknown, a: number, b: number): x is number => typeof x === "number" && Number.isInteger(x) && x >= a && x <= b, key = (x: unknown): x is string => typeof x === "string" && /^[0-9a-f]{12}$/.test(x);
const okBelt = (b: Belt): boolean => !!b && typeof b.name === "string" && b.name.length > 0 && b.name.length <= BELT_NAME && typeof b.by === "string" && b.by.length <= 14 && (b.n === 9 || b.n === 18) && Array.isArray(b.lock) && int(b.lock[0], 0, 2) && int(b.lock[1], 0, 3) && (b.pin === undefined || /^[1-9][0-9]{2}$/.test(b.pin));
export function readBelt(text: string | null | undefined): Omit<BeltBook, "ver"> | null {
  try {
    const x = JSON.parse(text || "null") as Omit<BeltBook, "ver"> | null; if (!x || !okBelt(x.belt) || !Array.isArray(x.members) || !Array.isArray(x.log)) return null; const ks = new Set<string>(), ns = new Set<string>(), b = x.belt;
    const members = x.members.filter((m) => m && key(m.k) && typeof m.n === "string" && m.n.trim().length > 0 && m.n.length <= 14 && !ks.has(m.k) && !ns.has(m.n.toLowerCase()) && !!ks.add(m.k) && !!ns.add(m.n.toLowerCase())).slice(0, MAX_CUP).map((m) => ({ k: m.k, n: m.n, ...(okBand(m.b) ? { b: m.b } : {}) })), at = (n: unknown) => int(n, 1, 1e14);
    const log = x.log.filter((r) => r && ks.has(r.k) && at(r.at) && int(r.d, 0, 9999) && typeof r.how === "string").slice(-60).map((r) => ({ k: r.k, at: r.at, how: r.how.slice(0, 60), d: r.d }));
    return { belt: { name: b.name, by: b.by, n: b.n, lock: [b.lock[0], b.lock[1]], ...(b.pin ? { pin: b.pin } : {}) }, members, log, last: at(x.last) ? x.last : log[log.length - 1]?.at ?? 1, ...(x.bout && isCup(x.bout.code) && ks.has(x.bout.k) && at(x.bout.at) ? { bout: { code: x.bout.code, k: x.bout.k, at: x.bout.at } } : {}), ...(x.duck && ks.has(x.duck.k) && at(x.duck.at) ? { duck: { k: x.duck.k, at: x.duck.at } } : {}) };
  } catch { return null; }
}
export const holder = (b: Pick<BeltBook, "log" | "members">): Holder | undefined => b.members.find((m) => m.k === b.log[b.log.length - 1]?.k);
export const nameIn = (b: Pick<BeltBook, "members">, k: string): string => b.members.find((m) => m.k === k)?.n ?? "Somebody";
export const days = (from: number, to = serverNow()): number => Math.max(0, Math.floor((to - from) / DAY));
export const daysText = (n: number): string => n < 1 ? "Today" : `${n} ${n === 1 ? "day" : "days"}`;
/** Days the holder has left to play somebody, or null while nobody has been kept waiting. */
export const daysToPlay = (b: BeltBook, now = serverNow()): number | null => b.duck && !b.bout ? Math.max(0, Math.ceil((b.last + KEEP_DAYS * DAY - now) / DAY)) : null;

// ---- how a title match comes out ----
/** The challenger is always the first player. null: it doesn't count. */
export function outcome(d: Duel): { won: boolean; how: string } | null {
  const [c, h] = d.players; if (neverBegan(d) || c.out && h.out) return null; if (h.out) return { won: true, how: h.out === "quit" ? `${h.name} quit the match` : `${h.name} ran out of time` }; if (c.out) return { won: false, how: "" };
  const t = (p: DuelPlayer) => p.holes.reduce((s, x) => s + (x.score ?? 99), 0), by = t(h) - t(c); return by > 0 ? { won: true, how: `Beat ${h.name} by ${by}` } : { won: false, how: "" };
}
/** The page after that match, or the same page when it changes nothing. */
export function after(b: BeltBook, code: string, r: { won: boolean; how: string } | null, duck: boolean, now: number): Omit<BeltBook, "ver"> | null {
  if (b.bout?.code !== code || !b.log.length) return null; const { bout, duck: had, ...rest } = b, log = b.log.slice(), last = log[log.length - 1]; if (!r) return { ...rest, ...(duck ? { duck: { k: bout.k, at: now } } : had ? { duck: had } : {}) };
  if (r.won) log.push({ k: bout.k, at: now, how: r.how, d: 0 }); else log[log.length - 1] = { ...last, d: last.d + 1 }; return { ...rest, log: log.slice(-60), last: now };
}
/** Two weeks without playing anybody, with somebody waiting: it goes to them. */
export function forfeit(b: BeltBook, now: number): Omit<BeltBook, "ver"> | null { if (!b.duck || b.bout || now < b.last + KEEP_DAYS * DAY || b.duck.k === holder(b)?.k) return null; const { duck, ...rest } = b; return { ...rest, log: [...b.log, { k: duck.k, at: now, how: `${holder(b)?.n ?? "Nobody"} never defended it`, d: 0 }].slice(-60), last: now }; }

// ---- the shared page ----
const where = (code: string): string => "group-cup|" + code, text = (b: Omit<BeltBook, "ver">) => JSON.stringify({ v: 1, belt: b.belt, members: b.members, log: b.log, last: b.last, ...(b.bout ? { bout: b.bout } : {}), ...(b.duck ? { duck: b.duck } : {}) });
async function load(code: string): Promise<BeltBook | null> { const x = await readDoc(where(code)), b = readBelt(x?.data); return x && b ? { ...b, ver: x.ver } : null; }
async function edit(code: string, change: (b: BeltBook) => Omit<BeltBook, "ver"> | null): Promise<BeltBook> {
  for (let i = 0; i < 10; i++) { const b = await load(code); if (!b) throw new Error("belt gone"); const n = change(b); if (!n) return b; const r = await writeDoc(where(code), text(n), b.ver); if (r !== "moved") return { ...n, ver: r.ver }; await new Promise((f) => setTimeout(f, 80 + Math.random() * 260 * (i + 1))); }
  throw new Error("belt busy");
}
/** Loads the page, and settles anything that finished since somebody last looked. */
export async function loadBelt(code: string): Promise<BeltBook | null> {
  let b = await load(code); if (!b) return null; const bt = b.bout;
  if (bt) { const s0 = await pull(bt.code); if (!s0) { if (serverNow() > bt.at + 600_000) b = await edit(code, (x) => after(x, bt.code, null, false, serverNow())); }
    else { const inv = await inviteNow(s0), s = inv.gone ? inv.s : await settleLate(inv.s), [c, h] = s.d.players; if (inv.gone || s.d.done) { const r = inv.gone ? null : outcome(s.d); b = await edit(code, (x) => after(x, bt.code, r, !r && started(c) && !started(h), serverNow())); } } }
  if (forfeit(b, serverNow())) b = await edit(code, (x) => forfeit(x, serverNow())); note(code, b); return b;
}
/** Starts a belt. Somebody has to have it first, so the person who starts it does. */
export async function makeBelt(belt: Belt, me: { id: string; band?: Band }, pinFor: (code: string) => Promise<string>): Promise<string> {
  const code = newCode(), k = await keyOf(me.id, code), now = serverNow(), r = await writeDoc(where(code), text({ belt, members: [{ k, n: belt.by, ...(me.band ? { b: me.band } : {}) }], log: [{ k, at: now, how: "Started with it", d: 0 }], last: now }), null); if (r === "moved") throw new Error("belt busy");
  const pin = await pinFor(code).catch(() => ""), b = pin ? await edit(code, (x) => ({ ...x, belt: { ...x.belt, pin } })) : await load(code); save([{ code, id: me.id, k, at: Date.now(), name: belt.name, held: now, who: belt.by, since: now, d: 0 }, ...myBelts()]); if (b) note(code, b); return code;
}
export async function joinBelt(code: string, me: { id: string; name: string; band?: Band }): Promise<BeltBook | "full"> {
  const k = await keyOf(me.id, code); let full = false;
  const b = await edit(code, (x) => { full = false; if (x.members.some((m) => m.k === k)) return null; if (x.members.length >= MAX_CUP) { full = true; return null; } const taken = new Set(x.members.map((m) => m.n.toLowerCase())), base = me.name.trim(); let n = base; for (let i = 2; taken.has(n.toLowerCase()); i++) n = `${base.slice(0, 11)} ${i}`; return { ...x, members: [...x.members, { k, n, ...(me.band ? { b: me.band } : {}) }] }; });
  if (full) return "full"; if (!myBelts().some((m) => m.code === code)) save([{ code, id: me.id, k, at: Date.now(), name: b.belt.name, held: 0, who: "", since: 0, d: 0 }, ...myBelts()]); note(code, b); return b;
}
/** Plays the holder for it. The match is saved first, so the belt never points at nothing. */
export async function challenge(code: string): Promise<Seen | "busy" | "yours"> {
  const mine = myBelts().find((m) => m.code === code), b = await loadBelt(code); if (!mine || !b) throw new Error("not in it"); const h = holder(b), me = b.members.find((m) => m.k === mine.k); if (!h || !me) throw new Error("not in it"); if (h.k === me.k) return "yours"; if (b.bout) return "busy";
  const c = newCode(), [tee, diff] = b.belt.lock, n = b.belt.n, now = serverNow(), tr = pickedTracer(), band = myBand() ?? me.b, d: Duel = { ...newDuel({ id: `h2h-${c}`, game: "stroke", seed: crypto.getRandomValues(new Uint32Array(1))[0] % 1e9, course: "", back: false, by: "own", players: [{ ...newPlayer(me.n, tee, diff, 0, n), at: now, ...(band ? { band } : {}), ...(tr ? { tr } : {}), sg: sentSign() }, { ...newPlayer(h.n, tee, diff, 0, n), ...(h.b ? { band: h.b } : {}) }] }), code: c, made: now, re: 1, belt: code };
  const r = await push(d, null); if (r === "moved") throw new Error("belt busy"); let mineNow = false; await edit(code, (x) => { mineNow = false; if (x.bout || holder(x)?.k !== h.k) return null; mineNow = true; return { ...x, bout: { code: c, k: me.k, at: now } }; }); if (!mineNow) return "busy";
  noteMatch({ code: c, seat: 0, vs: h.n, at: Date.now(), done: false }); return { d, ver: r.ver };
}

// ---- this phone ----
const KEY = "newport-belts", okMine = (m: MyBelt): boolean => !!m && isCup(m.code) && typeof m.id === "string" && m.id.length > 0 && m.id.length <= 80 && key(m.k) && Number.isFinite(m.at) && typeof m.name === "string";
const fill = (m: MyBelt): MyBelt => ({ code: m.code, id: m.id, k: m.k, at: m.at, name: m.name.slice(0, BELT_NAME), held: int(m.held, 0, 1e14) ? m.held : 0, who: typeof m.who === "string" ? m.who.slice(0, 14) : "", since: int(m.since, 0, 1e14) ? m.since : 0, d: int(m.d, 0, 9999) ? m.d : 0 });
export function myBelts(): MyBelt[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as MyBelt[]; return Array.isArray(x) ? x.filter(okMine).map(fill) : []; } catch { return []; } }
const save = (l: MyBelt[]) => { try { localStorage.setItem(KEY, JSON.stringify(l.filter((m, i) => l.findIndex((x) => x.code === m.code) === i).slice(0, 6))); } catch { /* the link still opens it */ } };
/** Keeps what the menus show, and puts a title match that's waiting for this player in their list. */
function note(code: string, b: BeltBook): void {
  const mine = myBelts().find((m) => m.code === code), h = holder(b), r = b.log[b.log.length - 1]; if (!mine || !h) return; save(myBelts().map((m) => m.code === code ? { ...m, name: b.belt.name, held: h.k === m.k ? r.at : 0, who: h.n, since: r.at, d: r.d } : m));
  const bt = b.bout; if (bt && (h.k === mine.k || bt.k === mine.k) && !matches().some((m) => m.code === bt.code)) noteMatch({ code: bt.code, seat: bt.k === mine.k ? 0 : 1, vs: bt.k === mine.k ? h.n : nameIn(b, bt.k), at: Date.now(), done: false });
}
export const dropBelt = (code: string): void => save(myBelts().filter((m) => m.code !== code));
export function mergeBelts(x: unknown): void { if (!Array.isArray(x)) return; const had = new Set(myBelts().map((m) => m.code)); save([...myBelts(), ...(x as MyBelt[]).filter((m) => okMine(m) && !had.has(m.code)).map(fill)]); }
let looked = 0;
/** Checks every belt this phone plays for, at most twice a minute, so a challenge turns up by itself. */
export async function watchBelts(): Promise<void> { if (!myBelts().length || Date.now() - looked < 30_000) return; looked = Date.now(); for (const m of myBelts()) await loadBelt(m.code); }
/** The belt this player is holding, if any. */
export const holding = (): MyBelt | undefined => myBelts().filter((m) => m.held > 0).sort((a, b) => a.held - b.held)[0];
