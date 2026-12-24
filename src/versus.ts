import { mulberry, type HoleRec } from "./engine/engine";
import { PROS } from "./tour";

// Nine-hole head-to-head games on the regular course with your own bag: match play against a tour pro,
// the career rival, and the Twin State Cup. Opponent scores are a fixed draw per seed and hole, so a
// reload or replaying a hole order can never reroll them.
export interface Foe { name: string; line: string; eagle: number; birdie: number; par: number; bogey: number; }
const foe = (name: string, line: string, birdie: number, par: number, bogey: number, eagle = 0): Foe => ({ name, line, eagle, birdie, par, bogey });
const PRO_FOES: Foe[] = [
  foe(PROS[0].name, "Goes at every flag. Lots of birdies, some big numbers.", .38, .38, .17, .1),
  foe(PROS[1].name, "Streaky. Hard to catch when the putts drop.", .36, .48, .13, .06),
  foe(PROS[2].name, "Never gives a hole away.", .36, .56, .06, .06),
  foe(PROS[3].name, "Fairway, green, repeat.", .34, .61, .04, .05),
];
export const RIVAL = "Wes Calloway";
/** Five chapters. Each win unlocks the next, and Wes comes back better. */
export const RIVAL_CHAPTERS: (Foe & { title: string; xp: number })[] = [
  { title: "The Bet", xp: 100, ...foe(RIVAL, "Wes says you got lucky on the league scoresheet. Nine holes to settle it.", .08, .52, .30) },
  { title: "The Rematch", xp: 150, ...foe(RIVAL, "He bought a new driver and has told everyone about it.", .16, .54, .24) },
  { title: "Lesson Money", xp: 200, ...foe(RIVAL, "Six lessons later, Wes has stopped three-putting.", .23, .56, .18) },
  { title: "The Whole Clubhouse", xp: 300, ...foe(RIVAL, "People are watching from the deck for this one.", .30, .56, .12, .02) },
  { title: "Settled on the Ninth", xp: 500, ...foe(RIVAL, "One last match. Loser buys lunch for the season.", .37, .54, .06, .06) },
];
export const rivalKey = (i: number): string => "rival_" + i;
export const rivalNext = (done: string[]): number => { const i = RIVAL_CHAPTERS.findIndex((_, k) => !done.includes(rivalKey(k))); return i < 0 ? RIVAL_CHAPTERS.length - 1 : i; };

export type Versus = { kind: "match" | "rival"; i: number; foe: Foe; title: string } | { kind: "cup"; i: 0; foe: Foe; title: string };
const CUP_FOE = foe("Vermont", "", .22, .56, .18, .02);
const CUP_MATE = foe("Partner", "", .18, .56, .20, .02);
export function versus(id = ""): Versus | null {
  const m = /^(match|rival|cup)-([0-4])-/.exec(id); if (!m) return null; const i = +m[2];
  if (m[1] === "cup") return { kind: "cup", i: 0, foe: CUP_FOE, title: "Twin State Cup" };
  if (m[1] === "rival") return { kind: "rival", i, foe: RIVAL_CHAPTERS[i], title: "Rival: " + RIVAL_CHAPTERS[i].title };
  return PRO_FOES[i] ? { kind: "match", i, foe: PRO_FOES[i], title: "Match play vs " + PRO_FOES[i].name } : null;
}
export const proFoe = (i: number): Foe => PRO_FOES[i];

export function foeScore(f: Foe, seed: number, hole: number, par: number, player = 0): number {
  const r = mulberry((Math.imul(seed ^ 0x5bd1, 31) + hole * 7919 + player * 104729) >>> 0)();
  const eagle = par === 5 ? f.eagle * 2 : par === 4 ? f.eagle / 3 : 0;
  if (r < eagle) return par - 2;
  if (r < eagle + f.birdie) return par - 1;
  if (r < eagle + f.birdie + f.par) return par;
  return r < eagle + f.birdie + f.par + f.bogey ? par + 1 : par + 2;
}

