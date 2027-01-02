// Rounds with friends. Pass and play: 2 to 4 people on one phone. Head to head: two phones, one shot at a time.
// Everything about the round lives in one plain object, so a closed page, a passed phone or the other phone can pick it up anywhere.
import { dist, TEES, type BallState, type HoleRec, type Pt, type ShotResult } from "./engine/engine";
import { DIFFS, fmtToPar } from "./game";
import { okBand, type Band } from "./bands";
import type { SignSent } from "./sign";
import { okBall, okResult } from "./resume";

export type DuelGame = "stroke" | "match" | "skins";
export interface DuelPlayer { /** Had hit a shot before leaving the match. */ hit?: 1;  name: string; tee: number; diff: number; /** Driver carry, or 0 for the bag on this phone. */ carry: number; holes: HoleRec[]; ball: BallState | null; /** Longest drive in this match, in yards. */ dr?: number; /** Shot tracer color, by number. */ tr?: number; /** The last quick line they sent: which one, and how many they have sent. */ say?: { i: number; t: number }; /** First and second choice of scoreboard color. */ band?: Band; /** Their call sign, by number. */ sg?: SignSent; /** The name they are signed in with, so a friend can be added afterwards. */ who?: string; /** When they last joined or hit a shot, by the server's clock. */ at?: number; /** Out of the match: they quit, or let seven days go by. */ out?: "quit" | "late"; }
export interface DuelShot { n: number; by: number; hole: number; strokes: number; text: string; r: ShotResult; }
export interface Duel {
  v: 1; id: string; game: DuelGame; seed: number; /** "" is Newport. */ course: string; /** Newport after the 2030 makeover. */ map?: 2030; back: boolean;
  /** Who goes next: after every shot (farthest from the hole), once a player finishes the hole, or nobody waits and each phone plays its own round. */
  by: "shot" | "hole" | "own";
  /** Own pace only: scores stay secret until everyone is in. */ hide?: boolean;
  players: DuelPlayer[]; hole: number; turn: number; order: number[];
  /** Goes up every time the phone (or the turn) changes hands. */ pass: number;
  /** Goes up with every shot. */ n: number; shots: DuelShot[]; done: boolean;
  /** Head to head only: the code both phones share, and which player this phone is. The seat never leaves the phone. */
  code?: string; /** The three digits a friend types to join. Only good until they do. */ pin?: string; /** Newport Weekly: the Monday this round belongs to. Nobody joins it. */ week?: string; /** The rematch, once either player asks for one. */ next?: string; seat?: number;
  /** When the invite went out. After a day nobody new can use it. */ made?: number; /** A rematch: everyone was put in their seats without being asked, so it only counts once they play. */ re?: 1; /** A title match, and the belt it is for. The challenger is the first player. */ belt?: string;
}
export const DUEL_COLORS = ["#ffffff", "#ffd23f", "#ff8ac2", "#7fd4ff"];
export const DUEL_GAMES: { id: DuelGame; name: string; line: string }[] = [
  { id: "stroke", name: "Stroke play", line: "Count every shot. Lowest total wins." },
  { id: "match", name: "Match play", line: "Win the most holes. It ends when someone can't be caught." },
  { id: "skins", name: "Skins", line: "Low score alone wins the hole. Ties carry over to the next one." },
];
export const duelId = (id: string): boolean => /^(pass|h2h)-/.test(id) || /^away-[a-z0-9]+-stroke0-[a-z0-9]+-(pass|h2h)/.test(id);
const blank = (n: number): HoleRec[] => Array.from({ length: n }, () => ({ score: null, putts: null, fir: null, gir: null }));
export const newPlayer = (name: string, tee: number, diff: number, carry: number, n: number): DuelPlayer => ({ name, tee, diff, carry, holes: blank(n), ball: null });
export function newDuel(x: Pick<Duel, "id" | "game" | "seed" | "course" | "back" | "by" | "hide" | "map"> & { players: DuelPlayer[] }): Duel {
  return { v: 1, ...x, hole: 0, turn: 0, order: x.players.map((_, i) => i), pass: 0, n: 0, shots: [], done: false };
}
export const duelPin = (d: Pick<Duel, "seed">, courseHole: number, pins: number): number => pins ? ((d.seed >>> 4) + courseHole * 2) % pins : 0;
const tot = (p: DuelPlayer) => p.holes.reduce((t, h) => t + (h.score ?? 0), 0);
export const toParOf = (p: DuelPlayer, pars: number[]): number => p.holes.reduce((t, h, i) => h.score === null ? t : t + h.score - pars[i], 0);

