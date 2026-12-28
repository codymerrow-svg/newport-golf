import { mulberry, type HoleRec, type RoundRec } from "./engine/engine";
import { awayCourse } from "./away";

// Celebrity Invitational (its saved ids still say "inv"): 18 (or 9) holes of stroke play against three players from Cody's list. Their scores are
// estimates from the listed handicap and the Newport ratings, drawn once per seed, hole and player, so a reload can
// never reroll them. The order of the list is part of saved round ids: add to the end, never reorder.
export interface Guest { name: string; from: string; hcp: number; women?: true; celeb?: true; guess?: true; } // guess = no public handicap, so ours is an estimate; hcp below zero = better than scratch
const g = (name: string, from: string, hcp: number, women?: true): Guest => ({ name, from, hcp, ...(women ? { women } : {}) });
export const CELEBS = 50; // the first 50 are celebrities and athletes, the rest are golf creators
export const GUESTS: Guest[] = [
  g("Tony Romo", "Former NFL Quarterback", -1.2),
  g("Steph Curry", "NBA Guard", -1),
  g("John Smoltz", "Hall of Fame MLB Pitcher", -1),
  g("Joe Pavelski", "Former NHL Forward", 0),
  g("Gareth Bale", "Former Pro Soccer Player", 0.5),
  g("Justin Timberlake", "Musician / Actor", 1),
  g("Vince Gill", "Musician", 1.2),
  g("Michael Jordan", "NBA Legend", 1.3),
  g("Johnny Manziel", "Former NFL Quarterback", 1.7),
  g("Matt Ryan", "Former NFL Quarterback", 1.9),
  g("Alice Cooper", "Musician", 2),
  g("Catherine Bell", "Actress", 2, true),
  g("Andrew Santino", "Comedian / Actor", 2.1),
  g("Ryan Whitney", "Former NHL Defenseman", 2.1),
  g("Andriy Shevchenko", "Former Pro Soccer Player", 2.8),
  g("Ray Allen", "Hall of Fame NBA Guard", 3),
  g("Tom Holland", "Actor", 3),
  g("J.R. Smith", "Former NBA Guard", 3.3),
  g("Peyton Manning", "Hall of Fame NFL Quarterback", 3.5),
  g("Kenny G", "Musician", 3.5),
  g("Harry Kane", "Pro Soccer Player", 3.7),
  g("Keith Yandle", "Former NHL Defenseman", 3.8),
  g("Aaron Rodgers", "NFL Quarterback", 4),
  g("Robbie Gould", "Former NFL Kicker", 4),
  g("Chris O'Donnell", "Actor", 4.5),
  g("Roger Clemens", "Former MLB Pitcher", 5.2),
  g("Henrik Lundqvist", "Hall of Fame NHL Goalie", 6),
  g("Alan Shearer", "Former Pro Soccer Player", 6),
  g("Samuel L. Jackson", "Actor", 6.9),
  g("Don Cheadle", "Actor", 7),
  g("Mark Wahlberg", "Actor", 7),
  g("Patrick Mahomes", "NFL Quarterback", 7),
  g("Darius Rucker", "Musician", 7),
  g("Justin Gaethje", "UFC Lightweight", 7.1),
  g("Bill Murray", "Actor / Comedian", 7.2),
  g("Peter Forsberg", "Hall of Fame NHL Center", 7.5),
  g("Tom Brady", "Hall of Fame NFL Quarterback", 8),
  g("Niall Horan", "Musician", 8),
  g("Dennis Quaid", "Actor", 8),
  g("Kurt Russell", "Actor", 8.2),
  g("Wayne Gretzky", "Hall of Fame NHL Center", 9),
  g("Dirk Nowitzki", "Hall of Fame NBA Forward", 9),
  g("Matt Damon", "Actor", 9),
  g("Justin Bieber", "Musician", 10),
  g("Jason Williams", "Former NBA Guard", 10.7),
  g("Kevin Costner", "Actor", 11.4),
  g("Larry David", "Comedian / Writer", 13.6),
  g("Jon Gruden", "Former NFL Head Coach", 13.7),
  g("Adam Sandler", "Actor / Comedian", 16),
  g("Charles Barkley", "Hall of Fame NBA Forward", 28),
  g("Bryson DeChambeau", "YouTube golf", -9.2),
  g("Jason Day", "The Lads", -8.7),
  g("Ian Poulter", "Ian Poulter - The Postman", -8),
  g("Brad Dalke", "Brad Dalke / Good Good", -7.8),
  g("Sean Walsh", "Good Good / Sean Walsh", -7.8),
  g("Ryan Ruffels", "The Lads / Internet Invitational", -6.9),
  g("Pavan Sagoo", "YouTube golf", -6.8),
  g("Wesley Bryan", "Bryan Bros Golf", -6.2),
  g("Chance Taylor", "chance taylor", -5.6),
  g("Jean-Philippe Mehu", "ParYard Golf", -5.4),
  g("Mathias Johansson", "Not Another Bogey", -5.3),
  g("Micah Morris", "YouTube golf", -5.1),
  g("Luke Toomey", "Tooms Golf", -5.1),
  g("George Bryan", "Bryan Bros Golf", -4.8),
  g("James Robinson", "Rick Shiels Golf", -4.5),
  g("Garrett Clark", "Good Good / GM Golf", -4.1),
  g("Luke Kwon", "Luke Kwon Golf", -4.1),
  g("Kyle Berkshire", "YouTube golf", -4),
  g("Evan Thompson", "YouTube golf", -3.8),
  g("Peter Finch", "Peter Finch Golf", -3.7),
  g("Taco", "Taco Golf", -3.7),
  g("Josh Kelley", "Josh Kelley Golf", -3.6),
  g("Sam Heung Min", "Sam Heung Min Golf", -3.5),
  g("Marissa Wenzler", "Good Good Girls", -3.4, true),
  g("Iona Stephen", "On the Road with Iona", -3.3, true),
  g("Big John", "Big John / Internet Invitational", -3.2),
  g("Paige Spiranac", "YouTube golf", -3.2, true),
  g("Jimmy Bullard", "GOLF LIFE", -2.8),
  g("Ben Kruper", "Ben Kruper Golf", -2.8),
  g("Roger Steele", "YouTube golf", -2.8),
  g("Rick Shiels", "Rick Shiels Golf", -2.6),
  g("Cole Lantz", "BustaJack Golf", -2.4),
  g("Claire Hogle", "YouTube golf", -2.3, true),
  g("Grant Horvat", "Grant Horvat Golf", -2.2),
  g("Martin Borgmeier", "YouTube golf", -2.1),
  g("Mason Nutt", "BustaJack Golf", -2.1),
  g("Zac Radford", "YouTube golf", -1.8),
  g("Seb Carmichael-Brown", "Seb On Golf", -1.3),
  g("Malosi Togisala", "Good Good", -1),
  g("Sara Winter", "Sara Winter Golf", -0.8, true),
  g("Kai Trump", "YouTube golf", -0.7, true),
  g("Jake Adams", "Country Club Adjacent", 0.1),
  g("Fat Perez", "Bob Does Sports", 0.3),
  g("Sabrina Andolpho", "Golf Girl Games", 0.4, true),
  g("Matt Scharff", "Good Good", 1.1),
  g("Bubbie Broders", "Good Good", 3.6),
  g("Riggs", "Fore Play Golf", 4.1),
  g("Frankie Borrelli", "Fore Play Golf", 5.3),
  g("Joey Cold Cuts", "Bob Does Sports", 10.5),
  g("Robby Berger", "Bob Does Sports", 12.9),
  { ...g("Ian Machado Garry", "UFC Welterweight", 4), celeb: true }, // his own team's site and a 2025 interview both say 4
  { ...g("Jon Anik", "UFC Play-by-Play / Anik & Florian", 15), celeb: true, guess: true },
  { ...g("Daniel Cormier", "UFC Hall of Famer / Commentator", 22), celeb: true, guess: true },
];
export const isCeleb = (i: number): boolean => i < CELEBS || !!GUESTS[i].celeb;
/** Course rating and slope for Blue, White, Gold. */
const MEN: [number, number][] = [[71.9, 127], [70, 125], [63.3, 105]], WOMEN: [number, number][] = [[76, 134], [73.9, 126], [69.1, 117]];
export const hcpText = (h: number): string => h < 0 ? "+" + (-h).toFixed(1) : h.toFixed(1);
const NEWPORT_YARDS = [6415, 6005, 4741];
/** Rating and slope for a venue. Away from Newport the rating moves with length, the way the USGA's own distance formula does (a shot for every 220 yards, 180 for women). */
function rated(women: boolean | undefined, tee: number, venue = ""): [number, number] {
  const [r, s] = (women ? WOMEN : MEN)[tee] ?? MEN[1], c = venue ? awayCourse(venue) : null;
  return c ? [r + (c.yards[tee] - NEWPORT_YARDS[tee]) / (women ? 180 : 220), s] : [r, s];
}
/** Expected 18-hole score. A handicap is close to a player's good days, so an average round runs about two shots higher. */
export function expected(p: Guest, tee: number, venue = ""): number { const [r, s] = rated(p.women, tee, venue); return r + (p.hcp + 2 + Math.max(0, p.hcp) * .1) * s / 113; }

