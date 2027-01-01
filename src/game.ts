// Game rules for one player, as pure functions over the engine (no React, no DOM).
// Shot bookkeeping mirrors v9's finishShot: penalties, pick-up at 10, gimmes, FIR/GIR, strokes gained, XP.
import {
  Geo, Club, BallState, HoleRec, ShotResult, Wind, Pt, Lie, SGTotals, Golfer, SwingMods,
  getGeos, teeSpot, fairwayDrop, lieAt, defaultAim, holdWind, pickClub, playsLikeInfo, simulate, puttSetup, puttAimPoint, attrMods,
  puttDm, fullDm, puttCap, PUTT_GIMME, scoreName, fmtDist, newBall, shotSG, sgExpected, dist,
  holeXp, addXp, msXp, dailyPin, LIE_LABEL,
} from "./engine/engine";

// XP is cosmetic only: every golfer plays with neutral skills, so the shared leaderboard stays fair.
const NEUTRAL_ATTRS = { pow: 70, acc: 70, sg: 70, putt: 70 };

export type Diff = "Beginner" | "Amateur" | "Pro" | "Tour";
export const DIFFS: Diff[] = ["Beginner", "Amateur", "Pro", "Tour"];

export interface Setup { clubIdx: number; power: number; aim: Pt; puttFt: number; manualClub: boolean; }
export interface HoleCtx { g: Geo; holeIdx: number; tee: Pt; cup: Pt; par: number; }

export function holeCtx(holeIdx: number, teeIdx: number, pinIdx?: number): HoleCtx {
  const g = getGeos()[holeIdx];
  const pi = pinIdx ?? dailyPin(g.hole);
  return { g, holeIdx, tee: teeSpot(g, teeIdx), cup: [g.hole.pins[pi][1], g.hole.pins[pi][2]], par: g.hole.par };
}
export function lieForShot(b: BallState): Lie { return b.strokes === 0 && b.lie === "tee" ? "tee" : b.lie; }
export function isPutter(clubs: Club[], idx: number): boolean { return clubs[idx]?.id === "P"; }

/** Club, power and aim for the next shot (v9: defaultAim + pickClub on plays-like yardage; putts get a read). */
export function autoSetup(h: HoleCtx, b: BallState, clubs: Club[], wind: Wind, diff: Diff, scramble = false): Setup {
  const lie = lieForShot(b);
  const aim = defaultAim(h.g, b.pos, lie, clubs, h.cup);
  const pk = pickClub(clubs, playsLikeInfo(h.g, b.pos, aim, wind).pl, lie);
  if (clubs[pk.idx].id === "P") { const read = puttSetup(h.g, b.pos, h.cup, diff, wind.greenFrictionMult ?? 1), ps = scramble ? handOver(b.pos, scramblePutt(b.pos, read), h.cup, diff) : read; return { clubIdx: pk.idx, power: 100, aim: ps.aim, puttFt: Math.max(1, Math.round(ps.ft)), manualClub: false }; }
  return { clubIdx: pk.idx, power: pk.power, aim: ownPace(diff) ? aim : holdWind(h.g, b.pos, aim, lie, clubs[pk.idx], pk.power, wind), puttFt: 15, manualClub: false }; // on Pro and Tour the side wind is yours to read
}

/** On Pro and Tour nobody works out the hill for you: the power starts at the plain distance to the hole. */
export const ownPace = (diff: string): boolean => diff === "Pro" || diff === "Tour";
function handOver(pos: Pt, ps: { aim: Pt; ft: number }, cup: Pt, diff: Diff): { aim: Pt; ft: number } {
  if (!ownPace(diff)) return ps; const ft = Math.max(1, Math.round(dist(pos, cup) * 3)); return { aim: puttAimPoint(pos, ps.aim, ft, cup), ft };
}

