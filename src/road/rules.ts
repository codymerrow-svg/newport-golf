// Road to the Tour: a career of its own. You start as a shaky high school player and choose what to get better at.
// Nothing here reaches Newport's leaderboards, handicap, hole records or the 155 Local Legend trophies. Saved inside the normal save file.
import { DEFAULT_CLUBS, WEDGES, mulberry, type Club, type HoleRec } from "../engine/engine";
import type { TourBoard } from "../tourfield";
import { schools } from "../bonus28";
import { BRANDS, type Brand, type Lean, type Slot } from "./brands";
import { COLLEGES, college, type College } from "./colleges";
import { drawNames } from "../tournames";

export const SKILLS = ["Power", "Accuracy", "Short game", "Putting"] as const;
export const STEPS = 10;
export interface Result { ev: string; toPar: number; place: number; of: number; team: number; pts: number; date: string; goal?: 1; ord?: string; /** strokes you beat your rival by */ gap?: number; }
export interface Road { v: 1; name: string; school: number; seed: number; ranks: [number, number, number, number]; results: Result[]; gear: Partial<Record<Slot, string>>; owned: string[]; picked: number; college: string; }

// ---------- events ----------
/** After college: the amateur circuit, Q-School, a comeback season if you miss, and the PGA Tour. */
export type Stage = "am" | "q" | "back" | "tour";
export interface RoadEvent { id: string; name: string; course: string; layout: string; tee: number; field: number; about: string; year?: 1 | 2 | 3 | 4; big?: true; stage?: Stage; cut?: number; }
export const HIGH_SCHOOL: RoadEvent[] = [
  { id: "hs1", name: "Team tryout", course: "newport", layout: "tryout", tee: 2, field: 10, about: "Three holes to show Coach you belong" },
  { id: "hs2", name: "Season opener", course: "newport", layout: "front", tee: 2, field: 24, about: "Eight schools at your home course" },
  { id: "hs3", name: "Match at Windsor", course: "windsor", layout: "all", tee: 2, field: 24, about: "Nine holes along the river" },
  { id: "hs4", name: "Match at Claremont", course: "claremont", layout: "all", tee: 2, field: 24, about: "Big hill, small greens" },
  { id: "hs5", name: "Sugar River Championship", course: "newport", layout: "all", tee: 1, field: 24, about: "All 18, with college coaches watching", big: true },
];
/** Four years of college golf. "home" is the course of whichever college you signed with. */
export const COLLEGE: RoadEvent[] = [
  { id: "c1", year: 1, name: "Campus Kickoff", course: "home", layout: "front", tee: 2, field: 40, about: "Nine holes on your new home course" },
  { id: "c2", year: 1, name: "Heronbell Fall Cup", course: "heronbell", layout: "back", tee: 2, field: 40, about: "Nine holes of hillside lies" },
  { id: "c3", year: 1, name: "Freshman Championship", course: "cathedral", layout: "all", tee: 1, field: 40, about: "Your first conference title, on a river meadow", big: true },
  { id: "c4", year: 2, name: "Suncook Collegiate", course: "suncook", layout: "front", tee: 1, field: 40, about: "The open front nine" },
  { id: "c5", year: 2, name: "Mossveil Collegiate", course: "mossveil", layout: "all", tee: 1, field: 40, about: "Short holes, old oaks and a lot of water" },
  { id: "c6", year: 2, name: "Sophomore Championship", course: "sprucenotch", layout: "all", tee: 1, field: 40, about: "Narrow lanes and steep mountain drops", big: true },
  { id: "c7", year: 3, name: "Brinecrest Collegiate", course: "brinecrest", layout: "all", tee: 1, field: 40, about: "By the marsh and once around the lake" },
  { id: "c8", year: 3, name: "Desert City Invitational", course: "neonorbit", layout: "all", tee: 1, field: 40, about: "Six par 3s in the middle of a city" },
  { id: "c9", year: 3, name: "Sandhill Scholars Cup", course: "emberhollow", layout: "all", tee: 1, field: 40, about: "Pick a safe spot between giant sand pits" },
  { id: "c10", year: 3, name: "Junior Championship", course: "granitewake", layout: "all", tee: 1, field: 40, about: "Cliffs, tiny greens and the open ocean", big: true },
  { id: "c11", year: 4, name: "Sundial Collegiate", course: "sundial", layout: "all", tee: 1, field: 40, about: "Long desert holes under red rock" },
  { id: "c12", year: 4, name: "Links Scholars Trophy", course: "greyfriar", layout: "all", tee: 1, field: 40, about: "Shared greens, pot bunkers and sea wind" },
  { id: "c13", year: 4, name: "Senior Championship", course: "kettlecrown", layout: "all", tee: 1, field: 40, about: "Your last conference title, on open rolling hills", big: true },
  { id: "c14", year: 4, name: "National Championship", course: "blackthorn", layout: "all", tee: 1, field: 40, about: "The best teams in the country on the meanest course", big: true },
];
const pro = (stage: Stage, id: string, name: string, course: string, tee: number, about: string, more: Partial<RoadEvent> = {}): RoadEvent => ({ id, name, course, layout: "all", tee, field: 40, about, stage, ...more });
export const AMATEUR: RoadEvent[] = [
  pro("am", "a1", "Suncook Amateur", "suncook", 1, "Your first event without a team behind you"),
  pro("am", "a2", "Cape Gullbreak Amateur", "gullbreak", 0, "Dunes, wind and a cliff above the beach"),
  pro("am", "a3", "All-America Amateur", "emberhollow", 1, "The best amateurs in the country, among the sand pits", { big: true }),
];
/** Three stages. Miss a cut and you play a comeback season, then get another try at that same stage. */
export const QSCHOOL: RoadEvent[] = [
  pro("q", "q1", "Q-School, first stage", "heronbell", 1, "Hillside lies and a lot of nervous people", { cut: 20 }),
  pro("q", "q2", "Q-School, second stage", "mossveil", 1, "Short holes, old oaks and a lot of water", { cut: 16 }),
  pro("q", "q3", "Q-School, final stage", "blastrock", 0, "Played in an old mine, for a PGA Tour card", { cut: 12, big: true }),
];
export const COMEBACK: RoadEvent[] = [
  pro("back", "b1", "Newport Comeback Open", "newport", 1, "All 18 back at your home course"),
  pro("back", "b2", "Grantham Open", "grantham", 1, "Every hole alone in the woods"),
  pro("back", "b3", "Hilltop Open", "springfield", 1, "Farmland, tall pines and five holes near the ponds"),
];
/** One PGA Tour season. The top KEEP players in points keep their card. */
export const TOUR: RoadEvent[] = [
  pro("tour", "t1", "Desert Mirage Open", "sundial", 1, "The season starts under red rock"),
  pro("tour", "t2", "Neon City Classic", "neonorbit", 0, "Six par 3s and a waterfall in the middle of a city"),
  pro("tour", "t3", "Harbor Lights Classic", "lanternsound", 1, "Tight tree tunnels, then a finish on the sound"),
  pro("tour", "t4", "Rosinwood Invitational", "rosinwood", 1, "Tall pines, very fast greens, and it counts double", { big: true }),
  pro("tour", "t5", "Steel City Championship", "blackthorn", 1, "Long, steep and mean"),
  pro("tour", "t6", "Golden Coast Open", "granitewake", 0, "Cliffs, tiny greens and the open ocean"),
  pro("tour", "t7", "Old Links Open", "greyfriar", 0, "Shared greens, pot bunkers and sea wind"),
  pro("tour", "t8", "Kettle Crown Championship", "kettlecrown", 0, "Last event of the season, and the last chance at your card", { big: true }),
];
export const KEEP = 20;
/** The swing meter gets less forgiving when you become a junior. */
export const roadDiff = (e: RoadEvent): "Amateur" | "Pro" => e.stage || (e.year ?? 0) >= 3 ? "Pro" : "Amateur";
export const YEARS = ["", "Freshman", "Sophomore", "Junior", "Senior"] as const;
export const EVENTS = [...HIGH_SCHOOL, ...COLLEGE, ...AMATEUR, ...QSCHOOL, ...COMEBACK, ...TOUR], byId = (id: string): RoadEvent => EVENTS.find((e) => e.id === id)!;
const SCHOOL = HIGH_SCHOOL.length + COLLEGE.length, FIXED = SCHOOL + AMATEUR.length;
export const TOP = 5; // finish this high for a bonus point
export const LONG = 25; // events before the PGA Tour, across every stage
const at = (e: RoadEvent, course: string): RoadEvent => e.course === "home" ? { ...e, course } : e;
/** Where a career stands. Everything up to Q-School is one fixed list. After that the results decide where you go next. */
export interface Spot { next: string; season: number; from: number; n: number; of: number; backs: number; kept: number; lost: boolean; }
export function spotOf(xs: Result[]): Spot {
  const at0 = (next: string, n: number, of: number): Spot => ({ next, season: 0, from: 0, n, of, backs: 0, kept: 0, lost: false }), k0 = xs.length;
  if (k0 < SCHOOL) return at0(EVENTS[k0].id, k0, SCHOOL); if (k0 < FIXED) return at0(EVENTS[k0].id, k0 - SCHOOL, AMATEUR.length);
  let i = FIXED, stage = 0, back = -1, season = 0, from = 0, backs = 0, kept = 0, lost = false;
  for (;;) {
    if (back >= 0) { if (i >= k0) return { next: COMEBACK[back].id, season, from, n: back, of: COMEBACK.length, backs, kept, lost }; i++; if (++back >= COMEBACK.length) back = -1; continue; }
    if (stage < QSCHOOL.length) { const e = QSCHOOL[stage]; if (i >= k0) return { next: e.id, season, from, n: stage, of: QSCHOOL.length, backs, kept, lost }; if (xs[i++].place <= e.cut!) stage++; else { back = 0; backs++; lost = false; } continue; }
    if (i + TOUR.length > k0) return { next: TOUR[k0 - i].id, season: season + 1, from: i, n: k0 - i, of: TOUR.length, backs, kept, lost: false };
    season++; from = i; i += TOUR.length; if (standings(xs.slice(from, i))[0].place <= KEEP) kept++; else { stage = QSCHOOL.length - 1; back = 0; backs++; lost = true; } // lose your card: a comeback season, then the final stage again
  }
}
export const nextEvent = (r: Road): RoadEvent | null => { const e = byId(spotOf(r.results).next), c = college(r.college); return e.id.startsWith("hs") || c ? at(e, c?.course ?? "newport") : null; };
// ---------- a PGA Tour season ----------
const ORD = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
/** Points by place: 500 for a win, 250 for second, down to a few for last. Rosinwood counts double. */
export const tourPoints = (place: number, ev = ""): number => Math.round((ev === "t4" ? 2 : 1) * 500 / place);
/** Pretend prize money, in dollars. */
export const cash = (place: number, ev = ""): number => Math.round((ev === "t4" ? 3.2e6 : 1.6e6) / place ** 1.15 / 500) * 500;
/** The points table. You come first in the list; every row has its own place. i is the player's number in the field. */
export function standings(xs: Result[]): { i: number; pts: number; place: number }[] {
  const t = Array.from({ length: 40 }, (_, i) => ({ i, pts: 0, place: 0 }));
  for (const x of xs) { t[0].pts += tourPoints(x.place, x.ev); [...(x.ord ?? "")].forEach((c, k) => { const i = ORD.indexOf(c) + 1; if (t[i]) t[i].pts += tourPoints(k + 1 + (k + 1 >= x.place ? 1 : 0), x.ev); }); }
  for (const a of t) a.place = 1 + t.filter((b) => b.pts > a.pts).length; return t;
}
export function seasonTable(r: Road, xs: Result[]): { name: string; you: boolean; pts: number; place: number }[] { const who = people(r, "tour"); return standings(xs).map((x) => ({ name: x.i ? who[x.i] : "You", you: !x.i, pts: x.pts, place: x.place })).sort((a, b) => a.place - b.place || Number(b.you) - Number(a.you)); }
/** You against your rival, in events. The high school one and the college one are different people. */
export function versus(r: Road): [number, number] { const hs = r.results.length < HIGH_SCHOOL.length, xs = r.results.filter((x) => x.gap != null && x.ev.startsWith("hs") === hs); return [xs.filter((x) => x.gap! > 0).length, xs.filter((x) => x.gap! < 0).length]; }
/** One number for each skill and one overall, like a player card. Skill points move them most and gear adds a little. */
export const rating = (rank: number): number => 50 + Math.round(rank * 4.5);
export const overall = (r: Road): number => Math.min(99, Math.round(r.ranks.reduce((t, x) => t + rating(x), 0) / r.ranks.length + Object.keys(r.gear).length * .4));
export const earnings = (r: Road): number => r.results.reduce((t, x) => t + (x.ev[0] === "t" ? cash(x.place, x.ev) : 0), 0);
export const roadId = (e: RoadEvent): string => `away-${e.course}-road0-${e.layout}-${e.id}-`;
export function roadRound(id = ""): RoadEvent | null { const m = /^away-([a-z0-9]+)-road0-[a-z0-9]+-([a-z0-9]+)-/.exec(id), e = m && EVENTS.find((x) => x.id === m[2]); return e ? at(e, m![1]) : null; }