export type InviteKind = "stroke" | "season" | "scramble";
export interface Invite { kind: InviteKind; tee: number; ids: [number, number, number]; holes: 9 | 18; title: string; /** Another course's id, or "" for Newport. */ venue: string; season?: { tag: string; round: number }; }
const CODE: Record<InviteKind, string> = { stroke: "inv", season: "ivs", scramble: "scr" };
export const SEASON_ROUNDS = 4, SEASON_POINTS = [10, 6, 4, 2];
export const TITLES: Record<InviteKind, string> = { stroke: "Celebrity Invitational", season: "Invitational Season", scramble: "Two-Man Scramble" };
/** Id prefix. A season adds its tag and the round number; its scores are seeded from those, so a round can't be rerolled. Away from Newport the course goes in front. */
export const inviteId = (ids: number[], holes: 9 | 18, tee: number, kind: InviteKind = "stroke", tag = "", round = 1, venue = ""): string => `${venue ? `away-${venue}-celeb0-${holes === 9 ? "front" : "all"}-` : ""}${CODE[kind]}${holes === 9 ? "9" : ""}-${tee}-${ids.join("-")}-${kind === "season" ? `${tag}-${round}-` : ""}`;
/** Where it can be played: Las Vegas first, then home, then every other 18-hole course. */
export const VENUES: { id: string; name: string }[] = [{ id: "neonorbit", name: "Las Vegas" }, { id: "", name: "Newport" }];
export const venueName = (id: string): string => id ? awayCourse(id)?.name ?? "" : "Newport";
export function invite(id = ""): Invite | null {
  const at = /^away-([a-z0-9]+)-celeb0-(?:all|front)-/.exec(id), venue = at?.[1] ?? ""; if (venue && awayCourse(venue)?.holes !== 18) return null; if (at) id = id.slice(at[0].length);
  const m = /^(inv|ivs|scr)(9?)-([0-2])-(\d{1,3})-(\d{1,3})-(\d{1,3})-(?:([a-z0-9]{4,12})-([1-4])-)?/.exec(id); if (!m) return null;
  const kind: InviteKind = m[1] === "ivs" ? "season" : m[1] === "scr" ? "scramble" : "stroke", ids = [+m[4], +m[5], +m[6]] as [number, number, number];
  if (!ids.every((i) => GUESTS[i]) || new Set(ids).size !== 3 || (kind === "season" && !m[7])) return null;
  return { kind, tee: +m[3], venue, ids, holes: m[2] ? 9 : 18, title: kind === "season" ? `Invitational Season, round ${m[8]}` : TITLES[kind], ...(kind === "season" ? { season: { tag: m[7], round: +m[8] } } : {}) };
}
export const inviteSeed = (v: Invite): number | null => { if (!v.season) return null; let h = 2166136261; for (const c of v.season.tag + ":" + v.season.round) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 1e9; };

