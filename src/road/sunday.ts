// The words and the timing for Road to the Tour's cutscenes: the opening before a big event, and the live coverage of the four majors.
// Everything said here comes from the player's own results and the same board the game scores by. Looks only: nothing here changes a score.
import { openingLine } from "./lived";
import { roadBoard, asTour, MAJORS, KEEP, byId, hash, hsOf, spotOf, standings, totals, worldRank, type Board, type Road, type RoadEvent } from "./rules";
import type { HoleRec } from "../engine/engine";
import type { TourBoard } from "../tourfield";
import type { Result } from "./rules";

const KEY = "newport-cutscenes";
export const filmsOn = (): boolean => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const keepFilms = (on: boolean): void => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* lasts until the game closes */ } };
export const isMajor = (ev: RoadEvent | null | undefined): boolean => !!ev && (MAJORS.includes(ev.id) || ev.open === "rosin");
const nth = (n: number): string => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"), COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], num = (n: number) => COUNT[n] ?? String(n), shots = (n: number) => `${num(n)} ${n === 1 ? "shot" : "shots"}`, par = (n: number) => n ? (n > 0 ? "+" : "−") + Math.abs(n) : "even par", cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const last = (n: string): string => n.trim().split(/\s+/).pop()!;

// ---------- the opening ----------
export interface Opening { where: string; lines: [string, string]; title: string; sub: string; major: boolean; /** High school: a small crowd. */ small: boolean; }
const ORDINAL = ["The first major of the year", "The second major of the year", "The third major of the year", "The last major of the year"];
const xs = (r: Road): number => r.results.length;
/** How the last event went, in one line. */
function before(r: Road, x: Result | undefined): string {
  if (!x) return ""; const e = byId(x.ev), n = last(r.name);
  if (x.ev === "cup") return x.team === 1 ? `${n} won the Granite Cup last time out.` : `${n} lost the Granite Cup last time out.`;
  return x.place === 1 ? `${n} won last time out, at the ${e.name}.` : x.place <= 5 ? `${n} was ${nth(x.place)} last time out. ${(x.place < 4 ? ["Close, and no trophy.", "That one stung.", "So close."] : ["The game is there.", "A good week, and now a bigger one.", "Something to build on."])[hash(r.seed + x.ev + xs(r)) % 3]}` : x.place <= x.of / 2 ? `${n} was ${nth(x.place)} last time out.` : `${n} was ${nth(x.place)} of ${x.of} last time out. This week has to be better.`;
}
/** What today is for. */
function stakes(r: Road, ev: RoadEvent): string {
  const t = totals(r), at = spotOf(r), n = last(r.name);
  if (ev.open === "rosin") return `Six amateurs are in the field, and ${n} is one of them.`; if (ev.open === "own") return ev.about + "."; if (ev.open) return "The top two are invited to Rosinwood next spring.";
  if (isMajor(ev)) { const now = standings(r.results.slice(at.from))[0], w = worldRank(r);
    if (ev.id === "t8" && now.place > KEEP) return `${nth(now.place)} in points. The top ${KEEP} keep their card, and this is the last event.`;
    if (t.majors) return `${cap(num(t.majors))} major${t.majors === 1 ? "" : "s"} already. ${n} wants another.`;
    if (at.season === 1 && ev.id === "t4") return r.opens?.some((x) => x.ev[0] === "r") ? `${n} played here as an amateur. This time it's a job.` : `${n} has never played a major.`;
    return w && w <= 30 ? `${nth(w)} in the world, and still no major.` : `${n} has never won a major.`; }
  if (ev.id === "t21") return "People call it the fifth major. It isn't, but it pays more than the real ones.";
  if (ev.id === "q3") return "Forty players. Twelve Pro Tour cards.";
  if (ev.id === "hs5") return "The last round of high school. College coaches are on the first tee.";
  if (ev.id === "hs7") return "Eight schools play for the league title.";
  if (ev.id === "hs12") return "Finish well here and the coaches start to call.";
  if (ev.name === "National Championship") return ev.year === 1 ? "Your first national championship." : (ev.year ?? 0) >= 4 ? "Sixteen schools. Eight go on to match play." : "The best teams in the country.";
  if (ev.id === "a3") return "The top two are invited to Rosinwood.";
  if (ev.stage === "am") return "The best amateurs in the country are here.";
  return ev.year ? "The conference title is on the line." : "This one counts.";
}
export function opening(r: Road, ev: RoadEvent, where: string): Opening {
  const k = ev.open === "rosin" ? 0 : MAJORS.indexOf(ev.id), all = r.results, prev = all[all.length - 1], had = ev.id !== "t21" && all.length > 0 && !(all.length === hsOf(all));
  return { where, title: ev.name, major: k >= 0, small: !!ev.grade, sub: k >= 0 ? ORDINAL[k] : ev.about, lines: [openingLine(r, ev) || (had ? before(r, prev) : ""), stakes(r, ev)] };
}

