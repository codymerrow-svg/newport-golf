import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { awayGeos, DIFFS, TEES } from "./engine/engine";
import { AWAY_NOTE, awayCourse, loadAway } from "./away";
import { fmtToPar } from "./game";
import { fmtDate } from "./season";
import { ModeMark } from "./Emblems";
import { loadMajor, majorBoard, MAJOR, pastMajors, placeText, setupOf, YOU, type MajorBoard, type MajorPast, type MajorRow } from "./major";

const C = awayCourse(MAJOR.course)!;
const theme = { "--c1": C.c1, "--c2": C.c2, "--ink": C.ink, "--hi": C.hi, "--bf": C.font } as CSSProperties;
const ord = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
/** The prize: a pinecone in gold, or a plain outline until you win one. */
export function Pinecone({ size = 120, won = true }: { size?: number; won?: boolean }) {
  const lit = won ? ["#ffe9a3", "#e8b93a", "#b27a16", "#4f3208"] : ["#6f7a73", "#59635d", "#47504b", "#2c332f"];
  const rows = [[2, 10], [3, 22], [4, 33], [5, 42], [5, 47], [6, 50], [5, 47], [4, 38], [3, 25]]; // scales in each ring and how wide it is, tip to base
  return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={won ? MAJOR.prize : `${MAJOR.prize}, not won yet`}>
    <path d="M50 7C40 14 24 38 22 58c-1 18 12 30 28 30s29-12 28-30C76 38 60 14 50 7z" fill={lit[3]} />
    {[...rows].reverse().map(([n, w], q) => { const r = rows.length - 1 - q, y = 13 + r * 8.6, d = 8 + r * .55; return Array.from({ length: n }, (_, k) => { const u = n > 1 ? k / (n - 1) - .5 : 0, x = 50 + u * w, t = u * 34; return <g key={r + "-" + k} transform={`translate(${x} ${y}) rotate(${-t})`}><path d={`M0 ${-d * .7}C${d * .9} ${-d * .6} ${d * .95} ${d * .5} 0 ${d}C${-d * .95} ${d * .5} ${-d * .9} ${-d * .6} 0 ${-d * .7}z`} fill={lit[u < -.12 ? 0 : u < .3 ? 1 : 2]} stroke={lit[3]} strokeWidth="1.3" /><path d={`M0 ${d * .25}l0 ${d * .5}`} stroke={lit[3]} strokeWidth="1.6" strokeLinecap="round" opacity=".7" /></g>; }); })}
    <path d="M36 90h28l3 7H33z" fill={won ? "#3a2412" : "#2c322f"} />
  </svg>;
}
const Cell = ({ n }: { n: number | null }) => <td>{n === null ? "–" : fmtToPar(n)}</td>;
/** Top of the board, the places around you, and who missed the cut on request. */
export function MajorTable({ b, full = false }: { b: MajorBoard; full?: boolean }) {
  const [all, setAll] = useState(full), rows = b.rows, at = rows.indexOf(b.you), near = (r: MajorRow, i: number) => all || i < 10 || Math.abs(i - at) <= 1;
  const played = b.over && !b.missed ? 4 : b.round, live = b.thru > 0; let gap = false;
  return <><div className="invite-table major-table"><table><thead><tr><th>Pos</th><th>Player</th><th>Total</th>{live && <th>Today</th>}{Array.from({ length: Math.max(1, played) }, (_, i) => <th key={i}>R{i + 1}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => { if (!near(r, i)) { const first = !gap; gap = true; return first ? <tr key="gap" className="gap"><td colSpan={9}>…</td></tr> : null; } gap = false;
      return <tr key={r.i} className={(r.you ? "you" : "") + (r.out ? " out" : "")}><td>{b.round || live || b.over ? placeText(r) : "–"}</td><td>{r.name}</td><td><b>{fmtToPar(r.total)}</b></td>{live && <Cell n={r.today} />}{Array.from({ length: Math.max(1, played) }, (_, k) => <Cell key={k} n={r.rounds[k] ?? null} />)}</tr>; })}</tbody></table></div>
    <button type="button" className="see-all" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show the top 10" : `Show all ${YOU + 1} players`}</button></>;
}
export const boardLine = (b: MajorBoard): string => b.missed ? `You missed the cut. It fell at ${fmtToPar(b.line!)}.` : b.champion ? (b.champion.you ? "You won it!" : `${b.champion.name} wins at ${fmtToPar(b.champion.total)}. You finished ${b.you.tied ? "tied for " : ""}${ord(b.you.place)}.`)
  : !b.round && !b.thru ? "Round 1 is up." : `${b.you.tied ? "Tied for " : ""}${ord(b.you.place)} at ${fmtToPar(b.you.total)}${b.thru ? `, through ${b.thru}` : ` after ${b.round} ${b.round === 1 ? "round" : "rounds"}`}.`;

