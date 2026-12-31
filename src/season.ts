// Career season ladder: fixed tournaments, each with set tees, difficulty, pins and conditions, so every
// player faces the same course. Beat the target to win and unlock the next. Wins are stored as golfer
// milestones ("ev_<id>"), so they sync with the career profile; scores live in saved rounds ("ev-<id>-…").
import type { RoundRec } from "./engine/engine";
import type { Diff } from "./game";
import { stepOpen, TOUR_EVENTS, TOURS } from "./tours";

export interface Event { id: string; name: string; blurb: string; holes: 9 | 18; tee: number; diff: Diff; target: number; xp: number; seed: number; pinShift: number; requires?: string; /** The easier target before RETUNED: medals won under it still count. */ was?: number; /** Back-nine events start at index 9. */ start?: 9; tour?: number; step?: number; }
/** Rounds finished before this date are judged on the old targets. */
export const RETUNED = "2026-12-25";
export const EVENTS: Event[] = [
  { id: "twilight", name: "Twilight Nine", blurb: "Front nine after work. Shake off the rust.", holes: 9, tee: 1, diff: "Amateur", target: 0, was: 4, xp: 150, seed: 11021, pinShift: 0 },
  { id: "qualifier", name: "Club Championship Qualifier", blurb: "Eighteen holes to earn a spot.", holes: 18, tee: 1, diff: "Amateur", target: -4, was: 12, xp: 250, seed: 22103, pinShift: 1 },
  { id: "memberguest", name: "Member-Guest", blurb: "Tougher pins, Pro difficulty.", holes: 18, tee: 1, diff: "Pro", target: 0, was: 10, xp: 300, seed: 33217, pinShift: 2 },
  { id: "clubchamp", name: "Club Championship", blurb: "Back to the Blue tees.", holes: 18, tee: 0, diff: "Pro", target: 4, was: 6, xp: 400, seed: 44351, pinShift: 3 },
  { id: "fallclassic", name: "Fall Classic", blurb: "Autumn wind and firm greens.", holes: 18, tee: 0, diff: "Pro", target: 1, was: 3, xp: 450, seed: 55487, pinShift: 4 },
  { id: "open", name: "Newport Open", blurb: "Tour difficulty from the Blue tees. Three over earns a medal.", holes: 18, tee: 0, diff: "Tour", target: 3, xp: 750, seed: 66529, pinShift: 5 },
  // Side events (weekly drops): unlocked by a named event, never shift the main ladder.
  { id: "goldsprint", name: "Gold Tee Sprint", blurb: "Front nine from the Gold tees: a scoring test, not a distance test.", holes: 9, tee: 2, diff: "Pro", target: -1, was: 1, xp: 200, seed: 120719, pinShift: 0, requires: "twilight" },
  { id: "windcup", name: "White Tee Wind Cup", blurb: "Eighteen from the Whites where club choice beats swinging harder.", holes: 18, tee: 1, diff: "Pro", target: 1, was: 7, xp: 350, seed: 120721, pinShift: 3, requires: "memberguest" },
  { id: "sugarbowl", name: "Sugar River Scramble", blurb: "Front nine from the Whites. Make birdies early and hang on.", holes: 9, tee: 1, diff: "Amateur", target: -4, was: 2, xp: 220, seed: 130801, pinShift: 1, requires: "qualifier" },
  { id: "seniorsmixer", name: "Tuesday Seniors Mixer", blurb: "Gold tees, Pro greens and the old guard watching every putt.", holes: 18, tee: 2, diff: "Pro", target: -8, was: 2, xp: 300, seed: 130803, pinShift: 2, requires: "twilight" },
  { id: "foliage", name: "Foliage Four-Ball", blurb: "Peak color, back pins, Blue tees. Even par earns a medal.", holes: 18, tee: 0, diff: "Pro", target: 0, was: 5, xp: 420, seed: 130807, pinShift: 4, requires: "clubchamp" },
  { id: "carnival", name: "Winter Carnival Warm-up", blurb: "One cold nine from the Blues before the course closes for snow.", holes: 9, tee: 0, diff: "Tour", target: 2, xp: 380, seed: 130809, pinShift: 5, requires: "fallclassic" },
  { id: "legends", name: "Newport Legends Invitational", blurb: "Tour greens, Sunday pins, Blue tees. Two over still earns a medal.", holes: 18, tee: 0, diff: "Tour", target: 2, xp: 1000, seed: 130811, pinShift: 5, requires: "open" },
  { id: "blueline", name: "Blue Line Nine", blurb: "Front nine from the Blues. Learn which fairways are worth laying back on.", holes: 9, tee: 0, diff: "Amateur", target: -3, was: 5, xp: 200, seed: 120723, pinShift: 1, requires: "qualifier" },
  { id: "rivermedal", name: "Sugar River Medal", blurb: "Gold tees put wedges in your hand. Tour timing decides if you score.", holes: 18, tee: 2, diff: "Tour", target: 1, was: 3, xp: 400, seed: 120725, pinShift: 2, requires: "clubchamp" },
  { id: "raincheck", name: "Raincheck Medal", blurb: "Soft and wet going out, gusty coming home. Bank your pars early.", holes: 18, tee: 1, diff: "Tour", target: 2, xp: 420, seed: 122801, pinShift: 4, requires: "memberguest" },
  { id: "tightline2", name: "Tight Line Nine", blurb: "Back nine from the Blues on fast, dry turf. Pick a side and trust it.", holes: 9, start: 9, tee: 0, diff: "Pro", target: 1, xp: 250, seed: 122803, pinShift: 3, requires: "clubchamp" },
  { id: "quietkettle", name: "Quiet Kettle Nine", blurb: "Back nine from the Whites in still, misty air. Fly it all the way and hit your putts firmly.", holes: 9, start: 9, tee: 1, diff: "Amateur", target: -5, xp: 220, seed: 122901, pinShift: 1, requires: "twilight" },
  { id: "lowbell", name: "Low Bell Medal", blurb: "Fast and firm going out, soft and misty coming home. Take one more club at the turn.", holes: 18, tee: 0, diff: "Pro", target: 1, xp: 420, seed: 122902, pinShift: 2, requires: "clubchamp" },
  ...TOUR_EVENTS,
];
export const wonKey = (e: Event) => "ev_" + e.id;
export const roundPrefix = (e: Event) => "ev-" + e.id + "-";
/** Career events won so far, any medal. */
export const trophies = (done: string[]): number => { const d = new Set(done); return EVENTS.filter((e) => d.has(wonKey(e))).length; };
export function unlocked(i: number, done: string[]): boolean {
  const e = EVENTS[i];
  if (e.tour !== undefined) return trophies(done) >= TOURS[e.tour].need && stepOpen(e.step!, EVENTS.filter((x) => x.tour === e.tour && done.includes(wonKey(x))).length);
  if (e.requires) return done.indexOf("ev_" + e.requires) >= 0;
  let p = i - 1; while (p >= 0 && EVENTS[p].requires) p--;
  return p < 0 || done.indexOf(wonKey(EVENTS[p])) >= 0;
}
export function pinFor(e: Pick<Event, "pinShift">, holeIdx: number, pinCount: number): number { return pinCount ? (e.pinShift + holeIdx * 2) % pinCount : 0; }
/** Best to-par in this event, from saved rounds that finished all its holes. */
export function bestIn(e: Event, rounds: RoundRec[], pars: number[]): number | null {
  let best: number | null = null;
  for (const r of rounds) {
    if (!r.id.startsWith(roundPrefix(e))) continue;
    const hs = r.holes.slice(0, e.holes); if (hs.length < e.holes || hs.some((h) => h.score === null)) continue;
    const tp = hs.reduce((t, h, i) => t + (h.score as number) - pars[i + (e.start ?? 0)], 0);
    if (best === null || tp < best) best = tp;
  }
  return best;
}

