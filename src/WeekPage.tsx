// Newport Weekly on screen: the page under Multiplayer, the small scoreboard on the map, and the full board after each hole.
import { useEffect, useRef, useState } from "react";
import { awayCourse } from "./away";
import { ModeMark } from "./Emblems";
import { fmtToPar } from "./game";
import { wordFor } from "./road/Boards";
import { nth } from "./field";
import { fmtDate } from "./season";
import { colorOf, loadWeek, ranked, thisWeek, weekBefore, weekCourse, winners, type Placed, type WeekRow } from "./weeklyOpen";

export const weekPlace = (w: string): string => { const c = weekCourse(w); return c ? awayCourse(c)?.name ?? "Play Away" : "Newport"; };
const thru = (r: WeekRow) => r.f || r.t === 18 ? "F" : r.t ? String(r.t) : "–", score = (r: WeekRow) => r.t ? fmtToPar(r.p) : "–";
const names = (l: WeekRow[]) => l.length < 2 ? l[0]?.n ?? "" : l.length > 3 ? `${l.length} players` : l.slice(0, -1).map((r) => r.n).join(", ") + " and " + l[l.length - 1].n;
/** The leaders, plus this player when they're further down. */
const near = (all: Placed[], me: string, n: number): Placed[] => { const top = all.slice(0, n), mine = all.find((x) => x.r.k === me); return !mine || top.includes(mine) ? top : [...top.slice(0, n - 1), mine]; };

