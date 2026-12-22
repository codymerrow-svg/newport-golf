import type { Club } from "./engine/engine";
import { DEFAULT_CLUBS } from "./engine/engine";
import type { Event } from "./season";

// Weekly games. The Monday date is the whole identity: pins, wind and clubs all come from it, so every phone
// gets the same setup without asking a server.
export function weekKey(d = new Date()): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
}
const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export function weeklyEvent(week: string): Event {
  const s = hash("weekly" + week);
  return { id: "weekly-" + week, name: "Weekly Tournament", blurb: "Same pins and weather for everyone until Sunday night. Play as often as you like; your best round counts.",
    holes: 18, tee: 1, diff: "Pro", target: 0, xp: 200, seed: s % 1e9, pinShift: s % 97 };
}
const SETS: [string, string][] = [["5W", "8i"], ["3W", "9i"], ["4H", "PW"], ["6i", "SW"], ["D", "7i"], ["5i", "GW"], ["3W", "7i"], ["5W", "PW"]];
export const clubSet = (week: string): string[] => [...SETS[Math.floor(Date.parse(week + "T00:00:00Z") / 6048e5) % SETS.length], "P"];
export function clubEvent(week: string): Event {
  const s = hash("club3" + week); const names = clubSet(week).map((id) => DEFAULT_CLUBS.find((c) => c.id === id)!.name);
  return { id: "club3-" + week, name: "Three-Club Week", blurb: `This week: ${names[0]}, ${names[1]} and putter. Front nine.`,
    holes: 9, tee: 1, diff: "Amateur", target: 4, xp: 150, seed: s % 1e9, pinShift: s % 89 };
}
const PAT = /^(?:ev-)?(weekly|club3)-(\d{4}-\d{2}-\d{2})(?:-|$)/;
export const weeklyKind = (id = ""): { kind: "weekly" | "club3"; week: string } | null => { const m = PAT.exec(id); return m && Number.isFinite(Date.parse(m[2])) ? { kind: m[1] as "weekly" | "club3", week: m[2] } : null; };
export const weeklyById = (id: string | null | undefined): Event | null => { const w = weeklyKind(id ?? ""); return w ? (w.kind === "weekly" ? weeklyEvent(w.week) : clubEvent(w.week)) : null; };
export function weeklyBag(bag: Club[], roundId: string): Club[] {
  const w = weeklyKind(roundId); if (w?.kind !== "club3") return bag;
  return clubSet(w.week).map((id) => bag.find((c) => c.id === id) ?? DEFAULT_CLUBS.find((c) => c.id === id)!);
}