// ---------- live from the course, majors only ----------
const fill = (holes: HoleRec[], pars: number[], k: number): HoleRec[] => holes.map((h, i) => i === k ? { ...h, score: pars[k] } : h);
export interface Cut { /** Which hole, from 0. */ k: number; who: string; made: boolean; /** What went up on the board. */ word: string; line: string; }
const WORDS: Record<string, string> = { "-3": "Albatross", "-2": "Eagle", "-1": "Birdie", "0": "Par", "1": "Bogey", "2": "Double bogey" };
/** Up to four times a round, the picture goes to a rival on the next hole. They're playing it ahead of you, so you find out first. */
export function cutAt(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Cut | null {
  if (!isMajor(ev)) return null; const k = holes.findIndex((h) => h.score === null), n = pars.length; if (k < 3 || k > n - 2 || holes.slice(k).some((h) => h.score !== null)) return null;
  const slot = [4, 8, 12, n - 2].map((x, i) => x + (i < 3 ? hash(`${r.seed}${ev.id}${i}`) % 3 - 1 : 0)); if (!slot.includes(k)) return null;
  const now = roadBoard(r, ev, holes, pars), next = roadBoard(r, ev, fill(holes, pars, k), pars), me = now.you.toPar, top = now.rows.filter((x) => !x.you).slice(0, 6);
  const scored = top.map((x) => { const to = next.rows.find((y) => y.name === x.name)!.toPar; return { x, d: to - x.toPar, to, near: Math.abs(to - me) }; }), big = scored.filter((q) => q.d < 0), pick = (big.length ? big : scored.filter((q) => q.d <= 1)).sort((a, b) => a.near - b.near)[0]; if (!pick) return null;
  const made = pick.d < 0, best = Math.min(...next.rows.filter((y) => !y.you).map((y) => y.toPar)), gap = pick.to - me, name = last(pick.x.name);
  const line = pick.to < me ? gap === -1 ? `${name} is one ahead of you.` : `${name} is ${num(-gap)} ahead of you.` : pick.to === me ? `${name} is tied with you.` : `${name} is ${num(gap)} behind you.`;
  return { k, who: pick.x.name, made, word: WORDS[String(pick.d)] ?? `+${pick.d}`, line: pick.to === best && pick.to < me ? `${name} leads at ${par(pick.to)}.` : line };
}
/** A big score on the hole you're about to play: the crowd up ahead, before the board says why. */
export function roarAt(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): "" | "roar" | "cheer" {
  if (!isMajor(ev)) return ""; const k = holes.findIndex((h) => h.score === null); if (k < 2) return ""; const now = roadBoard(r, ev, holes, pars), next = roadBoard(r, ev, fill(holes, pars, k), pars);
  let best = 0; for (const x of now.rows.filter((y) => !y.you).slice(0, 5)) best = Math.min(best, next.rows.find((y) => y.name === x.name)!.toPar - x.toPar); return best <= -2 ? "roar" : best === -1 && hash(`${r.seed}${ev.id}r${k}`) % 3 === 0 ? "cheer" : "";
}
/** The board while you play the hole: other players finish it one by one as you take your shots. It always ends up at the same scores the game already had. */
export function liveBoard(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[], strokes: number, seen = ""): TourBoard {
  const now = roadBoard(r, ev, holes, pars), k = holes.findIndex((h) => h.score === null); if (k < 0 || !isMajor(ev) || (!strokes && !seen)) return asTour(now);
  const next = roadBoard(r, ev, fill(holes, pars, k), pars), rows = now.rows.map((x) => x.you || !(x.name === seen || hash(`${x.name}${k}`) % 4 < strokes) ? { ...x } : { ...x, toPar: next.rows.find((y) => y.name === x.name)!.toPar });
  for (const x of rows) { x.place = 1 + rows.filter((y) => y.toPar < x.toPar).length; x.tied = rows.some((y) => y !== x && y.toPar === x.toPar); }
  rows.sort((a, b) => a.toPar - b.toPar || Number(b.you) - Number(a.you)); return asTour({ ...now, rows, you: rows.find((x) => x.you)! });
}
/** Walking up the last hole. */
export function walkLine(b: Board): string { const best = Math.min(...b.rows.filter((x) => !x.you).map((x) => x.toPar)), d = b.you.toPar - best; return d < 0 ? `You lead by ${num(-d)}.` : d === 0 ? "Tied for the lead." : d <= 3 ? `${cap(shots(d))} back.` : `${nth(b.you.place)} place. They clap for everyone here.`; }

// ---------- the finish, and the morning after ----------
export interface Finish { mood: "won" | "close" | "done"; big: string; small: string; head: string; deck: string; body: string[]; table: { place: string; name: string; toPar: string; you: boolean }[]; }
export function lastPage(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Finish {
  const b = roadBoard(r, ev, holes, pars), at = (n: number) => { const x = roadBoard(r, ev, holes.map((h, i) => i < n ? h : { ...h, score: null }), pars), best = Math.min(...x.rows.filter((y) => !y.you).map((y) => y.toPar)); return x.you.toPar - best; };
  const n = pars.length, me = b.you, rivals = b.rows.filter((x) => !x.you), best = Math.min(...rivals.map((x) => x.toPar)), d = me.toPar - best, mid = at(n - 6), champ = b.rows.find((x) => !x.you && x.place === 1), L = last(r.name), won = me.place === 1, name = ev.name.replace(/^The /, "");
  const back = holes.slice(n / 2).reduce((t, h, i) => t + (h.score ?? 0) - pars[n / 2 + i], 0), bird = holes.map((h, i) => (h.score ?? 9) < pars[i] ? i + 1 : 0).filter(Boolean), late = bird.filter((h) => h > n - 5), worst = holes.reduce((m, h, i) => (h.score ?? 0) - pars[i] > (holes[m].score ?? 0) - pars[m] ? i : m, 0), over = (holes[worst].score ?? 0) - pars[worst];
  const head = won ? me.tied ? `${L} shares the title` : d <= -4 ? `${L} runs away with it` : mid > 0 ? `${L} comes from behind` : mid === 0 ? `${L} wins it late` : `${L} holds on` : d === 1 ? `One shot short` : mid < 0 ? `${L} lets it slip` : champ ? `${last(champ.name)} wins at ${name.replace(/ (Championship|Invitational|Open|Classic)$/, "")}` : `${name} decided`;
  const deck = won ? me.tied ? `Nobody could split them at ${par(me.toPar)}.` : `${r.name} wins the ${name} by ${shots(-d)}.` : `${champ ? `${champ.name} wins at ${par(champ.toPar)}. ` : ""}${r.name} finishes ${me.tied ? "tied for " : ""}${nth(me.place)}, ${shots(d)} back.`;
  const body = [`${L} played the back nine in ${par(back)}${late.length ? ` and made birdie at ${late.length === 1 ? `the ${nth(late[0])}` : late.slice(0, -1).map(nth).join(", ") + " and " + nth(late[late.length - 1])}` : ""}.`,
    mid < 0 && !won ? `With six holes left, ${L} was in front by ${num(-mid)}.` : mid > 0 && won ? `With six holes left, ${L} was ${num(mid)} behind.` : over >= 2 ? `The damage came at the ${nth(worst + 1)}, a ${WORDS[String(over)]?.toLowerCase() ?? `${holes[worst].score}`}.` : bird.length ? `${cap(num(bird.length))} birdie${bird.length === 1 ? "" : "s"} on the day.` : "There were no birdies on the card."];
  const table = b.rows.slice(0, 5); if (!table.includes(me)) table[4] = me;
  return { mood: won ? "won" : d <= 2 ? "close" : "done", big: won ? me.tied ? "Co-champion" : "Champion" : d <= 2 ? `${cap(shots(d))} short` : `${me.tied ? "T" : ""}${nth(me.place)}`, small: won ? `${ev.name}, ${par(me.toPar)}` : champ ? `${champ.name} wins at ${par(champ.toPar)}` : ev.name, head, deck, body, table: table.map((x) => ({ place: (x.tied ? "T" : "") + x.place, name: x.name === "You" ? r.name : x.name, toPar: x.toPar ? (x.toPar > 0 ? "+" : "−") + Math.abs(x.toPar) : "E", you: x.you })) };
}
