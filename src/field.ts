// The computer field for career events: 23 made-up golfers whose scores are fixed for each event, so every player
// faces the same leaderboard. Third place always equals the event's target, so a top-three finish is a win.
import { EVENTS, RETUNED, bestIn, wonKey, type Event } from "./season";
import { mulberry, type RoundRec } from "./engine/engine";

const NAMES = ["Hal Brubaker", "Denny Coyle", "Marge Tuttle", "Russ Pelkey", "Kip Lavoie", "Nora Finch", "Augie Stearns", "Del Whitcomb", "Peg Sawtelle", "Toby Marsh", "Ike Farnham", "Lou Bettencourt", "Jo Haskell", "Vern Ouellette", "Sadie Pratt", "Buck Thayer", "Gil Moody", "Rita Colburn", "Moe Kenniston", "Fern Dube", "Clay Rowell", "Etta Blodgett", "Skip Hadley"];
export interface Rival { name: string; total: number; by: number[]; }
export type Place = 1 | 2 | 3;
export const FIELD_SIZE = NAMES.length + 1;

const memo = new Map<string, Rival[]>();
/** Lowest score first. `by` is each hole's score to par and always adds up to `total`. */
export function fieldFor(ev: Pick<Event, "id" | "target" | "holes" | "seed">): Rival[] {
  const hit = memo.get(ev.id); if (hit) return hit;
  const r = mulberry(ev.seed * 7 + 13), long = ev.holes === 18, names = NAMES.slice();
  for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
  const totals = [ev.target - (long ? 4 : 2), ev.target - (long ? 2 : 1), ev.target];
  while (totals.length < names.length) totals.push(ev.target + 1 + Math.floor(r() * r() * (long ? 15 : 8)));
  totals.sort((a, b) => a - b);
  const out = totals.map((total, i) => {
    const by = Array<number>(ev.holes).fill(0);
    for (let k = 0; k < (long ? 4 : 2); k++) { const a = Math.floor(r() * ev.holes), b = Math.floor(r() * ev.holes); if (a !== b && by[a] < 2 && by[b] > -1) { by[a]++; by[b]--; } } // birdies and bogeys that cancel out
    let left = total - by.reduce((t, x) => t + x, 0);
    for (let guard = 0; left && guard < 999; guard++) { const h = Math.floor(r() * ev.holes), d = Math.sign(left); if (Math.abs(by[h] + d) <= (d > 0 ? 2 : 1)) { by[h] += d; left -= d; } }
    return { name: names[i], total, by };
  });
  memo.set(ev.id, out); return out;
}
export const placeOf = (ev: Event, toPar: number): number => 1 + fieldFor(ev).filter((x) => x.total < toPar).length;
export interface Standing { place: number; tied: boolean; rows: { name: string; score: number; you?: boolean }[]; }
/** Live standings over just the holes you have finished. */
export function standing(ev: Event, scores: (number | null)[], pars: number[]): Standing {
  const done = scores.map((s, i) => (s === null ? -1 : i)).filter((i) => i >= 0), you = done.reduce((t, i) => t + (scores[i] as number) - pars[i + (ev.start ?? 0)], 0);
  const rows = fieldFor(ev).map((x) => ({ name: x.name, score: done.reduce((t, i) => t + x.by[i], 0) } as Standing["rows"][number]));
  const place = 1 + rows.filter((x) => x.score < you).length, tied = rows.some((x) => x.score === you);
  rows.push({ name: "You", score: you, you: true }); rows.sort((a, b) => a.score - b.score || (a.you ? -1 : b.you ? 1 : 0));
  return { place, tied, rows };
}
export const nth = (n: number): string => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
export const METALS = ["Gold", "Silver", "Bronze"] as const;
export const medalKey = (ev: Event, place: Place): string => `md_${ev.id}_${place}`;
/** Best finish so far: saved medals, then saved rounds, then wins from before medals existed (at least bronze). */
export function medalFor(ev: Event, done: string[], rounds: RoundRec[], pars: number[]): Place | null {
  let best = 9; for (const p of [1, 2, 3] as Place[]) if (done.includes(medalKey(ev, p))) best = Math.min(best, p);
  const b = bestIn(ev, rounds, pars); if (b !== null) best = Math.min(best, placeOf(ev, b));
  if (ev.was !== undefined) { const o = bestIn(ev, rounds.filter((r) => r.date < RETUNED), pars), g = ev.holes === 18 ? 2 : 1; if (o !== null && o <= ev.was) best = Math.min(best, o <= ev.was - 2 * g ? 1 : o <= ev.was - g ? 2 : 3); }
  if (best > 3 && done.includes(wonKey(ev))) best = 3;
  return best <= 3 ? best as Place : null;
}
/** Milestones plus any event whose saved round now earns a medal, so an eased target also opens what it unlocks. */
export const doneWithMedals = (done: string[], rounds: RoundRec[], pars: number[]): string[] =>
  done.concat(EVENTS.filter((e) => !done.includes(wonKey(e)) && medalFor(e, done, rounds, pars)).map(wonKey));
export const medalScores = (ev: Event): number[] => fieldFor(ev).slice(0, 3).map((x) => x.total);
export { EVENTS };
