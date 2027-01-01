// Nationals, senior and fifth year: stroke play first, then the best eight schools play real team matches until one is left.
// Five matches a side, first school to three wins. Everybody else's holes come from the career's own seed, so a reload never rerolls them.
import { mulberry, type HoleRec } from "../engine/engine";
import { COLLEGES } from "./colleges";
import { captain } from "./fifth";
import { byId, hash, kid, fieldLevel, nameOf, type Board, type Road, type RoadEvent, type Row } from "./rules";

/** One finished team match. us and them: matches won. me: you won yours. by: how yours ended. */
export interface NatMatch { yr: 4 | 5; rd: 1 | 2 | 3; foe: number; us: number; them: number; me: 0 | 1; by: string; }
export const FINALS = ["c14", "n5"], LEN = { 1: 9, 2: 9, 3: 18 } as const, ROUND = ["", "Quarterfinal", "Semifinal", "Final"] as const;
export interface Tie { a: number; b: number; /** seeds */ sa: number; sb: number; wa: number; wb: number; done: boolean; you: boolean; }
export interface Pair { name: string; foe: string; line: string; /** who is ahead: 1 us, -1 them */ up: number; over: boolean; you: boolean; }
export interface Match { rd: 1 | 2 | 3; yr: 4 | 5; us: number; them: number; up: number; left: number; over: boolean; won: boolean; line: string; by: string; pairs: Pair[]; school: number; foe: number; /** what the other player made on each hole */ card: number[]; }

const meOf = (r: Road): number => COLLEGES.findIndex((c) => c.key === r.college), other = (n: number): number => 5 - n;
/** The bracket as it stands, or null when there isn't one. rd is the round you play next, 0 when you're done. */
export function bracket(r: Road, yr?: 4 | 5): { yr: 4 | 5; rounds: Tie[][]; rd: 0 | 1 | 2 | 3; champ: number; seeds: number[]; /** your school */ me: number } | null {
  const at = r.results.map((x) => x.ev).lastIndexOf(yr === 4 ? "c14" : yr === 5 ? "n5" : FINALS.includes(r.results[r.results.length - 1]?.ev) ? r.results[r.results.length - 1].ev : "-"), x = r.results[at]; if (!x?.tm) return null;
  const y = byId(x.ev).year as 4 | 5, me = (r.moves ?? []).find((m) => m.at > at)?.from, mine = x.solo ? -1 : me ? COLLEGES.findIndex((c) => c.key === me) : meOf(r), t = x.tm, seed = (s: number) => t.indexOf(s) + 1, played = (r.nat ?? []).filter((n) => n.yr === y), rounds: Tie[][] = []; let rd: 0 | 1 | 2 | 3 = 0, pairs: [number, number][] = [[t[0], t[7]], [t[3], t[4]], [t[1], t[6]], [t[2], t[5]]], champ = -1;
  for (const k of [1, 2, 3] as const) {
    const ties = pairs.map(([a, b]): Tie => { const you = a === mine || b === mine, n = played.find((z) => z.rd === k); let wa = 0, done = true; if (you) { if (n) wa = a === mine ? n.us : n.them; else done = false; } else { const d = mulberry(hash(`${r.seed}:nat${y}:${k}:${a}:${b}`)); d(); const edge = .5 + (COLLEGES[a].stars - COLLEGES[b].stars) * .07 + (seed(b) - seed(a)) * .012; wa = 0; let wb = 0; while (wa < 3 && wb < 3) if (d() < edge) wa++; else wb++; while (wa + wb < 5) if (d() < .5) wa++; else wb++; }
      return { a, b, sa: seed(a), sb: seed(b), wa, wb: done ? other(wa) : 0, done, you }; });
    rounds.push(ties); if (ties.some((z) => !z.done)) { rd = k; break; } const win = ties.map((z) => z.wa > z.wb ? z.a : z.b); if (win.length === 1) champ = win[0]; else pairs = win.reduce<[number, number][]>((o, w, i) => { if (i % 2) o[o.length - 1][1] = w; else o.push([w, -1]); return o; }, []);
  }
  return { yr: y, rounds, rd, champ, seeds: t, me: mine };
}
/** Are you still playing for the team title? */
export const natNow = (r: Road) => { const b = bracket(r); return b && b.rd ? b : null; };
export const natEvent = (r: Road): string => { const b = natNow(r); return b ? `m${b.rd + (b.yr === 5 ? 3 : 0)}` : ""; };
export const titles = (r: Road): number => (r.nat ?? []).filter((n) => n.rd === 3 && n.us > n.them).length;
export const natPoints = (r: Road): number => (r.nat ?? []).reduce((t, n) => t + n.me, 0) + titles(r) * 2;
/** What the bracket adds to your points in The Class. */
export const natClass = (r: Road, yr: number): number => (r.nat ?? []).filter((n) => n.yr === yr).reduce((t, n) => t + n.me * 14 + (n.rd === 3 && n.us > n.them ? 40 : 0), 0);