/** Whose shot it is on this hole, or -1 when everyone has finished it. */
export function nextUp(d: Duel, cup: Pt): number {
  const left = d.order.filter((i) => d.players[i].holes[d.hole].score === null); if (!left.length) return -1;
  if (d.by === "hole") return left.includes(d.turn) && d.players[d.turn].ball ? d.turn : left[0];
  const tee = left.find((i) => !d.players[i].ball); if (tee !== undefined) return tee;
  return left.reduce((a, b) => dist(d.players[b].ball!.pos, cup) > dist(d.players[a].ball!.pos, cup) + 1e-6 ? b : a);
}

export interface Tally { /** Each player's points in this game: strokes to par, holes up, or skins. */ line: string; over: boolean; winners: number[]; /** Winner of each finished hole, or -1 for a tie. */ holes: number[]; skins: number[]; pot: number; up: number; }
const list = (a: string[]) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
/** The state of the match. Players who are out can't win, and the last one left does. */
export function tally(d: Duel, pars: number[]): Tally {
  if (!d.players.some((p) => p.out)) return count(d, pars);
  const live = d.players.flatMap((p, i) => p.name && !p.out ? [i] : []), all = count(d, pars), gone = d.players.filter((p) => p.out).map((p) => p.out === "quit" ? `${p.name} quit` : `${p.name} ran out of time`);
  if (live.length < 2) return { ...all, line: neverBegan(d) ? "The rematch didn't happen, so it doesn't count" : live.length ? `${d.players[live[0]].name} wins. ${list(gone)}` : "No result. Nobody finished in time", over: true, winners: live };
  const t = count({ ...d, players: live.map((i) => d.players[i]) }, pars); return { ...t, winners: t.winners.map((i) => live[i]), holes: t.holes.map((i) => i < 0 ? i : live[i]), skins: d.players.map((_, i) => live.includes(i) ? t.skins[live.indexOf(i)] : 0) };
}
function count(d: Duel, pars: number[]): Tally {
  const n = pars.length, ps = d.players, holes: number[] = [], skins = ps.map(() => 0); let pot = 1, up = 0, lastUp = 0, decided = false, left = 0;
  for (let i = 0; i < n; i++) {
    const xs = ps.map((p) => p.holes[i]?.score ?? null); if (xs.some((x) => x === null)) break;
    const low = Math.min(...xs as number[]), w = xs.filter((x) => x === low).length === 1 ? xs.indexOf(low) : -1; holes.push(w);
    if (w >= 0) { skins[w] += pot; pot = 1; } else pot++;
    if (!decided) { up += w === 0 ? 1 : w === 1 ? -1 : 0; left = n - i - 1; if (d.game === "match" && Math.abs(up) > left) decided = true; lastUp = up; }
  }
  const all = holes.length === n, over = all || decided, nm = ps.map((p) => p.name || "Your friend");
  if (d.game === "match") {
    const a = Math.abs(lastUp), who = nm[lastUp > 0 ? 0 : 1];
    return { line: over ? (a ? `${who} wins ${left ? `${a}&${left}` : `${a} up`}` : "Match halved") : a ? `${who} ${a} up` : "All square", over, winners: over ? (a ? [lastUp > 0 ? 0 : 1] : [0, 1]) : [], holes, skins, pot, up: lastUp };
  }
  if (d.game === "skins") {
    const best = Math.max(...skins), top = skins.flatMap((s, i) => s === best ? [i] : []), s1 = (x: number) => `${x} skin${x === 1 ? "" : "s"}`;
    return { line: over ? (!best ? "No skins won" : top.length > 1 ? `${list(top.map((i) => nm[i]))} tie at ${s1(best)}` : `${nm[top[0]]} wins with ${s1(best)}`) : `This hole: ${s1(pot)}`, over, winners: over ? (best ? top : ps.map((_, i) => i)) : [], holes, skins, pot, up: lastUp };
  }
  const t = ps.map((p) => p.holes.slice(0, over ? n : holes.length).reduce((a, x, i) => a + (x.score ?? pars[i]) - pars[i], 0)), best = Math.min(...t), top = t.flatMap((x, i) => x === best ? [i] : []);
  const next = Math.min(...t.filter((x) => x > best), Infinity);
  return { line: over ? (top.length > 1 ? `${list(top.map((i) => nm[i]))} tie at ${fmtToPar(best)}` : `${nm[top[0]]} wins by ${next - best}`) : top.length === ps.length ? "All tied" : top.length > 1 ? `${list(top.map((i) => nm[i]))} lead` : `${nm[top[0]]} leads by ${next - best}`, over, winners: over ? top : [], holes, skins, pot, up: lastUp };
}
const open1 = (p: DuelPlayer): number => p.holes.findIndex((h) => h.score === null);
/** Has this player finished every hole? */
export const isIn = (p: DuelPlayer): boolean => open1(p) < 0;
/** This phone is done, though others may still be out there. */
export const imIn = (d: Duel): boolean => d.by === "own" && over1(d.players[d.seat ?? d.turn]);
export const over1 = (p: DuelPlayer): boolean => !!p.out || isIn(p);
const ended = (l: DuelPlayer[]): boolean => l.every((p) => p.out || !!p.name && isIn(p)) || l.some((p) => p.out) && l.every((p) => !!p.name) && l.filter((p) => !p.out).length < 2;
/** Own pace: the round as one phone sees it, standing on that player's next hole. */
export function place(d: Duel, seat: number): Duel { const h = open1(d.players[seat]); return { ...d, order: d.players.map((_, i) => i), turn: seat, hole: h < 0 ? d.players[seat].holes.length - 1 : h, done: ended(d.players) }; }
/** Takes players out of the match. With one left, it's over. */
export function withdraw(d: Duel, who: number[], why: "quit" | "late"): Duel {
  const players = d.players.map((p, i) => who.includes(i) && !p.out ? { ...p, ...(started(p) ? { hit: 1 as const } : {}), ball: null, out: why } : p), x = { ...d, players, n: d.n + 1, pass: d.pass + 1 }; return { ...x, done: d.by !== "own" || ended(players) };
}
export const LATE_MS = 7 * 864e5;
/** Who the match is waiting on, and how long each has left. `since` stands in for matches from before shots carried a time. */
export function clocks(d: Duel, now: number, since: number): { i: number; left: number }[] {
  if (d.done || neverBegan(d) || d.week || !d.code || d.players.filter((p) => p.name).length < 2) return []; const ats = d.players.flatMap((p) => p.at ? [p.at] : []), left = (t: number) => Number.isFinite(t) && t > 0 ? t + LATE_MS - now : LATE_MS;
  if (d.by !== "own") return [{ i: d.turn, left: left(ats.length ? Math.max(...ats) : since) }];
  return d.players.flatMap((p, i) => p.name && !over1(p) ? [{ i, left: left(p.at ?? since) }] : []);
}
const progress = (p: DuelPlayer) => p.holes.reduce((t, h) => t + (h.score ?? 0), 0) + (p.ball?.strokes ?? 0);
/** The same round with each player's newest quick line from either copy. */
export const withSay = (d: Duel, other: Duel): Duel => d.players.some((p, i) => (other.players[i]?.say?.t ?? 0) > (p.say?.t ?? 0)) ? { ...d, players: d.players.map((p, i) => (other.players[i]?.say?.t ?? 0) > (p.say?.t ?? 0) ? { ...p, say: other.players[i].say } : p) } : d;
/** Two copies of one player's round that don't agree: the same match was played on two screens at once. */
export function differs(a: DuelPlayer, b: DuelPlayer): boolean {
  if (progress(a) !== progress(b) || open1(a) !== open1(b) || !a.ball !== !b.ball) return true;
  return !!a.ball && !!b.ball && Math.hypot(a.ball.pos[0] - b.ball.pos[0], a.ball.pos[1] - b.ball.pos[1]) > 1;
}
/** Own pace: everyone else's round from the server, this player's from whichever copy is further along. `ahead` when the server still needs ours. */
export function mergeOwn(mine: Duel, server: Duel, seat: number): { d: Duel; ahead: boolean } {
  const a = mine.players[seat], b = server.players[seat], ahead = !b || !b.out && (!!a.out || progress(a) > progress(b)), players = server.players.map((p, i) => i === seat && ahead ? a : p); if (!b) players[seat] = a;
  return { d: place({ ...mine, next: server.next ?? mine.next, players }, seat), ahead };
}
/** The same match again, everyone already in their seats. Whoever teed off second goes first. */
export function rematchOf(d: Duel, code: string, seed: number): Duel {
  const order = d.players.map((_, i) => i).reverse(), n = d.players[0].holes.length;
  return { ...newDuel({ id: d.id.replace(/h2h-?[A-Za-z0-9]+$/, (x) => (x.startsWith("h2h-") ? "h2h-" : "h2h") + code), game: d.game, seed, course: d.course, back: d.back, by: d.by, ...(d.map ? { map: d.map } : {}), ...(d.hide ? { hide: true } : {}), players: d.players.map((p) => ({ ...newPlayer(p.name, p.tee, p.diff, p.carry, n), ...(p.band ? { band: p.band } : {}), ...(p.sg ? { sg: p.sg } : {}), ...(p.tr !== undefined ? { tr: p.tr } : {}), ...(p.who ? { who: p.who } : {}) })) }), order, turn: order[0], code, re: 1 };
}
export type Result = "w" | "l" | "t";
/** An invite is good for this long. */
export const INVITE_MS = 864e5;
/** Has this player hit a shot in this match? */
export const started = (p: DuelPlayer): boolean => !!p.ball || !!p.hit || p.holes.some((h) => h.score !== null);
const bornAt = (d: Duel, since: number): number => { const ats = d.players.flatMap((p) => p.at ? [p.at] : []); return d.made ?? (ats.length ? Math.min(...ats) : since); };
/** Too late for anyone new to join. `since` stands in for matches saved without a time. */
export const shutInvite = (d: Duel, now: number, since: number): boolean => { const t = bornAt(d, since); return !d.week && t > 0 && now > t + INVITE_MS; };
/** An invite nobody took up within a day: no one joined, or a rematch the others never started. It's gone, with no winner. */
export function lapsed(d: Duel, now: number, since: number): boolean {
  if (!d.code || d.week || d.done) return false; if (d.players.filter((p) => p.name).length < 2) return shutInvite(d, now, since);
  if (!d.re || d.players.filter(started).length > 1) return false; const t = Math.max(0, ...d.players.map((p) => p.at ?? 0)) || since; return t > 0 && now > t + INVITE_MS;
}
/** A rematch somebody never took up doesn't count between those two. */
const noShow = (d: Duel, a: number, b: number): boolean => !!d.re && !(started(d.players[a]) && started(d.players[b]));
export const neverBegan = (d: Duel): boolean => !!d.re && d.players.filter(started).length < 2;
/** How this phone's player did against each friend in a finished round. */
export function resultsFor(d: Duel, pars: number[]): Record<string, Result> {
  const me = d.seat ?? 0, t = tally(d, pars), out: Record<string, Result> = {}, v = (i: number) => d.game === "skins" ? t.skins[i] : d.game === "match" ? (t.winners.length === 1 && t.winners[0] === i ? 1 : 0) : -toParOf(d.players[i], pars);
  d.players.forEach((p, i) => { if (i !== me && noShow(d, me, i)) return; if (i !== me && p.out && d.players[me].out) return; if (i !== me) out[p.name] = d.players[me].out ? "l" : p.out ? "w" : v(me) > v(i) ? "w" : v(me) < v(i) ? "l" : "t"; }); return out;
}
export interface Tab { name: string; w: number; l: number; t: number; }
export function recordLine(r: Tab): string {
  const ties = r.t ? `, ${r.t} tied` : ""; return r.w === r.l ? (r.w ? `You and ${r.name} are even, ${r.w}–${r.l}${ties}` : `You and ${r.name} have tied ${r.t === 1 ? "once" : r.t + " times"}`) : r.w > r.l ? `You lead ${r.name} ${r.w}–${r.l}${ties}` : `${r.name} leads you ${r.l}–${r.w}${ties}`;
}
export const MAX_OWN = 4;
/** The seat a new friend would take, or -1 when the match is full or finished. */
export function freeSeat(d: Duel): number { if (d.done) return -1; const i = d.players.findIndex((p) => !p.name); return i >= 0 ? i : d.by === "own" && d.game !== "match" && d.players.length < MAX_OWN ? d.players.length : -1; }
/** What this phone may show: with scores hidden, only its own until everyone is in. */
export const visible = (d: Duel): Duel => d.hide && !d.done ? { ...d, players: d.players.map((p, i) => i === (d.seat ?? d.turn) ? p : { ...p, holes: p.holes.map(() => ({ score: null, putts: null, fir: null, gir: null })) }) } : d;
export const othersOf = (d: Duel): string => list(d.players.filter((p, i) => i !== d.seat && p.name).map((p) => p.name));
/** One short value per player for the strip and the board. */
export function standingOf(d: Duel, t: Tally, i: number, pars: number[]): string {
  if (d.players[i].out) return "Out";
  return d.game === "skins" ? `${t.skins[i]}` : d.game === "match" ? (t.up === 0 ? "AS" : (t.up > 0) === (i === 0) ? `${Math.abs(t.up)} up` : `${Math.abs(t.up)} dn`) : fmtToPar(toParOf(d.players[i], pars));
}
export function holeLine(d: Duel, t: Tally, hole: number): string {
  const w = t.holes[hole]; if (w === undefined) return "";
  const nm = d.players[w]?.name || "Your friend";
  if (d.game === "skins") { let pot = 1; for (let i = hole - 1; i >= 0 && t.holes[i] < 0; i--) pot++; return w < 0 ? (hole === d.players[0].holes.length - 1 ? "Tied. Nobody takes the last skin." : "Tied, so it carries over.") : `${nm} takes ${pot} skin${pot > 1 ? "s" : ""}`; }
  return w < 0 ? "Hole tied" : `${nm} wins the hole`;
}

