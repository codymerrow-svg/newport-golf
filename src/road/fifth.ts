// A fifth year of college for a reason: stay as captain, join a favorite, or build a school nobody has heard of.
// Each one has its own number to look after. It's worked out from the events you've played, so nothing extra is saved but the reason.
import { mulberry } from "../engine/engine";
import { college, COLLEGES, type College } from "./colleges";
import { bracket } from "./nationals";
import { byId, hash, type Result, type Road, type RoadEvent } from "./rules";

export type Why = "stay" | "gun" | "build";
export const WHYS: readonly Why[] = ["stay", "gun", "build"];
const nth = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
/** A place as if 40 were playing. */
const of40 = (x: Result): number => Math.max(1, x.of > 40 ? Math.ceil(x.place * 40 / x.of) : x.place);
export const SPOTS = 5, NEED = 30, FROM = 68;
const mine = (r: Road, n = r.results.length): Result[] => r.results.slice(0, n).filter((x) => byId(x.ev).year === 5);

/** Captain: how good your teammates have become, out of 100. Your good rounds lift them. */
const lift = (p: number): number => p <= 5 ? 16 : p <= 10 ? 11 : p <= 20 ? 6 : 1;
export const teamOf = (r: Road, n?: number): number => Math.min(100, mine(r, n).reduce((t, x) => t + lift(of40(x)), 50));
/** Hired gun: your spot in the lineup. Five play. The last two events count. */
export const spotIn = (r: Road, n?: number): number => { const xs = mine(r, n).slice(-2); if (!xs.length) return 5; const s = (x: Result) => 1 + of40(x) / 4.5, a = xs.length > 1 ? s(xs[1]) * .65 + s(xs[0]) * .35 : s(xs[0]); return Math.max(1, Math.min(9, Math.round(a))); };
/** Build it: where the school is ranked. The top 30 go to Nationals. */
const climb = (p: number): number => p === 1 ? 22 : p <= 3 ? 18 : p <= 5 ? 16 : p <= 10 ? 13 : p <= 20 ? 7 : p <= 30 ? 2 : -3;
export const rankOf = (r: Road, n?: number): number => mine(r, n).reduce((t, x) => Math.max(1, t - climb(of40(x))), FROM);

/** You play this one as an individual: you lost your spot, or your school didn't make Nationals. */
export const alone = (r: Road, ev: RoadEvent): boolean => r.path === "fifth" && ev.year === 5 && !ev.nat && (r.why === "gun" ? spotIn(r) > SPOTS : r.why === "build" && ev.id === "n5" && rankOf(r) > NEED);
/** How much better than usual your teammates play for a captain, per hole. */
export const captain = (r: Road): number => r.path === "fifth" && r.why === "stay" ? (teamOf(r) - 50) * .0009 : 0;
/** Extra Hall of Fame points for doing it the hard way. */
export const builder = (r: Road): number => r.why !== "build" ? 0 : (r.nat ?? []).some((n) => n.yr === 5 && n.rd === 3 && n.us > n.them) ? 50 : r.results.some((x) => x.ev === "n5" && !x.solo) ? 10 : 0;

export interface Offer { why: Why; c: College; name: string; line: string; win: string; risk: string; go: string; }
export function fifthWays(r: Road): Offer[] {
  const me = college(r.college); if (!me) return []; const b = bracket(r, 4), been = new Set([r.college, ...(r.moves ?? []).map((m) => m.from)]), rnd = mulberry(hash(`${r.seed}:fifth`)); rnd();
  const pick = (stars: number): College => { const xs = COLLEGES.filter((c) => c.stars === stars && !been.has(c.key)), ys = xs.length ? xs : COLLEGES.filter((c) => c.stars === stars && c.key !== r.college); return ys[Math.floor(rnd() * ys.length)]; }, champ = b && b.champ >= 0 ? COLLEGES[b.champ] : null, gun = champ && champ.stars === 3 && !been.has(champ.key) ? champ : pick(3), build = pick(1);
  const last = (r.nat ?? []).filter((n) => n.yr === 4).slice(-1)[0], won = last && last.rd === 3 && last.us > last.them, mateName = `the ${me.nick}`;
  return [
    { why: "stay", c: me, name: won ? "Defend it" : "Finish what you started", go: "Stay as captain", win: won ? "a second title in a row" : "a team title with the people you started with", risk: "nobody new is coming to help",
      line: won ? `You won it all with ${mateName}. Come back as captain and do it again.` : last ? `The ${COLLEGES[last.foe].nick} beat you in the ${["", "quarterfinal", "semifinal", "final"][last.rd]}. Come back to ${mateName} as captain.` : `${me.nick[0].toUpperCase() + me.nick.slice(1)} seniors don't usually get another shot at Nationals. Come back as captain.` },
    { why: "gun", c: gun, name: "Hired gun", go: `Join the ${gun.nick}`, win: "the strongest teammates in the country", risk: "play badly and you lose your spot in the lineup", line: `${gun === champ ? "They just won the national title." : "One of the best teams in the country."} They expect to win again, and you took somebody's spot.` },
    { why: "build", c: build, name: "Build it", go: `Join the ${build.nick}`, win: "the most Hall of Fame points", risk: "weak teammates, and you might not make Nationals", line: `${build.name} has never made Nationals. They're ranked ${nth(FROM)}. Change that.` },
  ];
}

