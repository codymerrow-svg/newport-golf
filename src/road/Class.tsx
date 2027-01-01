// The Class: where you stand among the best seniors in the country, and what each spot is worth.
import { useState, type ReactNode } from "react";
import { COLLEGES } from "./colleges";
import { byId, type Road } from "./rules";
import { BANDS, bandOf, classAt, type Senior } from "./senior";

const nth = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
export const moved = (n: number): string => n ? `${n > 0 ? "Up" : "Down"} ${Math.abs(n)} ${Math.abs(n) === 1 ? "spot" : "spots"}` : "No change";
const Row = ({ x }: { x: Senior }) => <li className={x.you ? "me" : ""}><i>{x.place}</i><img src={`./road/${COLLEGES[x.school].key}.webp`} alt="" width="33" height="30" loading="lazy" /><span>{x.you ? "You" : x.name}</span><em className={x.up > 0 ? "up" : x.up < 0 ? "dn" : ""}>{x.up ? <>{x.up > 0 ? "▲" : "▼"} {Math.abs(x.up)}</> : ""}</em><b>{x.pts}</b></li>;
/** The list cut into what each part gets you: the top five, you and your neighbours, and the edge of every part. */
export function ClassList({ r, n, all }: { r: Road; n: number; all?: boolean }) {
  const xs = classAt(r, n), at = xs.findIndex((x) => x.you), show = xs.filter((x, i) => all || i < 5 || Math.abs(i - at) <= 1), out: ReactNode[] = []; let was = -1, part: unknown = 0;
  for (const x of show) { const b = bandOf(x.place); if (b !== part) { part = b; out.push(<li key={"b" + x.place} className="band" style={{ background: b?.bg ?? "#151d38", color: b?.ink ?? "#fff" }}><span>{b?.short ?? "No extra help at Q-School"}</span><b>{b?.spots ?? "26 and down"}</b></li>); } else if (was >= 0 && x.place !== was + 1) out.push(<li key={"g" + x.place} className="gap" aria-hidden="true" />); was = x.place; out.push(<Row key={x.place} x={x} />); }
  return <ol className="cls-list">{out}</ol>;
}
/** The whole page under the picture. */
export function ClassPage({ r }: { r: Road }) {
  const year = byId(r.results[r.results.length - 1].ev).year === 5 ? 5 : 4, evs = r.results.map((x, i) => ({ x, n: i + 1 })).filter(({ x }) => byId(x.ev).year === year), [n, setN] = useState(r.results.length), [all, setAll] = useState(false), me = classAt(r, n).find((x) => x.you)!, band = bandOf(me.place), x = evs.find((e) => e.n === n)?.x;
  return <div className="tv-body cls">
    {evs.length > 1 && <div className="cls-evs" role="group" aria-label="After which event">{evs.map(({ x, n: k }) => <button key={k} type="button" className={k === n ? "sel" : ""} aria-pressed={k === n} onClick={() => setN(k)}><small>{byId(x.ev).name.replace(/ (Collegiate|Trophy|Championship|Kickoff)$/, "")}</small><b>{nth(classAt(r, k).find((y) => y.you)!.place)}</b></button>)}</div>}
    <div className="cls-me"><b>{nth(me.place)}</b><span>{x ? moved(me.up) : "Before the first event"}<small>{x ? `${nth(x.place)} at the ${byId(x.ev).name}` : "From your first three years"}</small></span></div>
    <p className="tv-need">{band ? `Finish here and ${band.what[0].toLowerCase()}${band.what.slice(1)}` : "Get into the top 25 for extra spots at Q-School."}</p>
    <ClassList r={r} n={n} all={all} /><button type="button" className="road-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : "See everyone"}</button>
    <h4>What each spot gets you</h4><ul className="cls-key">{BANDS.map((b) => <li key={b.to}><b style={{ background: b.bg, color: b.ink }}>{b.spots}</b><span>{b.what}</span></li>)}</ul>
    <p className="road-note">Every college event you've played counts, and the newest ones count most. Senior events move you the furthest, and the National Championship moves you more than anything.</p></div>;
}