/** A shot has come to rest. Returns the round with the next player up; `holeOver` when everyone has finished the hole. */
export function afterShot(d: Duel, shot: { r: ShotResult; text: string; ball: BallState; rec: HoleRec | null }, cup: Pt, pars: number[]): { d: Duel; holeOver: boolean } {
  if (d.by === "own") {
    const players = d.players.map((p, i) => i !== d.turn ? p : { ...p, ball: shot.rec ? null : shot.ball, holes: shot.rec ? p.holes.map((x, k) => k === d.hole ? shot.rec! : x) : p.holes });
    const next = place({ ...d, players, n: d.n + 1, pass: d.pass + (shot.rec ? 1 : 0) }, d.turn); return { d: next, holeOver: !!shot.rec };
  }
  const me = d.turn, players = d.players.map((p, i) => i !== me ? p : { ...p, ball: shot.rec ? null : shot.ball, holes: shot.rec ? p.holes.map((x, k) => k === d.hole ? shot.rec! : x) : p.holes });
  const shots = [...d.shots, { n: d.n + 1, by: me, hole: d.hole, strokes: shot.rec?.score ?? shot.ball.strokes, text: shot.text, r: shot.r }].slice(-8);
  let next: Duel = { ...d, players, shots, n: d.n + 1 };
  const up = nextUp(next, cup);
  if (up >= 0) return { d: up === me ? next : { ...next, turn: up, pass: d.pass + 1 }, holeOver: false };
  const t = tally(next, pars); if (t.over) return { d: { ...next, done: true }, holeOver: true };
  // Low score tees off first; a tie keeps the old order.
  const sc = (i: number) => players[i].holes[d.hole].score as number, order = d.order.slice().sort((a, b) => sc(a) - sc(b) || d.order.indexOf(a) - d.order.indexOf(b));
  next = { ...next, hole: d.hole + 1, order, turn: order[0], pass: d.pass + 1 };
  return { d: next, holeOver: true };
}

