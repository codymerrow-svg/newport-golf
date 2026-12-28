// Head to head between two phones. The round sits at one secret address in the friends collection, made from a six-letter code.
// Only the player whose turn it is writes, and only over the exact version they last saw, so the two phones can't overwrite each other.
import { packDuel, readDuel, type Duel } from "./duel";

const DOCS = "projects/newport-golf/databases/(default)/documents", BASE = "https://firestore.googleapis.com/v1/" + DOCS;
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alikes
export const newCode = (): string => Array.from(crypto.getRandomValues(new Uint8Array(24))).filter((x) => x < 248).slice(0, 6).map((x) => ABC[x % 31]).join("");
export const cleanCode = (s: string): string => { const m = /[#?&]play=([A-Za-z0-9-]+)/.exec(s); return (m ? m[1] : s).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); };
export const okCode = (s: string): boolean => /^[A-HJKMNP-Z2-9]{6}$/.test(s);
export const showCode = (c: string): string => c.slice(0, 3) + "-" + c.slice(3);
const addr = async (code: string): Promise<string> => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("newport-head-to-head|" + code)))).map((x) => x.toString(16).padStart(2, "0")).join("");
export interface Seen { d: Duel; /** The version this came from. */ ver: string; }
export async function pull(code: string): Promise<Seen | null> {
  const r = await fetch(`${BASE}/social/${await addr(code)}`, { cache: "no-store" }); if (r.status === 404) return null; if (!r.ok) throw new Error("h2h " + r.status);
  const j = await r.json() as { fields?: { data?: { stringValue?: string } }; updateTime?: string }, d = readDuel(JSON.parse(j.fields?.data?.stringValue || "null"));
  if (!d || d.code !== code || d.players.length !== 2) throw new Error("h2h bad"); return { d, ver: j.updateTime ?? "" };
}
/** Saves the round. "moved" means the other phone got there first: pull and look again. */
export async function push(d: Duel, ver: string | null): Promise<{ ver: string } | "moved"> {
  const r = await fetch(BASE + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: [{ update: { name: `${DOCS}/social/${await addr(d.code!)}`, fields: { data: { stringValue: packDuel(d) } } }, updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }], currentDocument: ver ? { updateTime: ver } : { exists: false } }] }) });
  if (r.ok) { const j = await r.json() as { writeResults?: { updateTime?: string }[]; commitTime?: string }; return { ver: j.writeResults?.[0]?.updateTime ?? j.commitTime ?? "" }; }
  if (r.status === 409 || r.status === 400 || r.status === 412) return "moved"; throw new Error("h2h " + r.status);
}
const KEY = "newport-h2h-v1";
export interface Match { code: string; seat: number; vs: string; at: number; done: boolean; }
/** Matches this phone is in, newest first. */
export function matches(): Match[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as Match[]; return Array.isArray(x) ? x.filter((m) => m && okCode(m.code) && (m.seat === 0 || m.seat === 1) && typeof m.vs === "string").slice(0, 12) : []; } catch { return []; } }
export function noteMatch(m: Match): void { try { localStorage.setItem(KEY, JSON.stringify([m, ...matches().filter((x) => x.code !== m.code)].slice(0, 12))); } catch { /* the code still opens it */ } }
export const dropMatch = (code: string): void => { try { localStorage.setItem(KEY, JSON.stringify(matches().filter((x) => x.code !== code))); } catch { /* optional */ } };
/** How long to wait before looking again: quick while a match is moving, slower when nobody is there. */
export const pollGap = (quietMs: number): number => quietMs < 120_000 ? 2500 : quietMs < 600_000 ? 8000 : 20_000;
