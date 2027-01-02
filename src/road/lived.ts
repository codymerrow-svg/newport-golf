// What the rest of the game needs to know about career scenes: which ones exist, what was picked, and what a choice does to your next event.
// The story itself is in scenes.ts and only loads with Road to the Tour. test/people.mjs checks that the two agree.
import type { Road, RoadEvent } from "./rules";
import { bagOf } from "./money";
import { hash } from "./rules";

/** One scene you've been through: which one, what you picked (9 means skipped) and when. */
export interface Lived { id: string; pick: number; at: number; }
export type Lift = [number, number, number, number];
export const SKIPPED = 9, COLE = "Cole Haverford", ELLIE = "Ellie Tran";
/** Every scene's choices, in order: 0, or skill steps for the next event (power, accuracy, short game, putting). */
export const LIFTS: Record<string, (0 | Lift)[]> = {
  "dad-drive": [0, 0],
  "pell-clipboard": [[0, .7, 0, 0], [0, 0, .7, 0]],
  "cole-grip": [[0, .7, 0, 0], [.7, 0, 0, 0]],
  "cole-ball": [0, 0],
  "mow": [[0, 0, 0, 1], 0],
  "pell-last": [0, 0],
  "dad-state": [0, 0],
  "move-in": [0, 0],
  "van-seat": [0, 0, 0],
  "benny-truth": [0, 0],
  "dad-sunday": [0, 0],
  "maya-call": [0, 0],
  "cole-desert": [0, 0],
  "van-dead": [[.7, 0, 0, 0], [0, 0, 0, .7]],
  "pell-letter": [0, 0],
  "benny-ride": [0, 0],
  "garys-van": [0, 0],
  "benny-bag": [0, 0],
  "cole-bucket": [0, 0],
  "pell-dawn": [[0, 1, 0, 0], [0, 0, 0, 1]],
  "dad-tour": [0, 0],
  "ellie-rope": [0, 0],
  "receipt": [0, 0],
  "wrong-club": [0, 0],
  "benny-again": [0, 0],
  "ellie-letter": [[0, 0, 0, .7], 0],
  "cole-range": [0, 0],
  "dad-knees": [0, 0],
  "ellie-newport": [0, 0],
  "pell-range": [0, 0],
  "benny-job": [0, 0],
  "ellie-college": [0, 0],
  "ellie-pro": [0, 0],
  "cole-quit": [0, 0],
  "dad-shoebox": [0, 0],
  "ellie-ask": [0, 0],
  "full-circle": [0, 0],
  "gary-offer": [0, 0],
  "parents-house": [0, 0],
  "ellie-fees": [0, 0],
  "pell-clubs": [0, 0],
  "host-offer": [0, 0, 0],
  "host-again": [0, 0, 0],
  "co-dad": [0, 0],
  "co-cole": [0, 0],
  "co-kids": [0, 0],
  "co-crack": [0, 0, 0],
  "co-copy": [0, 0],
  "co-buyout": [0, 0],
  "van-back": [0, 0],
  "first-win": [0, 0],
  "first-major": [0, 0],
  "lost-card": [0, 0],
};
/** What each choice costs, in dollars. A minus pays you. */
export const COSTS: Record<string, number[]> = {
  "gary-offer": [0, -2000],
  "parents-house": [800000, 0],
  "ellie-fees": [40000, 0],
  "pell-clubs": [150000, 0],
  "host-offer": [2000000, 600000, 0],
  "host-again": [2000000, 600000, 0],
  "co-kids": [60000, 0],
  "co-crack": [640000, 0, 0],
  "co-copy": [250000, 0],
  "co-buyout": [-25000000, 0],
};
const KEY = "newport-scenes";
export const scenesOn = (): boolean => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const keepScenes = (on: boolean): void => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* lasts until the game closes */ } };
/** Where you are in the career, as one number: finished seasons, then events. */
export const clock = (r: Road): number => (r.past?.seasons ?? 0) * 1000 + r.results.length;
/** What you picked in a scene, 9 for skipped, -1 if it never happened. */
export const did = (r: Road, id: string): number => r.lived?.find((l) => l.id === id)?.pick ?? -1;
export function live(r: Road, id: string, pick: number): Road { if (did(r, id) >= 0) return r; const bag = id === "benny-bag" && pick < 2 ? (["benny", "vet"] as const)[pick] : id === "benny-again" ? "benny" as const : undefined; return { ...r, ...(bag ? { bag } : {}), lived: [...(r.lived ?? []), { id, pick, at: clock(r) }] }; }
/** Everything you've spent in scenes. */
export const spentOn = (r: Road): number => (r.lived ?? []).reduce((t, l) => t + (COSTS[l.id]?.[l.pick] ?? 0), 0);
/** Your own tournament: 0 the big purse, 1 the juniors, -1 none yet. */
export const hostKind = (r: Road): -1 | 0 | 1 => { const a = did(r, "host-offer"), b = did(r, "host-again"), k = a === 0 || a === 1 ? a : b; return k === 0 || k === 1 ? k : -1; };
/** What the last choice does to your next event, or null. */
export function liftNow(r: Road): Lift | null { const l = r.lived?.[r.lived.length - 1]; return l && l.at === clock(r) ? LIFTS[l.id]?.[l.pick] || null : null; }
export function cleanLived(raw: unknown, top: number): Lived[] {
  const out: Lived[] = []; if (!Array.isArray(raw)) return out;
  for (const x of raw.slice(0, 200) as Lived[]) { const s = x && LIFTS[x.id]; if (!s || out.some((y) => y.id === x.id) || !Number.isInteger(x.pick) || (x.pick !== SKIPPED && s[x.pick] === undefined) || !Number.isInteger(x.at) || x.at < 0 || x.at > top) continue; out.push({ id: x.id, pick: x.pick, at: x.at }); }
  return out;
}
/** One line about your people for the opening of a big event, or "" when there isn't one. */
export function openingLine(r: Road, ev: RoadEvent): string {
  const xs: string[] = [], tour = ev.stage === "tour"; if (!r.lived?.length || ev.id === "t21") return "";
  if (did(r, "dad-knees") === 1) xs.push("There's a chair by the eighteenth green with Dad's name on it."); else if (did(r, "dad-knees") === 0) xs.push("Somewhere back there, a cart horn. That's Dad."); else if (did(r, "dad-state") === 0) xs.push(ev.id === "hs5" ? "Dad is one hole's width away, in the good jacket." : "Dad is by the rope, where he's been since State."); else if (did(r, "dad-state") === 1) xs.push("Dad has been standing by eighteen since seven this morning.");
  if (bagOf(r) === "benny" && (tour || ev.stage === "q")) xs.push("Benny has the bag, and both of you have stopped talking.");
  if (tour && did(r, "cole-range") >= 0) xs.push("Cole Haverford is in the group ahead. He looked back once.");
  if (tour && did(r, "ellie-pro") >= 0) xs.push("Ellie Tran tees off an hour before you. She left a note in your locker: \"Any questions?\"");
  if (tour && did(r, "first-win") === 0) xs.push("There's a voicemail you always play on mornings like this.");
  if (ev.year && ev.year >= 2 && did(r, "pell-letter") >= 0) xs.push("There's a page from an old clipboard in the top pocket of the bag.");
  return xs.length && hash(`${r.seed}:open:${clock(r)}`) % 3 ? xs[hash(`${r.seed}:line:${clock(r)}`) % xs.length] : "";
}