/** Names short enough for a strip across the top of a phone. */
export function shortNames(ids: readonly number[]): string[] {
  const last = ids.map((i) => { const n = GUESTS[i].name, w = n.split(" ").pop()!; return w.length < 3 || /^(Big|Fat|Joey) /.test(n) ? n : w; });
  return last.map((n, k) => last.filter((x) => x === n).length > 1 ? GUESTS[ids[k]].name[0] + ". " + n : n);
}

export type Layout = { n: number; par: number }[];
function draw(key: number, seed: number, hole: number, par: number, over: number, sd: number): number {
  const r = mulberry((Math.imul(seed ^ 0x1a2b, 31) + hole * 7919 + key * 104729) >>> 0); r();
  const mean = over / 18 + (par === 5 ? -.18 : par === 3 ? .06 : .03);
  const z = Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
  return Math.max(par === 3 ? par - 1 : par - 2, Math.min(par + 5, Math.round(par + mean + z * sd)));
}
export function guestScore(i: number, seed: number, hole: number, par: number, tee: number, coursePar: number, venue = ""): number {
  const p = GUESTS[i]; return draw(i + 1, seed, hole, par, expected(p, tee, venue) - coursePar, .62 + .018 * Math.max(0, p.hcp));
}
/** A two-man scramble score: 35% of the lower handicap plus 15% of the higher, and about seven shots for always playing the better ball. */
export function teamExpected(a: number, b: number, tee: number, venue = ""): number {
  const p = [GUESTS[a], GUESTS[b]], c = p.map((x) => rated(x.women, tee, venue)), lo = Math.min(p[0].hcp, p[1].hcp), hi = Math.max(p[0].hcp, p[1].hcp);
  return (c[0][0] + c[1][0]) / 2 - 7 + (.35 * lo + .15 * hi) * (c[0][1] + c[1][1]) / 226;
}
export const teamScore = (a: number, b: number, seed: number, hole: number, par: number, tee: number, coursePar: number, venue = ""): number => draw(a * 100 + b + 1, seed, hole, par, teamExpected(a, b, tee, venue) - coursePar, .52);