// ---------- points and skills ----------
export const earned = (r: Road): number => r.results.reduce((t, x) => t + x.pts, 0) + (college(r.college)?.stars ?? 0);
export const spent = (r: Road): number => r.ranks.reduce((a, b) => a + b, 0);
export const toSpend = (r: Road): number => Math.min(earned(r), STEPS * SKILLS.length) - spent(r);
export function train(r: Road, i: number): Road { if (toSpend(r) < 1 || !(r.ranks[i] < STEPS)) return r; const ranks = [...r.ranks] as Road["ranks"]; ranks[i]++; return { ...r, ranks }; }

// ---------- gear ----------
export interface Item { id: string; brand: Brand; slot: Slot; name: string; yards: number; spread: number; wedge: number; putt: number; color: string; note: string; }
const MODEL: Record<Slot, string[]> = {
  driver: ["Rocket 9", "Big Moose", "Freight", "Tailwind", "Max Out"], irons: ["Forged 3", "Blade Runner", "Cavity 7", "Players Cut", "Slotline"], wedges: ["Raw 56", "Full Bite", "Low Bounce", "Milled 60", "Sand Dog"],
  putter: ["Mallet 2", "Anchor", "Straight Edge", "No. 5", "Counterweight"], ball: ["Tour X", "Soft Tour", "Distance", "V Spin", "Ion"], shaft: ["Red 60", "Blue Tour", "Black Stiff", "Kick 55", "Low Launch"],
  grips: ["Cord", "Midsize", "Pistol", "Tack", "Wrap"], shoes: ["Spikeless", "Classic", "Boa", "Low Top", "All Weather"], shirt: ["Polo", "Quarter Zip", "Sunday Polo", "Blade Collar", "Vest"], bag: ["Stand Bag", "Carry Bag", "Staff Bag", "Sunday Bag", "Cart Bag"],
};
const COLORS = ["#c43c2c", "#2b5fb0", "#2f6b46", "#e0a02c", "#6a3f8f", "#23201f", "#d8d2c6", "#16808a", "#b8527a", "#7a5230"];
const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// yards, spread, wedge spread, putting spread. Longer costs control and control costs length.
const FX: Record<Exclude<Slot, "shirt" | "bag">, Record<Lean, [number, number, number, number]>> = {
  driver: { L: [8, 1.06, 1, 1], C: [-4, .92, 1, 1], E: [2, .97, 1, 1] }, irons: { L: [4, 1.05, 1, 1], C: [-2, .92, 1, 1], E: [1, .97, 1, 1] },
  wedges: { L: [3, 1, .97, 1], C: [-2, 1, .88, 1], E: [0, 1, .93, 1] }, putter: { L: [0, 1, 1, .95], C: [0, 1, 1, .91], E: [0, 1, 1, .93] },
  ball: { L: [4, 1.02, 1.05, 1.03], C: [-3, .98, .93, .97], E: [1, 1, .98, .98] }, shaft: { L: [4, 1.03, 1, 1], C: [-2, .95, 1, 1], E: [1, .98, 1, 1] },
  grips: { L: [1, .98, 1, 1], C: [0, .99, .98, .95], E: [0, .98, .98, .98] }, shoes: { L: [2, 1, 1, 1], C: [0, .97, 1, 1], E: [1, .985, 1, 1] },
};
const pct = (m: number): number => Math.round((1 - m) * 100);
export function item(id: string): Item | null {
  const [key, slot] = id.split("."), brand = BRANDS.find((b) => b.key === key); if (!brand || !brand.slots.includes(slot as Slot)) return null;
  const s = slot as Slot, h = hash(id), [yards, spread, wedge, putt] = s === "shirt" || s === "bag" ? [0, 1, 1, 1] : FX[s][brand.lean];
  const bits = s === "shirt" || s === "bag" ? ["Looks only"] : [yards ? `${yards > 0 ? "+" : "−"}${Math.abs(yards)} yd` : "", ...([["shots", spread], ["wedges", wedge], ["putts", putt]] as const).map(([n, m]) => pct(m) > 0 ? `${pct(m)}% straighter ${n}` : pct(m) < 0 ? `${-pct(m)}% wilder ${n}` : "")].filter(Boolean);
  return { id, brand, slot: s, name: `${brand.name} ${MODEL[s][h % MODEL[s].length]}`, yards, spread, wedge, putt, color: id === PRIZE ? "#101f35" : COLORS[(h >>> 5) % COLORS.length], note: id === PRIZE ? "For winners only" : bits.join(", ") };
}
export const ALL_GEAR: string[] = BRANDS.flatMap((b) => b.slots.map((s) => `${b.key}.${s}`));
/** Only for winners: a college title gets you a polo from LowScore Golf, the best shirt in the game. It never turns up in a box. */
export const PRIZE = "lowscore-golf.shirt";
/** One box for every event, and one more for every sponsor goal you hit. */
export const picks = (r: Road): number => r.results.length + r.results.filter((x) => x.goal).length;
/** You open one box out of three: different brands, different parts of the bag, nothing you already own. */
export function boxes(r: Road): string[] {
  if (r.picked >= picks(r)) return []; const rnd = mulberry((r.seed ^ Math.imul(r.picked + 1, 0x9e3779b1)) >>> 0), pool = ALL_GEAR.filter((x) => x !== PRIZE && !r.owned.includes(x)), out: string[] = [];
  for (let k = 0; k < 400 && out.length < 3 && pool.length; k++) { const x = pool[Math.floor(rnd() * pool.length)], [b, s] = x.split("."); if (!out.some((y) => y.startsWith(b + ".") || y.endsWith("." + s)) && (out.length || !["shirt", "bag"].includes(s))) out.push(x); }
  return out;
}
export function openBox(r: Road, id: string): Road { const it = item(id); if (!it || !boxes(r).includes(id)) return r; return { ...r, owned: [...r.owned, id], gear: { ...r.gear, [it.slot]: id }, picked: r.picked + 1 }; }
export function wear(r: Road, id: string): Road { const it = item(id); if (!it || !r.owned.includes(id)) return r; const gear = { ...r.gear }; if (gear[it.slot] === id) delete gear[it.slot]; else gear[it.slot] = id; return { ...r, gear }; }

