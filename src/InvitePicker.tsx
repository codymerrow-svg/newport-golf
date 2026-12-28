import { useState } from "react";
import { TEES } from "./engine/engine";
import { fmtToPar } from "./game";
import { AWAY } from "./away";
import { GUESTS, VENUES, venueName, isCeleb, SEASON_POINTS, SEASON_ROUNDS, expected, hcpText, type Invite, type InviteKind, type InviteState, type SeasonState } from "./invitational";

const NOTE = "Scores are simulated from the handicaps on this list. \"About\" is our guess, because no public handicap turned up. These players aren't involved with or endorsing this game.";
const KINDS: [InviteKind, string, string][] = [
  ["stroke", "One round", "You against three players. Lowest score wins."],
  ["season", "Season", `The same four players over ${SEASON_ROUNDS} rounds. ${SEASON_POINTS.join(", ")} points for 1st to 4th; most points is champion.`],
  ["scramble", "Scramble", "You and a partner against two others. You both hit every shot and the team plays the better ball. Doesn't post to leaderboards."],
];

/** Pick three players, then 9 or 18 holes: one round, a season or a two-man scramble. */
export function InvitePicker({ tee, diff, season, start, next, end }: { tee: number; diff: string; season: SeasonState | null; start: (ids: number[], holes: 9 | 18, kind: InviteKind, venue: string) => void; next: (st: SeasonState) => void; end: () => void }) {
  const [kind, setKind] = useState<InviteKind>(season ? "season" : "stroke");
  const [ids, setIds] = useState<number[]>([]); const [q, setQ] = useState(""); const [tab, setTab] = useState(0); const [n, setN] = useState<9 | 18>(18), [venue, setVenue] = useState(VENUES[0].id), more = AWAY.filter((c) => c.holes === 18 && !VENUES.some((v) => v.id === c.id));
  const find = q.trim().toLowerCase(), slots = kind === "scramble" ? ["Your partner", "Opponent", "Opponent"] : ["Player 1", "Player 2", "Player 3"];
  const list = GUESTS.map((p, i) => ({ p, i })).filter(({ p, i }) => find ? (p.name + " " + p.from).toLowerCase().includes(find) : isCeleb(i) === (tab === 0)).sort((a, b) => a.p.hcp - b.p.hcp);
  const flip = (i: number) => setIds((c) => c.includes(i) ? c.filter((x) => x !== i) : c.length < 3 ? [...c, i] : c);
  const random = () => { const pool = GUESTS.map((_, i) => i), out: number[] = []; while (out.length < 3) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); setIds(out); };
  const tabs = <div className="seg invite-kinds">{KINDS.map(([k, l]) => <button key={k} className={kind === k ? "on" : ""} aria-pressed={kind === k} onClick={() => setKind(k)}>{l}</button>)}</div>;
  if (kind === "season" && season) return <div className="invite">{tabs}
    <SeasonCard st={season} />
    {season.next !== null && <button className="primary" onClick={() => next(season)}>Play round {season.next}</button>}
    <p className="muted small">{season.v.holes} holes a round at {venueName(season.v.venue)}, from the {TEES[season.v.tee]} tees.</p>
    <button onClick={() => { if (season.champion || window.confirm("End this season? Its points won't carry over.")) end(); }}>{season.champion ? "Start a new season" : "End this season"}</button>
    <p className="muted small">{NOTE}</p></div>;
  return <div className="invite">
    {tabs}
    <p className="muted small">{KINDS.find(([k]) => k === kind)![2]}</p>
    <h4>Where</h4>
    <div className="seg invite-where">{VENUES.map((v) => <button key={v.id} type="button" className={venue === v.id ? "on" : ""} aria-pressed={venue === v.id} onClick={() => setVenue(v.id)}>{v.name}</button>)}
      <select aria-label="Another course" className={VENUES.some((v) => v.id === venue) ? "" : "on"} value={VENUES.some((v) => v.id === venue) ? "-" : venue} onChange={(e) => e.target.value !== "-" && setVenue(e.target.value)}><option value="-">Other course</option>{more.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
    <p className="muted small">{venue === "neonorbit" ? "Neon Orbit, in the middle of the city." : venue ? `${venueName(venue)}, ${AWAY.find((c) => c.id === venue)!.place}.` : "Your home course."}{venue ? " Rounds away from Newport stay in this mode." : ""}</p>
    <h4>Who</h4>
    <div className="invite-top">
      <div className="invite-picks">{[0, 1, 2].map((k) => ids[k] === undefined ? <span key={k}>{slots[k]}</span> : <button key={k} className="on" onClick={() => flip(ids[k])} aria-label={`Remove ${GUESTS[ids[k]].name}`}>{GUESTS[ids[k]].name} <b aria-hidden="true">×</b></button>)}</div>
      <div className="seg">{([18, 9] as const).map((k) => <button key={k} className={n === k ? "on" : ""} aria-pressed={n === k} onClick={() => setN(k)}>{k} holes</button>)}<button onClick={random}>Random three</button></div>
      <button className="primary" disabled={ids.length !== 3} onClick={() => start(ids, n, kind, venue)}>{ids.length < 3 ? (kind === "scramble" && !ids.length ? "Pick your partner" : `Pick ${3 - ids.length} more`) : kind === "season" ? "Start round 1" : "Tee off"}</button>
    </div>
    <p className="muted small">You play {TEES[tee]} tees on {diff}, and so do they. Change yours in Options.</p>
    <input value={q} maxLength={30} onChange={(e) => setQ(e.target.value)} placeholder="Search players" aria-label="Search players" />
    {!find && <div className="seg">{["Celebrities & athletes", "YouTube golf"].map((l, i) => <button key={l} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{l}</button>)}</div>}
    <ul className="invite-list">{list.map(({ p, i }) => { const on = ids.includes(i); return <li key={i}><button className={on ? "on" : ""} aria-pressed={on} disabled={!on && ids.length === 3} onClick={() => flip(i)}><span><b>{p.name}</b><small>{p.from}</small></span><span><b>{p.guess ? "about " + Math.round(p.hcp) : hcpText(p.hcp)}</b><small>avg {Math.round(expected(p, tee, venue))}</small></span></button></li>; })}</ul>
    {!list.length && <p className="muted small">Nobody by that name on the list.</p>}
    <p className="muted small">{NOTE}</p>
  </div>;
}

