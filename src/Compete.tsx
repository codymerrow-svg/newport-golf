import { useEffect, useState } from "react";
import { fetchAces, fetchBoard, fetchRecords, inches, LD_HOLES, mine, PAR3S, sync, type Feat } from "./feats";
import { TEES, dayGeos } from "./engine/engine";
import { fmtToPar } from "./game";
import { fmtDate } from "./season";
import { weekKey } from "./weekly";
import { BADGES } from "./badges";
import type { Versus, VersusState } from "./versus";

type Tab = "week" | "skill" | "aces" | "records";
const TABS: [Tab, string][] = [["week", "This week"], ["skill", "Pins & drives"], ["aces", "Aces"], ["records", "Hole records"]];

function Board({ title, board, show }: { title: string; board: string; show: (f: Feat) => string }) {
  const [rows, setRows] = useState<Feat[] | null | "err">(null); const own = mine()[board];
  useEffect(() => { let live = true; setRows(null); fetchBoard(board).then((r) => live && setRows(r)).catch(() => live && setRows("err")); return () => { live = false; }; }, [board]);
  return <section className="feat"><b>{title}</b>
    {rows === null ? <p className="muted small">Loading…</p> : rows === "err" ? <p className="muted small">Shared board isn't available right now.</p>
      : rows.length ? <ol className="lb">{rows.map((f, i) => <li key={i}><b>{f.name}</b> {show(f)}{f.note ? ` · ${f.note}` : ""} · {fmtDate(f.date)}</li>)}</ol> : <p className="muted small">Nobody yet. Be the first.</p>}
    {own && <p className="small">Your best: {show(own)}</p>}</section>;
}

export function Boards({ name, start }: { name: string; start: Tab }) {
  const [tab, setTab] = useState<Tab>(start); const [n, setN] = useState(4); const wk = weekKey(), mo = new Date(); const month = `${mo.getFullYear()}-${String(mo.getMonth() + 1).padStart(2, "0")}`;
  const [aces, setAces] = useState<Feat[] | null | "err">(null); const [recs, setRecs] = useState<Record<string, Feat> | null | "err">(null);
  useEffect(() => { void sync(name); }, [name]);
  useEffect(() => { if (tab === "aces") { setAces(null); fetchAces().then(setAces).catch(() => setAces("err")); } if (tab === "records") { setRecs(null); fetchRecords().then(setRecs).catch(() => setRecs("err")); } }, [tab]);
  const own = mine();
  return <>
    <div className="seg info-tabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
    {!name.trim() && <p className="small">Add your name in Menu to appear on shared boards.</p>}
    {tab === "week" && <><Board title="Weekly Tournament" board={"wk-" + wk} show={(f) => fmtToPar(f.value)} /><Board title="Three-Club Week" board={"c3-" + wk} show={(f) => fmtToPar(f.value)} /><p className="muted small">Week of {fmtDate(wk)}. New setup every Monday.</p></>}
    {tab === "skill" && <><div className="info-holes feat-holes">{[...PAR3S, ...LD_HOLES].map((k) => <button key={k} className={k === n ? "on" : ""} onClick={() => setN(k)}>{k}</button>)}</div>
      {PAR3S.includes(n) ? <Board key={n} title={`Closest to the pin · Hole ${n}`} board={`ctp-${n}-${month}`} show={(f) => inches(f.value)} /> : <Board key={n} title={`Longest drive in the fairway · Hole ${n}`} board={`ld-${n}-${month}`} show={(f) => `${f.value} yd`} />}
      <p className="muted small">Tee shots in any round on the regular course count. Boards reset each month.</p></>}
    {tab === "aces" && (aces === null ? <p className="muted small">Loading…</p> : aces === "err" ? <><p className="muted small">Shared board isn't available right now.</p>{Object.entries(own).filter(([k]) => k.startsWith("ace-")).map(([k, f]) => <p key={k} className="small">Your ace: hole {f.value} · {fmtDate(f.date)}</p>)}</>
      : aces.length ? <ul className="aces">{aces.map((f, i) => <li key={i}><b>{f.name}</b><span>Hole {f.value}{f.note ? ` · ${f.note}` : ""}</span><small>{fmtDate(f.date)}</small></li>)}</ul> : <p className="muted">No aces yet. First one goes on the wall.</p>)}
    {tab === "records" && (recs === null ? <p className="muted small">Loading…</p> : <>{recs === "err" && <p className="muted small">Shared records aren't available right now. These are yours.</p>}
      <table className="recs"><thead><tr><th>Hole</th>{TEES.map((t) => <th key={t}>{t}</th>)}</tr></thead><tbody>{dayGeos().map((g) => <tr key={g.hole.n}><td>{g.hole.n}<small> par {g.hole.par}</small></td>{TEES.map((t, i) => { const k = `${g.hole.n}-${i}`; const f = recs === "err" ? own["rec-" + k] : recs[k]; return <td key={t}>{f ? <><b>{f.value}</b><small>{recs === "err" ? "" : f.name}</small></> : "–"}</td>; })}</tr>)}</tbody></table>
      <p className="muted small">First player to the lowest score keeps the record.</p></>)}
  </>;
}

export function BadgeGrid({ got }: { got: string[] }) {
  return <><h3>Badges <small className="muted">{got.length}/{BADGES.length}</small></h3>
    <div className="badges">{BADGES.map((b) => <div key={b.id} className={got.includes(b.id) ? "badge got" : "badge"}><b>{b.name}</b><small>{b.how}</small></div>)}</div></>;
}

export function VersusCard({ v, st }: { v: Versus; st: VersusState }) {
  return <section className="versus"><b>{v.title}</b><strong>{st.line}</strong>{v.foe.line && <p>{v.foe.line}</p>}
    {st.matches.map((x) => x.m.rows.length > 0 && <div key={x.name}><small>{x.name} · {x.m.text}</small>
      <div className="versus-row">{x.m.rows.map((r) => <span key={r.n} className={r.res > 0 ? "w" : r.res < 0 ? "l" : ""}><i>{r.n}</i>{r.you}–{r.foe}</span>)}</div></div>)}
    <p>{v.kind === "cup" ? "Your two matches are worth 2 points each; six teammates' matches are worth 1. Four-ball counts the better of you and a simulated partner. " : ""}Opponent scores are simulated. Holes read you–them.</p></section>;
}
