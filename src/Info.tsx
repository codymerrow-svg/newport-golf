import { useEffect, useRef, useState, type CSSProperties } from "react";
import { drawLandscape } from "./landscape-draw";
import { MODES } from "./modes";
import { ModeMark } from "./Emblems";
import { dayGeos, build2028, build2030, teeSpot, greenZ, greenGrad, treeAt, TEES, type Geo, type Pt } from "./engine/engine";

import { PLAN, BUDGET } from "./engine/h2030";
// Info menu: what each mode is, tee-marker maps, 3D green maps and the Horizon Golf 2028 before/after changes.

const BASICS: [string, string][] = [
  ["Quick round", "18 holes, Front 9 or Back 9 at Newport. Your tees, your difficulty, live or simulated weather."],
  ["Road to the Tour", "Start as a shaky high school golfer. Earn skill points, collect gear, pick a college and work your way to the Pro Tour. Every shot uses the swing meter."],
  ["Local Legend", "Build a golfer from Rookie to Newport Legend. Finish top three in 155 events to win their medals, earn XP and beat Wes Calloway, your rival."],
];

const CHANGES: Record<number, string> = {
  2: "Only the branches over the normal tee line are trimmed. The corner shortcut is still risky.",
  6: "Donald Ross: a flashed-face driving bunker on the right, so 6 no longer plays like 14 and 17.",
  8: "Alister MacKenzie: a cloud-edged bunker front-left guards the go-for-it drive; the right lay-up stays open.",
  10: "Coore & Crenshaw: a long scalloped waste bunker down the right plus a front-right greenside bunker.",
  11: "Seth Raynor's Redan: a deep front-left bunker on the angle, and the Blue marker moves forward for a new club.",
  13: "Safe aim for shorter hitters avoids the water and the trees on launch and landing.",
  14: "Pete Dye: a trio of small, deep pot bunkers on the left side of the landing area.",
  16: "C.B. Macdonald's Short: a small pot bunker on each side of the green.",
  17: "MacKenzie again: a lobed front-left greenside bunker; on fast greens the Sunday pin is retired.",
  18: "A.W. Tillinghast's Hell's Half Acre: a cross bunker that asks whether to lay up or carry it.",
};

const COL: Record<string, string> = { d: "#6aa64a", f: "#79b852", t: "#86c45c", w: "#3f86c9", b: "#eadfb4", g: "#9bd874" };
const TEE_COL = ["#3b82f6", "#f5f5f5", "#e6b400"];

function holeBox(g: Geo): number[] {
  const pts: Pt[] = [teeSpot(g, 0), teeSpot(g, 1), teeSpot(g, 2), ...g.line];
  const b = g.green.bb; pts.push([b[0], b[1]], [b[2], b[3]]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - 30, Math.min(...ys) - 25, Math.max(...xs) + 30, Math.max(...ys) + 25];
}

