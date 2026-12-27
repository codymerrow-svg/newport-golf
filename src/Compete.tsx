import { useEffect, useState } from "react";
import { fetchTop, fetchTopSince, fetchEarlier, rankEntries, WAITING_EVENT, waitingScores, type Score } from "./leaderboard";
import { awayWaiting } from "./away";
import { fetchAces, fetchBoardFull, fetchRecords, inches, isHighBoard, LD_HOLES, mine, PAR3S, playerKey, sync, type Feat } from "./feats";
import { TEES, dayGeos } from "./engine/engine";
import { DIFFS, fmtToPar } from "./game";
import { fmtDate } from "./season";
import { weekKey } from "./weekly";
import { Ramp, TeePick } from "./Pickers";
import type { Versus, VersusState } from "./versus";

/** Tee and difficulty picker. Every ranked board is its own list for each of the 12 combinations. */
function SetupPick({ tee, diff, set }: { tee: number; diff: number; set: (t: number, d: number) => void }) {
  return <div className="setup-pick"><TeePick value={tee} set={(t) => set(t, diff)} /><Ramp small value={diff} set={(d) => set(tee, d)} /></div>;
}

/** Shown while a finished round is saved on this phone and hasn't reached the online board yet. */
export function WaitingNote({ id, away = false, send }: { id?: string; away?: boolean; send: () => Promise<void> }) {
  const count = () => away && id ? (awayWaiting(id) ? 1 : 0) : id ? waitingScores().filter((x) => x.id === id).length : waitingScores().length;
  const [n, setN] = useState(count), [up, setUp] = useState(() => navigator.onLine !== false), [busy, setBusy] = useState(false);
  useEffect(() => {
    const look = () => { setN(count()); setUp(navigator.onLine !== false); }, on = [WAITING_EVENT, "online", "offline"];
    look(); on.forEach((e) => window.addEventListener(e, look)); return () => on.forEach((e) => window.removeEventListener(e, look));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!n) return id ? <p role="status">Saved on this phone. The online board turned this round down.</p> : null;
  return <div className="waiting" role="status"><span><b>{n > 1 ? `${n} rounds saved on this phone` : "Saved on this phone"}</b><small>{n > 1 ? "They post" : "Your round posts"} by {n > 1 ? "themselves" : "itself"} once you have signal and the game is open.</small></span>
    {up && <button type="button" disabled={busy} onClick={async () => { setBusy(true); try { await send(); } finally { setBusy(false); } }}>{busy ? "Sending…" : "Send now"}</button>}</div>;
}

type LbTab = "all" | "month" | "players" | "old";
export function MainBoard({ tee: t0, diff: d0, refresh, send }: { tee: number; diff: number; refresh: string; send: () => Promise<void> }) {
  const [[tee, diff], setup] = useState<[number, number]>([t0, d0]); const [tab, setTab] = useState<LbTab>("all");
  const [rows, setRows] = useState<Score[] | null | "err">(null);
  const [sampledFallback, setSampledFallback] = useState(false);
  const old = tab === "old", month = tab === "month";
  useEffect(() => { setup([t0, d0]); }, [t0, d0]);
  useEffect(() => {
    let live = true; setRows(null); setSampledFallback(false);
    const job = old
      ? fetchEarlier().then((r) => ({ scores: r, sampledAllTime: false }))
      : month
        ? fetchTopSince(tee, diff, 30)
        : fetchTop(tee, diff).then((r) => ({ scores: r, sampledAllTime: false }));
    job.then((r) => { if (live) { setRows(r.scores); setSampledFallback(r.sampledAllTime); } })
      .catch(() => live && setRows("err"));
    return () => { live = false; };
  }, [tee, diff, old, month, refresh]);
  let list = null;
  if (rows && rows !== "err") {
    if (tab === "players") {
      const by = new Map<string, Score[]>();
      for (const b of rows) { const k = playerKey(b); by.set(k, [...(by.get(k) ?? []), b]); }
      const grouped = [...by.entries()].map(([k, v]) => {
        const sorted = [...v].sort((a, b) => a.toPar - b.toPar);
        return { key: k, best: sorted[0], count: v.length, avg: Math.round(v.reduce((t, x) => t + x.toPar, 0) / v.length) };
      });
      const ranked = rankEntries(grouped, (g) => g.best.toPar, false, 5);
      list = ranked.length
        ? <ol className="lb lb-rows">{ranked.map(({ item: g, label }) => (
            <li key={g.key} className="lb-row">
              <span className="lb-rank">{label}</span>
              <span className="lb-who"><b className="lb-name">{g.best.name}</b><small className="lb-meta">{g.count} round{g.count > 1 ? "s" : ""} · avg {fmtToPar(g.avg)}</small></span>
              <span className="lb-score">{fmtToPar(g.best.toPar)}</span>
            </li>
          ))}</ol>
        : <p className="muted small">No {TEES[tee]} tee rounds on {DIFFS[diff]} yet. Finish 18 to take the top spot.</p>;
    } else {
      const ranked = rankEntries(rows, (b) => b.toPar, false, old ? 20 : 5);
      list = ranked.length
        ? <ol className="lb lb-rows">{ranked.map(({ item: b, label }, k) => (
            <li key={b.id || `${b.name}-${b.date}-${k}`} className="lb-row">
              <span className="lb-rank">{label}</span>
              <span className="lb-who"><b className="lb-name">{b.name}</b><small className="lb-meta">{b.total} strokes{old && TEES[b.tee] ? ` · ${TEES[b.tee]}` : ""} · {fmtDate(b.date)}</small></span>
              <span className="lb-score">{fmtToPar(b.toPar)}</span>
            </li>
          ))}</ol>
        : <p className="muted small">{month ? `No ${TEES[tee]} tee rounds on ${DIFFS[diff]} in the last 30 days.` : `No ${TEES[tee]} tee rounds on ${DIFFS[diff]} yet. Finish 18 to take the top spot.`}</p>;
    }
  }
  return <>
    <WaitingNote send={send} />
    {!old && <SetupPick tee={tee} diff={diff} set={(t, d) => setup([t, d])} />}
    <div className="seg lb-tabs">{([["all", "All-time"], ["month", "30 days"], ["players", "Players"], ["old", "Earlier"]] as const).map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
    {rows === null ? <p className="muted small">Loading…</p> : rows === "err" ? <p className="muted small">Couldn't load the leaderboard (offline?).</p> : list}
    {month && sampledFallback && <p className="muted small">Showing recent rounds from the top 100 all-time list.</p>}
    <p className="muted small">{old ? "Rounds from before difficulty was saved. They don't rank on the new boards." : "Finished 18-hole rounds post automatically to the board for their tees and difficulty."}</p>
  </>;
}

type Tab = "week" | "skill" | "aces" | "records";
const TABS: [Tab, string][] = [["week", "This week"], ["skill", "Pins & drives"], ["aces", "Aces"], ["records", "Hole records"]];

function Board({ title, board, show }: { title: string; board: string; show: (f: Feat) => string }) {
  const [rows, setRows] = useState<Feat[] | null | "err">(null); const own = mine()[board];
  useEffect(() => { let live = true; setRows(null); fetchBoardFull(board).then((r) => live && setRows(r)).catch(() => live && setRows("err")); return () => { live = false; }; }, [board]);
  const ranked = rows && rows !== "err" ? rankEntries(rows, (f) => f.value, isHighBoard(board), 5) : null;
  return <section className="feat"><b>{title}</b>
    {rows === null ? <p className="muted small">Loading…</p> : rows === "err" ? <p className="muted small">Shared board isn't available right now.</p>
      : ranked && ranked.length ? <ol className="lb lb-rows">{ranked.map(({ item: f, label }, i) => (
          <li key={f.id || `${f.name}-${i}`} className="lb-row">
            <span className="lb-rank">{label}</span>
            <span className="lb-who"><b className="lb-name">{f.name}</b><small className="lb-meta">{f.note ? `${f.note} · ` : ""}{fmtDate(f.date)}</small></span>
            <span className="lb-score">{show(f)}</span>
          </li>
        ))}</ol> : <p className="muted small">Nobody yet. Be the first.</p>}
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
    <div className="seg info-tabs board-tabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
    {!name.trim() && <p className="small">Add your name on the Leaderboard page to appear on shared boards.</p>}
    {(tab === "skill" || tab === "records") && <SetupPick tee={tee} diff={diff} set={(t, d) => setup([t, d])} />}
    {tab === "week" && <><Board title="Weekly Tournament" board={"wk-" + wk} show={(f) => fmtToPar(f.value)} /><Board title="Three-Club Week" board={"c3-" + wk} show={(f) => fmtToPar(f.value)} /><p className="muted small">Tournament: White tees, Pro. Three-Club: White tees, Amateur. Week of {fmtDate(wk)}. New setup every Monday.</p></>}
    {tab === "skill" && <><div className="info-holes feat-holes">{[...PAR3S, ...LD_HOLES].map((k) => <button key={k} className={k === n ? "on" : ""} aria-pressed={k === n} onClick={() => setN(k)}>{k}</button>)}</div>
      {PAR3S.includes(n) ? <Board key={n} title={`Closest to the pin · Hole ${n}`} board={`ctp-${n}-${tee}-${diff}-${month}`} show={(f) => inches(f.value)} /> : <Board key={n} title={`Longest drive in the fairway · Hole ${n}`} board={`ld-${n}-${tee}-${diff}-${month}`} show={(f) => `${f.value} yd`} />}
      <p className="muted small">Tee shots in any round on the regular course count. Boards reset each month.</p></>}
    {tab === "aces" && (aces === null ? <p className="muted small">Loading…</p> : aces === "err" ? <><p className="muted small">Shared board isn't available right now.</p>{Object.entries(own).filter(([k]) => k.startsWith("ace-")).map(([k, f]) => <p key={k} className="small">Your ace: hole {f.value} · {fmtDate(f.date)}</p>)}</>
      : aces.length ? <ul className="aces">{aces.map((f, i) => <li key={f.id || i}><b>{f.name}</b><span>Hole {f.value}{f.note ? ` · ${f.note}` : ""}</span><small>{fmtDate(f.date)}</small></li>)}</ul> : <p className="muted">No aces yet. First one goes on the wall.</p>)}
    {tab === "records" && (recs === null ? <p className="muted small">Loading…</p> : <>{recs === "err" && <p className="muted small">Shared records aren't available right now. These are yours.</p>}
      <table className="recs"><thead><tr><th>Hole</th><th>Par</th><th>Record</th><th>Player</th></tr></thead><tbody>{dayGeos().map((g) => { const k = `${g.hole.n}-${tee}-${diff}`, f = recs === "err" ? own["rec-" + k] : recs[k]; return <tr key={g.hole.n}><td>{g.hole.n}</td><td>{g.hole.par}</td><td>{f ? <b>{f.value}</b> : "–"}</td><td>{f ? (recs === "err" ? "You" : f.name) : ""}</td></tr>; })}</tbody></table>
      <p className="muted small">First player to the lowest score keeps the record.</p></>)}
  </>;
}

export function VersusCard({ v, st }: { v: Versus; st: VersusState }) {
  return <section className="versus"><b>{v.title}</b><strong>{st.line}</strong>{v.foe.line && <p>{v.foe.line}</p>}
    {st.matches.map((x) => x.m.rows.length > 0 && <div key={x.name}><small>{x.name} · {x.m.text}</small>
      <div className="versus-row">{x.m.rows.map((r) => <span key={r.n} className={r.res > 0 ? "w" : r.res < 0 ? "l" : ""}><i>{r.n}</i>{r.you}–{r.foe}</span>)}</div></div>)}
    {st.table && st.table.rows.length > 0 && <table className="game-table"><thead><tr>{st.table.head.map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody>{st.table.rows.map((r) => <tr key={r.cells[0]} className={r.hot ? "w" : ""}>{r.cells.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table>}
    {v.kind === "nassau" && <p>Three matches in one: the front nine, the back nine and all 18. Each is worth a point.</p>}
    {st.table && <p>{st.table.foot}</p>}
    {v.kind === "points" ? null : <p>{v.kind === "cup" ? "Your two matches are worth 2 points each; six teammates' matches are worth 1. Four-ball counts the better of you and a simulated partner. " : ""}{v.kind === "skins" ? "Opponent scores are simulated." : "Opponent scores are simulated. Holes read you–them."}</p>}</section>;
}
