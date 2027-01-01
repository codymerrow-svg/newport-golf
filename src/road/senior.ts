// The Class: a running list of the best seniors in college golf. Where you finish decides how you get onto the Pro Tour.
// Everything is worked out from the results already in the career, so there is nothing extra to save and a reload never changes it.
import { mulberry } from "../engine/engine";
import { COLLEGES } from "./colleges";
import { natClass } from "./nationals";
import { byId, hash, nameOf, type Board, type Road, type RoadEvent } from "./rules";

/** What each part of the list is worth. to: the last place that gets it. TO CHANGE ONE: edit the numbers, and startStage below. */
export const BANDS = [
  { to: 1, spots: "No. 1", short: "Pro Tour card", what: "You skip Q-School and go straight to the Pro Tour.", bg: "#ffc531", ink: "#171002" },
  { to: 5, spots: "2 to 5", short: "Final stage of Q-School", what: "You start Q-School at the final stage.", bg: "#3c6df0", ink: "#ffffff" },
  { to: 10, spots: "6 to 10", short: "Second stage of Q-School", what: "You start Q-School at the second stage.", bg: "#2b3760", ink: "#ffffff" },
  { to: 25, spots: "11 to 25", short: "Two extra Q-School spots", what: "You start at the first stage, with two extra spots at every stage.", bg: "#222b4a", ink: "#ffffff" },
] as const;
export const bandOf = (place: number) => BANDS.find((b) => place <= b.to) ?? null;
/** How many Q-School stages a place in The Class lets you skip. */
export const skips = (cls?: number): number => !cls ? 0 : cls === 1 ? 3 : cls <= 5 ? 2 : cls <= 10 ? 1 : 0;
export const CLASS_SPOTS = 2;
export const classSpots = (cls?: number): number => cls && cls > 10 && cls <= 25 ? CLASS_SPOTS : 0;

const START = 420, worth = (place: number): number => 1150 - 235 * Math.log(place);
/** How much one event moves the list. Senior events and championships move it most. */
const pull = (e: RoadEvent): number => (e.year! >= 4 ? .2 : e.year === 3 ? .15 : .1) + (e.id[0] === "n" || e.id === "c14" ? .1 : e.big ? .05 : 0);
/** The college you were playing for at event number i. */
export const schoolAt = (r: Road, i: number): string => (r.moves ?? []).find((m) => m.at > i)?.from ?? r.college;
export interface Senior { name: string; school: number; you: boolean; pts: number; place: number; /** spots gained since the event before */ up: number; }
/** At a senior event, where the two best players from every school finished: school, then first or second player, then place. */
export const classCard = (b: Board): number[] => b.rows.flatMap((x) => x.slot !== undefined && x.slot < 2 && !x.you ? [(x.school * 2 + x.slot) * 100 + Math.min(99, x.place)] : []);

/** Points after the first n events, by player. Number -1 is you. */
function pointsAt(r: Road, n: number, year: 4 | 5): Map<number, number> {
  const me = COLLEGES.findIndex((c) => c.key === schoolAt(r, n)), out = new Map<number, number>(), z = (k: string): number => { const d = mulberry(hash(`${r.seed}:class${year}:${k}`)); d(); return d() + d() + d() - 1.5; };
  for (let s = 0; s < COLLEGES.length; s++) for (let i = 0; i < 2; i++) if (s !== me || i) out.set(s * 2 + i, 515 + COLLEGES[s].stars * 45 - i * 40 + z(`${s}.${i}`) * 370);
  let you = START; r.results.slice(0, n).forEach((x, at) => { const e = byId(x.ev); if (!e.year) return; const k = pull(e), of = x.of > 40 ? x.place * 40 / x.of : x.place; you += k * (worth(Math.max(1, of)) - you);
    if (e.year !== year) return; const seen = new Map((x.cp ?? []).map((c) => [Math.floor(c / 100), c % 100]));
    for (const [id, p] of out) { const pl = seen.get(id); out.set(id, p + k * (pl ? (worth(Math.max(1, pl * 40 / x.of)) - 560) * .55 : z(`${at}:${id}`) * 190)); } });
  const end = r.results[n - 1]?.ev; out.set(-1, you + (end === (year === 4 ? "c14" : "n5") ? natClass(r, year) : 0)); return out;
}
/** Is this career in the part where the list counts? */
export const classYear = (r: Road): 0 | 4 | 5 => { const k = byId(r.results[r.results.length - 1]?.ev ?? "")?.year ?? 0; if (k === 5) return 5; if (k === 4) return 4; return k === 3 && r.results.length && r.results[r.results.length - 1].ev === "n3" ? 4 : 0; };
/** The list after the first n events. */
export function classAt(r: Road, n = r.results.length, year: 4 | 5 = byId(r.results[n - 1]?.ev ?? "")?.year === 5 ? 5 : 4): Senior[] {
  const now = pointsAt(r, n, year), order = (m: Map<number, number>) => [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map((x) => x[0]), list = order(now), before = n > 0 && byId(r.results[n - 1].ev).year === year ? order(pointsAt(r, n - 1, year)) : list, me = COLLEGES.findIndex((c) => c.key === schoolAt(r, n));
  const names = new Map<number, string>(), used = new Set<string>(); for (const id of [...now.keys()].filter((x) => x >= 0).sort((a, b) => a - b)) { let k = 0, t = nameOf(r, Math.floor(id / 2), id % 2); while (used.has(t)) t = nameOf(r, Math.floor(id / 2), id % 2, ++k); used.add(t); names.set(id, t); }
  return list.map((id, i) => ({ name: names.get(id) ?? "You", school: id < 0 ? me : Math.floor(id / 2), you: id < 0, pts: Math.round(now.get(id)!), place: i + 1, up: before.includes(id) ? before.indexOf(id) - i : 0 }));
}
export const classPlace = (r: Road, n = r.results.length): number => classAt(r, n).find((x) => x.you)!.place;