function drawHole(cv: HTMLCanvasElement, g: Geo, box: number[], fresh: Geo["polys"] = []) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 160, H = cv.clientHeight || 300;
  cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext("2d"); if (!c) return; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const s = Math.min(W / (box[2] - box[0]), H / (box[3] - box[1]));
  const ox = (W - (box[2] - box[0]) * s) / 2, oy = (H - (box[3] - box[1]) * s) / 2;
  const X = (p: Pt) => ox + (p[0] - box[0]) * s, Y = (p: Pt) => H - oy - (p[1] - box[1]) * s;
  c.fillStyle = "#4a7a36"; c.fillRect(0, 0, W, H);
  for (const k of ["d", "f", "t", "w", "g", "b"]) for (const q of g.polys) {
    if (q.k !== k || q.bb[2] < box[0] || q.bb[0] > box[2] || q.bb[3] < box[1] || q.bb[1] > box[3]) continue;
    c.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); c.closePath(); }
    c.fillStyle = COL[k]; c.fill("evenodd");
  }
  c.fillStyle = "rgba(30,62,28,0.85)"; const st = Math.max(3, 4 / s);
  for (let x = box[0]; x < box[2]; x += st) for (let y = box[1]; y < box[3]; y += st) if (treeAt(g, [x, y])) c.fillRect(X([x, y]) - 1.2, Y([x, y]) - 1.2, 2.4, 2.4);
  c.beginPath(); g.green.rings[0].forEach((p, i) => (i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); c.closePath(); c.fillStyle = COL.g; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1; c.stroke();
  for (const q of fresh) { c.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); c.closePath(); } c.fillStyle = COL[q.k] ?? "#eadfb4"; c.fill(); c.strokeStyle = "#ff7a1a"; c.lineWidth = 2.5; c.stroke();
    const bx = (q.bb[0] + q.bb[2]) / 2, by = (q.bb[1] + q.bb[3]) / 2; c.beginPath(); c.arc(X([bx, by]), Y([bx, by]), 11, 0, 7); c.lineWidth = 1.5; c.stroke(); }
  c.setLineDash([3, 3]); c.strokeStyle = "rgba(255,255,255,0.6)"; c.beginPath(); g.line.forEach((p, i) => (i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); c.stroke(); c.setLineDash([]);
  c.font = "600 10px system-ui, sans-serif";
  for (let t = 2; t >= 0; t--) { const p = teeSpot(g, t); c.fillStyle = TEE_COL[t]; c.strokeStyle = "#000"; c.beginPath(); c.arc(X(p), Y(p), 4.5, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(`${g.hole.yd[t]}`, X(p) + 7, Y(p) + 3 + (t - 1) * 11); }
  const pin = g.center; c.fillStyle = "#ff5a4e"; c.fillRect(X(pin), Y(pin) - 12, 1.5, 12); c.beginPath(); c.moveTo(X(pin) + 1.5, Y(pin) - 12); c.lineTo(X(pin) + 9, Y(pin) - 9); c.lineTo(X(pin) + 1.5, Y(pin) - 6); c.fill();
}

/** The real map of one hole, fitted to the canvas, with tee markers and the flag. */
/** The real map, no markers. */
function plain(cv: HTMLCanvasElement, g: Geo, box: number[], again: () => void) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 160, H = cv.clientHeight || 300; cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext("2d"); if (!c) return; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const s = H / (box[3] - box[1]), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2; if (!drawLandscape(c, g, (p) => W / 2 + (p[0] - cx) * s, (p) => H / 2 - (p[1] - cy) * s, s, W, H, again)) drawHole(cv, g, box);
}
function drawMap(cv: HTMLCanvasElement, g: Geo, again: () => void) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 340, H = cv.clientHeight || 400, box = holeBox(g);
  cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext("2d"); if (!c) return; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const s = Math.min(W / (box[2] - box[0]), H / (box[3] - box[1])), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, X = (p: Pt) => W / 2 + (p[0] - cx) * s, Y = (p: Pt) => H / 2 - (p[1] - cy) * s;
  if (!drawLandscape(c, g, X, Y, s, W, H, again)) return drawHole(cv, g, box);
  c.font = "700 12px system-ui, sans-serif"; c.lineWidth = 3; c.strokeStyle = "rgba(0,0,0,.75)"; c.lineJoin = "round";
  let last = 1e9; for (const t of [0, 1, 2]) { const p = teeSpot(g, t), x = X(p), y = Y(p); c.beginPath(); c.arc(x, y, 6, 0, 7); c.lineWidth = 2; c.stroke(); c.fillStyle = TEE_COL[t]; c.fill(); const ly = Math.min(y + 4, last - 14); last = ly; c.lineWidth = 3; c.strokeText(`${g.hole.yd[t]}`, x + 11, ly); c.fillStyle = "#fff"; c.fillText(`${g.hole.yd[t]}`, x + 11, ly); }
  const x = X(g.center), y = Y(g.center); c.lineWidth = 2; c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 20); c.stroke(); c.fillStyle = "#ff4b3e"; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 14, y - 15); c.lineTo(x, y - 10); c.fill();
}