// ---------- what it does on the course ----------
export const TUNE = { carry: [.75, .031], acc: [2.5, .12], short: [4.2, .31], putt: [1.75, .09] };
/** Your golfer: carry, spread off full shots, spread with wedges, spread on putts. Below 1 is better than a stock player. */
export function golfer(r: Pick<Road, "ranks" | "gear">): { clubs: Club[]; putt: number; driver: number } {
  const its = Object.values(r.gear).map((x) => item(x!)).filter((x): x is Item => !!x), of = (s: Slot) => its.find((x) => x.slot === s), [P, A, S, Q] = r.ranks;
  const all = its.filter((x) => ["ball", "shaft", "grips", "shoes"].includes(x.slot)), mul = (k: "spread" | "wedge" | "putt", xs: (Item | undefined)[]) => xs.reduce((m, x) => m * (x?.[k] ?? 1), 1), yd = all.reduce((t, x) => t + x.yards, 0);
  const clubs = DEFAULT_CLUBS.map((c): Club => {
    if (c.id === "P") return c; const w = WEDGES.includes(c.id), it = c.id === "D" ? of("driver") : w ? of("wedges") : of("irons"), size = c.carry / DEFAULT_CLUBS[0].carry;
    const carry = Math.round(c.carry * (TUNE.carry[0] + TUNE.carry[1] * P) + (it?.yards ?? 0) * (it?.slot === "driver" ? 1 : Math.max(.5, size)) + yd * size);
    return { ...c, carry, lr: 0, sb: 0, sp: w ? (TUNE.short[0] - TUNE.short[1] * S) * mul("wedge", [it, ...all]) : (TUNE.acc[0] - TUNE.acc[1] * A) * mul("spread", [it, ...all]) };
  });
  return { clubs, putt: (TUNE.putt[0] - TUNE.putt[1] * Q) * mul("putt", [of("putter"), ...all]), driver: clubs[0].carry };
}