export interface InviteRow { name: string; short: string; hcp: string; you: boolean; toPar: number; total: number; place: number; tied: boolean; cards: number[]; }
export interface InviteState { rows: InviteRow[]; you: InviteRow; played: number; done: boolean; line: string; }
/** Everyone is scored only through the holes you have finished. */
export function inviteState(v: Invite, seed: number, holes: HoleRec[], layout: Layout, coursePar: number): InviteState {
  const idx = layout.map((_, i) => i).filter((i) => holes[i]?.score != null), par = idx.reduce((t, i) => t + layout[i].par, 0), short = shortNames(v.ids);
  const row = (name: string, sh: string, hcp: string, you: boolean, cards: number[]) => { const total = cards.reduce((a, b) => a + b, 0); return { name, short: sh, hcp, you, cards, total, toPar: total - par, place: 1, tied: false }; };
  const mine = idx.map((i) => holes[i].score as number), scr = v.kind === "scramble", [a, b, c] = v.ids;
  const rows: InviteRow[] = scr
    ? [row(`You & ${short[0]}`, `You & ${short[0]}`, "", true, mine), row(`${short[1]} & ${short[2]}`, `${short[1]} & ${short[2]}`, "", false, idx.map((i) => teamScore(b, c, seed, i, layout[i].par, v.tee, coursePar, v.venue)))]
    : [row("You", "You", "", true, mine), ...[a, b, c].map((k, n) => row(GUESTS[k].name, short[n], hcpText(GUESTS[k].hcp), false, idx.map((i) => guestScore(k, seed, i, layout[i].par, v.tee, coursePar, v.venue))))];
  for (const r of rows) { r.place = 1 + rows.filter((x) => x.total < r.total).length; r.tied = rows.some((x) => x !== r && x.total === r.total); }
  rows.sort((x, y) => x.total - y.total || Number(y.you) - Number(x.you));
  const you = rows.find((r) => r.you)!, played = idx.length, done = played === layout.length, fmt = (n: number) => n === 0 ? "E" : n > 0 ? "+" + n : String(n);
  const top = rows.find((r) => !r.you)!, pos = you.tied ? `T${you.place}` : ["", "1st", "2nd", "3rd", "4th"][you.place], best = `${top.name} ${fmt(top.toPar)}`;
  const line = !played ? (scr ? "Two teams, best ball of every shot" : "Four players, stroke play")
    : done && scr ? (you.tied ? `Tied at ${fmt(you.toPar)}` : you.place === 1 ? `Your team won at ${fmt(you.toPar)}. ${best}` : `Your team lost at ${fmt(you.toPar)}. ${best}`)
    : done ? (you.place > 1 ? `You finished ${pos} at ${fmt(you.toPar)}. ${best} won` : you.tied ? `Tied for the win at ${fmt(you.toPar)}` : `You won at ${fmt(you.toPar)}. Next: ${best}`)
    : scr ? `Your team ${fmt(you.toPar)} · ${best} thru ${played}` : `You: ${pos}, ${fmt(you.toPar)} · ${best} thru ${played}`;
  return { rows, you, played, done, line };
}

