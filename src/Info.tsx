import { useEffect, useRef, useState } from "react";
import { dayGeos, build2028, teeSpot, greenZ, greenGrad, treeAt, TEES, type Geo, type Pt } from "./engine/engine";

// Info menu: what each mode is, tee-marker maps, 3D green maps and the Horizon Golf 2028 before/after changes.

const MODES: [string, string][] = [
  ["Quick round", "18 holes, Front 9 or Back 9 at Newport. Your tees, your difficulty, live or simulated weather."],
  ["Career", "Build a golfer from Rookie to Newport Legend: Season events, XP, handicap and unlocks."],
  ["Season", "A ladder of events (Twilight Nine to the Newport Open) plus weekly side events like the Gold Tee Sprint."],
  ["Daily 3", "Three holes, same pins and weather for everyone today. Keep your streak alive."],
  ["Glow Golf", "Nine crossover holes under the lights with neon balls. Holes 2–4 are dark."],
  ["2027 Trial", "All 18, back nine first. Grab-and-go menu at the turn."],
  ["Frozen Open", "2027 Newport Winter Carnival: nine 65–120 yd holes on snow, ice greens, 3-ft cups, always 20°F."],
  ["Horizon Golf 2028", "Newport rebranded for 2028: USGA-sound changes styled after classic architects (MacKenzie, Ross, Dye, Raynor, Macdonald, Tillinghast, Coore & Crenshaw). River Run, Horizon Lines or Sunday setups; faster greens."], ["Compete", "Weekly Tournament (same pins and weather for everyone), Three-Club Week, match play against a tour pro, and the Twin State Cup. Nine-hole matches use your own bag and tees."], ["Rival", "Five nine-hole matches against Wes Calloway, in Career. He improves every time you beat him."], ["PGA Tour · Tiger Tees", "Play the black tees (about 6,870 yd) as one of four made-up tour pros, each with their own distance and accuracy."],
  ["Internet Invitational", "You against three of 100 celebrities, athletes and YouTube golfers over 9 or 18 holes. Play one round, a four-round season for points, or a two-man scramble with one of them as your partner. Their scores are simulated from listed handicaps; nobody on the list is involved with the game."],
  ["Sugar River Championship", "Front-nine high school match: you plus two teammates against seven local schools, best two of three count."],
  ["Arcade", "Challenges on the course: Three Club Shuffle, Pin Hunt, Birdie Bank and Upstream."],
  ["Sugar River Smash", "Driving range game: 12 balls, 3 stages of drifting targets, double-or-nothing and a best score."],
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

export default function Info() {
  const [tab, setTab] = useState<"modes" | "holes" | "greens" | "2028">("modes");
  const [n, setN] = useState(1);
  const day = dayGeos(), g = day[n - 1];
  const changed = Object.keys(CHANGES).map(Number);
  const hn = tab === "2028" && !CHANGES[n] ? changed[0] : n;
  return <div className="info">
    <div className="seg info-tabs">{(["modes", "holes", "greens", "2028"] as const).map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t === "modes" ? "Modes" : t === "holes" ? "Tee maps" : t === "greens" ? "3D greens" : "2028 changes"}</button>)}</div>
    {tab === "modes" && <dl className="info-modes">{MODES.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    {tab !== "modes" && <div className="info-holes">{(tab === "2028" ? changed : day.map((x) => x.hole.n)).map((k) => <button key={k} className={k === hn ? "on" : ""} onClick={() => setN(k)}>{k}</button>)}</div>}
    {tab === "holes" && <>
      <p className="small"><b>Hole {g.hole.n}</b> · Par {g.hole.par} · {TEES.map((t, i) => `${t} ${g.hole.yd[i]}`).join(" · ")} yd</p>
      <Canvas h={360} draw={(cv) => drawHole(cv, g, holeBox(g))} />
      <p className="small muted">Dots are the tee markers: blue, white and gold, with yardage to the green.</p>
    </>}
    {tab === "greens" && <>
      <p className="small"><b>Hole {g.hole.n} green</b> · {g.hole.pins.length} hole locations, all at least 4 yd from the edge and no steeper than 3%.</p>
      <Canvas h={240} draw={(cv) => drawGreen3D(cv, g)} />
    </>}
    {tab === "2028" && (() => { const before = day[hn - 1], after = build2028(1)[hn - 1], box = holeBox(before); return <>
      <p className="small"><b>Hole {hn}</b>: {CHANGES[hn]} <span style={{ color: "#ff9a4a" }}>New features are circled in orange.</span></p>
      <div className="info-ba"><div><small>Before (today)</small><Canvas h={300} draw={(cv) => drawHole(cv, before, box)} /></div>
        <div><small>After (Horizon 2028)</small><Canvas h={300} draw={(cv) => drawHole(cv, after, box, after.polys.filter((q) => !before.polys.includes(q)))} /></div></div>
    </>; })()}
  </div>;
}