/** Where a match stands after some holes. a and b are strokes, hole by hole. A tie after the last hole goes on until somebody wins one. */
export function standing(a: number[], b: number[], len: number): { up: number; left: number; over: boolean; by: string; n: number } {
  let up = 0, n = 0; for (; n < a.length; n++) { up += Math.sign(b[n] - a[n]); const left = len - n - 1; if (left > 0 ? Math.abs(up) > left : up !== 0) { n++; const l = Math.max(0, len - n); return { up, left: l, over: true, n, by: n > len ? `in ${n} holes` : l ? `${Math.abs(up)} and ${l}` : `${Math.abs(up)} up` }; } }
  return { up, left: Math.max(0, len - n), over: false, by: "", n };
}
const say = (up: number): string => up ? `${Math.abs(up)} ${up > 0 ? "up" : "down"}` : "Tied";
export function natBoard(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Board {
  const b = natNow(r), rd = ev.nat!, yr = (ev.year ?? 4) as 4 | 5, len = LEN[rd], tie = b?.rounds[b.rd - 1]?.find((t) => t.you), school = meOf(r), foe = tie ? tie.a === school ? tie.b : tie.a : (school + 1) % COLLEGES.length, seed = hash(`${r.seed}${ev.id}`), thru = holes.slice(0, pars.length).findIndex((h) => h?.score == null), done = thru < 0 ? pars.length : thru;
  const level = (s: number, i: number) => fieldLevel(r, ev) - (COLLEGES[s].stars - 2) * .05 - (i ? 0 : .1) - (s === school ? captain(r) : 0), shots = (s: number, i: number) => pars.map((p, k) => p + kid(seed, i + (s === school ? 0 : 10), k, level(s, i), p)), used = new Set<string>(), who = (s: number, i: number) => { let k = 0, n = nameOf(r, s, i); while (used.has(n)) n = nameOf(r, s, i, ++k); used.add(n); return n; };
  const card = shots(foe, 0), mine = holes.slice(0, done).map((h) => h.score as number), me = standing(mine, card, len), names = [0, 1, 2, 3, 4].map((i) => [i ? who(school, i) : "You", who(foe, i)]);
  const pairs = names.map(([name, other2], i): Pair => { if (!i) return { name, foe: other2, you: true, up: me.up, over: me.over, line: me.over ? me.by : done ? say(me.up) : "" }; const x = shots(school, i), y = shots(foe, i); let m = standing(me.over ? x : x.slice(0, done), me.over ? y : y.slice(0, done), len); if (me.over && !m.over) m = { ...m, over: true, up: kid(seed, i, 99, 0, 4) > 0 ? 1 : -1, by: "in extra holes" }; return { name, foe: other2, you: false, up: m.up, over: m.over, line: m.over ? m.by : done ? say(m.up) : "" }; });
  const us = pairs.filter((p) => p.over && p.up > 0).length, them = pairs.filter((p) => p.over && p.up < 0).length, line = me.over ? `${me.up > 0 ? "Won" : "Lost"} ${me.by}` : !done ? "Tied" : me.left ? say(me.up) : "Extra hole", at = (xs: number[]) => xs.slice(0, done).reduce((t, s, k) => t + s - pars[k], 0);
  const you: Row = { name: "You", you: true, school, toPar: at(mine), place: me.up >= 0 ? 1 : 2, tied: !me.up }, mate: Row = { name: names[0][1], you: false, school: foe, toPar: at(card), place: me.up <= 0 ? 1 : 2, tied: !me.up };
  return { ev, rows: me.up >= 0 ? [you, mate] : [mate, you], you, mate, thru: done, over: me.over, teams: [{ school, toPar: us, place: us > them ? 1 : 2 }, { school: foe, toPar: them, place: them > us ? 1 : 2 }], mine: school, match: { rd, yr, us, them, up: me.up, left: me.left, over: me.over, won: me.over && us > them, line, by: me.by, pairs, school, foe, card } };
}
/** The crowd before a shot in a match: what this putt would do. */
export function matchMoment(m: Match, hole: number, putt: boolean, feet: number, strokes: number): { level: 0 | 1 | 2 | 3; why: string } {
  const foe = m.card[hole], quiet = { level: 0 as const, why: "" }; if (!putt || foe === undefined || feet > 45) return quiet;
  const then = (s: number) => m.up + Math.sign(foe - s), left = Math.max(0, m.left - 1), make = then(strokes + 1), miss = then(strokes + 2), last = m.left <= 1;
  if (last ? make > 0 : make > left) return { level: 3, why: "Putt to win the match" };
  if (last ? miss < 0 : -miss > left) return make >= 0 || -make <= left ? { level: 3, why: "Make this or the match is over" } : quiet;
  if (strokes + 1 < foe) return { level: m.left <= 4 ? 2 : 1, why: "Putt to win the hole" };
  return strokes + 1 === foe && m.left <= 5 ? { level: 1, why: "Putt to tie the hole" } : quiet;
}