const int = (n: unknown, lo: number, hi: number): n is number => typeof n === "number" && Number.isInteger(n) && n >= lo && n <= hi;
const flag = (b: unknown) => b === null || typeof b === "boolean";
/** Checks a round that came from storage or from the other phone. Anything odd is thrown out whole. */
export function readDuel(x: unknown): Duel | null {
  try {
    const d = x as Duel; if (!d || d.v !== 1 || typeof d.id !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(d.id) || !duelId(d.id) || !DUEL_GAMES.some((g) => g.id === d.game) || !int(d.seed, 0, 2 ** 31) || typeof d.course !== "string" || !/^[a-z0-9]{0,20}$/.test(d.course)) return null;
    if (d.map !== undefined && (d.map !== 2030 || d.course)) return null;
    if (typeof d.back !== "boolean" || typeof d.done !== "boolean" || !["shot", "hole", "own"].includes(d.by) || (d.hide !== undefined && typeof d.hide !== "boolean") || !Array.isArray(d.players) || d.players.length < 2 || d.players.length > 4 || (d.game === "match" && d.players.length !== 2)) return null;
    const n = d.players[0].holes?.length; if (n !== 3 && n !== 9 && n !== 18) return null;
    for (const p of d.players) {
      if (p.sg !== undefined && !(p.sg && int(p.sg.c, 0, 999) && int(p.sg.p, 0, 99) && int(p.sg.a, 0, 99) && p.sg.k && typeof p.sg.k === "object")) delete p.sg; // a damaged call sign never stops a match
      if (p.dr !== undefined && !int(p.dr, 1, 600)) delete p.dr; if (Array.isArray(p.holes)) for (const h of p.holes) if (h && h.pf !== undefined && !int(h.pf, 1, 300)) delete h.pf; // extras for the match story never stop a match
      if (typeof p.name !== "string" || p.name.length > 14 || !int(p.tee, 0, TEES.length - 1) || !int(p.diff, 0, DIFFS.length - 1) || !int(p.carry, 0, 340) || !Array.isArray(p.holes) || p.holes.length !== n) return null;
      if (!p.holes.every((h) => h && (h.score === null || int(h.score, 1, 20)) && (h.putts === null || int(h.putts, 0, 20)) && flag(h.fir) && flag(h.gir)) || (p.ball !== null && !okBall(p.ball)) || (p.say !== undefined && !(p.say && int(p.say.i, 0, 39) && int(p.say.t, 1, 1e6))) || (p.band !== undefined && !okBand(p.band)) || (p.tr !== undefined && !int(p.tr, 0, 99)) || (p.who !== undefined && (typeof p.who !== "string" || p.who.length > 20)) || (p.at !== undefined && !int(p.at, 0, 1e14)) || (p.out !== undefined && p.out !== "quit" && p.out !== "late")) return null;
    }
    if (d.made !== undefined && !int(d.made, 1, 1e14)) delete d.made; if (d.re !== undefined && d.re !== 1) delete d.re; if (d.belt !== undefined && (typeof d.belt !== "string" || !/^[A-HJKMNP-Z2-9]{6}$/.test(d.belt))) delete d.belt;
    const k = d.players.length;
    if (!int(d.hole, 0, n - 1) || !int(d.turn, 0, k - 1) || !Array.isArray(d.order) || d.order.length !== k || new Set(d.order).size !== k || !d.order.every((i) => int(i, 0, k - 1)) || !int(d.pass, 0, 1e6) || !int(d.n, 0, 1e6)) return null;
    if (!d.done && d.by !== "own" && d.players[d.turn].holes[d.hole].score !== null) return null;
    if (!Array.isArray(d.shots) || d.shots.length > 8 || !d.shots.every((s) => s && int(s.n, 1, 1e6) && int(s.by, 0, k - 1) && int(s.hole, 0, n - 1) && int(s.strokes, 0, 20) && typeof s.text === "string" && s.text.length <= 200 && okResult(s.r))) return null;
    if (d.code !== undefined && !/^[A-Z2-9]{6}$/.test(d.code) || d.seat !== undefined && !int(d.seat, 0, d.players.length - 1) || d.pin !== undefined && !/^[1-9][0-9]{2}$/.test(d.pin) || d.next !== undefined && !/^[A-Z2-9]{6}$/.test(d.next) || d.week !== undefined && !/^(20\d\d-\d\d-\d\d|[A-Z2-9]{6})$/.test(d.week)) return null;
    return d;
  } catch { return null; }
}
/** What the other phone gets: the round without this phone's seat, numbers trimmed. */
export const packDuel = (d: Duel): string => JSON.stringify({ ...d, seat: undefined, players: d.players.map((p) => ({ ...p, ball: p.ball && { ...p.ball, log: p.ball.log.slice(0, 4), trails: p.ball.trails.slice(-4) } })) }, (_, v) => typeof v === "number" ? Math.round(v * 1e3) / 1e3 : v);
export const totalOf = tot;
export function shareLine(d: Duel, t: Tally, pars: number[], place: string): string {
  return `${DUEL_GAMES.find((g) => g.id === d.game)!.name} at ${place}: ${t.line}. ${d.players.map((p) => `${p.name || "Friend"} ${d.game === "match" ? t.holes.filter((w) => w === d.players.indexOf(p)).length + " holes" : d.game === "skins" ? t.skins[d.players.indexOf(p)] : `${tot(p)} (${fmtToPar(toParOf(p, pars))})`}`).join(", ")}.`;
}
