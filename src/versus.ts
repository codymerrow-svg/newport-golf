import { mulberry, type HoleRec } from "./engine/engine";
import { PROS } from "./tour";
import { awayRound } from "./away";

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

export type VersusKind = "match" | "rival" | "cup" | "skins" | "nassau" | "points";
export interface Versus { kind: VersusKind; i: number; foe: Foe; title: string; holes: 9 | 18; }
const NOBODY = foe("", "", 0, 1, 0);
/** Skins opponents: two pros and Wes on a good day. */
export const SKINS_FOES: Foe[] = [PRO_FOES[0], PRO_FOES[3], RIVAL_CHAPTERS[3]];
const first = (name: string) => name.split(" ")[0];
export const pointsFor = (score: number, par: number): number => Math.max(0, 2 + par - score);
const CUP_FOE = foe("Vermont", "", .22, .56, .18, .02);
const CUP_MATE = foe("Partner", "", .18, .56, .20, .02);
export function versus(id = ""): Versus | null {
  const aw = awayRound(id); if (aw) {
    const n = aw.order.length as 9 | 18, at = ` · ${aw.course.name}`; if (aw.game === "stroke" || aw.game === "major" || aw.game === "road" || aw.game === "celeb") return null;
    return aw.game === "match" || aw.game === "nassau" ? { kind: aw.game, i: aw.foe, foe: PRO_FOES[aw.foe], title: `${aw.game === "match" ? "Match play" : "Nassau"} vs ${PRO_FOES[aw.foe].name}${at}`, holes: n }
      : { kind: aw.game, i: n === 18 ? 1 : 0, foe: NOBODY, title: (aw.game === "skins" ? "Skins" : "Stableford") + at, holes: n };
  }
  const m = /^(match|rival|cup|skins|nassau|points)-([0-4])-/.exec(id); if (!m) return null; const i = +m[2];
  if (m[1] === "cup") return { kind: "cup", i: 0, foe: CUP_FOE, title: "Twin State Cup", holes: 9 };
  if (m[1] === "skins" || m[1] === "points") return i > 1 ? null : { kind: m[1], i, foe: NOBODY, title: `${m[1] === "skins" ? "Skins" : "Stableford"}, ${i ? 18 : 9} holes`, holes: i ? 18 : 9 };
  if (m[1] === "nassau") return PRO_FOES[i] ? { kind: "nassau", i, foe: PRO_FOES[i], title: "Nassau vs " + PRO_FOES[i].name, holes: 18 } : null;
  if (m[1] === "rival") return { kind: "rival", i, foe: RIVAL_CHAPTERS[i], title: "Rival: " + RIVAL_CHAPTERS[i].title, holes: 9 };
  return PRO_FOES[i] ? { kind: "match", i, foe: PRO_FOES[i], title: "Match play vs " + PRO_FOES[i].name, holes: 9 } : null;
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

export interface VersusState { line: string; done: boolean; won: boolean; halved: boolean; matches: { name: string; m: MatchState; pts: number }[]; cup?: { us: number; them: number }; table?: { head: string[]; rows: { cells: (string | number)[]; hot: boolean }[]; foot: string }; note: (string | null)[]; }
export function versusState(v: Versus, seed: number, holes: HoleRec[], layout: { n: number; par: number }[]): VersusState {
  const sc = holes.slice(0, layout.length).map((h) => h.score); const ns = layout.map((l) => l.n);
  const note: (string | null)[] = layout.map(() => null), played0 = sc.filter((s) => s !== null).length, all = played0 === layout.length;
  if (v.kind === "points") {
    // Bogey 1, par 2, birdie 3, eagle 4. Two points a hole is level par.
    let pts = 0; const rows = layout.flatMap((l, i) => { const s = sc[i]; if (s === null) return []; const p = pointsFor(s, l.par); pts += p; note[i] = `${p} point${p === 1 ? "" : "s"}.`; return [{ cells: [l.n, l.par, s, p], hot: p >= 3 }]; });
    const goal = 2 * layout.length, gap = pts - 2 * played0, line = all ? `${pts} points, ${pts > goal ? "you beat" : pts === goal ? "right on" : "short of"} ${goal}` : `${pts} point${pts === 1 ? "" : "s"}${played0 ? ` · ${gap === 0 ? "on pace" : `${Math.abs(gap)} ${gap > 0 ? "ahead" : "behind"}`}` : ` · ${goal} to beat`}`;
    return { line, done: all, won: all && pts > goal, halved: all && pts === goal, matches: [], note, table: { head: ["Hole", "Par", "Score", "Points"], rows, foot: `Bogey 1, par 2, birdie 3, eagle 4. Doubles or worse score nothing. Beat ${goal} to win.` } };
  }
  if (v.kind === "skins") {
    // Low score alone wins the hole's skin. A tie carries it to the next hole. Settled in hole order.
    const won = [0, 0, 0, 0]; let pot = 1; const rows: { cells: (string | number)[]; hot: boolean }[] = [];
    for (let i = 0; i < layout.length; i++) {
      const s = sc[i]; if (s === null) break;
      const xs = [s, ...SKINS_FOES.map((f, k) => foeScore(f, seed, i, layout[i].par, k))], low = Math.min(...xs), w = xs.filter((x) => x === low).length === 1 ? xs.indexOf(low) : -1;
      const theirs = SKINS_FOES.map((f, k) => `${first(f.name)} ${xs[k + 1]}`).join(", ");
      if (w >= 0) won[w] += pot; const n = `${pot} skin${pot > 1 ? "s" : ""}`, end = i === layout.length - 1;
      note[i] = `${theirs}. ${w === 0 ? `You win ${n}!` : w > 0 ? `${first(SKINS_FOES[w - 1].name)} takes ${n}.` : end ? `Tied, so ${n} go${pot > 1 ? "" : "es"} unclaimed.` : "Tied, so it carries over."}`;
      rows.push({ cells: [layout[i].n, ...xs, w < 0 ? "–" : `${w ? first(SKINS_FOES[w - 1].name) : "You"} ${pot}`], hot: w === 0 }); pot = w >= 0 ? 1 : pot + 1;
    }
    const best = Math.max(...won.slice(1)), who = first(SKINS_FOES[won.slice(1).indexOf(best)].name), line = all ? (won[0] > best ? `You won ${won[0]}–${best}` : won[0] === best ? `Tied for most at ${best}` : `${who} won ${best}, you had ${won[0]}`) : `You ${won[0]}${best ? ` · ${who} ${best}` : ""} · this hole: ${pot}`;
    return { line, done: all, won: all && won[0] > best, halved: all && won[0] === best, matches: [], note, table: { head: ["Hole", "You", ...SKINS_FOES.map((f) => first(f.name)), "Skins"], rows, foot: "Low score alone wins the skin. Ties carry over to the next hole. Most skins wins." } };
  }
  if (v.kind === "nassau") {
    const theirs = layout.map((l, i) => foeScore(v.foe, seed, i, l.par)), part = (a: number, b: number) => match(sc.slice(a, b), theirs.slice(a, b), ns.slice(a, b));
    const f = part(0, 9), b = part(9, 18), t = part(0, 18), ms = [f, b, t]; let you = 0, foePts = 0;
    ms.forEach((m) => { if (!m.over) return; if (m.up > 0) you++; else if (m.up < 0) foePts++; else { you += .5; foePts += .5; } });
    const say = (m: MatchState) => m.over ? (m.up > 0 ? "won" : m.up < 0 ? "lost" : "tied") : m.up === 0 ? "even" : `${Math.abs(m.up)} ${m.up > 0 ? "up" : "down"}`;
    layout.forEach((l, i) => { if (sc[i] !== null) note[i] = `${v.foe.name} made ${theirs[i]}.`; });
    return { line: all ? (you > foePts ? `You won ${you}–${foePts}` : you < foePts ? `You lost ${foePts}–${you}` : `Tied ${you}–${foePts}`) : `Front ${say(f)}${b.played ? ` · Back ${say(b)}` : ""} · Total ${say(t)}`, done: all, won: all && you > foePts, halved: all && you === foePts, note,
      matches: [{ name: "Front nine", m: f, pts: 1 }, { name: "Back nine", m: b, pts: 1 }, { name: "All 18", m: t, pts: 1 }] };
  }
  if (v.kind !== "cup") {
    layout.forEach((l, i) => { if (sc[i] !== null) note[i] = `${v.foe.name} made ${foeScore(v.foe, seed, i, l.par)}.`; });
    const m = match(sc, layout.map((l, i) => foeScore(v.foe, seed, i, l.par)), ns);
    return { line: `${m.text}${m.over ? "" : ` · ${m.left} to play`}`, done: m.over, won: m.over && m.up > 0, halved: m.over && m.up === 0, note, matches: [{ name: v.foe.name, m, pts: 1 }] };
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
    done, won: done && us > them, halved: done && us === them, note, cup: { us, them },
    matches: [{ name: "Four-ball, holes 1–4", m: four, pts: 2 }, { name: "Singles, holes 5–9", m: single, pts: 2 }] };
}