/** Putts start a little off the read: the line and pace are nudged at random so the player always has to adjust. */
export function scramblePutt(pos: Pt, ps: { aim: Pt; ft: number }, r: () => number = Math.random): { aim: Pt; ft: number } {
  const D = dist(pos, ps.aim); if (D < 0.05) return ps;
  const d: Pt = [(ps.aim[0] - pos[0]) / D, (ps.aim[1] - pos[1]) / D], perp: Pt = [d[1], -d[0]];
  // Keep 3–6 ft reads off-line, but blend back to the original floor by 9 ft.
  const floor = 0.2 + 0.3 * Math.max(0, Math.min(1, D - 2));
  const side = r() < 0.5 ? -1 : 1, lat = side * Math.max(floor, Math.min(2, D * 0.12)) * (0.6 + 0.8 * r()); // yds sideways at the aim point
  const pace = r() < 0.5 ? 0.72 + 0.14 * r() : 1.14 + 0.16 * r();
  return { aim: [ps.aim[0] + perp[0] * lat, ps.aim[1] + perp[1] * lat], ft: ps.ft * pace };
}

/** Re-aim. Keeps a club the player chose by hand (v9 overrode it on every drag). */
export function reAim(h: HoleCtx, b: BallState, clubs: Club[], wind: Wind, s: Setup, aim: Pt): Setup {
  if (s.manualClub) return { ...s, aim };
  const pk = pickClub(clubs, playsLikeInfo(h.g, b.pos, aim, wind).pl, lieForShot(b));
  const puttFt = clubs[pk.idx].id === "P" ? Math.min(120, Math.round(dist(b.pos, aim) * 3)) : s.puttFt;
  return { ...s, aim, clubIdx: pk.idx, power: pk.power, puttFt };
}

/** Where a putt is actually struck toward: the aim direction, at the chosen pace in feet. */
export function puttTarget(b: BallState, s: Setup, cup: Pt): Pt { return puttAimPoint(b.pos, s.aim, s.puttFt, cup); }

export interface ShotInput { h: HoleCtx; ball: BallState; clubs: Club[]; s: Setup; shape: string; boost: boolean; wind: Wind; diff: Diff; gimme: boolean; golfer: Golfer; awardHoleXp?: boolean; meter?: { power: number; mods: SwingMods; note: string }; /** Road to the Tour: how steady this golfer putts. 1 is a stock player. */ puttSkill?: number; }
export interface ShotOutcome { r: ShotResult; ball: BallState; holed: boolean; gimmed: boolean; note: string; chip: string; holeRec: HoleRec | null; golfer: Golfer; xp: number; }

export function takeShot(x: ShotInput): ShotOutcome {
  const { h, ball: b, clubs, s, wind, diff } = x;
  const club = clubs[s.clubIdx]; const putt = club.id === "P"; const lie = lieForShot(b);
  const am = attrMods(NEUTRAL_ATTRS, club, dist(b.pos, s.aim), lie);
  const boostOn = x.boost && !putt;
  const mods: SwingMods = {
    pm: am.pm * (boostOn ? 1.1 : 1), ang: 0,
    dm: am.dm * (putt ? puttDm(diff) * (x.puttSkill ?? 1) : fullDm(diff)) * (boostOn ? 1.6 : 1),
    cap: putt ? [puttCap(diff)[0] / Math.max(.5, x.puttSkill ?? 1), puttCap(diff)[1]] : undefined,
  };
  const mt = x.meter;
  if (mt) { mods.pm *= mt.mods.pm; mods.ang = mt.mods.ang; mods.dm *= mt.mods.dm; }
  const aimEff = putt ? puttTarget(b, s, h.cup) : s.aim;
  const r = simulate(h.g, b.pos, lie, club, putt ? 100 : mt ? mt.power : s.power, aimEff, wind, h.cup, putt ? "Straight" : x.shape, mods);
  const out = finishShot(x, r);
  if (mt) out.chip += " · " + mt.note;
  return out;
}

