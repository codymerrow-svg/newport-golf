import { mulberry, type HoleRec } from "./engine/engine";

// Internet Invitational: 18 (or 9) holes of stroke play against three players from Cody's list. Their scores are
// estimates from the listed handicap and the Newport ratings, drawn once per seed, hole and player, so a reload can
// never reroll them. The order of the list is part of saved round ids: add to the end, never reorder.
export interface Guest { name: string; from: string; hcp: number; women?: true; } // hcp below zero = better than scratch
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
];
/** Course rating and slope for Blue, White, Gold. */
const MEN: [number, number][] = [[71.9, 127], [70, 125], [63.3, 105]], WOMEN: [number, number][] = [[76, 134], [73.9, 126], [69.1, 117]];
export const hcpText = (h: number): string => h < 0 ? "+" + (-h).toFixed(1) : h.toFixed(1);
/** Expected 18-hole score. A handicap is close to a player's good days, so an average round runs about two shots higher. */
export function expected(p: Guest, tee: number): number { const [r, s] = (p.women ? WOMEN : MEN)[tee] ?? MEN[1]; return r + (p.hcp + 2 + Math.max(0, p.hcp) * .1) * s / 113; }

export interface Invite { tee: number; ids: [number, number, number]; holes: 9 | 18; title: string; }
export const inviteId = (ids: number[], holes: 9 | 18, tee: number): string => `${holes === 9 ? "inv9" : "inv"}-${tee}-${ids.join("-")}-`;
export function invite(id = ""): Invite | null {
  const m = /^inv(9?)-([0-2])-(\d{1,2})-(\d{1,2})-(\d{1,2})-/.exec(id); if (!m) return null;
  const ids = [+m[3], +m[4], +m[5]] as [number, number, number];
  return ids.every((i) => GUESTS[i]) && new Set(ids).size === 3 ? { tee: +m[2], ids, holes: m[1] ? 9 : 18, title: "Internet Invitational" } : null;
}

export type Layout = { n: number; par: number }[];
export function guestScore(i: number, seed: number, hole: number, par: number, tee: number, coursePar: number): number {
  const p = GUESTS[i], r = mulberry((Math.imul(seed ^ 0x1a2b, 31) + hole * 7919 + (i + 1) * 104729) >>> 0); r();
  const mean = (expected(p, tee) - coursePar) / 18 + (par === 5 ? -.18 : par === 3 ? .06 : .03);
  const z = Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
  return Math.max(par === 3 ? par - 1 : par - 2, Math.min(par + 5, Math.round(par + mean + z * (.62 + .018 * Math.max(0, p.hcp)))));
}

export interface InviteRow { name: string; hcp: string; you: boolean; toPar: number; total: number; place: number; tied: boolean; cards: number[]; }
export interface InviteState { rows: InviteRow[]; you: InviteRow; played: number; done: boolean; line: string; }
/** Everyone is scored only through the holes you have finished. */
export function inviteState(v: Invite, seed: number, holes: HoleRec[], layout: Layout, coursePar: number): InviteState {
  const idx = layout.map((_, i) => i).filter((i) => holes[i]?.score != null), par = idx.reduce((t, i) => t + layout[i].par, 0);
  const row = (name: string, hcp: string, you: boolean, cards: number[]) => { const total = cards.reduce((a, b) => a + b, 0); return { name, hcp, you, cards, total, toPar: total - par, place: 1, tied: false }; };
  const rows: InviteRow[] = [row("You", "", true, idx.map((i) => holes[i].score as number)), ...v.ids.map((k) => row(GUESTS[k].name, hcpText(GUESTS[k].hcp), false, idx.map((i) => guestScore(k, seed, i, layout[i].par, v.tee, coursePar))))];
  for (const r of rows) { r.place = 1 + rows.filter((x) => x.total < r.total).length; r.tied = rows.some((x) => x !== r && x.total === r.total); }
  rows.sort((a, b) => a.total - b.total || Number(b.you) - Number(a.you));
  const you = rows.find((r) => r.you)!, played = idx.length, done = played === layout.length, fmt = (n: number) => n === 0 ? "E" : n > 0 ? "+" + n : String(n);
  const top = rows.find((r) => !r.you)!, pos = you.tied ? `T${you.place}` : ["", "1st", "2nd", "3rd", "4th"][you.place], best = `${top.name} ${fmt(top.toPar)}`;
  const line = !played ? "Four players, stroke play" : done ? (you.place > 1 ? `You finished ${pos} at ${fmt(you.toPar)}. ${best} won` : you.tied ? `Tied for the win at ${fmt(you.toPar)}` : `You won at ${fmt(you.toPar)}. Next: ${best}`) : `You: ${pos}, ${fmt(you.toPar)} · ${best} thru ${played}`;
  return { rows, you, played, done, line };
}
