// Which scene comes next, what you picked, and how your people show up afterwards. The words are in scenes.ts.
import { byId, hash, hsOf, spotOf, totals, versus, type Result, type Road } from "./rules";
import { bagOf, bank, betDue, betOn, placeBet, stakeOf } from "./money";
import { clock } from "./lived";
import { current } from "./firm";
import { college } from "./colleges";
import { natNow } from "./nationals";
import { schools } from "../bonus28";
import { caddie, SCENES, seen, WORDS, type Mem, type Scene, type Who } from "./scenes";

export { live, scenesOn, SKIPPED } from "./lived";
const now = clock;
export function memOf(r: Road): Mem {
  const s = spotOf(r), t = totals(r), c = college(r.college), x = r.results[r.results.length - 1], e = x && byId(x.ev), did = new Map((r.lived ?? []).map((l) => [l.id, l.pick])), tour = s.season > 0 && !s.setup && s.next[0] === "t", won = !!x && x.place === 1 && e?.stage === "tour" && x.ev !== "cup";
  return { name: r.name.split(" ")[0], last: r.name.split(" ").pop()!, nick: c?.nick ?? "team", school: c?.name ?? schools[r.school][0], next: s.next, hs: r.results.length < hsOf(r.results), col: !!byId(s.next).year, tour, season: s.season, slot: s.n, events: t.n, wins: t.tour, majors: t.majors, backs: s.backs, fifth: r.path === "fifth",
    did: (id) => did.get(id) ?? -1, at: (ev) => r.results.find((y) => y.ev === ev)?.place ?? 0, cole: versus(r), bank: bank(r), bag: bagOf(r), co: r.co ? { name: r.co.name, n: r.co.n, driver: current(r.co).find((p) => p.k === "driver")?.n ?? "", pros: r.co.pros.length } : null, fresh: won && e.major && t.majors === 1 ? "major" : won && t.tour === 1 ? "win" : s.lost && s.next === "b1" ? "card" : "" };
}
const LATER = ["first-win", "first-major", "lost-card"], ORDER = [...SCENES.filter((s) => LATER.includes(s.id)), ...SCENES.filter((s) => !LATER.includes(s.id))], GAP = 3;
/** The scene waiting before your next event, or null. One at a time, and on Tour there are always a few events in between. */
export function sceneNow(r: Road): Scene | null {
  if (!r.name || natNow(r) || (r.results.length >= hsOf(r.results) && !r.college) || spotOf(r).setup) return null;
  const at = now(r), had = r.lived ?? [], last = had[had.length - 1], m = memOf(r); if (had.some((l) => l.at === at)) return null;
  const rest = m.tour && last && at - last.at < GAP, year = Math.floor(at / 1000), ellie = had.filter((l) => SCENES.find((s) => s.id === l.id)?.who === "ellie").pop();
  return ORDER.find((s) => !seen(m, s.id) && (!rest || s.now) && !(s.who === "ellie" && ellie && Math.floor(ellie.at / 1000) >= year) && s.ok(m)) ?? null;
}

/** Cole's bet, as a scene. It isn't remembered like the others, so it can come back. */
const LINES = ["Low score this week takes it. He's already told the TV people.", "Same as always. Low score this week. He says you can back out if your putter's tired.", "He's written it on the ball in marker, so you can't say you didn't see it.", "No note. Just the ball, in your shoe."];
export function betScene(r: Road): Scene | null {
  if (!betDue(r)) return null; const k = stakeOf(r), n = `$${k >= 1e6 ? `${k / 1e6} million` : k.toLocaleString("en-US")}`, m = memOf(r), course = byId(m.next).course;
  return { id: "bet", who: "cole", ok: () => true, place: `c:${course}`, light: "dusk", prop: "ball", word: k >= 1e6 ? `$${k / 1e6}M` : `$${k / 1e3}K`, title: "Cole left you a ball", when: (x) => `Pro Tour, season ${x.season}`, text: LINES[hash(`${r.seed}:line:${now(r)}`) % LINES.length],
    picks: [{ label: "Take the bet", cost: k, then: `${n} says you finish ahead of Cole. You put the ball in your pocket.` }, { label: "Double it for junior golf", cost: k * 2, then: "The winner gives it all away. If that's you, you also get an extra box. Cole says he was going to suggest that." }, { label: "Hand it back", then: "\"Maybe next time,\" he says, loud enough for everybody." }] };
}
export const answerBet = placeBet;