export function finishShot(x: ShotInput, r: ShotResult): ShotOutcome {
  const { h, ball: b, diff } = x; const par = h.par;
  let strokes = b.strokes + 1 + r.penalty; let putts = b.putts + (r.putt && b.lie === "green" ? 1 : 0); const strokes0 = strokes;
  let holed = r.holed; let note = r.note; let gimmed = false;
  if (holed && strokes <= 10) note = (strokes === 1 ? "HOLE IN ONE! " : "") + scoreName(strokes - par) + "! Holed in " + strokes + ".";
  else if (strokes >= 10) { holed = true; strokes = 10; note = "Picked up at 10 strokes."; } // a penalty or drop never pushes the card past 10
  if (!holed && x.gimme && diff !== "Tour" && r.penalty === 0 && r.lie === "green" && dist(r.final, h.cup) < PUTT_GIMME) {
    gimmed = true; holed = true; strokes += 1; putts += 1; note = "Gimme! Inside 3 ft: " + scoreName(strokes - par) + ", " + strokes + ".";
  }
  let golfer = x.golfer; let xp = 0;
  if (holed && x.awardHoleXp !== false) {
    xp = holeXp(strokes, par, diff); golfer = addXp(golfer, xp); const dd = strokes - par;
    if ((r.holed || gimmed) && dd === -1) golfer = addXp(golfer, msXp("birdie"), "birdie");
    if ((r.holed || gimmed) && dd <= -2) golfer = addXp(golfer, msXp("eagle"), "eagle");
    if ((r.holed || gimmed) && dd <= 0 && diff === "Tour") golfer = addXp(golfer, msXp("tourpar"), "tourpar");
  }
  const fir = b.strokes === 0 && par >= 4 ? (r.lie === "fairway" && r.penalty === 0) : b.fir;
  const gir = b.gir || ((r.lie === "green" || r.holed) && strokes0 <= par - 2);
  const mv = shotSG(b.strokes === 0 ? "tee" : b.lie, dist(r.from, h.cup), r.lie, dist(r.final, h.cup), r.holed, r.penalty, par, b.strokes + 1);
  const sg: SGTotals = { ...b.sg };
  if (mv.cat === "OTT") sg.ott += mv.val; else if (mv.cat === "APP") sg.app += mv.val; else if (mv.cat === "ARG") sg.arg += mv.val; else sg.putt += mv.val;
  if (gimmed) sg.putt += sgExpected("green", dist(r.final, h.cup)) - 1;
  sg.total = sg.ott + sg.app + sg.arg + sg.putt;
  const club = x.clubs[x.s.clubIdx];
  const chip = r.putt ? `${fmtDist(r.total, true)} putt` : `${club.short} ${Math.round(r.carry)} carry · ${Math.round(r.total)} total`;
  const ball: BallState = {
    pos: r.final, lie: r.lie, strokes, putts, holed, fir, gir, sg,
    log: [{ text: `Shot ${b.strokes + 1}: ${chip}. ${r.note || LIE_LABEL[r.lie]}` }].concat(b.log).slice(0, 8),
    trails: b.trails.concat([r.impact ? [r.from, r.land, r.end, r.bulge, r.impact] : [r.from, r.land, r.end, r.bulge]]),
  };
  const holeRec: HoleRec | null = holed ? { score: strokes, putts, fir, gir, sg } : null;
  if (holed && x.awardHoleXp !== false) note += " +" + xp + " XP.";
  return { r, ball, holed, gimmed, note: note || LIE_LABEL[r.lie], chip, holeRec, golfer, xp };
}

/** Take a drop in the fairway (or fringe) no nearer the hole, for a one-stroke penalty. */
export const DROP_LIES: Lie[] = ["rough", "tall", "trees", "sand"];
export function dropBall(h: HoleCtx, b: BallState): BallState | null {
  if (b.holed || !DROP_LIES.includes(b.lie)) return null;
  const p = fairwayDrop(h.g, b.pos, h.cup); if (!p) return null;
  const lie = lieAt(h.g, p);
  return { ...b, pos: p, lie, strokes: b.strokes + 1, log: [{ text: `Penalty drop (+1 stroke): ${LIE_LABEL[b.lie]} to ${LIE_LABEL[lie]}, no nearer the hole.` }].concat(b.log).slice(0, 8) };
}
export function freshBall(h: HoleCtx): BallState { return newBall(h.tee); }
export function scoreToPar(holes: HoleRec[]): number {
  const geos = getGeos(); let t = 0; holes.forEach((x, i) => { if (x.score !== null) t += x.score - geos[i].hole.par; }); return t;
}
export function fmtToPar(n: number): string { return n === 0 ? "E" : n > 0 ? "+" + n : String(n); }
