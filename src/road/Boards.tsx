// Road to the Tour's leaderboards: a small score tower while you play, and a full board between holes.
// Nothing here touches scoring. Tap anywhere to skip, and phones set to reduce motion just see the finished board.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { fmtToPar } from "../game";
import { spot, tourLine, type TourBoard, type TourRow } from "../tourfield";
import "./boards.css";

const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Where you stand in a few words: "3 back", "Lead by 1", "Tied for 1st". */
export function backLine(b: TourBoard): string {
  if (!b.thru) return "E"; const best = Math.min(...b.rows.filter((r) => !r.you).map((r) => r.toPar)), d = b.you.toPar - best;
  return d > 0 ? `${d} back` : d < 0 ? `Lead by ${-d}` : "Tied for 1st";
}
/** The leaders and you, four rows at most. */
const four = (b: TourBoard): TourRow[] => { const at = b.rows.indexOf(b.you); return at < 4 ? b.rows.slice(0, 4) : [...b.rows.slice(0, 3), b.you]; };
export function Tower({ b, left, away, open }: { b: TourBoard; left: boolean; away: boolean; open: () => void }) {
  return <button type="button" className={"tower" + (left ? " left" : "") + (away ? " gone" : "")} onClick={open} tabIndex={away ? -1 : undefined} aria-label={`${b.event} leaderboard. ${tourLine(b)} Tap for everyone.`}>
    {four(b).map((r) => <span key={r.name} className={r.you ? "you" : ""}><i>{b.thru ? spot(r) : "–"}</i><em>{r.short}</em><b>{fmtToPar(r.toPar)}</b></span>)}</button>;
}

/** Counts from the old score to the new one. */
function Tick({ from, to }: { from: number; to: number }) {
  const [n, setN] = useState(calm() ? to : from);
  useEffect(() => { if (from === to || calm()) { setN(to); return; } const ts: number[] = [], step = to > from ? 1 : -1; for (let k = 1; k <= Math.abs(to - from); k++) ts.push(window.setTimeout(() => setN(from + step * k), 1050 + k * 130)); return () => ts.forEach(clearTimeout); }, [from, to]);
  return <>{fmtToPar(n)}</>;
}
export const wordFor = (score: number, par: number): string => { const d = score - par; return score === 1 ? "Ace" : d <= -3 ? "Albatross" : d === -2 ? "Eagle" : d === -1 ? "Birdie" : d === 0 ? "Par" : d === 1 ? "Bogey" : d === 2 ? "Double" : `+${d}`; };
export interface Between { prev: TourBoard; now: TourBoard; word: string; course: string; next: number; left: number }
const HOLD = 3600;
export function HoleBoard({ x, done }: { x: Between; done: () => void }) {
  const { prev, now, word } = x, end = useRef(done); end.current = done;
  useEffect(() => { const t = setTimeout(() => end.current(), HOLD); return () => clearTimeout(t); }, []);
  // As many rows as fit above the Play button on this phone, measured before anything shows, so the button is never pushed off the screen.
  const box = useRef<HTMLDivElement>(null), [max, setMax] = useState(Math.min(now.rows.length, 10));
  useLayoutEffect(() => { const e = box.current, ol = e?.querySelector("ol"), go = e?.querySelector<HTMLElement>(".hb-go"), row = ol?.querySelector("li")?.offsetHeight; if (!e || !ol || !go || !row) return;
    const over = go.offsetTop + go.offsetHeight - e.clientHeight; if (over > 0 && max > 4) setMax(Math.max(4, max - Math.ceil(over / row))); }, [max]);
  const at = now.rows.indexOf(now.you), was = prev.rows.indexOf(prev.you), up = prev.thru ? was - at : 0;
  const show = at < max ? now.rows.slice(0, max) : [...now.rows.slice(0, max - 3), ...now.rows.slice(Math.min(at - 1, now.rows.length - 3), Math.min(at - 1, now.rows.length - 3) + 3)];
  const from = (r: TourRow) => { if (!prev.thru) return 0; const a = prev.rows.findIndex((y) => y.name === r.name), d = a - now.rows.indexOf(r); return Math.max(-max, Math.min(max, d)); };
  return <div ref={box} className="hole-board" role="dialog" aria-label={`${word}. ${tourLine(now)}`} onClick={() => end.current()}>
    <img src={`./road/hero/${x.course}.webp`} alt="" /><h2 style={{ fontSize: `min(${Math.round(560 / Math.max(4, word.length))}vw, ${word.length > 7 ? 92 : 142}px, 19vh)` }}>{word}</h2>
    <p className="hb-bar">{backLine(now)}, {x.left} to play</p>
    <ol>{show.map((r, i) => { const d = from(r), gap = i > 0 && now.rows.indexOf(r) !== now.rows.indexOf(show[i - 1]) + 1; return <li key={r.name} className={(r.you ? "you" : "") + (gap ? " gap" : "")} style={{ "--from": d, "--i": i } as CSSProperties}><div><i>{spot(r)}</i><span>{r.name}</span>{r.you && up !== 0 && <em>{up > 0 ? "up" : "down"} {Math.abs(up)}</em>}<b>{r.you ? <Tick from={prev.you.toPar} to={r.toPar} /> : fmtToPar(r.toPar)}</b></div></li>; })}</ol>
    <p className="hb-foot"><span>{now.event}</span><span>Through {now.thru}</span></p>
    <button type="button" className="hb-go" onClick={(e) => { e.stopPropagation(); end.current(); }}>Play {x.next}</button></div>;
}
