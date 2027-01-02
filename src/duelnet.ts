// Head to head between two phones. The round sits at one secret address in the friends collection, made from a random six-letter key
// that only travels in the invite link. A three-digit number points to it until a friend joins, then the number is free for someone else.
// Only the player whose turn it is writes, and only over the exact version they last saw, so the two phones can't overwrite each other.
import { myBand, okBand, setMyBand } from "./bands";
import { mergeCups, myCups } from "./cup";
import { mergeBelts, myBelts } from "./belt";
import { mergeLeagues, myLeagues } from "./league";
import { okTracer, pickedTracer, setTracer } from "./tracer";
import { cardBook, mergeCards, okSign, pickedSign, setMySign } from "./sign";
import { keepCoins, wonCoins, okCoin, pickedCoin, setMyCoin } from "./coin";
import { clocks, freeSeat, INVITE_MS, lapsed, mergeOwn, shutInvite, packDuel, readDuel, rematchOf, withdraw, type Duel, type Result, type Tab } from "./duel";

const DOCS = "projects/newport-golf/databases/(default)/documents", BASE = "https://firestore.googleapis.com/v1/" + DOCS;
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alikes
export const newCode = (): string => Array.from(crypto.getRandomValues(new Uint8Array(24))).filter((x) => x < 248).slice(0, 6).map((x) => ABC[x % 31]).join("");
/** What someone typed or pasted: three digits, or the key from an invite link (older invites were typed as six letters). */
export const cleanCode = (s: string): string => { const m = /[#?&]play=([A-Za-z0-9-]+)/.exec(s); return (m ? m[1] : s).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); };
export const okCode = (s: string): boolean => /^[A-HJKMNP-Z2-9]{6}$/.test(s);
export const okPin = (s: string): boolean => /^[1-9][0-9]{2}$/.test(s);
export const newPin = (): string => String(100 + crypto.getRandomValues(new Uint32Array(1))[0] % 900);
const addr = async (code: string): Promise<string> => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("newport-head-to-head|" + code)))).map((x) => x.toString(16).padStart(2, "0")).join("");
export interface Seen { d: Duel; /** The version this came from. */ ver: string; }
export async function pull(code: string): Promise<Seen | null> {
  const r = await fetch(`${BASE}/social/${await addr(code)}`, { cache: "no-store" }); if (r.status === 404) return null; if (!r.ok) throw new Error("h2h " + r.status);
  const j = await r.json() as { fields?: { data?: { stringValue?: string } }; updateTime?: string }, d = readDuel(JSON.parse(j.fields?.data?.stringValue || "null"));
  if (!d || d.code !== code) throw new Error("h2h bad"); return { d, ver: j.updateTime ?? "" };
}
/** An invite nobody used stops working after a day. */
export const PIN_LIFE = INVITE_MS;
interface Slot { code: string; at: number; ver: string; }
async function slot(pin: string): Promise<Slot | null> {
  const r = await fetch(`${BASE}/social/${await addr("invite|" + pin)}`, { cache: "no-store" }); if (r.status === 404) return null; if (!r.ok) throw new Error("h2h " + r.status);
  const j = await r.json() as { fields?: { data?: { stringValue?: string } }; updateTime?: string }; let x: Partial<Slot> = {}; try { x = JSON.parse(j.fields?.data?.stringValue || "{}") as Partial<Slot>; } catch { /* a damaged slot is a free one */ }
  return { code: typeof x.code === "string" && okCode(x.code) ? x.code : "", at: typeof x.at === "number" ? x.at : 0, ver: j.updateTime ?? "" };
}
/** How far this phone's clock is from the server's, learned from every save. A wrong clock must never cut an invite short. */
let skew = 0, known = false;
export const serverNow = (): number => Math.round(Date.now() + skew);
const ageOf = (s: Slot): number => Date.now() + skew - (Date.parse(s.ver) || s.at);
/** Takes a free three-digit number for a match that is already saved. One whose match is still open, or can't be checked, is left alone. */
export async function claimPin(code: string, pick = newPin): Promise<string> {
  for (let i = 0; i < 12; i++) {
    const pin = pick(), s = await slot(pin); if (s?.code && s.code !== code) { const age = ageOf(s); if (age < PIN_LIFE) { let m: Seen | null; try { m = await pull(s.code); } catch { continue; } if (m ? freeSeat(m.d) >= 0 : age < 300_000 || !!(await readDoc("group-cup|" + s.code).catch(() => null))) continue; } }
    if (await write("invite|" + pin, JSON.stringify({ code, at: Date.now() }), s ? s.ver : null) !== "moved") return pin;
  }
  throw new Error("h2h busy");
}
/** The match behind a three-digit number, or null when it's unused. */
export async function findPin(pin: string): Promise<string | null> { return (await slot(pin))?.code || null; }
/** Saves the round. "moved" means the other phone got there first: pull and look again. */
export const push = (d: Duel, ver: string | null): Promise<{ ver: string } | "moved"> => write(d.code!, packDuel(d), ver);
/** Any small shared page in the same collection, by name. */
export async function readDoc(where: string): Promise<{ data: string; ver: string } | null> {
  const r = await fetch(`${BASE}/social/${await addr(where)}`, { cache: "no-store" }); if (r.status === 404) return null; if (!r.ok) throw new Error("h2h " + r.status);
  const j = await r.json() as { fields?: { data?: { stringValue?: string } }; updateTime?: string }; return { data: j.fields?.data?.stringValue ?? "", ver: j.updateTime ?? "" };
}
export { write as writeDoc };
async function write(where: string, data: string, ver: string | null): Promise<{ ver: string } | "moved"> {
  const r = await fetch(BASE + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: [{ update: { name: `${DOCS}/social/${await addr(where)}`, fields: { data: { stringValue: data } } }, updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }], currentDocument: ver ? { updateTime: ver } : { exists: false } }] }) });
  if (r.ok) { const j = await r.json() as { writeResults?: { updateTime?: string }[]; commitTime?: string }, at = Date.parse(j.commitTime ?? ""); if (at) { skew = at - Date.now(); known = true; } return { ver: j.writeResults?.[0]?.updateTime ?? j.commitTime ?? "" }; }
  if (r.status === 409 || r.status === 400 || r.status === 412) return "moved"; throw new Error("h2h " + r.status);
}
// Shots waiting for a signal. They outlive the round itself, so closing the game after the last putt can't lose the result.
const OUT = "newport-h2h-out-v1";
const waiting = (): Duel[] => { try { const x = JSON.parse(localStorage.getItem(OUT) || "[]") as unknown[]; return Array.isArray(x) ? x.map(readDuel).filter((d): d is Duel => !!d?.code && d.seat !== undefined) : []; } catch { return []; } };
const keep = (l: Duel[]) => { try { if (l.length) localStorage.setItem(OUT, JSON.stringify(l.slice(-24))); else localStorage.removeItem(OUT); } catch { /* the open round still holds it */ } };
export const stash = (d: Duel): void => { const w = waiting(); if (!w.some((x) => x.code === d.code && x.n > d.n)) keep([...w.filter((x) => x.code !== d.code), d]); };
/** Forgets what the server now has, up to shot `n`. A shot hit while that was on its way stays queued. */
export const unstash = (code: string, n: number): void => { const w = waiting(); if (w.some((x) => x.code === code && x.n <= n)) keep(w.filter((x) => x.code !== code || x.n > n)); };
/** Sends anything still waiting, except the round being played right now. */
export async function flushOut(skip = ""): Promise<void> {
  for (const d of waiting()) { if (d.code === skip) continue;
    for (let i = 0; i < 4; i++) {
      const s = await pull(d.code!); if (!s) { unstash(d.code!, d.n); break; }
      if (s.d.players.some((p) => p.out) && d.by !== "own") { unstash(d.code!, d.n); break; } // it ended while these shots waited
      const m = d.by === "own" ? mergeOwn(d, s.d, d.seat!) : { ahead: d.n > s.d.n, d: { ...d, players: d.players.map((p, k) => p.name ? p : { ...p, name: s.d.players[k].name, tee: s.d.players[k].tee, diff: s.d.players[k].diff }) } };
      if (!m.ahead || await push(m.d, s.ver) !== "moved") { unstash(d.code!, d.n); break; }
    } }
}
/** Makes sure of the server's time, by saving the match again unchanged. A phone with a wrong clock must never end an invite early. */
async function sure(s: Seen): Promise<Seen> { if (known) return s; const r = await push(s.d, s.ver); return r === "moved" ? await pull(s.d.code!) ?? s : { ...s, ver: r.ver }; }
/** Looks at whether an invite has run out. `gone`: the whole match, with no result. `shut`: only for anyone new. */
export async function inviteNow(s: Seen): Promise<{ s: Seen; gone: boolean; shut: boolean }> {
  const since = Date.parse(s.ver), look = () => ({ gone: lapsed(s.d, serverNow(), since), shut: shutInvite(s.d, serverNow(), since) }); let r = look(); if (!r.gone && !r.shut || known) return { s, ...r };
  const s2 = await sure(s); s = s2.d.code === s.d.code ? s2 : s; r = look(); return { s, ...r };
}
/** Why an invite link can't be used, or null when it can (or there's no way to tell). */
export interface Dead { why: "expired" | "over" | "gone"; host: string; /** Two or more people are in it. */ on: boolean; }
export async function fateOf(code: string): Promise<Dead | null> {
  const s0 = await pull(code); if (!s0) return { why: "gone", host: "", on: false }; const host = s0.d.players[0].name; if (s0.d.done) return { why: "over", host, on: true }; if (freeSeat(s0.d) < 0) return null;
  const r = await inviteNow(s0); return r.gone || r.shut ? { why: "expired", host, on: !r.gone } : null;
}
/** Seven days without a shot and a player is out. Whichever phone looks first settles it, after checking its clock against the server's. */
export async function settleLate(s: Seen): Promise<Seen> {
  const since = Date.parse(s.ver), late = () => clocks(s.d, serverNow(), since).filter((x) => x.left <= 0).map((x) => x.i); if (!late().length) return s;
  let ver = s.ver; if (!known) { const r = await push(s.d, ver); if (r === "moved") return await pull(s.d.code!) ?? s; ver = r.ver; if (!late().length) return { ...s, ver }; }
  const d = withdraw(s.d, late(), "late"), r = await push(d, ver); return r === "moved" ? await pull(s.d.code!) ?? s : { d, ver: r.ver };
}
/** This player gives up the match. Needs a signal, so the friend is never left guessing. */
export async function quitMatch(code: string, seat: number): Promise<Duel | null> {
  for (let i = 0; i < 6; i++) {
    const s = await pull(code); if (!s) return null; let d = s.d; if (!d.done && !d.players[seat].out) { d = withdraw(d, [seat], "quit"); if (await push(d, s.ver) === "moved") continue; }
    keep(waiting().filter((x) => x.code !== code)); return d;
  }
  throw new Error("h2h busy");
}
const KEY = "newport-h2h-v1";
export interface Match { code: string; seat: number; vs: string; /** Who the invite went to, in this player's own words. Only a label until they join. */ to?: string; at: number; done: boolean; /** The final result has been looked at. */ seen?: boolean; next?: string; /** How it ended. */ line?: string; /** How many quick lines from friends this phone has shown. */ heard?: number; }
/** Matches this phone is in, newest first. */
export function matches(): Match[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as Match[]; return Array.isArray(x) ? x.filter((m) => m && okCode(m.code) && [0, 1, 2, 3].includes(m.seat) && typeof m.vs === "string").slice(0, 24) : []; } catch { return []; } }
export function noteMatch(m: Match): void { try { const old = matches().find((x) => x.code === m.code); if (old?.heard !== undefined) m = { heard: old.heard, ...m }; if (old?.to) m = { to: old.to, ...m }; localStorage.setItem(KEY, JSON.stringify([m, ...matches().filter((x) => x.code !== m.code)].slice(0, 24))); } catch { /* the code still opens it */ } }
/** Changes one match without moving it up the list. */
export const patchMatch = (code: string, to: Partial<Match>): void => { try { localStorage.setItem(KEY, JSON.stringify(matches().map((x) => x.code === code ? { ...x, ...to } : x))); } catch { /* optional */ } };
/** Plays it again. Whoever taps first makes the match; the other phone finds it from the old one. */
export async function rematch(code: string): Promise<Seen> {
  for (let i = 0; i < 5; i++) {
    const old = await pull(code); if (!old) throw new Error("h2h gone");
    if (old.d.next) { const s = await pull(old.d.next); if (s && !(await inviteNow(s)).gone) return s; }
    const d0 = rematchOf(old.d, newCode(), crypto.getRandomValues(new Uint32Array(1))[0] % 1e9), d = { ...d0, made: serverNow(), players: d0.players.map((p) => ({ ...p, at: serverNow() })) }, r = await push(d, null); if (r === "moved") continue;
    if (await push({ ...old.d, next: d.code }, old.ver) !== "moved") return { d, ver: r.ver };
  }
  throw new Error("h2h busy");
}
const REC = "newport-h2h-record-v1";
type Book = Record<string, { at: number; vs: Record<string, Result> }>;
const book = (): Book => { try { const x = JSON.parse(localStorage.getItem(REC) || "{}") as Book; return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch { return {}; } };
/** Counts a finished match once, however many times it's opened. */
export function noteResult(code: string, vs: Record<string, Result>): void { const b = book(); if (b[code]) return; b[code] = { at: Date.now(), vs }; try { localStorage.setItem(REC, JSON.stringify(Object.fromEntries(Object.entries(b).sort((x, y) => y[1].at - x[1].at).slice(0, 400)))); } catch { /* optional */ } }
/** Wins and losses against each friend, most played first. */
export function records(): Tab[] {
  const m = new Map<string, Tab>(); for (const { vs } of Object.values(book()).sort((a, b) => b.at - a.at)) for (const [name, r] of Object.entries(vs ?? {})) { if (r !== "w" && r !== "l" && r !== "t") continue; const k = name.toLowerCase(), t = m.get(k) ?? { name, w: 0, l: 0, t: 0 }; t[r]++; m.set(k, t); }
  return [...m.values()].sort((a, b) => b.w + b.l + b.t - a.w - a.l - a.t);
}
export const dropMatch = (code: string): void => { try { localStorage.setItem(KEY, JSON.stringify(matches().filter((x) => x.code !== code))); } catch { /* optional */ } };
/** Matches and record as text, to travel with a signed-in profile. */
export const packStore = (): string => JSON.stringify({ m: matches(), r: book(), b: myBand(), k: pickedCoin(), e: wonCoins(), t: pickedTracer(), c: myCups(), l: myLeagues(), n: myBelts(), g: pickedSign(), h: cardBook() });
export function mergeStore(text: string | undefined): void {
  try {
    const x = JSON.parse(text || "{}") as { m?: Match[]; r?: Book; b?: unknown; k?: unknown; e?: unknown; t?: unknown; c?: unknown; l?: unknown; n?: unknown; g?: unknown; h?: unknown }, all = new Map(matches().map((m) => [m.code, m]));
    for (const m of Array.isArray(x.m) ? x.m : []) { if (!m || !okCode(m.code) || ![0, 1, 2, 3].includes(m.seat) || typeof m.vs !== "string") continue; const h = all.get(m.code); all.set(m.code, h ? { ...m, ...h, done: h.done || !!m.done, seen: h.seen || !!m.seen } : m); }
    if (okBand(x.b) && !myBand()) setMyBand(x.b); keepCoins(x.e); mergeCups(x.c); mergeLeagues(x.l); mergeBelts(x.n); mergeCards(x.h); if (okSign(x.g) && !pickedSign()) setMySign(x.g); if (okTracer(x.t) && pickedTracer() === undefined) setTracer(x.t); if (okCoin(x.k) && !pickedCoin()) setMyCoin(x.k);
    localStorage.setItem(KEY, JSON.stringify([...all.values()].sort((a, b) => b.at - a.at).slice(0, 24))); if (x.r && typeof x.r === "object" && !Array.isArray(x.r)) localStorage.setItem(REC, JSON.stringify({ ...x.r, ...book() }));
  } catch { /* what's on this phone stays */ }
}
const NAME = "newport-guest-name", A = ["Lucky", "Sandy", "Breezy", "Mighty", "Sunny", "Dusty", "Swift", "Merry", "Rusty", "Salty", "Jolly", "Misty", "Lefty", "Speedy", "Clutch", "Smooth"], B = ["Wedge", "Putter", "Birdie", "Divot", "Mulligan", "Bogey", "Driver", "Fairway", "Bunker", "Eagle", "Tee", "Caddie", "Spike", "Chip", "Hook", "Slice"];
/** A name for someone who hasn't made one, kept so friends see the same name every time. */
export function guestName(): string {
  try { const had = localStorage.getItem(NAME); if (had) return had; } catch { /* a fresh one each time */ }
  const r = crypto.getRandomValues(new Uint32Array(2)); let n = `${A[r[0] % 16]} ${B[r[1] % 16]}`; if (n.length > 14) n = `${A[r[0] % 16]} Birdie`; if (n.length > 14) n = "Lucky Birdie"; try { localStorage.setItem(NAME, n); } catch { /* optional */ } return n;
}
/** How long to wait before looking again: quick while a match is moving, slower when nobody is there. */
export const pollGap = (quietMs: number): number => quietMs < 120_000 ? 2500 : quietMs < 600_000 ? 8000 : 20_000;