// ---------- sponsor goals ----------
// What it is, a nine-hole target, then an 18-hole target for each year of college.
type Stat = "fairways" | "greens" | "putts" | "birdies" | "pars" | "doubles";
export const GOALS: Record<Stat, [number, [number, number, number, number]]> = { fairways: [4, [6, 7, 8, 9]], greens: [2, [4, 5, 6, 7]], putts: [18, [36, 35, 34, 33]], birdies: [1, [1, 1, 2, 2]], pars: [3, [6, 7, 8, 9]], doubles: [2, [4, 3, 2, 2]] };
const LOW: Stat[] = ["putts", "doubles"], SAY: Record<Stat, (n: number) => string> = { fairways: (n) => `Hit ${n} fairways`, greens: (n) => `Hit ${n} greens in regulation`, putts: (n) => `Take ${n} putts or fewer`, birdies: (n) => n === 1 ? "Make a birdie" : `Make ${n} birdies`, pars: (n) => `Make ${n} pars or better`, doubles: (n) => `Make no more than ${n} double bogeys` };
export const stat = (k: Stat, holes: HoleRec[], pars: number[]): number => holes.reduce((t, x, i) => { const d = (x.score ?? 0) - pars[i]; return t + (k === "putts" ? x.putts ?? 0 : Number(k === "fairways" ? x.fir === true : k === "greens" ? x.gir === true : k === "birdies" ? d < 0 : k === "pars" ? d <= 0 : d >= 2)); }, 0);
export interface Goal { stat: Stat; n: number; text: string; brand: Brand; met: (holes: HoleRec[], pars: number[]) => boolean; }
/** From college on, a sponsor wants one small thing from you at every event. */
export function goalOf(r: Road, ev: RoadEvent): Goal | null {
  if (!ev.year && !ev.stage) return null; const again = played(r, ev), h = hash(`${r.seed}:goal:${ev.id}${again || ""}`), k = (Object.keys(GOALS) as Stat[])[h % 6], n = ev.layout === "all" ? GOALS[k][1][(ev.year ?? 4) - 1] : GOALS[k][0], pool = BRANDS.filter((b) => b.key !== PRIZE.split(".")[0]);
  return { stat: k, n, text: SAY[k](n), brand: pool[(h >>> 6) % pool.length], met: (holes, pars) => LOW.includes(k) ? stat(k, holes, pars) <= n : stat(k, holes, pars) >= n };
}

