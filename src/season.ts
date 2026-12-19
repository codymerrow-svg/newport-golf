// Career season ladder: fixed tournaments, each with set tees, difficulty, pins and conditions, so every
// player faces the same course. Beat the target to win and unlock the next. Wins are stored as golfer
// milestones ("ev_<id>"), so they sync with the career profile; scores live in saved rounds ("ev-<id>-…").
import type { RoundRec } from "./engine/engine";
import type { Diff } from "./game";

export interface Event { id: string; name: string; blurb: string; holes: 9 | 18; tee: number; diff: Diff; target: number; xp: number; seed: number; pinShift: number; }
export const EVENTS: Event[] = [
  { id: "twilight", name: "Twilight Nine", blurb: "Front nine after work. Shake off the rust.", holes: 9, tee: 1, diff: "Amateur", target: 4, xp: 150, seed: 11021, pinShift: 0 },
  { id: "qualifier", name: "Club Championship Qualifier", blurb: "Eighteen holes to earn a spot.", holes: 18, tee: 1, diff: "Amateur", target: 12, xp: 250, seed: 22103, pinShift: 1 },
  { id: "memberguest", name: "Member-Guest", blurb: "Tougher pins, Pro difficulty.", holes: 18, tee: 1, diff: "Pro", target: 10, xp: 300, seed: 33217, pinShift: 2 },
  { id: "clubchamp", name: "Club Championship", blurb: "Back to the Blue tees.", holes: 18, tee: 0, diff: "Pro", target: 6, xp: 400, seed: 44351, pinShift: 3 },
  { id: "fallclassic", name: "Fall Classic", blurb: "Autumn wind and firm greens.", holes: 18, tee: 0, diff: "Pro", target: 3, xp: 450, seed: 55487, pinShift: 4 },
  { id: "open", name: "Newport Open", blurb: "Tour difficulty. Shoot even par or better.", holes: 18, tee: 0, diff: "Tour", target: 0, xp: 750, seed: 66529, pinShift: 5 },
];
export const wonKey = (e: Event) => "ev_" + e.id;
export const roundPrefix = (e: Event) => "ev-" + e.id + "-";
export function unlocked(i: number, done: string[]): boolean { return i === 0 || done.indexOf(wonKey(EVENTS[i - 1])) >= 0; }
export function pinFor(e: Event, holeIdx: number, pinCount: number): number { return pinCount ? (e.pinShift + holeIdx * 2) % pinCount : 0; }
/** Best to-par in this event, from saved rounds that finished all its holes. */
export function bestIn(e: Event, rounds: RoundRec[], pars: number[]): number | null {
  let best: number | null = null;
  for (const r of rounds) {
    if (!r.id.startsWith(roundPrefix(e))) continue;
    const hs = r.holes.slice(0, e.holes); if (hs.length < e.holes || hs.some((h) => h.score === null)) continue;
    const tp = hs.reduce((t, h, i) => t + (h.score as number) - pars[i], 0);
    if (best === null || tp < best) best = tp;
  }
  return best;
}
