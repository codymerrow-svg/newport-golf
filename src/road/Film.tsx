// Cutscenes for Road to the Tour: the opening before a big event, and the live coverage of a major. Tap anywhere to skip. Looks only.
import { useEffect, useRef, useState } from "react";
import type { Geo, Pt } from "../engine/engine";
import { playFilm, playHit, playReaction } from "../audio";
import { along, make3d, type Light, type Shot, type Stage3 } from "./film3d";
import type { Cut, Finish, Opening } from "./sunday";
import "./film.css";

type V3 = [number, number, number];
export type FilmSpec = { g: Geo; cup: Pt; course: string } & ({ kind: "open"; x: Opening } | { kind: "cut"; x: Cut; n: number } | { kind: "walk"; line: string } | { kind: "end"; x: Finish; event: string });
const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (q: number) => q * q * (3 - 2 * q);

/** Camera moves, measured from the cup: back toward the tee, to the side, and up. */
function moves(s: FilmSpec): { light: Light; shots: Shot[]; lane?: boolean; close?: boolean } {
  const c = s.cup, ln = s.g.line, f = ln[ln.length - 2] ?? ln[0], L = Math.hypot(f[0] - c[0], f[1] - c[1]) || 1, u: Pt = [(f[0] - c[0]) / L, (f[1] - c[1]) / L], t = ln[0], T = Math.hypot(t[0] - c[0], t[1] - c[1]) || 1, v: Pt = [(t[0] - c[0]) / T, (t[1] - c[1]) / T];
  const P = (b: number, side: number, up: number): V3 => [c[0] + u[0] * b - u[1] * side, c[1] + u[1] * b + u[0] * side, up], Q = (b: number, side: number, up: number): V3 => [c[0] + v[0] * b - v[1] * side, c[1] + v[1] * b + v[0] * side, up], far = Math.min(330, T * .8), run = Math.min(150, L * .8);
  if (s.kind === "open") { const wide: Shot = { len: s.x.major ? 5 : 4.2, eye: [Q(far, -46, 40), Q(far * .8, -32, 32), Q(far * .6, -14, 25)], at: [P(0, 30, 6), P(0, 8, 3)], fov: 54 }, low: Shot = { len: 4.6, eye: [P(run, 9, 7), P(run * .72, 5, 5), P(run * .46, 2, 4)], at: [P(0, 0, 4), P(0, 0, 2.4)], fov: 46 }, title: Shot = { len: 5.2, eye: [P(40, 26, 4), P(36, 2, 6), P(33, -20, 10)], at: [P(0, 0, 4.4), P(0, 0, 4)], fov: 46, fov2: 42 }; return { light: "dawn", shots: s.x.major ? [wide, low, title] : [s.x.lines[0] ? wide : { ...wide, len: 3.8 }, title] }; }
  if (s.kind === "walk") return { light: "dusk", lane: true, shots: [{ len: 6.2, eye: [P(Math.min(104, L * .8), 1.5, 2), P(Math.min(70, L * .6), .5, 2), P(38, 0, 2.1)], at: [P(0, 0, 3.6), P(0, 0, 2.6)], fov: 52, fov2: 46 }] };
  if (s.kind === "cut") return { light: "day", close: true, shots: [{ len: 5.4, eye: [P(2.9, .95, .5), P(2.7, .9, .44)], at: [P(-1.5, -.3, .5), P(-.5, -.1, .34)], fov: 46, fov2: 41 }] };
  return { light: "dusk", lane: true, shots: [s.x.mood === "won" ? { len: 6.5, eye: [P(13, 5, 2.4), P(30, 16, 12), P(66, 30, 34)], at: [P(0, 0, 2.5), P(0, 0, 1)], fov: 48, fov2: 54 } : { len: 5, eye: [P(44, -16, 4.5), P(52, -12, 6.5)], at: [P(0, 0, 5), P(0, 0, 9)], fov: 48 }] };
}
/** The rival's putt: where the ball is, 0 to 1 through the scene. Null once it's in. */
function putt(s: FilmSpec, q: number, r: V3, made: boolean): { p: V3; r: number } | null {
  const k = Math.max(0, Math.min(1, (q - .1) / .46)), e = 1 - (1 - k) ** 2.1, d = made ? 4.2 * (1 - e) : 4.2 - 4.75 * e; if (made && k >= 1) return null; const side = made ? .5 * (1 - e) ** 1.4 : .5 * (1 - e) ** 1.4 + .13 * e; return { p: [s.cup[0] + r[0] * d - r[1] * side, s.cup[1] + r[1] * d + r[0] * side, 0], r: .034 };
}

