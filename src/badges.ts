import type { RoundRec } from "./engine/engine";
import { dayGeos, levelOf } from "./engine/engine";
import { completedRounds, fullRounds } from "./career";
import { tourPro } from "./tour";
import { wonKey, EVENTS, trophies } from "./season";
import { TOURS } from "./tours";
import { routes, schools } from "./bonus28";
import { arcade } from "./arcade";
import { PROS } from "./tour";

// 199 badges. They come from saved rounds, then stick in the profile once earned. Rounds as a tour pro only count for the tour-pro badges.
export interface Badge { id: string; name: string; how: string; group: string; }
export const GROUPS = ["Scoring", "Birdies and eagles", "Tee to green", "Putting", "Rounds played", "Streaks and days", "Newport holes", "Local Legend", "Bonus games"] as const;
/** Everything a badge can look at. */
interface Facts {
  comp: number; full: number; nines: number; birdies: number; pars: number; eagles: number; aces: number; bestB: number; runB: number; runP: number; runF: number; runG: number; run1: number; girs: number; ones: number;
  low18: number; low9: number; putts18: number; putts9: number; tees: Set<number>; redTees: Set<number>; birdied: Set<number>; days: number; dailies: number; flags: Set<string>; troph: number; golds: number; level: number; done: Set<string>;
}
type Def = Badge & { ok: (f: Facts) => boolean };
const D: Def[] = [];
const add = (group: typeof GROUPS[number], id: string, name: string, how: string, ok: (f: Facts) => boolean) => { D.push({ id, name, how, group, ok }); };
/** A ladder of badges on one number. Rows are "goal name". */
const ladder = (group: typeof GROUPS[number], id: string, how: (n: number) => string, get: (f: Facts) => number, rows: string, low = false) => rows.split("|").forEach((r) => { const [g, ...n] = r.trim().split(" "), v = +g; add(group, id + g, n.join(" "), how(v), (f) => low ? get(f) <= v : get(f) >= v); });
const tp = (n: number) => n === 0 ? "even par" : n > 0 ? `+${n}` : `${n}`;

// The original nineteen keep their ids, so nobody loses one.
add("Rounds played", "first18", "On the Card", "Finish 18 holes", (f) => f.full > 0);
add("Tee to green", "fair5", "Straight Arrow", "Hit 5 fairways in a row", (f) => f.runF >= 5);
add("Putting", "no3putt", "Silk Hands", "18 holes with no three-putt", (f) => f.flags.has("no3"));
add("Birdies and eagles", "bird3", "Heater", "3 birdies or better in a row", (f) => f.runB >= 3);
add("Scoring", "clean9", "Clean Nine", "9 straight holes at par or better", (f) => f.runP >= 9);
add("Tee to green", "gir12", "Dartboard", "Hit 12 greens in 18 holes", (f) => f.girs >= 12);
add("Birdies and eagles", "eagle", "Eagle Eye", "Make an eagle", (f) => f.eagles > 0);
add("Birdies and eagles", "ace", "Ace", "Make a hole in one", (f) => f.aces > 0);
add("Scoring", "under", "In the Red", "Break par over 18", (f) => f.low18 < 0);
add("Newport holes", "allbird", "Full Set", "Birdie every hole at Newport, any round", (f) => f.birdied.size === 18);
add("Rounds played", "r25", "Regular", "Finish 25 rounds", (f) => f.comp >= 25);
add("Streaks and days", "day3", "Three in a Row", "Play 3 days running", (f) => f.days >= 3);
add("Streaks and days", "day7", "Every Day", "Play 7 days running", (f) => f.days >= 7);
add("Bonus games", "matchwin", "Giant Killer", "Beat a tour pro at match play", (f) => f.done.has("won_match"));
add("Local Legend", "rivalwin", "Lunch Is Served", "Win all five rival matches", (f) => [0, 1, 2, 3, 4].every((i) => f.done.has("rival_" + i)));
add("Bonus games", "cupwin", "Live Free or Die", "Win the Twin State Cup", (f) => f.done.has("won_cup"));
add("Bonus games", "gameswin", "Settle Up", "Win at Skins, Nassau and Stableford", (f) => ["won_skins", "won_nassau", "won_points"].every((k) => f.done.has(k)));
add("Bonus games", "weekly", "Tournament Tested", "Finish a Weekly Tournament", (f) => f.flags.has("weekly"));
add("Local Legend", "season", "Season Champion", "Win the Newport Open", (f) => f.done.has("ev_open"));

