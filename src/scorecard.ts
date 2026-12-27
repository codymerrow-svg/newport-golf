import type { HoleRec, SGTotals } from "./engine/engine";
import { TEES } from "./engine/engine";
import { brandOf } from "./away";

export interface HoleLayout { n: number; par: number }
export interface ScorecardHole extends HoleLayout { playedOrder?: number; score: number | null; toPar: number | null }
export interface ScoreTotals { total: number; par: number; toPar: number; played: number }
type KnownStat = { made: number; known: number };
export interface ScorecardModel extends ScoreTotals {
  label: string;
  holes: ScorecardHole[];
  complete: boolean;
  out: ScoreTotals;
  in: ScoreTotals | null;
  fir: KnownStat;
  gir: KnownStat;
  putts: number | null;
  sg: SGTotals | null;
  highlight: string | null;
}
export const validScore = (score: unknown): score is number => typeof score === "number" && Number.isInteger(score) && score > 0;
export const sgKeys = ["ott", "app", "arg", "putt", "total"] as const;
export const emptySG = (): SGTotals => ({ ott: 0, app: 0, arg: 0, putt: 0, total: 0 });
const validSG = (x: SGTotals | undefined): x is SGTotals =>
  !!x && sgKeys.every(key => Number.isFinite(x[key]));
const section = (holes: ScorecardHole[]): ScoreTotals => holes.reduce((out, hole) =>
  hole.score === null ? out : { total: out.total + hole.score, par: out.par + hole.par,
    toPar: out.toPar + (hole.toPar ?? 0), played: out.played + 1 }, { total: 0, par: 0, toPar: 0, played: 0 });
/** Keep the card in course order and remember the order in which holes were finished. */
export function recordHole(records: readonly HoleRec[], index: number, result: HoleRec): HoleRec[] {
  const playedOrder = records.reduce((n, h) => Math.max(n, h.playedOrder ?? 0), 0) + 1;
  return records.map((h, i) => i === index ? { ...result, playedOrder } : h);
}
export function scorecard(records: readonly HoleRec[], layout: readonly HoleLayout[], label = "18 holes"): ScorecardModel {
  const holes = layout.map((h, i): ScorecardHole => {
    const score = records[i]?.score;
    return validScore(score) && Number.isInteger(h.par) && h.par > 0
      ? { ...h, playedOrder: records[i]?.playedOrder, score, toPar: score - h.par } : { ...h, score: null, toPar: null };
  });
  const fir = { made: 0, known: 0 }, gir = { made: 0, known: 0 };
  let puttTotal = 0, puttCount = 0, sgCount = 0, best: ScorecardHole | null = null;
  const sums = emptySG();
  for (let i = 0; i < holes.length; i++) {
    const hole = holes[i], h = records[i];
    if (hole.score === null) continue;
    if (best === null || (hole.toPar ?? 0) < (best.toPar ?? 0)) best = hole;
    if (hole.par > 3 && typeof h.fir === "boolean") { fir.known++; if (h.fir) fir.made++; }
    if (typeof h.gir === "boolean") { gir.known++; if (h.gir) gir.made++; }
    if (typeof h.putts === "number" && Number.isInteger(h.putts) && h.putts >= 0) { puttTotal += h.putts; puttCount++; }
    if (validSG(h.sg)) { sgCount++; for (const key of sgKeys) sums[key] += h.sg[key]; }
  }
  const totals = section(holes);
  return { ...totals, label, holes, complete: totals.played > 0 && totals.played === holes.length,
    out: section(holes.slice(0, 9)), in: holes.length > 9 ? section(holes.slice(9)) : null,
    fir, gir, putts: totals.played && puttCount === totals.played ? puttTotal : null,
    sg: totals.played && sgCount === totals.played ? sums : null,
    highlight: best ? `Best hole: ${best.n} · ${best.score} (${scoreSign(best.toPar ?? 0)})` : null,
  };
}
const scoreSign = (n: number): string => n === 0 ? "E" : n > 0 ? "+" + n : String(n);
/** Which tees a round was played from. Night, Frozen and PGA Tour rounds ignore the tee setting. */
export function teesText(label: string, tee: number): string { return /^(night|glow|frozen)/i.test(label) ? "Fixed tees" : /^(PGA|Pro) Tour/.test(label) ? "Black tees" : TEES[tee] ? TEES[tee] + " tees" : "Tee not recorded"; }
export function shareScorecard(model: ScorecardModel, tee: number, url = "https://codymerrow-svg.github.io/newport-golf/"): string {
  const marks = model.holes.map(h => h.toPar === null ? "·" : h.toPar < 0 ? "🟢" : h.toPar > 0 ? "🟧" : "⬜");
  const markLine = model.in ? marks.slice(0, 9).join("") + " / " + marks.slice(9).join("") : marks.join("");
  const stats: string[] = [];
  if (model.fir.known) stats.push(`FIR ${Math.round(model.fir.made / model.fir.known * 100)}%`);
  if (model.gir.known) stats.push(`GIR ${model.gir.made}/${model.gir.known}`);
  if (model.putts !== null) stats.push(`${model.putts} putts`);
  if (model.sg) stats.push(`Est. SG ${model.sg.total >= 0 ? "+" : ""}${model.sg.total.toFixed(1)}`);
  const teeLabel = teesText(model.label, tee);
  return [
    `${brandOf(model.label) ? "Newport Golf" : "Newport Golf Club"} · ${model.label} · ${teeLabel} · ${model.total} (${scoreSign(model.toPar)})${model.complete ? "" : " through " + model.played}`,
    model.in ? `Front ${model.out.total} · Back ${model.in.total}` : "",
    markLine, stats.join(" · "), url,
  ].filter(Boolean).join("\n");
}