export function WeekStrip({ rows, me, open, left, away, title = "Newport Weekly" }: { title?: string; rows: WeekRow[]; me: string; open: () => void; left: boolean; away: boolean }) {
  return <button type="button" className={"tower duel-strip own" + (left ? " left" : "") + (away ? " gone" : "")} onClick={open} tabIndex={away ? -1 : undefined} aria-label={`${title} leaderboard. Tap to open it.`}>
    {near(ranked(rows), me, 4).map((x) => <span key={x.r.k} className={x.r.k === me ? "you" : ""} style={{ background: x.r.k === me && !x.r.b ? "#d81f46" : colorOf(x.r, x.i) }}><i>{x.at || "–"}</i><em>{x.r.n}</em><u>{thru(x.r)}</u><b>{score(x.r)}</b></span>)}</button>;
}
/** After a hole: where everyone stands. Moves on by itself. */
export function WeekCover({ rows, me, week, hole, made, next, ready, cup, picked }: { /** Reached the ten-shot limit without holing out. */ picked?: boolean; /** A group tournament instead of the weekly one. */ cup?: { name: string; course: string; /** It closed mid-round. */ shut?: boolean }; rows: WeekRow[]; me: string; week: string; hole: { n: number; par: number }; made: number; next: number; ready: () => void }) {
  const end = useRef(ready); end.current = ready; useEffect(() => { const k = setTimeout(() => end.current(), 3800); return () => clearTimeout(k); }, []);
  const all = ranked(rows), mine = all.find((x) => x.r.k === me), head = picked ? "Picked up" : wordFor(made, hole.par), c = cup ? cup.course : weekCourse(week), out = all.filter((x) => x.r.t).length;
  return <div className="hole-board duel-board week-board" role="dialog" aria-modal="true" aria-label={`${head}. ${cup?.name ?? "Newport Weekly"} leaderboard`} onClick={() => end.current()} style={c ? { background: `linear-gradient(${awayCourse(c)?.c1 ?? "#1c2750"}, #0b1022 46%)` } : undefined}>
    <img src={`./road/hero/${c || "newport"}.webp`} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
    <div className="db-top"><small><ModeMark id="weekly" size={26} />{cup?.name ?? "Newport Weekly"}, hole {hole.n}, par {hole.par}{picked && `, ${made} shots`}</small><h2 className={head.length > 11 ? "long" : head.length > 7 ? "mid" : ""}>{head}</h2></div>
    <p className="hb-bar">{cup?.shut ? "Closed, so this hole doesn't count" : mine?.at ? (out > 1 ? `You're ${mine.at} of ${out}` : "First on the board") : "Leaderboard"}</p>
    <ol className="duel-hole">{near(all, me, 6).map((x, i) => <li key={x.r.k} className={x.r.k === me ? "you" : ""} style={{ "--i": i, "--from": 0 } as React.CSSProperties}><div style={{ background: x.r.k === me && !x.r.b ? "#d81f46" : colorOf(x.r, x.i) }}><i>{x.at || "–"}</i><span>{x.r.n}</span><em>{x.r.f || x.r.t === 18 ? "F" : x.r.t ? `thru ${x.r.t}` : ""}</em><b>{score(x.r)}</b></div></li>)}</ol>
    <button type="button" className="hb-go" onClick={(e) => { e.stopPropagation(); end.current(); }}>Play {next}</button></div>;
}
export function WeekPage({ me, rows: known, busy, play, signIn, msg, playing }: { /** Name key when signed in. */ me: string; /** Newest board this phone has, mid-round. */ rows: WeekRow[] | null; busy: boolean; play: () => void; signIn: () => void; msg: string; /** This week's round is open on this phone. */ playing: boolean }) {
  const w = thisWeek(), [rows, setRows] = useState<WeekRow[] | null>(known), [last, setLast] = useState<WeekRow[] | null>(null), [off, setOff] = useState(false), [all, setAll] = useState(false);
  useEffect(() => { if (known) setRows(known); }, [known]);
  useEffect(() => {
    let live = true; const look = () => { if (document.hidden) return; loadWeek(w).then((b) => { if (live) { setRows(b.rows); setOff(false); } }).catch(() => { if (live) setOff(true); }); };
    look(); loadWeek(weekBefore(w)).then((b) => { if (live) setLast(winners(b.rows)); }).catch(() => {}); const t = window.setInterval(look, 60_000); document.addEventListener("visibilitychange", look);
    return () => { live = false; window.clearInterval(t); document.removeEventListener("visibilitychange", look); };
  }, [w]);
  const l = ranked(rows ?? []), mine = l.find((x) => x.r.k === me), done = mine?.r.t === 18, c = weekCourse(w), course = c ? awayCourse(c) : null, days = Math.max(0, Math.round((Date.parse(w) + 6 * 864e5 - Date.parse(new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" })).toDateString() + " UTC")) / 864e5));
  return <div className="week">
    <div className="week-top" style={course ? { background: `linear-gradient(120deg, ${course.c1}, #0b1022)` } : undefined}><ModeMark id="weekly" size={46} /><div><b>{weekPlace(w)}</b>{course?.like && <small>Inspired by {course.like}</small>}<small>{days === 0 ? "Ends tonight at 11:59 pm" : `Ends Sunday at 11:59 pm · ${days} day${days === 1 ? "" : "s"} left`}</small></div></div>
    {done ? <p className="week-in" role="status">You're in at {fmtToPar(mine.r.p)}, {mine.at[0] === "T" ? `tied for ${nth(+mine.at.slice(1))}` : nth(+mine.at)} so far.</p>
      : !me ? <button type="button" className="primary week-go" onClick={signIn}>Sign in to play</button>
      : <button type="button" className="primary week-go" disabled={busy || !rows} onClick={play}>{busy ? "Opening…" : !rows ? (off ? "No signal" : "Loading…") : mine ? (playing || mine.r.t ? "Finish my round" : "Tee off") : "Tee off"}</button>}
    {msg && <p role="alert">{msg}</p>}
    <table className="week-table"><thead><tr><th>Place</th><th>Player</th><th>Thru</th><th>Score</th></tr></thead><tbody>
      {(all ? l : near(l, me, 25)).map((x) => <tr key={x.r.k} className={x.r.k === me ? "you" : ""}><td>{x.at || "–"}</td><td>{x.r.n}</td><td>{thru(x.r)}</td><td>{score(x.r)}</td></tr>)}
      {rows && !l.length && <tr><td colSpan={4} className="week-none">Nobody has teed off yet. Go first.</td></tr>}
      {!rows && <tr><td colSpan={4} className="week-none">{off ? "No signal. The board loads when you're back." : "Loading the board…"}</td></tr>}</tbody></table>
    {!all && l.length > 25 && <button type="button" className="duel-more" onClick={() => setAll(true)}>Show all {l.length} players</button>}
    {last && last.length > 0 && <p className="week-last"><b>Last week</b>{names(last)} {last.length > 1 ? "tied" : "won"} at {weekPlace(weekBefore(w))}, {fmtToPar(last[0].p)}.</p>}
    <p className="muted small">One 18-hole round each, and one try. Stop any time and finish by Sunday. Everyone gets the same course, pins, wind, White tees, Pro level and clubs. It stays off the regular leaderboard and your handicap. A new week starts {fmtDate(new Date(Date.parse(w) + 7 * 864e5).toISOString().slice(0, 10))}.</p>
  </div>;
}