export default function Film({ s, sound, done }: { s: FilmSpec; sound: boolean; done: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), end = useRef(done), [shot, setShot] = useState(0), [told, setTold] = useState(false), [flat, setFlat] = useState(false), [on, setOn] = useState(false), [paper, setPaper] = useState(""); end.current = done;
  const over = useRef(false), stage = useRef<Stage3 | null>(null), finish = () => { if (over.current) return; if (s.kind === "end" && !paper) { setPaper(stage.current?.snap() || `./road/hero/${s.course}.webp`); return; } over.current = true; end.current(); };
  const go = useRef(finish); go.current = finish;
  useEffect(() => {
    const m = moves(s), el = cv.current!, still = calm(), marks = m.shots.reduce<number[]>((t, x) => [...t, t[t.length - 1] + x.len], [0]), all = marks[marks.length - 1], dx = s.g.line[s.g.line.length - 2] ?? s.g.line[0], ang = Math.atan2(s.cup[1] - dx[1], s.cup[0] - dx[0]), dir: V3 = [Math.cos(ang), Math.sin(ang), 0];
    let raf = 0, t0 = 0, cur = -1, rang = false, dead = false, quiet = () => {}, st: Stage3 | null = null, dpr = Math.min(2, devicePixelRatio || 1), slow = 0, prev = 0;
    const size = () => st?.size(el.clientWidth * dpr, el.clientHeight * dpr);
    const frame = (now: number) => {
      if (dead) return; if (!t0) { t0 = now; setOn(true); if (sound) quiet = playFilm(s.kind === "open" ? "dawn" : s.kind === "walk" || s.kind === "cut" ? "crowd" : "dusk"); } const t = (now - t0) / 1000, i = Math.min(m.shots.length - 1, marks.findIndex((x, k) => t < (marks[k + 1] ?? 1e9))), x = m.shots[i], q = Math.min(1, (t - marks[i]) / x.len), e = still ? .6 : s.kind === "walk" ? q : ease(q) * .5 + q * .5;
      if (i !== cur) { cur = i; setShot(i); if (sound && s.kind === "open" && i === m.shots.length - 1) setTimeout(() => { if (!dead) playHit(); }, 250); if (sound && s.kind === "walk") playReaction("cheer", 2); if (sound && s.kind === "end") playReaction(s.x.mood === "won" ? "roar" : "cheer", s.x.mood === "won" ? 3 : 1); }
      if (s.kind === "cut" && !rang && q > .565) { rang = true; setTold(true); if (sound) playReaction(s.x.made ? "roar" : "groan", s.x.made ? 2 : 1); }
      if (s.kind === "walk" && sound && !rang && q > .45) { rang = true; playReaction("cheer", 2); }
      if (st) { const eye = along(x.eye, e), bob = s.kind === "walk" && !still ? Math.sin(t * 5.4) * .035 : 0; st.draw([eye[0], eye[1], eye[2] + bob], along(x.at, e), (x.fov ?? 48) + ((x.fov2 ?? x.fov ?? 48) - (x.fov ?? 48)) * e, t, s.kind === "cut" ? putt(s, q, dir, s.x.made) : null); }
      if (prev && now - prev > 42 && ++slow > 12 && dpr > .8) { dpr *= .72; slow = 0; size(); } prev = now;
      if (t >= all) { if (s.kind === "end") { go.current(); return; } go.current(); return; } raf = requestAnimationFrame(frame);
    };
    // One painted frame of black first, so the tap that opened this never feels stuck while the hole is being built.
    const start = setTimeout(() => { if (dead) return; const path = m.shots.flatMap((x) => [0, .25, .5, .75, 1].map((k) => { const e = along(x.eye, k); return [e[0], e[1]] as Pt; })); if (m.lane) for (let d = 0; d < 1; d += .12) { const a = m.shots[0].eye[0]; path.push([a[0] + (s.cup[0] - a[0]) * d, a[1] + (s.cup[1] - a[1]) * d]); }
      try { st = make3d(el, { g: s.g, w: s.g.w, cup: s.cup, light: m.light, crowd: true, small: s.kind === "open" && s.x.small, lane: m.lane, close: m.close, path }); } catch { st = null; } stage.current = st; if (!st) setFlat(true); else { if (st.soft) dpr = .6; size(); } raf = requestAnimationFrame(frame); }, 60);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") go.current(); }, turn = () => size(); addEventListener("resize", turn); addEventListener("keydown", key);
    return () => { dead = true; clearTimeout(start); cancelAnimationFrame(raf); removeEventListener("resize", turn); removeEventListener("keydown", key); quiet(); st?.free(); stage.current = null; };
  }, [s]);
  const words = s.kind === "open" ? [s.x.where, ...s.x.lines, s.x.title, s.x.sub].filter(Boolean).join(". ") : s.kind === "cut" ? `Hole ${s.n}. ${s.x.who}. ${s.x.word}. ${s.x.line}` : s.kind === "walk" ? s.line : `${s.x.big}. ${s.x.small}`;
  if (paper && s.kind === "end") return <Paper x={s.x} pic={paper} done={finish} />;
  const title = s.kind === "open" && shot === (s.x.major ? 2 : 1);
  return <div className={"film" + (on ? " lit" : "") + ` is-${s.kind}`} role="dialog" aria-label={words} onClick={() => go.current()}>
    {flat ? <img className="film-flat" src={`./road/hero/${s.course}.webp`} alt="" /> : <canvas ref={cv} aria-hidden="true" />}<i className="film-dim" aria-hidden="true" />
    {s.kind === "open" && !title && <p key={shot} className="film-say">{shot === 0 && <small>{s.x.where}</small>}{s.x.major ? s.x.lines[shot] || (shot === 0 ? "" : s.x.sub) : s.x.lines[0] || s.x.lines[1]}</p>}
    {title && s.kind === "open" && <div className="film-title"><h2 style={{ fontSize: `min(${Math.round(150 / Math.max(6, ...s.x.title.split(" ").map((w) => w.length)))}vw, 92px, 15vh)` }}>{s.x.title}</h2><p>{s.x.sub}</p></div>}
    {s.kind === "cut" && <div className="film-cut"><small>Live, hole {s.n}</small><b>{s.x.who}</b><p className={told ? "told" : ""}>{told ? <><strong>{s.x.word}</strong>{s.x.line}</> : "Putting on the green ahead of you"}</p></div>}
    {s.kind === "walk" && <p className="film-say"><small>The 18th</small>{s.line}</p>}
    {s.kind === "end" && <div className="film-title end"><h2 style={{ fontSize: `min(${Math.round(150 / Math.max(6, ...s.x.big.split(" ").map((w) => w.length)))}vw, 104px, 17vh)` }}>{s.x.big}</h2><p>{s.x.small}</p></div>}
    <button type="button" className="film-skip" onClick={(e) => { e.stopPropagation(); go.current(); }}>Skip</button></div>;
}
/** The next morning. */
function Paper({ x, pic, done }: { x: Finish; pic: string; done: () => void }) {
  return <div className="paper" role="dialog" aria-label={`Front page. ${x.head}`}><article><header><b>The Sunday Card</b><span>Monday morning</span></header><h2>{x.head}</h2><p className="deck">{x.deck}</p><img src={pic} alt="" />
    <div className="cols"><div>{x.body.map((p) => <p key={p}>{p}</p>)}</div><table><tbody>{x.table.map((r) => <tr key={r.name} className={r.you ? "you" : ""}><td>{r.place}</td><td>{r.name}</td><td>{r.toPar}</td></tr>)}</tbody></table></div></article>
    <button type="button" className="hb-go" onClick={done}>Continue</button></div>;
}