export interface Fifth { title: string; meter: string; val: string; full: number; how: string; quote: string; who: string; say: (x: Result) => string; warn: string; }
/** Everything the fifth-year card shows right now. */
export function fifthCard(r: Road): Fifth | null {
  if (r.path !== "fifth" || !r.why) return null; const n = mine(r).length, upTo = (x: Result) => r.results.indexOf(x), q = (xs: string[]) => xs[Math.min(xs.length - 1, n)];
  if (r.why === "stay") { const t = teamOf(r); return { title: "Captain", meter: "Your team", val: `${t}`, full: Math.round(t / 10), how: "You lead by example. Every good round makes your four teammates better for the next event.", warn: "",
    quote: q(["Everybody stayed. Nobody said why. They didn't have to.", "They're on the range before me now. I don't love getting up that early.", "The freshmen walk like you. It's a little much.", "Whatever happens this week, they'll tell people they played with you."]), who: "Coach", say: (x) => `${nth(x.place)}. Team up ${Math.min(100, teamOf(r, upTo(x) + 1)) - teamOf(r, upTo(x))}.` }; }
  if (r.why === "gun") { const s = spotIn(r); return { title: "The new guy", meter: "Your spot in the lineup", val: nth(s), full: Math.max(1, 11 - s - (s > SPOTS ? 2 : 0)), how: `Five play, and nine want to. Drop to sixth and you play the next event on your own, with no team.`, warn: s > SPOTS ? `You're out of the lineup, so you play this one as an individual.${n < 3 ? " Play well and you're back in." : ""}` : s === SPOTS && n ? "You have the last spot. Somebody wants it." : "",
    quote: q(["I'm not mad at you. I'm just going to beat you every Tuesday.", "Okay. You can play. I still want it back.", "I've started telling people I let you have the spot.", "Win it, and I'll stop bringing it up. Probably."]), who: "The guy whose spot you took", say: (x) => { const k = spotIn(r, upTo(x) + 1); return `${nth(x.place)}. ${k > SPOTS ? spotIn(r, upTo(x)) > SPOTS ? "Still out of the lineup." : "You lost your spot." : `${nth(k)} in the lineup.`}`; } }; }
  const k = rankOf(r), off = alone(r, byId("n5")); return { title: "From nowhere", meter: "National ranking", val: nth(k), full: Math.max(1, Math.min(10, Math.round(10 - (k - 1) / 7.5))), how: `The top ${NEED} schools go to Nationals. Every event you play well moves the whole school up.`, warn: n === 3 && off ? `You finished ${nth(k)}, and only the top ${NEED} schools go. You got in on your own, so you play as an individual.` : n === 3 ? `You did it. ${college(r.college)?.name} is going to Nationals for the first time.` : "",
    quote: q(["The van's air conditioning works now. So that's already a big year for us.", "Somebody asked for a team picture. I had to ask who he was asking.", "We ordered new shirts. Real ones, with collars.", off ? "We'll get there. You moved the line, and nobody here forgets that." : "I keep looking at the rankings in case they change it back."]), who: "Coach", say: (x) => { const a = rankOf(r, upTo(x)), b = rankOf(r, upTo(x) + 1); return `${nth(x.place)}. ${b < a ? `Up from ${nth(a)} to ${nth(b)}.` : b > a ? `Down to ${nth(b)}.` : "No change."}`; } };
}