function drawGreen3D(cv: HTMLCanvasElement, g: Geo) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth || 320, H = cv.clientHeight || 220;
  cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext("2d"); if (!c) return; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = "#10241a"; c.fillRect(0, 0, W, H);
  const b = g.green.bb, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, z0 = greenZ(g, [cx, cy]);
  const s = Math.min((W - 30) / (b[2] - b[0]), (H - 40) / ((b[3] - b[1]) * 0.6)), ZK = 9;
  const inG = (p: Pt) => { const r = g.green.rings[0]; let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };
  const P = (p: Pt): [number, number] => [W / 2 + (p[0] - cx) * s, H / 2 + (p[1] - cy) * s * 0.6 * -1 - (greenZ(g, p) - z0) * ZK];
  const line = (pts: Pt[], col: string) => { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); let on = false; for (const p of pts) { if (!inG(p)) { on = false; continue; } const [x, y] = P(p); if (on) c.lineTo(x, y); else c.moveTo(x, y); on = true; } c.stroke(); };
  for (let y = Math.floor(b[1]); y <= b[3]; y += 1.5) { const row: Pt[] = []; for (let x = b[0]; x <= b[2]; x += 0.5) row.push([x, y]); line(row, "rgba(155,216,116,0.75)"); }
  for (let x = Math.floor(b[0]); x <= b[2]; x += 1.5) { const col: Pt[] = []; for (let y = b[1]; y <= b[3]; y += 0.5) col.push([x, y]); line(col, "rgba(155,216,116,0.45)"); }
  // downhill arrows (orange = steeper than 2%)
  for (let x = Math.ceil(b[0]); x <= b[2]; x += 3) for (let y = Math.ceil(b[1]); y <= b[3]; y += 3) {
    const p: Pt = [x, y]; if (!inG(p)) continue; const gr = greenGrad(g, p), m = Math.hypot(gr[0], gr[1]); if (m < 0.004) continue;
    const q: Pt = [x - (gr[0] / m) * 1.4, y - (gr[1] / m) * 1.4], [ax, ay] = P(p), [bx, by] = P(q);
    c.strokeStyle = m > 0.02 ? "#ffb347" : "#ffffff"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    c.beginPath(); c.arc(bx, by, 1.6, 0, 7); c.fillStyle = c.strokeStyle; c.fill();
  }
  c.font = "600 11px system-ui, sans-serif"; c.textAlign = "center";
  g.hole.pins.forEach((pn, i) => { const [x, y] = P([pn[1], pn[2]]); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.fillStyle = "#111"; c.fillText(String(i + 1), x, y + 4); });
  c.fillStyle = "#cfe9d4"; c.textAlign = "left"; c.fillText("Approach from bottom · arrows = downhill · orange = over 2%", 8, H - 8);
}

function Canvas({ draw, h }: { draw: (cv: HTMLCanvasElement) => void; h: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => { if (ref.current) draw(ref.current); });
  return <canvas ref={ref} style={{ width: "100%", height: h, display: "block", borderRadius: 10 }} />;
}