/** On screen all round: the three leaders and you. */
export function MajorStrip({ b, open }: { b: MajorBoard; open: () => void }) {
  const top = b.rows.filter((r) => !r.you).slice(0, 3), list = [...top, b.you].sort((x, y) => b.rows.indexOf(x) - b.rows.indexOf(y));
  return <button type="button" className="invite-strip major-strip" onClick={open} aria-label={`Leaderboard. ${boardLine(b)} Tap for everyone.`}>
    {list.map((r) => <span key={r.i} className={r.you ? "you" : ""}><small>{b.thru || b.round ? placeText(r) + " " : ""}{r.short}</small><b>{fmtToPar(r.total)}</b></span>)}</button>;
}
export function MajorResult({ b }: { b: MajorBoard }) {
  const won = !!b.champion?.you;
  return <section className="podium" style={theme}><ModeMark id="rosinwood" size={50} /><b>{MAJOR.name}</b>{(b.over || b.missed) && <Pinecone size={won ? 170 : 90} won={won} />}<strong>{won ? `${MAJOR.prize}. It's yours.` : boardLine(b)}</strong>
    <small>{b.missed ? "Four rounds is the goal. Enter again any time." : b.over ? `Four rounds, ${fmtToPar(b.you.total)}.` : b.next === 2 ? `You made the cut. It fell at ${fmtToPar(b.line!)}.` : `Round ${b.next! + 1} is next.`}</small></section>;
}
const best = (past: MajorPast[]): string => { const made = past.filter((p) => !p.cut); if (!made.length) return past.length ? "Best finish: missed the cut" : ""; const m = made.reduce((a, x) => (x.place < a.place ? x : a)); return `Best finish: ${m.place === 1 ? "champion" : (m.tied ? "T" : "") + ord(m.place)}`; };

export function MajorPage({ diff, playing, begin, next, end, resume }: { diff: number; playing: string | null; begin: (tee: number, diff: number) => void; next: () => void; end: () => void; resume: () => void }) {
  const [state, setState] = useState<"load" | "ok" | "err">(awayGeos(C.id).length ? "ok" : "load"), [tries, again] = useState(0), [tee, setTee] = useState(1), [d, setD] = useState(diff), [, redraw] = useState(0);
  useEffect(() => { let on = true; if (awayGeos(C.id).length) { setState("ok"); return; } setState("load"); loadAway(C.id).then(() => on && setState("ok")).catch(() => on && setState("err")); return () => { on = false; }; }, [tries]);
  if (state !== "ok") return <div className="away major">{state === "load" ? <p role="status">Loading the course…</p> : <><p role="status">Couldn't load the course. Check your connection.</p><button className="primary" onClick={() => again(tries + 1)}>Try again</button></>}</div>;
  const s = loadMajor(), b = s ? majorBoard(s) : null, past = pastMajors(), wins = past.filter((p) => p.place === 1 && !p.cut).length, set = s ? setupOf(s.tag) : null, live = !!s && playing === s.tag;
  return <div className="away major" style={theme}>
    <header><ModeMark id={C.id} size={44} /><b>{MAJOR.name}</b><small>Inspired by {C.like}</small><small>{C.place}</small><small>Four rounds · {YOU + 1} players · cut to the top {MAJOR.keep} and ties</small></header>
    {b && s && set ? <>
      <h4>{boardLine(b)}</h4>
      {b.champion?.you && <div className="major-prize"><Pinecone size={150} /></div>}
      {b.next !== null && <button className="primary away-go" onClick={live ? resume : next}>{live ? `Back to round ${b.next + 1}` : `Play round ${b.next + 1}`}</button>}
      <p className="muted small">{TEES[set.tee]} tees · {DIFFS[set.diff]}{b.line !== null ? ` · The cut was ${fmtToPar(b.line)}` : ""}</p>
      <MajorTable b={b} />
      <button className={b.next === null ? "primary away-go" : "see-all"} onClick={() => { if (b.next === null || window.confirm("Withdraw from this tournament? Your rounds in it will be gone.")) { end(); redraw((v) => v + 1); } }}>{b.next === null ? "Enter again" : "Withdraw"}</button>
    </> : <>
      <p className="small">{C.about}</p>
      <h4>Tees</h4>
      <div className="seg away-games">{([[1, "Members' tees", C.yards[1], "Your own clubs"], [0, "Tournament tees", C.yards[0], "Tour-length clubs, on loan"], [2, "Gold tees", C.yards[2], "Your own clubs"]] as const).map(([i, l, y, n]) => <button key={i} className={tee === i ? "on" : ""} aria-pressed={tee === i} onClick={() => setTee(i)}><span>{l}</span><small>{y.toLocaleString()} yd</small><small>{n}</small></button>)}</div>
      <h4>Difficulty</h4>
      <div className="seg away-games major-diff">{DIFFS.map((x, i) => <button key={x} className={d === i ? "on" : ""} aria-pressed={d === i} onClick={() => setD(i)}>{x}</button>)}</div>
      <button className="primary away-go" onClick={() => begin(tee, d)}>Tee off, round 1</button>
      <ul className="major-rules"><li>The holes move every day. Greens are fast and the fairways are firm.</li><li>Tees and difficulty are set for all four rounds.</li><li>Play a round now and the next one whenever you like.</li><li>A tie for first goes to the better final round.</li></ul>
      <div className="major-prize"><Pinecone size={96} won={wins > 0} /><p><b>{MAJOR.prize}</b><small>{wins ? `Won ${wins === 1 ? "once" : wins + " times"}` : "Goes to the winner"}</small></p></div>
    </>}
    {past.length > 0 && <><h4>{best(past)}</h4><ul className="away-mine">{past.slice(-5).reverse().map((p) => <li key={p.tag}><b>{p.cut ? "Missed cut" : p.place === 1 ? "Won" : (p.tied ? "T" : "") + ord(p.place)}</b> {fmtToPar(p.toPar)} · {TEES[setupOf(p.tag).tee]} · {DIFFS[setupOf(p.tag).diff]} · {fmtDate(p.date)}</li>)}</ul></>}
    <p className="muted small">The other players are made up and their scores are simulated. Results stay on this phone and don't touch your Newport rounds, handicap or Local Legend progress.</p>
    <p className="muted small">{AWAY_NOTE} {C.credit}</p>
  </div>;
}
