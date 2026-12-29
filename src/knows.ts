// Does this player know the swing meter yet? The step text goes away after 3 rounds.
import type { RoundRec } from "./engine/engine";
import { awayDone } from "./away";
import { celebRounds } from "./invitational";

const KEY = "newport-meter-holes", ROUNDS = 3;
const holes = (): number => { try { return Math.max(0, Number(localStorage.getItem(KEY)) || 0); } catch { return 0; } };
/** A hole finished with the meter, in any mode. Matches with friends aren't saved as rounds, so holes count too. */
export function meterHole(): void { const n = holes(); if (n >= ROUNDS * 9) return; try { localStorage.setItem(KEY, String(n + 1)); } catch { /* the saved rounds still count */ } }
const done = (r: { holes: { score: number | null }[] }) => r.holes.length >= 9 && r.holes.every((h) => h.score !== null);
export const knowsMeter = (rounds: readonly RoundRec[]): boolean => holes() >= ROUNDS * 9 || rounds.filter(done).length + awayDone().length + celebRounds().filter(done).length >= ROUNDS;
