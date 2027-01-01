import { useState } from "react";
import { fmtToPar } from "./game";
import { Pairs5, Score } from "./road/NatBoards";
import { spot, tourLine, type TourBoard, type TourRow } from "./tourfield";

/** On screen all round: the three leaders and you. */
export function TourStrip({ b, open }: { b: TourBoard; open: () => void }) {
  const list = [...b.rows.filter((r) => !r.you).slice(0, 3), b.you].sort((x, y) => b.rows.indexOf(x) - b.rows.indexOf(y));
  return <button type="button" className="invite-strip tour-strip" onClick={open} aria-label={`${b.event} leaderboard. ${tourLine(b)} Tap for everyone.`}>
    {list.map((r) => <span key={r.name} className={r.you ? "you" : ""}><small>{b.thru ? spot(r) + " " : ""}{r.short}</small><b>{fmtToPar(r.toPar)}</b></span>)}</button>;
}
export function TourTable({ b }: { b: TourBoard }) {
  const [all, setAll] = useState(false), at = b.rows.indexOf(b.you), near = (_: TourRow, i: number) => all || i < 8 || Math.abs(i - at) <= 1; let gap = false;
  if (b.m) return <><p className="major-line"><b>{tourLine(b)}</b></p><Score m={b.m} /><Pairs5 xs={b.m.pairs} /><p className="muted small">Five matches, and the first school to three goes on. Win a hole by taking fewer strokes on it. Everyone but you is made up.</p></>;
  return <><p className="major-line"><b>{tourLine(b)}</b></p><ol className="field">{b.rows.map((r, i) => { if (!near(r, i)) { const first = !gap; gap = true; return first ? <li key="gap"><i /><span>…</span><b /></li> : null; } gap = false;
    return <li key={r.name} className={r.you ? "you" : ""}><i>{b.thru ? spot(r) : "–"}</i><span>{r.name}</span><b>{fmtToPar(r.toPar)}</b></li>; })}</ol>
    <button type="button" className="see-all" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show the leaders" : `Show all ${b.rows.length} players`}</button><p className="muted small">Other players are made up and their scores are simulated.</p></>;
}