// ---------- the other kids ----------
const FIRST = ["Mason", "Eli", "Owen", "Caleb", "Wyatt", "Lucas", "Henry", "Sawyer", "Nolan", "Colby", "Brady", "Tucker", "Emma", "Hannah", "Maddie", "Riley", "Quinn", "Avery", "Dylan", "Gavin", "Trevor", "Parker", "Jonah", "Silas", "Reed", "Cooper", "Grady", "Tessa", "Paige", "Logan", "Wes", "Theo"];
const LAST = ["Bouchard", "Whitlock", "Pelletier", "Sargent", "Hodgdon", "Cutter", "Thibault", "Lovering", "Stark", "Fifield", "Colburn", "Gagnon", "Perley", "Tilton", "Marsh", "Beaulieu", "Hadley", "Kimball", "Wentworth", "Ouellette", "Sanborn", "Dow", "Prescott", "Leavitt", "Morrill", "Rollins", "Tasker", "Emery", "Nutting", "Hale", "Cota", "Philbrick"];
const draw = (seed: number, a: number, b: number): number => mulberry((Math.imul(seed ^ 0x51ed270b, 31) + a * 104729 + b * 7919) >>> 0)();
const played = (r: Road, ev: RoadEvent): number => r.results.filter((x) => x.ev === ev.id).length;
/** The 40 people you meet after college. Number 0 is you and number 1 is your old college teammate, who turned pro too. */
function people(r: Road, stage: Stage): string[] {
  const me = COLLEGES.findIndex((c) => c.key === r.college), w = hash(`${r.seed}:c${me}:1`), mate = `${FIRST[w % FIRST.length]} ${LAST[(w >>> 8) % LAST.length]}`, out = ["You", mate];
  if (stage === "tour") for (const n of drawNames(hash(`${r.seed}:tour`), 38)) out.push(n);
  else for (let i = 2, k = 0; i < 40; k++) { const h = hash(`${r.seed}:${stage === "back" ? "am" : stage}:${k}`), n = `${FIRST[h % FIRST.length]} ${LAST[(h >>> 8) % LAST.length]}`; if (!out.includes(n)) { out.push(n); i++; } }
  return out;
}
export interface Row { name: string; you: boolean; school: number; toPar: number; place: number; tied: boolean; }
export interface Board { ev: RoadEvent; rows: Row[]; you: Row; thru: number; over: boolean; teams: { school: number; toPar: number; place: number }[]; mine: number; mate: Row; ord?: string; }
/** How far over par an average player in the field is, per hole. Set from simulated careers with the swing meter. */
export const KIDS = { hs1: .55, hs2: .42, hs3: .72, hs4: .58, hs5: .82,
  c1: .15, c2: .15, c3: .82, c4: .32, c5: .62, c6: .62, c7: .98, c8: .98, c9: .62, c10: .8, c11: .75, c12: .1, c13: .1, c14: .7,
  a1: .5, a2: .15, a3: .2, q1: .27, q2: .4, q3: .28, b1: .2, b2: .1, b3: .42, t1: .05, t2: .25, t3: .9, t4: .72, t5: .2, t6: .1, t7: -.2, t8: 0 } as Record<string, number>;
