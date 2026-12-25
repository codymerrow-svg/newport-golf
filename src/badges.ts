import type { HoleRec, RoundRec } from "./engine/engine";
import { dayGeos } from "./engine/engine";
import { completedRounds, fullRounds } from "./career";
import { tourPro } from "./tour";
import { wonKey, EVENTS } from "./season";

// Badges come from saved rounds, then stick in the profile once earned. Rounds as a tour pro don't count.
export interface Badge { id: string; name: string; how: string; }
export const BADGES: Badge[] = [
  { id: "first18", name: "On the Card", how: "Finish 18 holes" },
  { id: "fair5", name: "Straight Arrow", how: "Hit 5 fairways in a row" },
  { id: "no3putt", name: "Silk Hands", how: "18 holes with no three-putt" },
  { id: "bird3", name: "Heater", how: "3 birdies or better in a row" },
  { id: "clean9", name: "Clean Nine", how: "9 straight holes at par or better" },
  { id: "gir12", name: "Dartboard", how: "Hit 12 greens in 18 holes" },
  { id: "eagle", name: "Eagle Eye", how: "Make an eagle" },
  { id: "ace", name: "Ace", how: "Make a hole in one" },
  { id: "under", name: "In the Red", how: "Break par over 18" },
  { id: "allbird", name: "Full Set", how: "Birdie every hole at Newport, any round" },
  { id: "r25", name: "Regular", how: "Finish 25 rounds" },
  { id: "day3", name: "Three in a Row", how: "Play 3 days running" },
  { id: "day7", name: "Every Day", how: "Play 7 days running" },
  { id: "matchwin", name: "Giant Killer", how: "Beat a tour pro at match play" },
  { id: "rivalwin", name: "Lunch Is Served", how: "Win all five rival matches" },
  { id: "cupwin", name: "Live Free or Die", how: "Win the Twin State Cup" },
  { id: "gameswin", name: "Settle Up", how: "Win at Skins, Nassau and Stableford" },
  { id: "weekly", name: "Tournament Tested", how: "Finish a Weekly Tournament" },
  { id: "season", name: "Season Champion", how: "Win the Newport Open" },
];
export const badgeKey = (id: string): string => "badge_" + id;
const run = (xs: boolean[], n: number): boolean => { let r = 0; for (const x of xs) { r = x ? r + 1 : 0; if (r >= n) return true; } return false; };

export function playStreak(rounds: RoundRec[], today: string): { current: number; best: number } {
  const days = [...new Set(rounds.map((r) => Date.parse(r.date + "T00:00:00Z") / 864e5).filter(Number.isFinite))].sort((a, b) => a - b);
  let best = 0, r = 0, prev = -Infinity; for (const d of days) { r = d === prev + 1 ? r + 1 : 1; prev = d; best = Math.max(best, r); }
  return { current: prev >= Date.parse(today + "T00:00:00Z") / 864e5 - 1 ? r : 0, best };
}
export function earned(all: RoundRec[], done: string[], today: string): string[] {
  const rounds = all.filter((r) => tourPro(r.id) < 0 && !/^scr9?-/.test(r.id)); const got = new Set<string>(); const put = (id: string, ok: boolean) => { if (ok) got.add(id); };
  const full = fullRounds(rounds), birdied = new Set<number>(); const comp = completedRounds(rounds);
  put("first18", full.length > 0); put("under", full.some((x) => x.toPar < 0)); put("r25", comp.length >= 25);
  for (const c of comp) {
    const hs: HoleRec[] = c.r.holes, rel = c.model.holes.map((x) => x.toPar ?? 9);
    put("fair5", run(hs.map((h) => h.fir).filter((f): f is boolean => typeof f === "boolean"), 5));
    put("bird3", run(rel.map((x) => x <= -1), 3)); put("clean9", run(rel.map((x) => x <= 0), 9));
    put("eagle", rel.some((x) => x <= -2)); put("ace", hs.some((h) => h.score === 1));
  }
  for (const { r } of full) {
    put("no3putt", r.holes.every((h) => typeof h.putts === "number" && h.putts < 3)); put("gir12", r.holes.filter((h) => h.gir).length >= 12);
    r.holes.forEach((h, i) => { if ((h.score as number) < dayGeos()[i].hole.par) birdied.add(i); });
  }
  put("allbird", birdied.size === 18);
  const st = playStreak(rounds, today).best; put("day3", st >= 3); put("day7", st >= 7);
  put("weekly", rounds.some((r) => r.id.startsWith("ev-weekly-"))); put("matchwin", done.includes("won_match")); put("cupwin", done.includes("won_cup")); put("gameswin", ["won_skins", "won_nassau", "won_points"].every((k) => done.includes(k)));
  put("rivalwin", [0, 1, 2, 3, 4].every((i) => done.includes("rival_" + i))); const open = EVENTS.find((e) => e.id === "open"); put("season", !!open && done.includes(wonKey(open)));
  return BADGES.map((b) => b.id).filter((id) => got.has(id) || done.includes(badgeKey(id)));
}
