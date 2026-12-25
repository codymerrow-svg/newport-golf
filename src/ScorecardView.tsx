import { RoundForm } from "./RoundForm";
import { ScoreImage } from "./ScoreImage";
import { useState } from "react";
import type { SGTotals } from "./engine/engine";
import { fmtToPar } from "./game";
import { shareScorecard, teesText } from "./scorecard";
import type { ScorecardModel } from "./scorecard";
import { brandOf } from "./away";
import { ModeMark } from "./Emblems";
import type { CSSProperties } from "react";

const CATEGORIES = [
  ["ott", "Driving"], ["app", "Approach"], ["arg", "Short game"], ["putt", "Putting"],
] as const;

function signed(v: number): string {
  const n = Math.round(v * 10) / 10;
  return (n > 0 ? "+" : "") + n.toFixed(1);
}

export function SGStrip({ sg, average }: { sg: SGTotals | null; average?: number }) {
  if (!sg) return null;
  return <div className="sg-readout">
    <p className="small"><b>Est. SG vs scratch {signed(sg.total)}</b>
      {average !== undefined && <span className="muted"> · Avg. per 18 · {average} {average === 1 ? "round" : "rounds"}</span>}</p>
    <div className="sg-grid">
      {CATEGORIES.map(([key, label]) => <div className="sg-pill" key={key}>
        <small>{label}</small><b>{signed(sg[key])}</b>
      </div>)}
    </div>
  </div>;
}

function NineTable({ holes, label }: { holes: ScorecardModel["holes"]; label: string }) {
  const score = holes.filter(h => h.score !== null).reduce((sum, h) => sum + (h.score ?? 0), 0);
  const hasScore = holes.some(h => h.score !== null);
  return <table className="round-grid" aria-label={label}>
    <thead><tr><th scope="col">Hole</th>{holes.map(h => <th scope="col" key={h.n}>{h.n}</th>)}<th scope="col">{label}</th></tr></thead>
    <tbody>
      <tr><th scope="row">Par</th>{holes.map(h => <td key={h.n}>{h.par}</td>)}<td>{holes.reduce((sum, h) => sum + h.par, 0)}</td></tr>
      <tr><th scope="row">Score</th>{holes.map(h => {
        const d = h.toPar;
        const result = d === null ? "not played" : d <= -2 ? `${-d} under par` : d === -1 ? "birdie" : d === 0 ? "par" : d === 1 ? "bogey" : `${d} over par`;
        return <td key={h.n}><span aria-label={h.score === null ? result : `${h.score}, ${result}`}
          className={d !== null && d < 0 ? "score-under" : d !== null && d > 0 ? "score-over" : undefined}>
          {h.score ?? "–"}
        </span></td>;
      })}<td>{hasScore ? score : "–"}</td></tr>
    </tbody>
  </table>;
}

export function ScorecardView({ model, tee }: { model: ScorecardModel; tee: number }) {
  const [copy, setCopy] = useState<{ text: string; copied: boolean } | null>(null);
  const recap = model.complete ? shareScorecard(model, tee) : "";
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(recap);
      setCopy({ text: recap, copied: true });
    } catch {
      setCopy({ text: recap, copied: false });
    }
  };
  const fir = model.fir.known ? `${Math.round(model.fir.made / model.fir.known * 100)}%` : "–";
  const gir = model.gir.known ? `${model.gir.made}/${model.gir.known}` : "–";
  const layout = model.holes.length, brand = brandOf(model.label);
  return <section className={"round-scorecard" + (brand ? " branded-card" : "")} style={brand ? { "--c1": brand.c1, "--c2": brand.c2, "--ink": brand.ink, "--hi": brand.hi, "--bf": brand.font } as CSSProperties : undefined} aria-label={model.label + " scorecard"}>
    {brand && <div className="card-brand"><ModeMark id={brand.id} size={40} /><div><b>{brand.name}</b><small>{brand.place}</small></div></div>}
    <div className="round-scorecard-top">
      <div><b>{model.label}</b><small>{teesText(model.label, tee)} · {model.played}/{layout} holes</small></div>
      <div className="round-total"><small>Total</small><b>{model.played ? `${model.total} · ${fmtToPar(model.toPar)}` : "–"}</b></div>
    </div>
    {layout > 0 && <NineTable holes={model.holes.slice(0, 9)} label={layout >= 9 ? "Out" : "Total"} />}
    {layout > 9 && <NineTable holes={model.holes.slice(9, 18)} label="In" />}
    <dl className="round-metrics">
      <div><dt>FIR</dt><dd>{fir}</dd></div>
      <div><dt>GIR</dt><dd>{gir}</dd></div>
      <div><dt>Putts</dt><dd>{model.putts ?? "–"}</dd></div>
    </dl>
    {model.highlight && <p className="small">{model.highlight}</p>}
    <SGStrip sg={model.sg} />
    <RoundForm model={model} />
    {model.played > 0 && <ScoreImage key={JSON.stringify([model, tee])} model={model} tee={teesText(model.label, tee)} />}
    {recap && <>
      <button type="button" className="scorecard-copy" onClick={doCopy}>Copy text recap</button>
      {copy?.text === recap && (copy.copied
        ? <p className="small" role="status">Scorecard copied.</p>
        : <label className="small">Select this recap to copy it.
          <textarea aria-label="Scorecard recap" readOnly value={copy.text} rows={4} onFocus={e => e.currentTarget.select()} />
        </label>)}
    </>}
  </section>;
}