// Scoring (18 holes, 9 holes, clean cards)
ladder("Scoring", "s18_", (n) => `Shoot ${tp(n)} or better over 18`, (f) => f.low18, "20 Broke the Seal|10 Ten Over Club|5 Handful|0 Dead Even|-3 Three Deep|-5 Low Fives|-7 Lucky Sevens|-10 Double Digits|-15 Career Day|-18 Unreal", true);
ladder("Scoring", "s9_", (n) => `Shoot ${tp(n)} or better over 9`, (f) => f.low9, "5 Nine and Fine|2 Tidy Nine|0 Level Nine|-2 Pair of Red|-3 Hat Trick Nine|-4 Four Under Pressure|-6 Six Pack", true);
ladder("Scoring", "runp_", (n) => `${n} straight holes at par or better`, (f) => f.runP, "5 No Damage|12 Twelve Clean|18 Spotless");
add("Scoring", "nodouble", "Damage Control", "18 holes with nothing worse than bogey", (f) => f.flags.has("nodouble"));
add("Scoring", "bounce", "Bounce Back", "Birdie right after a bogey or worse", (f) => f.flags.has("bounce"));
add("Scoring", "backbetter", "Second Half Team", "Beat your front nine by 5 on the back", (f) => f.flags.has("back5"));
add("Scoring", "mirror", "Mirror Image", "Same score on both nines", (f) => f.flags.has("mirror"));
add("Scoring", "allpar3", "Short and Sweet", "Par or better on every par 3 in a round of 18", (f) => f.flags.has("p3"));
add("Scoring", "allpar5", "Long Division", "Birdie or better on every par 5 in a round of 18", (f) => f.flags.has("p5"));
add("Scoring", "closer", "Strong Finish", "Birdie the last hole of an 18-hole round", (f) => f.flags.has("closer"));
add("Scoring", "opener", "Hot Start", "Birdie the first hole of an 18-hole round", (f) => f.flags.has("opener"));
// Birdies and eagles
ladder("Birdies and eagles", "birds_", (n) => n === 1 ? "Make your first birdie" : `Make ${n} birdies or better in all`, (f) => f.birdies, "1 First Feather|25 Small Flock|50 Fifty Feathers|100 Aviary|200 Migration|500 Audubon|1000 A Thousand Wings");
ladder("Birdies and eagles", "inrd_", (n) => `${n} birdies or better in one round`, (f) => f.bestB, "3 Three Little Birds|4 Four Alarm|5 Fistful|6 Half Dozen|8 Eight Is Great|10 Ten Bird Day");
ladder("Birdies and eagles", "runb_", (n) => `${n} birdies or better in a row`, (f) => f.runB, "2 Back to Back|4 On Fire|5 Call the Fire Dept");
ladder("Birdies and eagles", "eag_", (n) => `Make ${n} eagles or better in all`, (f) => f.eagles, "2 Nesting Pair|5 Convocation|10 Talon Show|20 Eagle Scout");
ladder("Birdies and eagles", "ace_", (n) => `Make ${n} holes in one`, (f) => f.aces, "2 Lightning Twice|3 Drinks On You|5 Not Even Fair");
// Tee to green
ladder("Tee to green", "runf_", (n) => `Hit ${n} fairways in a row`, (f) => f.runF, "3 Short Grass|8 Down the Pipe|10 Railroad Tracks");
add("Tee to green", "fw9", "Fairway Nine", "Hit every fairway in a 9-hole round", (f) => f.flags.has("fw9"));
add("Tee to green", "fw18", "Never Left It", "Hit every fairway in an 18-hole round", (f) => f.flags.has("fw18"));
ladder("Tee to green", "gir_", (n) => `Hit ${n} greens in 18 holes`, (f) => f.girs, "6 Finding Greens|10 Green Thumb|14 Pin Seeker|16 Robot|18 Perfect Ball Striking");
ladder("Tee to green", "rung_", (n) => `Hit ${n} greens in a row`, (f) => f.runG, "3 Three Greens|5 Five Alive|9 Nine in Regulation|12 Locked In");
// Putting
ladder("Putting", "p18_", (n) => `${n} putts or fewer over 18`, (f) => f.putts18, "36 Two Putt Pro|32 Good Roll|30 Under Thirty-One|28 Hot Flat Stick|26 Magic Wand|24 Stealing", true);
ladder("Putting", "p9_", (n) => `${n} putts or fewer over 9`, (f) => f.putts9, "14 Quick Nine|12 Lights Out Nine|10 Hole Is a Bucket", true);
ladder("Putting", "one_", (n) => `${n} one-putts in a round`, (f) => f.ones, "3 One and Done|5 Five Singles|7 Sevens All Day|9 Half the Course");
ladder("Putting", "run1_", (n) => `One-putt ${n} greens in a row`, (f) => f.run1, "2 Again|3 Three Straight Drops|4 Can't Miss|5 In the Zone");
// Rounds played
ladder("Rounds played", "r_", (n) => n === 1 ? "Finish your first round" : `Finish ${n} rounds`, (f) => f.comp, "1 First Tee|5 Getting Hooked|10 Ten Down|50 Season Pass|100 Century Club|200 They Know Your Order|500 Lifer");
ladder("Rounds played", "f_", (n) => `Finish ${n} rounds of 18`, (f) => f.full, "5 Full Meal|10 The Whole Loop|25 Walking Shoes|100 Hundred Loops");
ladder("Rounds played", "n_", (n) => `Finish ${n} rounds of 9`, (f) => f.nines, "10 Quick Nine Regular|25 Nine Lives|50 Lunch Break Legend");
["Blue", "White", "Gold"].forEach((t, i) => { add("Rounds played", "tee" + i, ["Tips Player", "Middle of the Road", "Gold Standard"][i], `Finish 18 from the ${t} tees`, (f) => f.tees.has(i)); add("Scoring", "red" + i, ["Blue Blood", "White Hot", "Gold Rush"][i], `Break par over 18 from the ${t} tees`, (f) => f.redTees.has(i)); });
// Streaks and days
ladder("Streaks and days", "d_", (n) => `Play ${n} days running`, (f) => f.days, "2 Back Tomorrow|5 Work Week|10 Ten Straight|14 Fortnight|30 Whole Month");
ladder("Streaks and days", "dl_", (n) => `Finish ${n} Daily 3s`, (f) => f.dailies, "5 Daily Regular|10 Ten Dailies|25 Daily Devotion|50 Daily Legend");
([["winter", "Snowbird Refusal", "Play in winter"], ["spring", "Mud on Your Shoes", "Play in spring"], ["summer", "Sunscreen", "Play in summer"], ["fall", "Leaf Peeper", "Play in fall"], ["weekend", "Weekend Warrior", "Play on a Saturday or Sunday"], ["xmas", "Santa's Short Game", "Play on Christmas Day"], ["newyear", "Resolution", "Play on New Year's Day"], ["july4", "Independence Drive", "Play on the Fourth of July"], ["threeaday", "One More Round", "Finish 3 rounds in one day"]] as const).forEach(([k, n, h]) => add("Streaks and days", "on_" + k, n, h, (f) => f.flags.has(k)));
// Newport holes: one for a birdie on each
["Off the Mark", "Corner Cutter", "Third Time's a Charm", "Over the Top", "High Five", "Number Six", "Seventh Heaven", "Go For It", "The Turn", "Ten Strong", "River Card", "Dozen", "Lucky Thirteen", "Fourteen Karat", "Drive for Show", "Sweet Sixteen", "Almost Home", "Clubhouse Roar"].forEach((n, i) => add("Newport holes", "hole" + (i + 1), n, `Birdie hole ${i + 1}`, (f) => f.birdied.has(i)));
// Career
ladder("Local Legend", "tr_", (n) => n === 1 ? "Win your first Local Legend trophy" : `Win ${n} Local Legend trophies`, (f) => f.troph, "1 Something for the Shelf|5 Bigger Shelf|10 Trophy Wall|25 Trophy Room|50 Trophy House|100 Hundred Trophies|155 Everything There Is");
ladder("Local Legend", "gold_", (n) => n === 1 ? "Win a gold" : `Win ${n} golds`, (f) => f.golds, "1 Gold Tooth|10 Gold Mine|25 Fort Knox|50 Midas|100 All That Glitters");
ladder("Local Legend", "lv_", (n) => `Reach level ${n}`, (f) => f.level, "5 Club Regular|10 Level Ten|20 Level Twenty|30 Thirty and Rising|50 Fifty Levels");
TOURS.forEach((t, i) => add("Local Legend", "tour_" + t.id, t.name + " Sweep", `Win a medal in all ten ${t.name} events`, (f) => EVENTS.every((e) => e.tour !== i || f.done.has(wonKey(e)))));
// Bonus games
([["glow", "Night Owl", "Finish Glow Golf"], ["frozen", "Ice in Your Veins", "Finish the Frozen Open"], ["h27", "Back Nine First", "Finish Horizon Golf 2027"], ["invite", "Influencer", "Finish an Internet Invitational"], ["scramble", "Good Partner", "Finish a scramble"], ["tourpro", "Inside the Ropes", "Finish a round as a Pro Tour player"], ["club3", "Light Bag", "Finish a Three-Club Week"]] as const).forEach(([k, n, h]) => add("Bonus games", "m_" + k, n, h, (f) => f.flags.has(k)));
add("Bonus games", "m_h28", "Future Shock", "Finish all three Horizon 2028 setups", (f) => routes.every((_, i) => f.flags.has("nwp28" + i)));
add("Bonus games", "m_schools", "Letterman", "Play for four different schools", (f) => schools.filter((_, i) => f.flags.has("sugar" + i)).length >= 4);
add("Bonus games", "m_arcade", "High Score", "Finish all four arcade challenges", (f) => arcade.every((_, i) => f.flags.has("arcade" + i)));
add("Bonus games", "m_pros", "Whole Tour", "Finish a round as every tour pro", (f) => PROS.every((_, i) => f.flags.has("pro" + i)));

