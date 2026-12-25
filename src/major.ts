// The Rosinwood Invitational: a made-up spring major. Four rounds on one away course against 43 simulated players, with a
// cut after two. Every simulated score is a fixed draw per tournament, player, round and hole, so a reload never rerolls it.
// Finished rounds live on this phone; nothing here reaches Newport's rounds, handicap, career or leaderboard.
import { awayGeos, mulberry, type HoleRec } from "./engine/engine";
import { PROS } from "./tour";

export const MAJOR = { course: "rosinwood", name: "Rosinwood Invitational", prize: "Golden Pinecone", rounds: 4, keep: 22 };
const NAMES = ["Wes Calloway", "Beau Tillery", "Anders Lindqvist", "Cormac Doyle", "Mateo Rivas", "Hank Purcell", "Kenji Arakawa", "Pieter van Rooyen", "Dale Whitcomb", "Julian Frost", "Sung-min Baek", "Theo Marchetti", "Colt Brannigan", "Oskar Nyberg", "Reggie Fontaine", "Nate Holloway", "Diego Santamaria", "Ewan Kincaid", "Marcus Bellamy", "Will Tarrant", "Hugo Delacroix", "Jarrett Pike", "Emeka Okoro", "Sam Yarborough", "Lachlan Reeve", "Tomasz Zielinski", "Cal Overstreet", "Rafa Ibarra", "Graham Pell", "Trey Maddox", "Niko Virtanen", "Austin Crowder", "Felix Brandt", "Shane Gallagher", "Arjun Mehra", "Boone Lockhart", "Simon Ashdown", "Jae-won Lim", "Curtis Vance"];
export const FIELD: string[] = [...PROS.map((p) => p.name), ...NAMES];
export const YOU = FIELD.length;
/** What an average player in the field shoots, against par, by [Beginner, Amateur, Pro, Tour] and [tournament, members', gold] tees. */
export const LEVEL: number[][] = [[2, -.5, -1], [3, .5, 0], [4.5, 2.5, 1.5], [6, 4, 3]];

export interface MajorState { tag: string; cards: number[][]; }
export interface MajorPast { tag: string; date: string; place: number; tied: boolean; toPar: number; cut: boolean; }
const tagged = (tag: string): { tee: number; diff: number; seed: number } | null => { const m = /^([0-2])([0-3])([0-9a-z]{1,9})$/.exec(tag); return m ? { tee: +m[1], diff: +m[2], seed: parseInt(m[3], 36) >>> 0 } : null; };
export const newTag = (tee: number, diff: number, seed = Math.floor(Math.random() * 2 ** 31)): string => `${tee}${diff}${seed.toString(36)}`;
export const setupOf = (tag: string): { tee: number; diff: number; seed: number } => tagged(tag) ?? { tee: 1, diff: 1, seed: 1 };
export const majorId = (tag: string, round: number): string => `away-${MAJOR.course}-major${round}-all-${tag}-`;
export function majorRound(id = ""): { tag: string; round: number } | null { const m = /^away-rosinwood-major([0-3])-all-([0-9a-z]+)-/.exec(id); return m && tagged(m[2]) ? { tag: m[2], round: +m[1] } : null; }

const KEY = "newport-major-v1", PAST = "newport-major-past";
const okCard = (c: unknown): c is number[] => Array.isArray(c) && c.length === 18 && c.every((x) => Number.isInteger(x) && x > 0 && x < 30);
export function loadMajor(): MajorState | null { try { const x = JSON.parse(localStorage.getItem(KEY) || "null"); return x && typeof x.tag === "string" && tagged(x.tag) && Array.isArray(x.cards) && x.cards.length <= 4 && x.cards.every(okCard) ? { tag: x.tag, cards: x.cards } : null; } catch { return null; } }
export function keepMajor(s: MajorState | null): void { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch { /* storage is optional */ } }
export function pastMajors(): MajorPast[] { try { const x = JSON.parse(localStorage.getItem(PAST) || "[]"); return Array.isArray(x) ? x.filter((r) => r && Number.isFinite(r.toPar) && Number.isInteger(r.place)) : []; } catch { return []; } }
function keepPast(r: MajorPast): void { const all = pastMajors(); if (all.some((x) => x.tag === r.tag)) return; try { localStorage.setItem(PAST, JSON.stringify([...all, r].slice(-50))); } catch { /* storage is optional */ } }

const draw = (seed: number, a: number, b: number, c: number): number => mulberry((Math.imul(seed ^ 0x3c6ef372, 31) + a * 104729 + b * 15485863 + c * 7919) >>> 0)();
/** Four of the field are the tour pros from the PGA Tour mode; they are a little better than the rest. */
function skill(seed: number, i: number): number { const u = draw(seed, i, 7, 77) + draw(seed, i, 8, 78) + draw(seed, i, 9, 79) - 1.5; return u * 2.2 + (i < 4 ? -1.1 : i === 4 ? 1.6 : 0); }
export function fieldScore(tag: string, i: number, round: number, hole: number, par: number): number {
  const { tee, diff, seed } = setupOf(tag), e = (LEVEL[diff][tee] + skill(seed, i)) / 18 + (par === 5 ? -.25 : par === 4 ? .06 : .1);
  const eagle = par === 5 ? Math.max(.01, .05 - e * .1) : .004, birdie = Math.min(.5, Math.max(.05, .19 - e * .45)) - (par === 5 ? eagle : 0), bogey = Math.min(.5, Math.max(.05, .15 + e * .5)), dbl = .014 + Math.max(0, e * .06), r = draw(seed, i, round, hole);
  return r < eagle ? par - 2 : r < eagle + birdie ? par - 1 : r > 1 - dbl ? par + 2 : r > 1 - dbl - bogey ? par + 1 : par;
}
/** Hole locations move every round. The last day uses each hole's toughest spot on its own schedule. */
export const majorPin = (round: number, hole: number, pins: number): number => pins ? (hole * 5 + round * 2 + (round === 3 ? hole % 2 : 0)) % pins : 0;

