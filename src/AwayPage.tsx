import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { awayGeos, TEES, toWorld, type Pt } from "./engine/engine";
import { drawLandscape } from "./landscape-draw";
import { AWAY_GAMES, AWAY_NOTE, awayBest, awayDone, awayRound, fetchAway, hasBoard, layoutName, loadAway, pickCode, type AwayCourse, type AwayGame, type AwayLayout } from "./away";
import { fmtToPar, DIFFS } from "./game";
import { fmtDate } from "./season";
import { CourseArt } from "./CourseArt";
import { proFoe } from "./versus";
import { PROS } from "./tour";
import type { Feat } from "./feats";

/** The whole course from above, drawn with the same trees and water you play. */
function Routing({ id, on }: { id: string; on: number[] }) {
  const ref = useRef<HTMLCanvasElement>(null), [n, redraw] = useState(0);
  useEffect(() => {
    const c = ref.current, geos = awayGeos(id); if (!c || !geos.length) return; const pts = geos.flatMap((g) => g.line.map((p) => toWorld(g, p)));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), pad = Math.max(45, (Math.max(...xs) - Math.min(...xs)) * .04), x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
    const W = Math.round(c.clientWidth * 2), k = W / (x1 - x0), H = Math.round((y1 - y0) * k); c.width = W; c.height = H; const x = c.getContext("2d")!;
    const flat = { ...geos[0], hole: { ...geos[0].hole, o: [0, 0] as Pt }, ca: 1, sa: 0 }; // a hole frame lined up with north, for the shared map painter
    const g = { ...flat, polys: geos[0].polys.map((q) => { const rings = q.rings.map((r) => r.map((p) => toWorld(geos[0], p))), u = rings[0].map((p) => p[0]), v = rings[0].map((p) => p[1]); return { ...q, rings, bb: [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)] as typeof q.bb }; }), rivers: geos[0].rivers.map((r) => r.map((p) => toWorld(geos[0], p))), streams: geos[0].streams.map((s) => ({ ...s, p: s.p.map((p) => toWorld(geos[0], p)) })), bound: geos[0].bound.map((p) => toWorld(geos[0], p)) };
    const X = (p: Pt) => (p[0] - x0) * k, Y = (p: Pt) => (y1 - p[1]) * k;
    drawLandscape(x, g, X, Y, k, W, H, () => redraw((v) => v + 1));
    x.lineJoin = x.lineCap = "round"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 26px system-ui";
    geos.forEach((h, i) => { const live = on.includes(i), q = h.line.map((p) => toWorld(h, p)); x.globalAlpha = live ? 1 : .35; x.beginPath(); q.forEach((p, j) => (j ? x.lineTo(X(p), Y(p)) : x.moveTo(X(p), Y(p)))); x.setLineDash([10, 9]); x.strokeStyle = "#fff"; x.lineWidth = 3; x.stroke(); x.setLineDash([]);
      const t = q[0]; x.beginPath(); x.arc(X(t), Y(t), 20, 0, 7); x.fillStyle = "#10241a"; x.fill(); x.lineWidth = 3; x.stroke(); x.fillStyle = "#fff"; x.fillText(String(h.hole.n), X(t), Y(t) + 1); });
    x.globalAlpha = 1;
  }, [id, n, on.join()]);
  return <canvas ref={ref} className="away-map" role="img" aria-label="Map of the course from above, with hole numbers" />;
}

export function AwayBoard({ course, layout, tee, diff, refresh = "" }: { course: AwayCourse; layout: AwayLayout; tee: number; diff: number; refresh?: string }) {
  const [rows, setRows] = useState<Feat[] | null | "err">(null);
  useEffect(() => { let live = true; setRows(null); fetchAway(course.id, layout, tee, diff).then((r) => live && setRows(r)).catch(() => live && setRows("err")); return () => { live = false; }; }, [course.id, layout, tee, diff, refresh]);
  return rows === null ? <p className="muted small">Loading the board…</p> : rows === "err" ? <p className="muted small">The online board can't be reached right now. Your scores are saved on this phone.</p>
    : rows.length ? <ol className="lb">{rows.map((r, i) => <li key={i}><b>{r.name}</b> {fmtToPar(r.value)} · {fmtDate(r.date)}</li>)}</ol> : <p className="muted small">No scores here yet. Yours could be the first.</p>;
}