// ---------- the people ----------
export interface Person { who: Who; name: string; about: string; now: string; }
/** Everybody you've met, and how things stand with them. */
export function yourPeople(r: Road): Person[] {
  const m = memOf(r), on = (w: Who) => SCENES.some((s) => s.who === w && seen(m, s.id)), out: Person[] = [], add = (who: Who, name: string, about: string, line: string) => { if (on(who)) out.push({ who, name, about, now: line }); };
  add("dad", "Dad", "Drove you to your first tryout", m.did("dad-shoebox") >= 0 ? "Has every scorecard you ever signed" : m.did("co-dad") === 0 ? "Runs your counter on Saturdays. Opens at six" : m.did("dad-knees") === 0 ? "Follows you in a cart with a horn" : m.did("dad-knees") === 1 ? "Claps for everybody from his chair by 18" : m.did("parents-house") === 0 ? "House paid off. Still clips coupons" : m.did("dad-state") === 0 ? "Walks every big round with you" : m.did("dad-state") === 1 ? "Waits for you by the 18th green" : "Up most of the night before every event");
  add("pell", "Coach Pell", "Your high school coach", m.did("full-circle") >= 0 ? "Sends you the kids who need a ride" : m.did("pell-range") >= 0 ? "Has a range named after him, and hates it" : m.did("pell-dawn") >= 0 ? "On the range at six, just for the quiet" : m.did("pell-letter") >= 0 ? "Writes you letters in pencil" : m.did("pell-last") === 0 ? "You promised him State" : "Working on your patience");
  add("benny", "Benny Ruiz", m.col || m.hs ? "The walk-on with the snacks" : "Your college teammate", caddie(m) ? m.did("benny-job") >= 0 ? "Your caddie, and nobody's accountant" : "Your caddie" : m.did("benny-bag") === 1 ? "Outside the ropes, writing down yardages" : m.did("benny-again") >= 0 || m.did("benny-bag") === 0 ? "Outside the ropes, waiting for you to call" : m.did("benny-ride") === 0 ? "Has the job if he wants it. He wants it" : m.did("benny-truth") === 0 ? "Thinking about being a caddie" : "Last in qualifying, first to dinner");
  add("maya", "Maya Okafor", "Your first college captain", m.did("maya-call") === 0 ? "Trusted you with the freshmen" : "Turned pro. Calls when she feels like it");
  const warm = [["cole-ball", 1], ["cole-desert", 0], ["cole-bucket", 0], ["cole-range", 0], ["cole-quit", 0]].filter(([id, k]) => m.did(id as string) === k).length, [a, b] = m.cole;
  add("cole", "Cole Haverford", "Your rival since high school", m.tour && a + b ? `${a > b ? `You lead him ${a} to ${b}` : b > a ? `He leads you ${b} to ${a}` : `You're tied at ${a}`}. ${warm >= 3 ? "He'd never say you're friends" : warm ? "Getting along, sort of" : "Nobody would call you friends"}` : warm >= 2 ? "Getting along, sort of" : "Still thinks your grip is weak");
  add("ellie", "Ellie Tran", m.did("ellie-pro") >= 0 ? "The kid from the rope" : "The kid by the rope", m.did("ellie-pro") >= 0 ? "On the Pro Tour, with tape on her grip" : m.did("ellie-college") >= 0 ? "Playing college golf" : m.did("ellie-newport") >= 0 ? "Practicing for when you're back in Newport" : m.did("ellie-letter") >= 0 ? "Charting every putt you hit on TV" : "Wants to know why you missed left");
  return out;
}
const pick = <T,>(xs: T[], r: Road, salt: string): T => xs[hash(`${r.seed}:${salt}:${now(r)}`) % xs.length];
/** Somebody to talk to you after an event, or null to leave it to Coach. */
export function wordAfter(r: Road, x: Result): { text: string; who: string } | null {
  const bet = betOn(r, clock(r) - 1); if (bet?.end !== undefined) return { text: bet.end > 0 ? bet.kids ? "Good. It's for the kids. I was going to let you win anyway." : "It's in the mail. Don't spend it on a grip lesson." : bet.end < 0 ? "I'll send you a picture of whatever I buy with it." : "A tie. So nobody's happy. Same time next month.", who: "Cole Haverford" };
  const ps = yourPeople(r).filter((p): p is Person & { who: Exclude<Who, "maya" | "you"> } => p.who !== "maya"); if (!ps.length || hash(`${r.seed}:word:${now(r)}`) % 4 === 0) return null;
  const p = pick(ps, r, "who"), k = x.place <= x.of * .25 ? 0 : x.place <= x.of * .6 ? 1 : 2; return { text: pick(WORDS[p.who][k], r, "say"), who: p.name };
}
