// The stadium pulse: how loud the crowd is before a shot, and how it reacts after. Looks and sounds only; it never changes a shot.
import type { TourBoard } from "./tourfield";
import type { MajorBoard } from "./major";
import type { InviteState } from "./invitational";

/** Where you stand in a tournament. back: shots behind the lead (0 = tied, negative = ahead of everyone, 99 = nothing played yet).
 *  even: the same once everybody has finished this hole and you made par on it. left: holes still to finish, this one included. last: the round that decides it. */
export interface Stakes { back: number; even: number; left: number; last: boolean; }
export interface Moment { level: 0 | 1 | 2 | 3; why: string; }
export interface Look { putt: boolean; tee: boolean; feet: number; strokes: number; par: number; }

const gap = (rows: { you: boolean; out?: boolean; t: number }[]): number => rows.find((r) => r.you)!.t - Math.min(...rows.filter((r) => !r.you && !r.out).map((r) => r.t));
/** now: the board as it stands. next: the same board with a par for you on this hole. */
export const tourStakes = (now: TourBoard, next: TourBoard, holes = 18): Stakes => { const g = (b: TourBoard) => gap(b.rows.map((r) => ({ you: r.you, t: r.toPar }))); return { back: now.thru ? g(now) : 99, even: g(next), left: holes - now.thru, last: true }; };
export const majorStakes = (now: MajorBoard, next: MajorBoard): Stakes => { const g = (b: MajorBoard) => gap(b.rows.map((r) => ({ you: r.you, out: r.out, t: r.total }))); return { back: now.thru || now.you.rounds.length ? g(now) : 99, even: g(next), left: 18 - now.thru, last: now.round === 3 }; };

export const inviteStakes = (now: InviteState, next: InviteState, holes: number): Stakes => { const g = (b: InviteState) => gap(b.rows.map((r) => ({ you: r.you, t: r.total }))); return { back: now.played ? g(now) : 99, even: g(next), left: holes - now.played, last: true }; };

const NAMES: Record<number, string> = { [-3]: "albatross", [-2]: "eagle", [-1]: "birdie", 0: "par" };
/** The crowd before you hit. */
export function moment(s: Stakes, l: Look): Moment {
  const quiet: Moment = { level: 0, why: "" }, made = l.strokes + 1 - l.par, name = NAMES[made], forWhat = name ? `for ${name}` : "", end = s.left === 1 && s.last;
  const after = s.even + made; // where you'd stand if this one drops
  if (l.putt && l.feet < 2 && !(end && after <= 0)) return quiet; // tap-ins are tap-ins
  if (end && l.putt && after <= 0) return after < -1 ? { level: after < -4 ? 1 : 2, why: `Putt to win by ${-after}` } : { level: 3, why: after < 0 ? "Putt to win" : "Putt to tie the lead" };
  if (l.putt && made > 0) return s.last && s.left <= 6 && s.back <= 0 && s.back >= -2 && after < 0 ? { level: s.left <= 3 ? 2 : 1, why: "Putt to stay in front" } : quiet;
  const near = s.back < -4 ? .8 : s.back < -2 ? 1.8 : s.back <= 0 ? 3 : s.back === 1 ? 2.4 : s.back === 2 ? 1.8 : s.back === 3 ? 1.1 : 0;
  const late = !s.last ? .35 : s.left <= 1 ? 1 : s.left <= 3 ? .8 : s.left <= 6 ? .55 : s.left <= 9 ? .35 : .15;
  let heat = near * late, why = "";
  if (l.putt && made <= 0) {
    const close = l.feet <= 12 ? 1 : l.feet <= 30 ? .7 : .3;
    heat += (made <= -2 ? 1.5 : made === -1 ? .8 : .2) * close; why = `${made <= -2 ? "Eagle putt" : made === -1 ? "Birdie putt" : "Par putt"}`;
    if (s.last && s.left <= 9) { if (after < 0 && s.back >= 0) why += " to lead"; else if (after === 0 && s.back > 0) why += " to tie the lead"; }
  } else if (!l.putt && l.feet <= 120 && made <= -1) { heat += made <= -2 ? .9 : .3; why = `Chip ${forWhat}`; }
  else if (l.tee && end && near) why = s.back < 0 ? `Leading by ${-s.back} on the last` : s.back === 0 ? "Tied for the lead on the last" : `${s.back} back on the last`;
  else if (near && s.last && s.left <= 3 && made <= 0) why = s.back < 0 ? `Leading by ${-s.back}, ${s.left} to play` : s.back === 0 ? `Tied for the lead, ${s.left} to play` : `${s.back} back, ${s.left} to play`;
  if (!why) return quiet;
  return { level: heat >= 2.3 ? 3 : heat >= 1.35 ? 2 : heat >= .75 ? 1 : 0, why };
}

export type Reaction = "roar" | "cheer" | "groan" | null;
/** The crowd after the ball stops. big: how loud, 1 to 3. */
export function reaction(level: number, x: { holed: boolean; toPar: number; score: number; putt: boolean; lie: string; feet: number; penalty: number; won?: boolean }): { kind: Reaction; big: number } {
  if (x.holed) {
    if (x.won || x.score === 1 || x.toPar <= -2 || (!x.putt && x.toPar <= 0)) return { kind: "roar", big: 3 };
    if (x.toPar === -1) return { kind: "roar", big: Math.max(1, level) };
    if (x.toPar === 0 && level >= 1) return { kind: "cheer", big: level };
    return level >= 2 && x.toPar > 0 ? { kind: "groan", big: level } : { kind: null, big: 0 };
  }
  if (x.penalty) return { kind: "groan", big: Math.max(1, level) };
  if (x.putt) return level >= 1 ? { kind: "groan", big: level } : { kind: null, big: 0 };
  if (x.lie === "green" && x.feet < 6) return { kind: "roar", big: x.feet < 2 ? 2 : 1 };
  return level >= 2 && x.lie === "green" && x.feet < 20 ? { kind: "cheer", big: 1 } : { kind: null, big: 0 };
}