function kid(seed: number, i: number, hole: number, level: number, par: number): number {
  const form = (draw(seed, i, 71) + draw(seed, i, 72) + draw(seed, i, 73) - 1.5) * .42, m = level + form + (par === 5 ? -.08 : par === 3 ? -.05 : .05), z = Math.sqrt(-2 * Math.log(Math.max(1e-9, draw(seed, i, hole * 2 + 200)))) * Math.cos(2 * Math.PI * draw(seed, i, hole * 2 + 201));
  return Math.max(-1, Math.min(5, Math.round(m + z * .85)));
}
/** The eight teams at a college event: yours and the seven in your conference, or seven from all over at nationals. */
export function teamsAt(r: Road, ev: RoadEvent): number[] {
  if (!ev.year) return schools.map((_, i) => i); const me = COLLEGES.findIndex((c) => c.key === r.college), rnd = mulberry(hash(`${r.seed}:${ev.id === "c14" ? "nation" : "conference"}`)), rest = COLLEGES.map((_, i) => i).filter((i) => i !== me);
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } if (ev.id === "c14") rest.sort((a, b) => COLLEGES[b].stars - COLLEGES[a].stars); return [me, ...rest.slice(0, 7)];
}
export const teamName = (ev: RoadEvent, i: number): string => ev.year ? COLLEGES[i]?.nick ?? "" : schools[i]?.[0] ?? "";
/** Everybody through the holes you've finished. Drawn once from the career's own seed, so a reload never rerolls it. */
export function roadBoard(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Board {
  if (ev.stage) return proBoard(r, ev, holes, pars);
  const seed = hash(r.seed + ev.id), done = pars.map((_, k) => k).filter((k) => holes[k]?.score != null), solo = ev.field === 10, used = new Set<string>(), squads = teamsAt(r, ev), size = ev.year ? 5 : 3, mine = ev.year ? squads[0] : r.school;
  const row = (i: number): Row => { const school = solo ? r.school : squads[Math.floor(i / size)], who = hash(ev.year ? `${r.seed}:c${school}:${i % size}` : `${r.seed}:${solo ? r.school * 3 + i + 100 : i}`), level = (KIDS[ev.id] ?? .6) - (ev.year ? (COLLEGES[school].stars - 2) * .05 : 0); let n = `${FIRST[who % FIRST.length]} ${LAST[(who >>> 8) % LAST.length]}`; for (let k = 1; used.has(n); k++) n = `${FIRST[(who + k) % FIRST.length]} ${LAST[(who >>> 8) % LAST.length]}`; used.add(n);
    return { name: n, you: false, school, toPar: done.reduce((t, k) => t + kid(seed, i, k, level, pars[k]), 0), place: 0, tied: false }; };
  const me = solo || ev.year ? 0 : r.school * 3, rows = Array.from({ length: ev.field }, (_, i) => row(i)), mate = rows[me + 1]; rows[me] = { name: "You", you: true, school: mine, toPar: done.reduce((t, k) => t + (holes[k].score as number) - pars[k], 0), place: 0, tied: false };
  const teams = solo ? [] : squads.map((s) => ({ school: s, toPar: rows.filter((x) => x.school === s).map((x) => x.toPar).sort((a, b) => a - b).slice(0, size - 1).reduce((a, b) => a + b, 0), place: 0 }));
  for (const x of rows) { x.place = 1 + rows.filter((y) => y.toPar < x.toPar).length; x.tied = rows.some((y) => y !== x && y.toPar === x.toPar); }
  for (const t of teams) t.place = 1 + teams.filter((y) => y.toPar < t.toPar).length;
  rows.sort((a, b) => a.toPar - b.toPar || Number(b.you) - Number(a.you)); teams.sort((a, b) => a.toPar - b.toPar || Number(b.school === mine) - Number(a.school === mine));
  return { ev, rows, you: rows.find((x) => x.you)!, thru: done.length, over: done.length === pars.length, teams, mine, mate };
}
/** No teams any more: 40 players, each about as good every week, plus how they feel that day. */
function proBoard(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Board {
  const seed = hash(`${r.seed}${ev.id}:${played(r, ev)}`), done = pars.map((_, k) => k).filter((k) => holes[k]?.score != null), names = people(r, ev.stage!), life = hash(`${r.seed}:${ev.stage === "tour" ? "tour" : "am"}`), base = { place: 0, tied: false, school: -1 };
  const rows = names.map((name, i): Row & { i: number } => i ? { ...base, i, name, you: false, toPar: done.reduce((t, k) => t + kid(seed, i, k, (KIDS[ev.id] ?? .4) + (i === 1 ? -.08 : (draw(life, i, 9) - .5) * .36), pars[k]), 0) } : { ...base, i, name, you: true, toPar: done.reduce((t, k) => t + (holes[k].score as number) - pars[k], 0) }), mate = rows[1];
  for (const x of rows) { x.place = 1 + rows.filter((y) => y.toPar < x.toPar).length; x.tied = rows.some((y) => y !== x && y.toPar === x.toPar); }
  rows.sort((a, b) => a.toPar - b.toPar || Number(b.you) - Number(a.you));
  return { ev, rows, you: rows.find((x) => x.you)!, thru: done.length, over: done.length === pars.length, teams: [], mine: -1, mate, ord: rows.filter((x) => !x.you).map((x) => ORD[x.i - 1]).join("") };
}
export function finish(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[], date: string): Road {
  if (nextEvent(r)?.id !== ev.id) return r; const b = roadBoard(r, ev, holes, pars); if (b.thru !== pars.length) return r;
  const prize = !!ev.year && b.you.place === 1 && !r.owned.includes(PRIZE);
  const x: Result = { ev: ev.id, toPar: b.you.toPar, place: b.you.place, of: ev.field, team: b.teams.find((t) => t.school === b.mine)?.place ?? 0, pts: b.you.place <= TOP ? 2 : 1, date }; if (goalOf(r, ev)?.met(holes, pars)) x.goal = 1; if (ev.stage === "tour") x.ord = b.ord; x.gap = b.mate.toPar - b.you.toPar;
  return { ...r, results: [...r.results, x], ...(prize ? { owned: [...r.owned, PRIZE], gear: { ...r.gear, shirt: PRIZE } } : {}) };
}

/** The same board in the shape the PGA Tour strip and table already draw. */
export function asTour(b: Board): TourBoard { const rows = b.rows.map((x) => ({ name: x.name, short: x.you ? "You" : x.name.split(" ").pop()!, you: x.you, toPar: x.toPar, place: x.place, tied: x.tied })); return { event: b.ev.name, rows, you: rows.find((x) => x.you)!, thru: b.thru, over: b.over }; }

// ---------- recruiting ----------
/** 0 to 1: how you finished against each field. The championship counts double. */
export function buzz(r: Road): number { let w = 0, t = 0; for (const x of r.results.slice(0, HIGH_SCHOOL.length)) { const k = x.ev === "hs5" ? 2 : x.ev === "hs1" ? .5 : 1; w += k; t += k * (x.of - x.place) / (x.of - 1); } return w ? t / w : 0; }
export function offers(r: Road): College[] {
  if (r.results.length < HIGH_SCHOOL.length || r.college) return []; const q = buzz(r), want = q >= .8 ? [3, 3, 2] : q >= .6 ? [3, 2, 2] : q >= .4 ? [2, 2, 1] : q >= .2 ? [2, 1, 1] : [1, 1], rnd = mulberry((r.seed ^ 0x7f4a7c15) >>> 0), out: College[] = [];
  want.forEach((s, k) => { const pool = COLLEGES.filter((c) => c.stars === s && !out.includes(c)), mine = pool.filter((c) => c.state === (k % 2 === 0)); out.push((mine.length ? mine : pool)[Math.floor(rnd() * (mine.length || pool.length))]); });
  return out;
}
export const sign = (r: Road, key: string): Road => offers(r).some((c) => c.key === key) ? { ...r, college: key } : r;

// ---------- starting and saving ----------
export const newRoad = (name: string, school: number, seed = Math.floor(Math.random() * 2 ** 31)): Road => ({ v: 1, name: name.trim().slice(0, 20) || "Rookie", school, seed, ranks: [0, 0, 0, 0], results: [], gear: {}, owned: [], picked: 0, college: "" });
const int = (n: unknown, lo: number, hi: number): n is number => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi;
/** Never trust stored or pasted data. Gear or a college that no longer exists is dropped, and the rest of the career is kept. */
export function cleanRoad(x: unknown): Road | undefined {
  const r = x as Road; if (!r || r.v !== 1 || typeof r.name !== "string" || !int(r.school, 0, schools.length - 1) || !int(r.seed, 0, 2 ** 32) || !Array.isArray(r.ranks) || r.ranks.length !== 4 || !r.ranks.every((n) => int(n, 0, STEPS)) || !Array.isArray(r.results) || r.results.length > 200) return undefined;
  const results: Result[] = []; for (const [i, e] of r.results.entries()) { const want = byId(spotOf(results).next); if (!e || e.ev !== want.id || (i >= HIGH_SCHOOL.length && !college(r.college)) || (want.stage === "tour" && (typeof e.ord !== "string" || e.ord.length !== 39 || new Set(e.ord).size !== 39 || !/^[0-9A-Za-c]+$/.test(e.ord))) || !int(e.toPar, -40, 200) || !int(e.place, 1, 200) || !int(e.of, 1, 200) || !int(e.team, 0, 50) || !int(e.pts, 0, 5)) break; results.push({ ev: e.ev, toPar: e.toPar, place: e.place, of: e.of, team: e.team, pts: e.pts, date: String(e.date ?? "").slice(0, 10), ...(e.goal === 1 && (want.year || want.stage) ? { goal: 1 as const } : {}), ...(want.stage === "tour" ? { ord: e.ord } : {}), ...(Number.isInteger(e.gap) && Math.abs(e.gap as number) < 200 ? { gap: e.gap } : {}) }); }
  const owned = Array.isArray(r.owned) ? [...new Set(r.owned.filter((s) => typeof s === "string" && item(s)))] : [], gear: Road["gear"] = {}; for (const [s, id] of Object.entries(r.gear ?? {})) if (typeof id === "string" && owned.includes(id) && id.endsWith("." + s)) gear[s as Slot] = id;
  const out: Road = { v: 1, name: r.name.slice(0, 20), school: r.school, seed: r.seed, ranks: [...r.ranks] as Road["ranks"], results, gear, owned, picked: 0, college: results.length >= HIGH_SCHOOL.length && college(r.college) ? r.college : "" };
  out.picked = int(r.picked, 0, picks(out)) ? r.picked : picks(out);
  while (toSpend(out) < 0) { const k = out.ranks.indexOf(Math.max(...out.ranks)); out.ranks[k]--; } return out;
}
/** Two copies of the same career (this phone and online): the one that has gone further wins. */
export const further = (a: Road | undefined, b: Road | undefined): Road | undefined => !a || !b ? a ?? b : b.results.length > a.results.length || (b.results.length === a.results.length && spent(b) + b.picked + (b.college ? 1 : 0) > spent(a) + a.picked + (a.college ? 1 : 0)) ? b : a;
