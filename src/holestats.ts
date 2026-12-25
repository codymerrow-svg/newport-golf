// How each Newport hole has treated this player, from every finished regular-course round.
import type { RoundRec } from "./engine/engine";
import { completedRounds } from "./career";
import { bonus } from "./bonus28";
import { arcade, arcadeId } from "./arcade";

export interface HoleStat { n: number; par: number; plays: number; avg: number; best: number; why: string; }
const own = (id: string) => !/^(night|frozen|tour|scr9?)-/.test(id) && !bonus(id).title && !arcade[arcadeId(id)];
export function holeStats(rounds: RoundRec[]): HoleStat[] {
  const by = new Map<number, { par: number; s: number[]; putts: number[]; gir: boolean[]; fir: boolean[] }>();
  for (const { r, model } of completedRounds(rounds.filter((x) => own(x.id)))) model.holes.forEach((h, i) => {
    if (h.score === null) return; const x = by.get(h.n) ?? { par: h.par, s: [], putts: [], gir: [], fir: [] }, rec = r.holes[i]; by.set(h.n, x);
    x.s.push(h.score); if (typeof rec.putts === "number") x.putts.push(rec.putts); if (typeof rec.gir === "boolean") x.gir.push(rec.gir); if (h.par > 3 && typeof rec.fir === "boolean") x.fir.push(rec.fir);
  });
  const mean = (a: number[]) => a.reduce((t, v) => t + v, 0) / a.length, rate = (a: boolean[]) => a.filter(Boolean).length / a.length;
  return [...by].map(([n, x]) => {
    const putts = x.putts.length ? mean(x.putts) : 0, gir = x.gir.length ? rate(x.gir) : 1, fir = x.fir.length ? rate(x.fir) : 1;
    const why = putts >= 2.25 ? `${putts.toFixed(1)} putts a time` : fir < .4 ? `fairway only ${Math.round(fir * 100)}% of the time` : gir < .4 ? `green in regulation only ${Math.round(gir * 100)}% of the time` : `${putts.toFixed(1)} putts, ${Math.round(gir * 100)}% greens`;
    return { n, par: x.par, plays: x.s.length, avg: mean(x.s) - x.par, best: Math.min(...x.s), why };
  }).sort((a, b) => a.n - b.n);
}
/** The three that cost the most, once each has been played at least twice. */
export const worstHoles = (st: HoleStat[]): HoleStat[] => st.filter((x) => x.plays >= 2 && x.avg > 0).sort((a, b) => b.avg - a.avg || a.n - b.n).slice(0, 3);