export interface MatchState { up: number; played: number; left: number; over: boolean; text: string; rows: { n: number; you: number; foe: number; res: -1 | 0 | 1 }[]; }
/** Match over a slice of holes. `up` is from your side. Once it's decided the result stands. */
export function match(scores: (number | null)[], foes: number[], names: number[]): MatchState {
  const total = scores.length; let up = 0, played = 0, final: { up: number; left: number } | null = null; const rows: MatchState["rows"] = [];
  scores.forEach((s, i) => {
    if (s === null) return; played++;
    const res = s < foes[i] ? 1 : s > foes[i] ? -1 : 0; rows.push({ n: names[i], you: s, foe: foes[i], res });
    if (final) return; up += res;
    if (Math.abs(up) > total - played) final = { up, left: total - played };
  });
  const f = final as { up: number; left: number } | null; const u = f ? f.up : up, left = f ? f.left : total - played; const over = !!f || played === total;
  const text = over ? (u === 0 ? "Match halved" : `${u > 0 ? "You won" : "You lost"} ${left > 0 ? `${Math.abs(u)}&${left}` : `${Math.abs(u)} ${u > 0 ? "up" : "down"}`}`)
    : u === 0 ? "All square" : `${Math.abs(u)} ${u > 0 ? "up" : "down"}`;
  return { up: u, played, left, over, text, rows };
}

export interface VersusState { line: string; done: boolean; won: boolean; halved: boolean; matches: { name: string; m: MatchState; pts: number }[]; cup?: { us: number; them: number }; }
export function versusState(v: Versus, seed: number, holes: HoleRec[], layout: { n: number; par: number }[]): VersusState {
  const sc = holes.slice(0, layout.length).map((h) => h.score); const ns = layout.map((l) => l.n);
  if (v.kind !== "cup") {
    const m = match(sc, layout.map((l, i) => foeScore(v.foe, seed, i, l.par)), ns);
    return { line: `${m.text}${m.over ? "" : ` · ${m.left} to play`}`, done: m.over, won: m.over && m.up > 0, halved: m.over && m.up === 0, matches: [{ name: v.foe.name, m, pts: 1 }] };
  }
  // Four-ball (you and a simulated partner, best ball) on 1-4, then singles on 5-9. Your two matches are worth
  // 2 points each; six teammates' matches, 1 point each, finish as you play.
  const four = match(sc.slice(0, 4).map((s, i) => s === null ? null : Math.min(s, foeScore(CUP_MATE, seed, i, layout[i].par, 3))),
    layout.slice(0, 4).map((l, i) => Math.min(foeScore(CUP_FOE, seed, i, l.par, 1), foeScore(CUP_FOE, seed, i, l.par, 2))), ns.slice(0, 4));
  const single = match(sc.slice(4), layout.slice(4).map((l, i) => foeScore(CUP_FOE, seed, i + 4, l.par, 1)), ns.slice(4));
  let us = 0, them = 0; const give = (m: MatchState, p: number) => { if (!m.over) return; if (m.up > 0) us += p; else if (m.up < 0) them += p; else { us += p / 2; them += p / 2; } };
  give(four, 2); give(single, 2);
  const played = sc.filter((s) => s !== null).length;
  for (let k = 0; k < 6; k++) if (played >= k + 3) { const r = mulberry((seed + k * 6151 + 97) >>> 0)(); if (r < .42) us++; else if (r < .84) them++; else { us += .5; them += .5; } }
  const done = played === layout.length;
  return { line: `NH ${us} – VT ${them} · ${done ? (us > them ? "New Hampshire wins the Cup" : us < them ? "Vermont keeps the Cup" : "Cup shared") : single.played ? `Singles: ${single.text}` : `Four-ball: ${four.text}`}`,
    done, won: done && us > them, halved: done && us === them, cup: { us, them },
    matches: [{ name: "Four-ball, holes 1–4", m: four, pts: 2 }, { name: "Singles, holes 5–9", m: single, pts: 2 }] };
}
