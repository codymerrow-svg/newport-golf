import { useEffect, useState } from "react";
import { fetchTop, fetchEarlier, type Score } from "./leaderboard";
import { fetchAces, fetchBoard, fetchRecords, inches, LD_HOLES, mine, PAR3S, sync, type Feat } from "./feats";
import { TEES, dayGeos } from "./engine/engine";
import { DIFFS, fmtToPar } from "./game";
import { fmtDate } from "./season";
import { weekKey } from "./weekly";
import { BADGES } from "./badges";
import type { Versus, VersusState } from "./versus";

/** Tee and difficulty picker. Every ranked board is its own list for each of the 12 combinations. */
function SetupPick({ tee, diff, set }: { tee: number; diff: number; set: (t: number, d: number) => void }) {
  return <div className="setup-pick"><div className="seg">{TEES.map((t, i) => <button key={t} className={i === tee ? "on" : ""} aria-pressed={i === tee} onClick={() => set(i, diff)}>{t}</button>)}</div>
    <div className="seg">{DIFFS.map((d, i) => <button key={d} className={i === diff ? "on" : ""} aria-pressed={i === diff} onClick={() => set(tee, i)}>{d}</button>)}</div></div>;
}

type LbTab = "all" | "month" | "players" | "old";
export function MainBoard({ tee: t0, diff: d0, refresh }: { tee: number; diff: number; refresh: string }) {
  const [[tee, diff], setup] = useState<[number, number]>([t0, d0]); const [tab, setTab] = useState<LbTab>("all"); const [q, setQ] = useState("");
  const [rows, setRows] = useState<Score[] | null | "err">(null); const old = tab === "old";
  useEffect(() => { setup([t0, d0]); }, [t0, d0]);
  useEffect(() => { let live = true; setRows(null); (old ? fetchEarlier() : fetchTop(tee, diff)).then((r) => live && setRows(r)).catch(() => live && setRows("err")); return () => { live = false; }; }, [tee, diff, old, refresh]);
  const line = (b: Score, k: number) => <li key={k}><b>{b.name}</b> {fmtToPar(b.toPar)} ({b.total}){old ? ` · ${TEES[b.tee] ?? ""}` : ""} · {fmtDate(b.date)}</li>;
  let list = null;
  if (rows && rows !== "err") {
    const cut = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), find = q.trim().toLowerCase();
    if (find) { const hit = rows.filter((b) => b.name.toLowerCase().includes(find)); list = hit.length ? <ol className="lb">{hit.slice(0, 10).map(line)}</ol> : <p className="muted small">No rounds for “{q}” here.</p>; }
    else if (tab === "players") { const by = new Map<string, Score[]>(); for (const b of rows) { const k = b.name.trim().toLowerCase(); by.set(k, [...(by.get(k) ?? []), b]); }
      list = <ol className="lb">{[...by.values()].slice(0, 5).map((v) => <li key={v[0].name}><b>{v[0].name}</b> {fmtToPar(v[0].toPar)} · {v.length} round{v.length > 1 ? "s" : ""} · avg {fmtToPar(Math.round(v.reduce((t, x) => t + x.toPar, 0) / v.length))}</li>)}</ol>; }
    else list = <ol className="lb">{(tab === "month" ? rows.filter((b) => b.date >= cut) : rows).slice(0, old ? 20 : 5).map(line)}</ol>;
    if (!rows.length && !find) list = <p className="muted small">No {TEES[tee]} tee rounds on {DIFFS[diff]} yet. Finish 18 to take the top spot.</p>;
  }
  return <>
    {!old && <SetupPick tee={tee} diff={diff} set={(t, d) => setup([t, d])} />}
    <div className="seg lb-tabs">{([["all", "All-time"], ["month", "30 days"], ["players", "Players"], ["old", "Earlier"]] as const).map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
    {rows === null ? <p className="muted small">Loading…</p> : rows === "err" ? <p className="muted small">Couldn't load the leaderboard (offline?).</p> : list}
    <label className="small">Look up a player <input value={q} maxLength={20} onChange={(e) => setQ(e.target.value)} placeholder="Name" /></label>
    <p className="muted small">{old ? "Rounds from before difficulty was saved. They don't rank on the new boards." : "Finished 18-hole rounds post automatically to the board for their tees and difficulty."}</p>
  </>;
}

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

export function Boards({ name, start, tee: t0, diff: d0 }: { name: string; start: Tab; tee: number; diff: number }) {
  const [[tee, diff], setup] = useState<[number, number]>([t0, d0]);
  const [tab, setTab] = useState<Tab>(start); const [n, setN] = useState(4); const wk = weekKey(), mo = new Date(); const month = `${mo.getFullYear()}-${String(mo.getMonth() + 1).padStart(2, "0")}`;
  const [aces, setAces] = useState<Feat[] | null | "err">(null); const [recs, setRecs] = useState<Record<string, Feat> | null | "err">(null);
  useEffect(() => { void sync(name); }, [name]);
  useEffect(() => { if (tab === "aces") { setAces(null); fetchAces().then(setAces).catch(() => setAces("err")); } if (tab === "records") { setRecs(null); let live = true; fetchRecords(tee, diff).then((r) => live && setRecs(r)).catch(() => live && setRecs("err")); return () => { live = false; }; } }, [tab, tee, diff]);
  const own = mine();
  return <>
    <div className="seg info-tabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</div>
    {!name.trim() && <p className="small">Add your name in Menu to appear on shared boards.</p>}
    {(tab === "skill" || tab === "records") && <SetupPick tee={tee} diff={diff} set={(t, d) => setup([t, d])} />}
    {tab === "week" && <><Board title="Weekly Tournament" board={"wk-" + wk} show={(f) => fmtToPar(f.value)} /><Board title="Three-Club Week" board={"c3-" + wk} show={(f) => fmtToPar(f.value)} /><p className="muted small">Tournament: White tees, Pro. Three-Club: White tees, Amateur. Week of {fmtDate(wk)}. New setup every Monday.</p></>}
    {tab === "skill" && <><div className="info-holes feat-holes">{[...PAR3S, ...LD_HOLES].map((k) => <button key={k} className={k === n ? "on" : ""} onClick={() => setN(k)}>{k}</button>)}</div>
      {PAR3S.includes(n) ? <Board key={n} title={`Closest to the pin · Hole ${n}`} board={`ctp-${n}-${tee}-${diff}-${month}`} show={(f) => inches(f.value)} /> : <Board key={n} title={`Longest drive in the fairway · Hole ${n}`} board={`ld-${n}-${tee}-${diff}-${month}`} show={(f) => `${f.value} yd`} />}
      <p className="muted small">Tee shots in any round on the regular course count. Boards reset each month.</p></>}
    {tab === "aces" && (aces === null ? <p className="muted small">Loading…</p> : aces === "err" ? <><p className="muted small">Shared board isn't available right now.</p>{Object.entries(own).filter(([k]) => k.startsWith("ace-")).map(([k, f]) => <p key={k} className="small">Your ace: hole {f.value} · {fmtDate(f.date)}</p>)}</>
      : aces.length ? <ul className="aces">{aces.map((f, i) => <li key={i}><b>{f.name}</b><span>Hole {f.value}{f.note ? ` · ${f.note}` : ""}</span><small>{fmtDate(f.date)}</small></li>)}</ul> : <p className="muted">No aces yet. First one goes on the wall.</p>)}
    {tab === "records" && (recs === null ? <p className="muted small">Loading…</p> : <>{recs === "err" && <p className="muted small">Shared records aren't available right now. These are yours.</p>}
      <table className="recs"><thead><tr><th>Hole</th><th>Par</th><th>Record</th><th>Player</th></tr></thead><tbody>{dayGeos().map((g) => { const k = `${g.hole.n}-${tee}-${diff}`, f = recs === "err" ? own["rec-" + k] : recs[k]; return <tr key={g.hole.n}><td>{g.hole.n}</td><td>{g.hole.par}</td><td>{f ? <b>{f.value}</b> : "–"}</td><td>{f ? (recs === "err" ? "You" : f.name) : ""}</td></tr>; })}</tbody></table>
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