export type InfoTab = "modes" | "holes" | "greens" | "2028" | "2030";
const TABS: [InfoTab, string, string][] = [["modes", "Modes", "#ff8a5c"], ["holes", "Tee maps", "#4aa8ff"], ["greens", "3D greens", "#4fd07f"], ["2028", "2028 changes", "#c29bff"], ["2030", "2030 changes", "#ffb347"]];
export default function Info({ tab: t0 = "modes", hole = 1, onFly, play }: { tab?: InfoTab; hole?: number; onFly?: (n: number) => void; play?: (n: number) => (() => void) | null }) {
  const [tab, setTab] = useState<InfoTab>(t0), [n, setN] = useState(hole), [, again] = useState(0);
  const day = dayGeos(), g = day[n - 1];
  const changed = Object.keys(CHANGES).map(Number);
  const hn = tab === "2028" && !CHANGES[n] ? changed[0] : n, jump = tab === "holes" ? play?.(n) : null;
  return <div className="info" style={{ "--accent": TABS.find((t) => t[0] === tab)![2] } as CSSProperties}>
    <div className="seg info-tabs">{TABS.map(([t, l, c]) => <button key={t} className={tab === t ? "on" : ""} style={{ "--tc": c } as CSSProperties} onClick={() => setTab(t)}>{l}</button>)}</div>
    {tab === "modes" && <><dl className="info-modes">{BASICS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {MODES.map((m) => <section key={m.id} className="mode-info" style={{ "--c1": m.c1, "--c2": m.c2, "--ink": m.ink, "--bf": m.font } as CSSProperties}><header><ModeMark id={m.id} size={34} /><b>{m.name}</b></header><p>{m.how.join(" ")}</p></section>)}</>}
    {tab === "holes" && <>
      <div className="hole-nav"><button type="button" aria-label="Previous hole" onClick={() => setN(n === 1 ? 18 : n - 1)}>‹</button><div><b>Hole {g.hole.n}</b><small>Par {g.hole.par} · Handicap {g.hole.si}</small></div><button type="button" aria-label="Next hole" onClick={() => setN(n === 18 ? 1 : n + 1)}>›</button></div>
      <div className="row hole-acts">{onFly && <button type="button" className="fly-btn" onClick={() => onFly(n)}>▶ Watch flyover</button>}<button type="button" onClick={() => setTab("greens")}>See 3D green</button></div>
      <Canvas h={380} draw={(cv) => drawMap(cv, g, () => again((k) => k + 1))} />
      <div className="tee-line">{TEES.map((t, i) => <span key={t}><i style={{ background: TEE_COL[i] }} />{t} <b>{g.hole.yd[i]}</b></span>)}</div>
      {jump && <button type="button" className="primary" onClick={jump}>Play hole {n} now</button>}
    </>}
    {tab !== "modes" && <div className="info-holes">{(tab === "2028" ? changed : day.map((x) => x.hole.n)).map((k) => <button key={k} className={k === hn ? "on" : ""} onClick={() => setN(k)}>{k}</button>)}</div>}
    {tab === "greens" && <>
      <p className="small"><b>Hole {g.hole.n} green</b> · {g.hole.pins.length} hole locations, all at least 4 yd from the edge and no steeper than 3%.</p>
      <Canvas h={240} draw={(cv) => drawGreen3D(cv, g)} />
    </>}
    {tab === "2030" && (() => { const before = day[hn - 1], after = build2030()[hn - 1], box = holeBox(before), pic = (g: Geo) => (cv: HTMLCanvasElement) => plain(cv, g, box, () => again((k) => k + 1)); return <>
      <p className="small"><b>Hole {hn}</b>: {PLAN[hn].note}</p>
      <div className="info-ba"><div><small>Before (today)</small><Canvas h={330} draw={pic(before)} /></div><div><small>After (Horizon 2030)</small><Canvas h={330} draw={pic(after)} /></div></div>
      <div className="budget"><b>Where the $1 million goes</b>{BUDGET.map(([k, v]) => <p key={k}><span>{k}</span><span>${v},000</span></p>)}<small>A rough plan for fun, not a contractor's quote.</small></div>
    </>; })()}
    {tab === "2028" && (() => { const before = day[hn - 1], after = build2028(1)[hn - 1], box = holeBox(before); return <>
      <p className="small"><b>Hole {hn}</b>: {CHANGES[hn]} <span style={{ color: "#ff9a4a" }}>New features are circled in orange.</span></p>
      <div className="info-ba"><div><small>Before (today)</small><Canvas h={300} draw={(cv) => drawHole(cv, before, box)} /></div>
        <div><small>After (Horizon 2028)</small><Canvas h={300} draw={(cv) => drawHole(cv, after, box, after.polys.filter((q) => !before.polys.includes(q)))} /></div></div>
    </>; })()}
  </div>;
}