export const BADGES: Badge[] = D; // 199, checked in test/collect.mjs
export const badgeKey = (id: string): string => "badge_" + id;
const run = (xs: boolean[]): number => { let r = 0, b = 0; for (const x of xs) { r = x ? r + 1 : 0; b = Math.max(b, r); } return b; };

export function playStreak(rounds: RoundRec[], today: string): { current: number; best: number } {
  const days = [...new Set(rounds.map((r) => Date.parse(r.date + "T00:00:00Z") / 864e5).filter(Number.isFinite))].sort((a, b) => a - b);
  let best = 0, r = 0, prev = -Infinity; for (const d of days) { r = d === prev + 1 ? r + 1 : 1; prev = d; best = Math.max(best, r); }
  return { current: prev >= Date.parse(today + "T00:00:00Z") / 864e5 - 1 ? r : 0, best };
}
function facts(all: RoundRec[], done: string[], today: string, xp: number): Facts {
  const rounds = all.filter((r) => tourPro(r.id) < 0 && !/^scr9?-/.test(r.id)), comp = completedRounds(rounds), full = fullRounds(rounds), d = new Set(done), flags = new Set<string>(), pars = dayGeos().map((g) => g.hole.par);
  const f: Facts = { comp: comp.length, full: full.length, nines: 0, birdies: 0, pars: 0, eagles: 0, aces: 0, bestB: 0, runB: 0, runP: 0, runF: 0, runG: 0, run1: 0, girs: 0, ones: 0, low18: 99, low9: 99, putts18: 999, putts9: 999, tees: new Set(), redTees: new Set(), birdied: new Set(),
    days: playStreak(rounds, today).best, dailies: 0, flags, troph: trophies(done), golds: EVENTS.filter((e) => d.has(`md_${e.id}_1`)).length, level: levelOf(xp), done: d };
  const per = new Map<string, number>();
  for (const c of comp) {
    const hs = c.r.holes, rel = c.model.holes.map((x) => x.toPar ?? 9), n = hs.length, day = new Date(c.r.date + "T00:00:00Z"), birds = rel.filter((x) => x <= -1).length, plain = !/^(night|frozen)-/.test(c.r.id), k = c.r.id;
    f.birdies += birds; f.pars += rel.filter((x) => x === 0).length; f.eagles += rel.filter((x) => x <= -2).length; f.aces += hs.filter((h) => h.score === 1).length;
    f.bestB = Math.max(f.bestB, birds); f.runB = Math.max(f.runB, run(rel.map((x) => x <= -1))); f.runP = Math.max(f.runP, run(rel.map((x) => x <= 0)));
    f.runF = Math.max(f.runF, run(hs.map((h) => h.fir).filter((x): x is boolean => typeof x === "boolean"))); f.runG = Math.max(f.runG, run(hs.map((h) => h.gir === true)));
    const putts = hs.every((h) => typeof h.putts === "number") ? hs.reduce((t, h) => t + (h.putts as number), 0) : 999, one = hs.map((h) => h.putts === 1);
    f.ones = Math.max(f.ones, one.filter(Boolean).length); f.run1 = Math.max(f.run1, run(one));
    if (n === 9) { f.nines++; if (plain) { f.low9 = Math.min(f.low9, c.toPar); f.putts9 = Math.min(f.putts9, putts); if (hs.some((h) => h.fir === true) && hs.every((h) => h.fir !== false)) flags.add("fw9"); } }
    if (rel.some((x, i) => i > 0 && x <= -1 && rel[i - 1] >= 1)) flags.add("bounce");
    if (k.startsWith("daily-")) f.dailies++; if (k.startsWith("night-")) flags.add("glow"); if (k.startsWith("frozen-")) flags.add("frozen"); if (k.startsWith("trial27-")) flags.add("h27"); if (/^(inv|ivs)/.test(k)) flags.add("invite"); if (k.startsWith("ev-weekly-")) flags.add("weekly"); if (k.startsWith("ev-club3-")) flags.add("club3");
    const m = /^(nwp28|sugar|arcade)-(\d)-/.exec(k); if (m) flags.add(m[1] + m[2]);
    if (Number.isFinite(+day)) { const mo = day.getUTCMonth(), dd = day.getUTCDate(), wd = day.getUTCDay(); flags.add(mo < 2 || mo === 11 ? "winter" : mo < 5 ? "spring" : mo < 8 ? "summer" : "fall"); if (wd === 0 || wd === 6) flags.add("weekend"); if (mo === 11 && dd === 25) flags.add("xmas"); if (mo === 0 && dd === 1) flags.add("newyear"); if (mo === 6 && dd === 4) flags.add("july4"); }
    per.set(c.r.date, (per.get(c.r.date) ?? 0) + 1);
  }
  if ([...per.values()].some((n) => n >= 3)) flags.add("threeaday");
  for (const { r, toPar } of full) {
    const s = r.holes.map((h) => h.score as number), rel = s.map((x, i) => x - pars[i]), on = (p: number, lim: number) => rel.every((x, i) => pars[i] !== p || x <= lim), front = rel.slice(0, 9).reduce((a, b) => a + b, 0), back = rel.slice(9).reduce((a, b) => a + b, 0), fs = s.slice(0, 9).reduce((a, b) => a + b, 0);
    f.low18 = Math.min(f.low18, toPar); f.tees.add(r.tee); if (toPar < 0) f.redTees.add(r.tee); f.girs = Math.max(f.girs, r.holes.filter((h) => h.gir).length); rel.forEach((x, i) => { if (x < 0) f.birdied.add(i); });
    if (r.holes.every((h) => typeof h.putts === "number")) { f.putts18 = Math.min(f.putts18, r.holes.reduce((t, h) => t + (h.putts as number), 0)); if (r.holes.every((h) => (h.putts as number) < 3)) flags.add("no3"); }
    if (rel.every((x) => x <= 1)) flags.add("nodouble"); if (front - back >= 5) flags.add("back5"); if (fs === s.slice(9).reduce((a, b) => a + b, 0)) flags.add("mirror"); if (on(3, 0)) flags.add("p3"); if (on(5, -1)) flags.add("p5"); if (rel[17] < 0) flags.add("closer"); if (rel[0] < 0) flags.add("opener"); if (r.holes.some((h) => h.fir === true) && r.holes.every((h) => h.fir !== false)) flags.add("fw18");
  }
  for (const r of all) { if (!r.holes.length || r.holes.some((h) => h.score === null)) continue; const p = tourPro(r.id); if (p >= 0) { flags.add("tourpro"); flags.add("pro" + p); } if (/^scr9?-/.test(r.id)) flags.add("scramble"); }
  return f;
}
export function earned(all: RoundRec[], done: string[], today: string, xp = 0): string[] {
  const f = facts(all, done, today, xp); return D.filter((b) => f.done.has(badgeKey(b.id)) || b.ok(f)).map((b) => b.id);
}