export interface MajorRow { i: number; name: string; short: string; you: boolean; rounds: number[]; today: number | null; total: number; out: boolean; place: number; tied: boolean; last: number[]; }
export interface MajorBoard { rows: MajorRow[]; you: MajorRow; round: number; thru: number; line: number | null; missed: boolean; over: boolean; next: number | null; champion: MajorRow | null; }
/** Everyone's score after the cards you've finished, plus the holes played so far in the round you're on. */
export function majorBoard(s: MajorState, live?: { round: number; holes: HoleRec[] }): MajorBoard {
  const pars = awayGeos(MAJOR.course).map((g) => g.hole.par), done = Math.min(4, s.cards.length), on = live && live.round >= done ? live : undefined, thru = on ? on.holes.filter((h) => h.score !== null).length : 0;
  const seen = on ? on.holes.map((h, k) => (h.score === null ? -1 : k)).filter((k) => k >= 0) : [];
  const par = (k: number) => pars[k] ?? 4, sum = (f: (k: number) => number, ks: number[]) => ks.reduce((t, k) => t + f(k) - par(k), 0), all = Array.from({ length: 18 }, (_, k) => k);
  const raw = Array.from({ length: YOU + 1 }, (_, i): MajorRow => {
    const you = i === YOU, at = (r: number) => (k: number) => (you ? (r < done ? s.cards[r][k] : on!.holes[k].score ?? par(k)) : fieldScore(s.tag, i, r, k, par(k)));
    const rounds = Array.from({ length: done }, (_, r) => sum(at(r), all)), today = seen.length ? sum(at(done), seen) : null, name = you ? "You" : FIELD[i];
    return { i, name, short: you ? "You" : name.split(" ").slice(1).join(" "), you, rounds, today, total: rounds.reduce((a, b) => a + b, 0) + (today ?? 0), out: false, place: 0, tied: false, last: done === 4 ? [rounds[3], sum(at(3), all.slice(9)), sum(at(3), all.slice(12)), sum(at(3), [17])] : [] };
  });
  let line: number | null = null;
  if (done >= 2) { const half = raw.map((r) => r.rounds[0] + r.rounds[1]).sort((a, b) => a - b); line = half[MAJOR.keep - 1]; for (const r of raw) if (r.rounds[0] + r.rounds[1] > line) { r.out = true; r.rounds = r.rounds.slice(0, 2); r.today = null; r.total = r.rounds[0] + r.rounds[1]; } }
  const over = done === 4, tie = (a: MajorRow, b: MajorRow) => { for (let k = 0; k < a.last.length; k++) if (a.last[k] !== b.last[k]) return a.last[k] - b.last[k]; return a.i - b.i; };
  const rows = raw.sort((a, b) => Number(a.out) - Number(b.out) || a.total - b.total || (over && !a.out ? tie(a, b) : Number(b.you) - Number(a.you) || a.i - b.i));
  const live2 = rows.filter((r) => !r.out); for (const r of rows) { const set = r.out ? rows : live2; r.place = 1 + set.filter((x) => (!x.out || r.out) && (x.out === r.out ? x.total < r.total : true)).length; r.tied = set.some((x) => x !== r && x.out === r.out && x.total === r.total); }
  if (over) { rows[0].place = 1; rows[0].tied = false; for (const r of live2.slice(1)) if (r.total === rows[0].total) { r.place = 2; r.tied = live2.filter((x) => x.total === r.total).length > 2; } } // the tie at the top is settled on cards
  const you = rows.find((r) => r.you)!;
  return { rows, you, round: Math.min(3, done), thru, line, missed: you.out, over: over || you.out, next: over || you.out ? null : done, champion: over ? rows[0] : null };
}
/** Add a finished card. Returns the new state and the board, and files the result when the week is over. */
export function finishMajorRound(tag: string, round: number, scores: number[], date: string): { s: MajorState; b: MajorBoard } | null {
  const s0 = loadMajor(); if (!s0 || s0.tag !== tag || s0.cards.length !== round || !okCard(scores)) return null;
  const s = { tag, cards: [...s0.cards, scores] }; keepMajor(s); const b = majorBoard(s);
  if (b.over) keepPast({ tag, date, place: b.you.place, tied: b.you.tied, toPar: b.you.total, cut: b.missed }); return { s, b };
}
export const placeText = (r: MajorRow): string => r.out ? "Cut" : (r.tied ? "T" : "") + r.place;