export function AwayPage({ course: c, tee, diff, setTee, start }: { course: AwayCourse; tee: number; diff: number; setTee: (t: number) => void; start: (game: AwayGame, foe: number, layout: AwayLayout) => void }) {
  const [state, setState] = useState<"load" | "ok" | "err">(awayGeos(c.id).length ? "ok" : "load"), [tries, again] = useState(0);
  const [game, setGame] = useState<AwayGame>("stroke"), [foe, setFoe] = useState(0), [layout, setLayout] = useState<AwayLayout>("all"), [picks, setPicks] = useState<number[]>([]);
  useEffect(() => { let live = true; if (awayGeos(c.id).length) { setState("ok"); return; } setState("load"); loadAway(c.id).then(() => live && setState("ok")).catch(() => live && setState("err")); return () => { live = false; }; }, [c.id, tries]);
  const nassau = game === "nassau", full: AwayLayout = c.holes === 9 ? "twice" : "all", use = nassau ? full : layout === "pick" ? (picks.length === 9 ? pickCode(picks) : "") : layout;
  const choices: [AwayLayout, string][] = c.holes === 9 ? [["all", "9 holes"], ["twice", "18, twice round"]] : [["all", "All 18"], ["front", "Front 9"], ["back", "Back 9"], ["pick", "Pick any 9"]];
  const on = useMemo(() => use ? awayRound(`away-${c.id}-stroke0-${use}-x`)?.order ?? [] : picks, [use, picks, c.id]);
  const best = use ? awayBest(c.id, use, tee, diff) : null, geos = awayGeos(c.id), mine = awayDone().filter((r) => awayRound(r.id)?.course.id === c.id).slice(-3).reverse();
  if (state !== "ok") return <div className="away">{state === "load" ? <p role="status">Loading the course…</p> : <><p role="status">{navigator.onLine ? "Couldn't load this course. Check your connection." : "This course isn't on this phone. Next time, save it in Options, Airplane mode, before you lose signal."}</p>{navigator.onLine && <button className="primary" onClick={() => again(tries + 1)}>Try again</button>}</>}</div>;
  return <div className="away" style={{ "--c1": c.c1, "--c2": c.c2, "--ink": c.ink, "--hi": c.hi, "--bf": c.font } as CSSProperties}>
    <header><CourseArt id={c.id} name={c.name} />{c.like && <small>Inspired by {c.like}</small>}<small>{c.place}</small><small>Par {c.par} · {c.yards.map((y, i) => `${TEES[i]} ${y.toLocaleString()}`).join(" · ")} yd</small></header>
    <p className="small">{c.about}</p>
    <Routing id={c.id} on={on} />
    <h4>Game</h4>
    <div className="seg away-games">{AWAY_GAMES.map((g) => <button key={g.id} className={game === g.id ? "on" : ""} aria-pressed={game === g.id} onClick={() => setGame(g.id)}>{g.name}</button>)}</div>
    <p className="muted small">{AWAY_GAMES.find((g) => g.id === game)!.line}</p>
    {(game === "match" || nassau) && <><h4>Opponent</h4><div className="seg away-games">{PROS.map((p, i) => <button key={p.name} className={foe === i ? "on" : ""} aria-pressed={foe === i} onClick={() => setFoe(i)}>{p.name}</button>)}</div><p className="muted small">{proFoe(foe).line}</p></>}
    <h4>Holes</h4>
    {nassau ? <p className="small">{layoutName(c, full)}. A Nassau needs a front, a back and a total.</p> : <div className="seg away-games">{choices.map(([k, l]) => <button key={k} className={layout === k ? "on" : ""} aria-pressed={layout === k} onClick={() => setLayout(k)}>{l}</button>)}</div>}
    {!nassau && layout === "pick" && <><div className="grid holes">{geos.map((g, i) => <button key={i} className={picks.includes(i) ? "on" : ""} aria-pressed={picks.includes(i)} disabled={!picks.includes(i) && picks.length === 9} onClick={() => setPicks((p) => p.includes(i) ? p.filter((x) => x !== i) : [...p, i])}>{g.hole.n}<small>Par {g.hole.par}</small></button>)}</div>
      <p className="muted small">{picks.length === 9 ? "That's nine. Scores on your own nine stay on this phone." : `Pick ${9 - picks.length} more.`}</p></>}
    <h4>Tees</h4>
    <div className="seg away-games">{TEES.map((t, i) => <button key={t} className={tee === i ? "on" : ""} aria-pressed={tee === i} onClick={() => setTee(i)}>{t}</button>)}</div>
    <button className="primary away-go" disabled={!use} onClick={() => use && start(game, foe, use)}>{use ? "Tee off" : `Pick ${9 - picks.length} more holes`}</button>
    {game === "stroke" && use && hasBoard(use) && <><h4>{c.name} board</h4><p className="muted small">{layoutName(c, use)} · {TEES[tee]} tees · {DIFFS[diff]}{best !== null ? ` · Your best ${fmtToPar(best)}` : ""}</p><AwayBoard course={c} layout={use} tee={tee} diff={diff} /></>}
    {mine.length > 0 && <><h4>Your last rounds here</h4><ul className="away-mine">{mine.map((r) => { const a = awayRound(r.id)!; return <li key={r.id}><b>{fmtToPar(r.toPar)}</b> {AWAY_GAMES.find((g) => g.id === a.game)!.name} · {layoutName(c, a.layout)} · {TEES[r.tee]} · {fmtDate(r.date)}</li>; })}</ul></>}
    <p className="muted small">Rounds here stay in Play Away. They don't touch your Newport rounds, handicap or leaderboard.</p>
    <p className="muted small">{AWAY_NOTE} {c.credit}</p>
  </div>;
}