// ---------- season: the same four players over four rounds ----------
export interface SeasonRow { name: string; you: boolean; pts: number; toPar: number; rounds: string[]; }
export interface SeasonState { v: Invite; tag: string; played: number; next: number | null; rows: SeasonRow[]; champion: SeasonRow | null; }
/** Standings come from the saved rounds themselves, so they follow a career to another phone. */
export function seasonState(v: Invite, saved: readonly RoundRec[], layout: Layout, coursePar: number): SeasonState {
  const tag = v.season!.tag, rows: SeasonRow[] = [{ name: "You", you: true, pts: 0, toPar: 0, rounds: [] }, ...v.ids.map((i) => ({ name: GUESTS[i].name, you: false, pts: 0, toPar: 0, rounds: [] as string[] }))]; let next: number | null = null, played = 0;
  for (let n = 1; n <= SEASON_ROUNDS; n++) {
    const rec = saved.find((r) => { const x = invite(r.id); return x?.season?.tag === tag && x.season.round === n && r.holes.length === v.holes && r.holes.every((h) => h?.score != null); });
    if (!rec) { next ??= n; continue; }
    const x = invite(rec.id)!, st = inviteState(x, inviteSeed(x)!, rec.holes, layout.slice(0, v.holes), coursePar); played++;
    for (const r of st.rows) { const same = st.rows.filter((q) => q.place === r.place).length; let p = 0; for (let k = 0; k < same; k++) p += SEASON_POINTS[r.place - 1 + k]; p /= same; // tied players split the points
      const row = rows.find((q) => q.name === r.name)!; row.pts += p; row.toPar += r.toPar; row.rounds.push(p % 1 ? p.toFixed(1) : String(p)); }
  }
  rows.sort((a, b) => b.pts - a.pts || a.toPar - b.toPar || Number(b.you) - Number(a.you));
  return { v, tag, played, next, rows, champion: next === null ? rows[0] : null };
}
/** The season under way: the one stored on this phone, else the newest unfinished one in the saved rounds. "-" means none on purpose. */
export function currentSeason(stored: string | null, saved: readonly RoundRec[]): Invite | null {
  if (stored === "-") return null;
  const v = stored ? invite(stored) : null; if (v?.season) return v;
  for (let i = saved.length - 1; i >= 0; i--) { const x = invite(saved[i]?.id); if (x?.season) return saved.filter((r) => invite(r.id)?.season?.tag === x.season!.tag).length < SEASON_ROUNDS ? x : null; }
  return null;
}

// ---------- rounds away from Newport: kept in this mode only, out of the Newport round history ----------
const KEY = "newport-celeb-v1";
export interface CelebRound extends RoundRec { pars: number[]; }
export function celebRounds(): CelebRound[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(x) ? x.filter((r) => r && invite(r.id)?.venue && Array.isArray(r.holes) && Array.isArray(r.pars)) : []; } catch { return []; } }
export function saveCeleb(r: CelebRound): void { const all = celebRounds(); if (all.some((x) => x.id === r.id)) return; try { localStorage.setItem(KEY, JSON.stringify([...all, r].slice(-60))); } catch { /* storage is optional */ } }