// The daily identity follows the device's local calendar (not its UTC clock).
export function localDateKey(d = new Date()): string {
  return `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const DAY_MS = 86_400_000;
/** Civil-day ordinal; UTC is used only for arithmetic so DST cannot split streaks. */
function ordinal(key: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const d = new Date(`${key}T00:00:00Z`);
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === key ? +d / DAY_MS : null;
}
export interface DailyEvent extends Omit<Event, "holes"> {
  holes: 3;
  dateKey: string;
  startIdx: number;
  bonusXp: number;
}

export const dailyKey = (dateKey: string): string => "daily_" + dateKey;
export const dailyRoundId = (dateKey: string): string => "daily-" + dateKey;

export function dailyLoop(dateKey: string): DailyEvent {
  if (ordinal(dateKey) === null) throw new RangeError("Invalid Daily 3 date");
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) hash = Math.imul(hash ^ dateKey.charCodeAt(i), 16777619);
  const seed = hash >>> 0;
  return {
    id: dailyRoundId(dateKey), name: "Newport Daily 3", blurb: "Three holes. Same conditions for everyone today.",
    holes: 3, dateKey, startIdx: (seed >>> 12) % 16, tee: 1, diff: "Amateur", target: 0, xp: 100,
    seed, pinShift: (seed >>> 16) % 97, bonusXp: 50,
  };
}

/** A player can keep yesterday's streak alive until the current local day ends. */
export function dailyStreak(done: string[], today: string): { current: number; best: number } {
  const limit = ordinal(today);
  if (limit === null) return { current: 0, best: 0 };
  const dates = new Set<number>();
  for (const key of done) {
    if (!key.startsWith("daily_")) continue;
    const day = ordinal(key.slice(6));
    if (day !== null && day <= limit) dates.add(day);
  }
  let best = 0, run = 0, previous = -Infinity;
  for (const day of [...dates].sort((a, b) => a - b)) {
    run = day === previous + 1 ? run + 1 : 1;
    previous = day;
    best = Math.max(best, run);
  }
  return { current: previous >= limit - 1 ? run : 0, best };
}

export const dailyAward = (event: DailyEvent, toPar: number): number =>
  event.xp + (toPar <= event.target ? event.bonusXp : 0);

export function dailyResult(dateKey: string, rounds: RoundRec[], pars: readonly number[]): { total: number; toPar: number } | null {
  const event = dailyLoop(dateKey);
  const round = rounds.find(r => r.id === dailyRoundId(dateKey));
  if (!round || round.holes.length !== event.holes) return null;
  let total = 0, par = 0;
  for (let i = 0; i < event.holes; i++) {
    const score = round.holes[i]?.score, holePar = pars[event.startIdx + i];
    if (score == null || !Number.isFinite(score) || !Number.isFinite(holePar)) return null;
    total += score;
    par += holePar;
  }
  return { total, toPar: total - par };
}

export function dailyResultText(event: DailyEvent, result: { total: number; toPar: number }, streak: number): string {
  const n = event.startIdx + 1;
  const score = result.toPar === 0 ? "E" : result.toPar > 0 ? "+" + result.toPar : String(result.toPar);
  return `Newport Daily 3 · ${fmtDate(event.dateKey)} · Holes ${n}-${n + 1}-${n + 2} · ${score} (${result.total}) · Streak ${streak}d`;
}

/** Display dates as MM/DD/YYYY (stored as ISO YYYY-MM-DD). */
export function fmtDate(iso: string | undefined | null): string { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? `${m[2]}/${m[3]}/${m[1]}` : (iso || ""); }