/** Always on screen during a round: who's where. Tap for the full card. */
export function InviteStrip({ v, st, open }: { v: Invite; st: InviteState; open: () => void }) {
  return <button type="button" className={"invite-strip" + (v.kind === "scramble" ? " two" : "")} onClick={open} aria-label={`Leaderboard. ${st.line}. Tap for hole by hole.`}>
    {st.rows.map((r) => <span key={r.name} className={r.you ? "you" : ""}><small>{r.short}</small><b>{st.played ? fmtToPar(r.toPar) : "E"}</b></span>)}</button>;
}

export function SeasonCard({ st }: { st: SeasonState }) {
  const pts = (n: number) => n % 1 ? n.toFixed(1) : String(n);
  return <section className="versus"><b>Season standings</b><strong>{st.champion ? (st.champion.you ? "You're the champion!" : `${st.champion.name} is the champion`) : st.played ? `After ${st.played} of ${SEASON_ROUNDS} rounds` : `${SEASON_ROUNDS} rounds, most points wins`}</strong>
    <div className="invite-table"><table><thead><tr><th>Pos</th><th>Player</th><th>Pts</th><th>Par</th>{Array.from({ length: st.played }, (_, i) => <th key={i}>R{i + 1}</th>)}</tr></thead>
      <tbody>{st.rows.map((r, i) => <tr key={r.name} className={r.you ? "you" : ""}><td>{st.played ? i + 1 : "–"}</td><td>{r.name}</td><td>{pts(r.pts)}</td><td>{fmtToPar(r.toPar)}</td>{r.rounds.map((x, k) => <td key={k}>{x}</td>)}</tr>)}</tbody></table></div></section>;
}

export function InviteCard({ title, st, holes }: { title: string; st: InviteState; holes: number[] }) {
  return <section className="versus"><b>{title}</b><strong>{st.line}</strong>
    <div className="invite-table"><table><thead><tr><th>Pos</th><th>Player</th><th>Par</th><th>Tot</th>{holes.map((n) => <th key={n}>{n}</th>)}</tr></thead>
      <tbody>{st.rows.map((r) => <tr key={r.name} className={r.you ? "you" : ""}><td>{st.played ? (r.tied ? "T" : "") + r.place : "–"}</td><td>{r.name}{r.hcp && <small> {r.hcp}</small>}</td><td>{fmtToPar(r.toPar)}</td><td>{r.total || "–"}</td>{r.cards.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
    <p>{NOTE}</p></section>;
}
