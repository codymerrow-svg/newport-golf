import { useState } from "react";
import { TEES } from "./engine/engine";
import { fmtToPar } from "./game";
import { CELEBS, GUESTS, expected, hcpText, type InviteState } from "./invitational";

const NOTE = "Scores are simulated from the handicaps on this list. These players aren't involved with or endorsing this game.";

/** Pick three opponents, then 9 or 18 holes. */
export function InvitePicker({ tee, diff, start }: { tee: number; diff: string; start: (ids: number[], holes: 9 | 18) => void }) {
  const [ids, setIds] = useState<number[]>([]); const [q, setQ] = useState(""); const [tab, setTab] = useState(0); const [n, setN] = useState<9 | 18>(18);
  const find = q.trim().toLowerCase();
  const list = GUESTS.map((p, i) => ({ p, i })).filter(({ p, i }) => find ? (p.name + " " + p.from).toLowerCase().includes(find) : (i < CELEBS) === (tab === 0));
  const flip = (i: number) => setIds((c) => c.includes(i) ? c.filter((x) => x !== i) : c.length < 3 ? [...c, i] : c);
  const random = () => { const pool = GUESTS.map((_, i) => i), out: number[] = []; while (out.length < 3) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); setIds(out); };
  return <div className="invite">
    <div className="invite-top">
      <div className="invite-picks">{[0, 1, 2].map((k) => ids[k] === undefined ? <span key={k}>Player {k + 1}</span> : <button key={k} className="on" onClick={() => flip(ids[k])} aria-label={`Remove ${GUESTS[ids[k]].name}`}>{GUESTS[ids[k]].name} <b aria-hidden="true">×</b></button>)}</div>
      <div className="seg">{([18, 9] as const).map((k) => <button key={k} className={n === k ? "on" : ""} aria-pressed={n === k} onClick={() => setN(k)}>{k} holes</button>)}<button onClick={random}>Random three</button></div>
      <button className="primary" disabled={ids.length !== 3} onClick={() => start(ids, n)}>{ids.length === 3 ? "Tee off" : `Pick ${3 - ids.length} more`}</button>
    </div>
    <p className="muted small">You play {TEES[tee]} tees on {diff}, and so do they. Change yours in Options.</p>
    <input value={q} maxLength={30} onChange={(e) => setQ(e.target.value)} placeholder="Search players" aria-label="Search players" />
    {!find && <div className="seg">{["Celebrities & athletes", "YouTube golf"].map((l, i) => <button key={l} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{l}</button>)}</div>}
    <ul className="invite-list">{list.map(({ p, i }) => { const on = ids.includes(i); return <li key={i}><button className={on ? "on" : ""} aria-pressed={on} disabled={!on && ids.length === 3} onClick={() => flip(i)}><span><b>{p.name}</b><small>{p.from}</small></span><span><b>{hcpText(p.hcp)}</b><small>avg {Math.round(expected(p, tee))}</small></span></button></li>; })}</ul>
    {!list.length && <p className="muted small">Nobody by that name on the list.</p>}
    <p className="muted small">{NOTE}</p>
  </div>;
}

export function InviteCard({ st, holes }: { st: InviteState; holes: number[] }) {
  return <section className="versus"><b>Internet Invitational</b><strong>{st.line}</strong>
    <div className="invite-table"><table><thead><tr><th>Pos</th><th>Player</th><th>Par</th><th>Tot</th>{holes.map((n) => <th key={n}>{n}</th>)}</tr></thead>
      <tbody>{st.rows.map((r) => <tr key={r.name} className={r.you ? "you" : ""}><td>{st.played ? (r.tied ? "T" : "") + r.place : "–"}</td><td>{r.name}{r.hcp && <small> {r.hcp}</small>}</td><td>{fmtToPar(r.toPar)}</td><td>{r.total || "–"}</td>{r.cards.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
    <p>{NOTE}</p></section>;
}
