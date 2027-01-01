// The field for a PGA Tour round: the other three tour pros plus 36 names from the big list, all playing the same 18 as you.
// Everything is drawn from the round's own id, so a reload never rerolls anyone. Simulated, on this phone only.
import { mulberry, type HoleRec } from "./engine/engine";
import type { Match } from "./road/nationals";
import { PROS } from "./tour";
import { drawNames, surname } from "./tournames";

const EVENTS = ["Magnolia Creek Classic", "Desert Mirage Open", "Pelican Bay Championship", "Lone Pine Invitational", "Harbor Lights Classic", "Copper Canyon Open", "Bluegrass Championship", "Peach State Invitational", "Golden Coast Open", "Windy Prairie Classic", "Steel City Championship", "Palmetto Dunes Open", "Great Lakes Invitational", "Redwood Classic", "Bayou Championship", "Silver Mountain Open", "Old Mill Invitational", "Hill Country Classic", "Granite State Championship", "Cypress Swamp Open", "Island Breeze Classic", "Capital City Championship", "Cactus Flower Open", "Maple Leaf Invitational"];
/** What the average player in the field shoots, by Beginner, Amateur, Pro, Tour. */
const LEVEL = [-4.5, -2.5, 0, 3];
export interface TourRow { name: string; short: string; you: boolean; toPar: number; place: number; tied: boolean; }
export interface TourBoard { event: string; rows: TourRow[]; you: TourRow; thru: number; over: boolean; /** a team match in Road to the Tour */ m?: Match; }

const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const tourEvent = (id: string): string => EVENTS[hash(id) % EVENTS.length];
const draw = (seed: number, a: number, b: number): number => mulberry((Math.imul(seed ^ 0x2c9277b5, 31) + a * 104729 + b * 7919) >>> 0)();
function score(seed: number, i: number, hole: number, par: number, level: number): number {
  const form = (draw(seed, i, 71) + draw(seed, i, 72) + draw(seed, i, 73) - 1.5) * 3.4 - (i < 3 ? 1 : 0); // this week's form: anyone can be in it
  const e = (level + form) / 18 + (par === 5 ? -.25 : par === 4 ? .06 : .1), eagle = par === 5 ? Math.max(.01, .05 - e * .1) : .004, birdie = Math.min(.55, Math.max(.05, .19 - e * .45)) - (par === 5 ? eagle : 0), bogey = Math.min(.5, Math.max(.05, .15 + e * .5)), dbl = .014 + Math.max(0, e * .06), r = draw(seed, i, hole);
  return r < eagle ? -2 : r < eagle + birdie ? -1 : r > 1 - dbl ? 2 : r > 1 - dbl - bogey ? 1 : 0;
}
/** Everyone through the same holes you have finished. */
export function tourBoard(id: string, pro: number, diff: number, holes: HoleRec[], pars: number[]): TourBoard {
  const seed = hash(id), names = [...PROS.filter((_, i) => i !== pro).map((p) => p.name), ...drawNames(seed, 36)], done = pars.map((_, k) => k).filter((k) => holes[k]?.score != null);
  const rows: TourRow[] = names.map((name, i) => ({ name, short: surname(name), you: false, toPar: done.reduce((t, k) => t + score(seed, i, k, pars[k], LEVEL[diff] ?? 0), 0), place: 0, tied: false }));
  const you: TourRow = { name: "You", short: "You", you: true, toPar: done.reduce((t, k) => t + (holes[k].score as number) - pars[k], 0), place: 0, tied: false }; rows.push(you);
  rows.sort((a, b) => a.toPar - b.toPar || Number(b.you) - Number(a.you));
  for (const r of rows) { r.place = 1 + rows.filter((x) => x.toPar < r.toPar).length; r.tied = rows.some((x) => x !== r && x.toPar === r.toPar); }
  return { event: tourEvent(id), rows, you, thru: done.length, over: done.length === pars.length };
}
const ord = (n: number): string => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
export const spot = (r: TourRow): string => (r.tied ? "T" : "") + r.place;
export function tourLine(b: TourBoard): string {
  const at = (n: number) => (n > 0 ? "+" + n : n === 0 ? "even" : String(n)), y = b.you, first = b.rows.find((r) => !r.you)!;
  if (b.m) return b.over ? `You ${b.m.up > 0 ? "won" : "lost"} ${b.m.by}.` : `${b.m.line}${b.m.left ? `, ${b.m.left} to play` : ""}. Your school ${b.m.us}, theirs ${b.m.them}.`;
  if (!b.thru) return `${b.event}: ${b.rows.length} players, 18 holes.`;
  if (!b.over) return `${y.tied ? "Tied for " : ""}${ord(y.place)} at ${at(y.toPar)}, through ${b.thru}.`;
  return y.place === 1 ? (y.tied ? `You share the title at ${at(y.toPar)}.` : `You won the ${b.event} at ${at(y.toPar)}!`) : `${y.tied ? "Tied for " : ""}${ord(y.place)} at ${at(y.toPar)}. ${first.tied ? `${b.rows.filter((r) => r.place === 1).length} players shared the win` : `${first.name} won it`} at ${at(first.toPar)}.`;
}
