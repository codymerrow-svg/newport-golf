// Does this player know the swing meter yet? The step text goes away after 3 rounds.
import { useSyncExternalStore } from "react";
import type { RoundRec } from "./engine/engine";
import type { Pace } from "./tempo";
import { awayDone } from "./away";
import { celebRounds } from "./invitational";

const KEY = "newport-meter-holes", ROUNDS = 3;
const holes = (): number => { try { return Math.max(0, Number(localStorage.getItem(KEY)) || 0); } catch { return 0; } };
/** A hole finished with the meter, in any mode. Matches with friends aren't saved as rounds, so holes count too. */
export function meterHole(): void { const n = holes(); if (n >= ROUNDS * 9) return; try { localStorage.setItem(KEY, String(n + 1)); } catch { /* the saved rounds still count */ } }
const done = (r: { holes: { score: number | null }[] }) => r.holes.length >= 9 && r.holes.every((h) => h.score !== null);
export const roundsDone = (rounds: readonly RoundRec[]): number => rounds.filter(done).length + awayDone().length + celebRounds().filter(done).length;
/** Early and late swings on this phone's recent rounds, of how many. */
export const missMix = (): [early: number, late: number, of: number] => { const t = book().flatMap((r) => r[1].map((x) => x[1])); return [t.filter((o) => o > 1).length, t.filter((o) => o < -1).length, t.length]; };
export const knowsMeter = (rounds: readonly RoundRec[]): boolean => holes() >= ROUNDS * 9 || roundsDone(rounds) >= ROUNDS;

// The first 2 swings of a brand-new player run in slow motion with a pointer. Never again after that.
const COACH = "newport-swing-coach", LESSONS = 2;
const taught = (): number => { try { return Number(localStorage.getItem(COACH)) || 0; } catch { return LESSONS; } };
export const wantsCoach = (rounds: readonly RoundRec[], xp: number): boolean => taught() < LESSONS && xp === 0 && holes() === 0 && !rounds.some(done) && !awayDone().length && !celebRounds().length;
export function lesson(all = false): void { try { localStorage.setItem(COACH, String(all ? LESSONS : taught() + 1)); } catch { /* wantsCoach is off without storage */ } }

// The clubface picture after each swing: off until they ask for it.
const FACE = "newport-clubface";
export const facePref = (): boolean | null => { try { const v = localStorage.getItem(FACE); return v === "on" ? true : v === "off" ? false : null; } catch { return false; } };
export function setFacePref(on: boolean): void { try { localStorage.setItem(FACE, on ? "on" : "off"); } catch { /* this visit only */ } }

// The swing meter as a bar or as a circle. Same swing and same timing either way.
const LOOK = "newport-meter-look", looks = new Set<() => void>(); let lookNow: "bar" | "circle" | null = null;
export const meterLook = (): "bar" | "circle" => { if (lookNow === null) { try { lookNow = localStorage.getItem(LOOK) === "circle" ? "circle" : "bar"; } catch { lookNow = "bar"; } } return lookNow; };
export function setMeterLook(x: "bar" | "circle"): void { lookNow = x; try { localStorage.setItem(LOOK, x); } catch { /* this visit only */ } looks.forEach((f) => f()); }
export const useMeterLook = (): "bar" | "circle" => useSyncExternalStore((f) => { looks.add(f); return () => { looks.delete(f); }; }, meterLook);
/** Screen look: Classic (green, rounded) goes with the bar meter and Broadcast (black and gold TV graphics) with the circle, unless the player picks one. App puts the class on the page, see desk.css. */
export type ScreenLook = "auto" | "broadcast" | "classic";
export const lookPref = (): ScreenLook => { try { const x = localStorage.getItem("newport-look"); return x === "classic" || x === "broadcast" ? x : "auto"; } catch { return "auto"; } };
export const setLookPref = (x: ScreenLook): void => { try { localStorage.setItem("newport-look", x); } catch { /* this visit only */ } };

// What rides on the end of the circle. The dot unless they pick another.
const END = "newport-meter-end", ends = new Set<() => void>();
export const ENDS = [["dot", "Dot"], ["ball", "Golf ball"], ["coin", "Your coin"], ["comet", "Comet"], ["fire", "Fireball"], ["needle", "Needle"]] as const; export type End = typeof ENDS[number][0]; let endNow: End | null = null;
export const meterEnd = (): End => { if (endNow === null) { try { endNow = ENDS.find(([k]) => k === localStorage.getItem(END))?.[0] ?? "dot"; } catch { endNow = "dot"; } } return endNow; };
export function setMeterEnd(x: End): void { endNow = x; try { localStorage.setItem(END, x); } catch { /* this visit only */ } ends.forEach((f) => f()); }
export const useMeterEnd = (): End => useSyncExternalStore((f) => { ends.add(f); return () => { ends.delete(f); }; }, meterEnd);

// How fast the meter swings: matched to the level, or one of three tour tempos.
const PACE = "newport-tempo", paces = ["level", "quick", "medium", "smooth"] as const;
export const tempoPref = (): Pace => { try { const v = localStorage.getItem(PACE) as Pace; return paces.includes(v) ? v : "level"; } catch { return "level"; } };
export function setTempoPref(x: Pace): void { try { localStorage.setItem(PACE, x); } catch { /* this visit only */ } }

// The camera that moves in on longer shots. On unless they switch it off.
const TV = "newport-tv-camera";
export const tvPref = (): boolean => { try { return localStorage.getItem(TV) !== "off"; } catch { return true; } };
export function setTvPref(on: boolean): void { try { localStorage.setItem(TV, on ? "on" : "off"); } catch { /* this visit only */ } }

// Where the last tap landed on every meter swing of a round, for one tip after each nine. 1 is the edge of the yellow, early is plus.
const HABIT = "newport-habit";
type Book = [id: string, taps: [nine: number, off: number][]];
const book = (): Book[] => { try { const x = JSON.parse(localStorage.getItem(HABIT) || "[]") as Book[]; return Array.isArray(x) ? x.filter((r) => Array.isArray(r) && typeof r[0] === "string" && Array.isArray(r[1])) : []; } catch { return []; } };
export function noteTap(id: string, holesDone: number, off: number): void { const all = book(), had = all.find((r) => r[0] === id)?.[1] ?? []; try { localStorage.setItem(HABIT, JSON.stringify([...all.filter((r) => r[0] !== id), [id, [...had, [holesDone < 9 ? 0 : 1, Math.round(off * 100) / 100]]]].slice(-8))); } catch { /* optional */ } }
export function tipFor(offs: readonly number[]): string {
  const n = offs.length, early = offs.filter((o) => o > 1).length, late = offs.filter((o) => o < -1).length; if (n < 8) return "";
  if (early >= n * .25 && early >= late * 2) return `Early on ${early} of ${n} swings. Wait a touch.`;
  if (late >= n * .25 && late >= early * 2) return `Late on ${late} of ${n} swings. Tap a touch sooner.`;
  if (early + late >= n * .35) return `Missed the yellow on ${early + late} of ${n} swings, both ways. Watch the marker, not the ball.`;
  return `In the yellow on ${n - early - late} of ${n} swings. Keep that up.`;
}
export const habitTip = (id: string, nine: number): string => tipFor((book().find((r) => r[0] === id)?.[1] ?? []).filter((t) => t[0] === nine).map((t) => t[1]));
