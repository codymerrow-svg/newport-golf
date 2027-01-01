// The hole map: drawn course from OSM geometry (no satellite tiles), aim, dispersion, putt read, ball flight.
// Draws on demand only (no idle loop). Aim drags live in refs and redraw once per frame; the parent
// hears about the aim once, on release.
import { tracerEdge } from "./tracer";
import { drawLandscape, groundImage } from "./landscape-draw";
import { useEffect, useRef } from "react";
import {
  Club, BallState, Pt, Wind, ShotResult, View, Geo, Lie, lieAt,
  airPoint, treeAt, inFlight, computeView, decodeTrees, dispersionInfo, rolloutInfo, treeRisk, rollPutt, SKID, dist, puttCap, dayGeos, toWorld, toFrame,
  land,
} from "./engine/engine";
import { HoleCtx, Setup, lieForShot, puttTarget, Diff } from "./game";
import { drawFlow } from "./flow";
import { aimLine, DROP, dropOf, isPuttRoll, rollAt, rollLine } from "./roll";
import { BALL, drawCup, drawLip, DROP_HIT, DROP_TIME, dropAt, type Drop } from "./cupArt";

import { drawCoin, myCoin } from "./coin";
import { drawRead } from "./greenRead";
import Ambient, { drawFlag, type Stage } from "./Ambient";

/** The putt's path, blue where the ball is quick and white where it slows. Dashed until it finds the hole, then solid. */
function speedLine(c: CanvasRenderingContext2D, q: number[][], good: boolean): void {
  const n = q.length; if (n < 2) return; const step = (i: number) => Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); let top = 0; for (let i = 1; i < n; i++) top = Math.max(top, step(i)); if (!top) return;
  const all = () => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }; c.save(); c.lineJoin = "round"; c.lineCap = "butt"; c.setLineDash([]);
  if (!good) { // still aiming: a clean line that fades as the putt runs out
    const [ax, ay] = q[0], [bx, by] = q[n - 1], fade = (rgb: string, from: number, to: number, w: number) => { const g = c.createLinearGradient(ax, ay, bx, by); g.addColorStop(0, `rgba(${rgb},${from})`); g.addColorStop(1, `rgba(${rgb},${to})`); c.strokeStyle = g; c.lineWidth = w; all(); };
    c.lineCap = "round"; fade("4,28,12", .55, .1, 6); fade("255,255,255", 1, .28, 3.6); c.restore(); return;
  }
  c.strokeStyle = "rgba(4,28,12,.72)"; c.lineWidth = 9.5; all();
  c.lineWidth = 5.6;
  // one smooth fade from the ball to where it stops, so no seams show
  const [ax, ay] = q[0], dx = q[n - 1][0] - ax, dy = q[n - 1][1] - ay, l2 = dx * dx + dy * dy || 1, g = c.createLinearGradient(ax, ay, q[n - 1][0], q[n - 1][1]), m = Math.min(24, n - 1); let at = 0;
  for (let b = 1; b <= m; b++) { const e = Math.round(b * (n - 1) / m), f = Math.round((b - 1) * (n - 1) / m) + 1; let len = 0; for (let k = f; k <= e; k++) len += step(k); const k = Math.min(1, len / Math.max(1, e - f + 1) / top); at = Math.max(at, Math.min(1, ((q[f - 1][0] - ax) * dx + (q[f - 1][1] - ay) * dy) / l2)); g.addColorStop(at, `rgb(${Math.round(190 - 133 * k)},255,${Math.round(170 - 150 * k)})`); }
  c.strokeStyle = g; all();
  c.restore();
}
export type PuttReadMode = "flow" | "contours" | "off";
export interface Flight { r: ShotResult; t0: number; d1: number; d2: number; }
interface Props {
  h: HoleCtx; ball: BallState; clubs: Club[]; s: Setup; wind: Wind; diff: Diff; shape: string; boost: boolean;
  /** True when the small leaderboard should sit on the left, because the pin, ball or aim is up in the right corner. Slim when neither side is clear: only this player's own line stays. */ onSide?: (left: boolean, slim: boolean) => void;
  /** Moving scenery: flag, clouds, water. */ scenery?: boolean; rain?: boolean; gust?: number;
  onImpact?: (stage: "land" | "cup", lie: Lie) => void;
  /** TV camera on longer shots. Off keeps the whole hole in view. */ tv?: boolean;
  flight: Flight | null; onFlightDone: () => void; onAim: (p: Pt, ft?: number) => void; onPuttPreview?: (ft: number | null) => void; /** The line being dragged just found the hole. */ onLine?: () => void; showRead: boolean; /** A putt preview is on: show the line for this aim, once. */ peek?: boolean; puttReadMode: PuttReadMode; ballColor?: string; /** Shot tracer color, or "" for the classic line. */ tracer?: string; night?: boolean; frozen?: boolean; zoom?: number; meter?: boolean | "circle"; /** Nothing to aim: hides the aim and ignores touches. */ still?: boolean; /** Friends' balls lying on this hole. */ others?: { pos: Pt; color: string; name: string }[];
}
type Impact = { stage: "land" | "cup"; lie: Lie; pos: Pt; at: number };
const IMPACT_MS = 320;
function drawImpact(ctx: CanvasRenderingContext2D, impact: Impact, x: number, y: number, elapsed: number, reduced: boolean) {
  const p = reduced ? 0.35 : Math.max(0, Math.min(1, elapsed / IMPACT_MS));
  const radius = 5 + p * (impact.stage === "cup" ? 20 : 14);
  ctx.save(); ctx.globalAlpha = reduced ? 0.9 : 1 - p * 0.9;
  ctx.lineWidth = 1.8; ctx.setLineDash([]);
  const ring = (r: number) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
  if (impact.stage === "cup") { ctx.strokeStyle = "#ffd372"; ring(radius); ring(radius + 4); }
  else if (impact.lie === "water") { ctx.strokeStyle = "#80efff"; ring(radius); ring(radius + 4); }
  else if (impact.lie === "sand") { ctx.strokeStyle = "#f6d6a7"; ctx.setLineDash([2.5, 2]); ring(radius); }
  else if (impact.lie === "trees") {
    // A pale under-stroke keeps the dark green ticks readable against the canopy.
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7, dx = Math.cos(a), dy = Math.sin(a);
      ctx.moveTo(x + radius * dx, y + radius * dy);
      ctx.lineTo(x + (radius + 5) * dx, y + (radius + 5) * dy);
    }
    ctx.strokeStyle = "#d1ebbd"; ctx.lineWidth = 3.8; ctx.stroke();
    ctx.strokeStyle = "#235b37"; ctx.lineWidth = 1.8; ctx.stroke();
  } else { ctx.strokeStyle = "#fff"; ring(radius); }
  ctx.restore();
}
interface BurstParticle { active: boolean; x: number; y: number; vx: number; vy: number; r: number; at: number; life: number; color: string; gravity: number; grow: number; }
const BURST_POOL = 80;
function createBurstPool(): BurstParticle[] {
  return Array.from({ length: BURST_POOL }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, r: 2, at: 0, life: 300, color: "#fff", gravity: 0, grow: 0 }));
}
function spawnBurst(pool: BurstParticle[], stage: Impact["stage"], lie: Lie, x: number, y: number, now: number, frozen: boolean) {
  let count = 8, speedMin = 24, speedMax = 68, lifeMin = 240, lifeMax = 400, rMin = 1.6, rMax = 2.8, gravity = 95, grow = 0;
  let colors: readonly string[] = ["#a6e878", "#d9f5b8", "#5fb84e"];
  if (stage === "cup") {
    count = 14; speedMin = 38; speedMax = 96; lifeMin = 300; lifeMax = 480; rMin = 1.8; rMax = 3.2; gravity = 70;
    colors = ["#ffd372", "#fff5cc", "#ffb84d"];
  } else if (lie === "water") {
    count = 12; speedMin = 30; speedMax = 84; lifeMin = 280; lifeMax = 460; rMin = 1.8; rMax = 3.0; gravity = 120;
    colors = ["#80efff", "#e6fcff", "#4cc3e8"];
  } else if (lie === "sand") {
    count = 12; speedMin = 18; speedMax = 52; lifeMin = 300; lifeMax = 480; rMin = 2.4; rMax = 4.2; gravity = 32; grow = 1.6;
    colors = ["#f6d6a7", "#e2bc84", "#fff0d6"];
  } else if (lie === "trees") {
    count = 10; speedMin = 22; speedMax = 64; lifeMin = 260; lifeMax = 420; rMin = 2.0; rMax = 3.4; gravity = 55;
    colors = ["#58ad4f", "#2d6b3c", "#b7e49e"];
  } else if (frozen) {
    count = 12; speedMin = 20; speedMax = 58; lifeMin = 280; lifeMax = 440; rMin = 2.2; rMax = 3.8; gravity = 38; grow = 1.4;
    colors = ["#d8ecff", "#8fb6d9", "#ffffff"];
  }
  let spawned = 0;
  for (let i = 0; i < pool.length && spawned < count; i++) {
    if (pool[i].active) continue;
    const angle = (spawned / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const spd = speedMin + Math.random() * (speedMax - speedMin);
    const p = pool[i];
    p.active = true; p.x = x; p.y = y;
    p.vx = Math.cos(angle) * spd;
    p.vy = Math.sin(angle) * spd - (lie === "sand" || frozen ? 14 : 26);
    p.r = rMin + Math.random() * (rMax - rMin);
    p.at = now; p.life = lifeMin + Math.random() * (lifeMax - lifeMin);
    p.color = colors[spawned % colors.length];
    p.gravity = gravity; p.grow = grow;
    spawned++;
  }
}
function drawBursts(ctx: CanvasRenderingContext2D, pool: BurstParticle[], now: number): boolean {
  let any = false;
  ctx.save();
  for (let i = 0; i < pool.length; i++) {
    const p = pool[i];
    if (!p.active) continue;
    const elapsed = now - p.at;
    if (elapsed >= p.life) { p.active = false; continue; }
    any = true;
    const dt = elapsed / 1000, u = elapsed / p.life;
    const px = p.x + p.vx * dt;
    const py = p.y + p.vy * dt + 0.5 * p.gravity * dt * dt;
    ctx.globalAlpha = p.grow === 0 ? Math.min(1, (1 - u) * 2.5) : Math.max(0, (1 - u) * 0.92);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px, py, p.r + p.grow * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return any;
}
const PUTT_GRAB_RADIUS = 28; // CSS px, independent of device pixel ratio
type PuttDrag = { x: number; y: number; grabbed: boolean };
const THUMB_OFFSET = 64; // px the aim sits above the finger while dragging, so the thumb doesn't hide it

const treeCache = new Map<number, HTMLCanvasElement>();
function treesCanvas(g: Geo, holeIdx: number): HTMLCanvasElement {
  let c = treeCache.get(holeIdx); if (c) return c;
  if (!g.trees) g.trees = decodeTrees(g.hole);
  c = document.createElement("canvas"); c.width = g.hole.tw; c.height = g.hole.th; const x = c.getContext("2d");
  if (x) { const id = x.createImageData(c.width, c.height); for (let i = 0; i < g.trees.length; i++) if (g.trees[i]) { id.data[i * 4] = 38; id.data[i * 4 + 1] = 74; id.data[i * 4 + 2] = 34; id.data[i * 4 + 3] = 235; } x.putImageData(id, 0, 0); }
  treeCache.set(holeIdx, c); return c;
}

// Frozen Open: flat, cartoon winter look (big simple shapes, soft blue shading, snowy pines).
function drawFrozen(ctx: CanvasRenderingContext2D, g: Geo, X: (p: Pt) => number, Y: (p: Pt) => number, vs: number, W: number, H: number) {
  ctx.fillStyle = "#f2f7fc"; ctx.fillRect(0, 0, W, H);
  const poly = (k: string, col: string, edge: string, lw: number) => {
    for (const q of g.polys) { if (q.k !== k) continue; ctx.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); }
      ctx.fillStyle = col; ctx.fill("evenodd"); ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke(); }
  };
  poly("d", "#e8f1fa", "#cfe0f0", 1.5); poly("f", "#dde9f6", "#b9d0e8", 2.5); poly("t", "#d2e3f3", "#a9c4e0", 2);
  ctx.lineCap = "round"; for (const r of g.rivers) { ctx.beginPath(); r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.strokeStyle = "#9fd8f2"; ctx.lineWidth = Math.max(3, 8 * vs); ctx.stroke(); }
  poly("w", "#a8def5", "#ffffff", 3); poly("b", "#ffffff", "#c6d8ea", 2);
  // ice green: glassy disc with a bold white rim
  const gr = g.green.rings[0]; ctx.beginPath(); gr.forEach((q, i) => (i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.closePath();
  ctx.fillStyle = "#bfeafc"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#ffffff"; ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#6cb8de"; ctx.stroke();
  // snowy pines wherever the course has trees
  const step = Math.max(5, 16 / vs); const r = Math.max(4, Math.min(14, step * vs * 0.62));
  const pines: [number, number][] = [];
  for (let x = g.xmin - 260; x <= g.xmax + 260; x += step) for (let y = -120; y <= g.ymax + 160; y += step) {
    const jx = x + ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * step * 0.4, jy = y + ((Math.sin(x * 39.34 + y * 11.13) * 24634.63) % 1) * step * 0.4;
    const px = X([jx, jy]), py = Y([jx, jy]); if (px < -20 || px > W + 20 || py < -20 || py > H + 30) continue;
    if (treeAt(g, [jx, jy])) pines.push([px, py]);
  }
  pines.sort((a, b) => a[1] - b[1]);
  for (const [px, py] of pines) {
    ctx.fillStyle = "rgba(90,130,170,0.18)"; ctx.beginPath(); ctx.ellipse(px + r * 0.3, py + r * 0.95, r * 0.8, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2f6b4f"; ctx.beginPath(); ctx.moveTo(px, py - r * 1.3); ctx.lineTo(px + r * 0.85, py + r * 0.8); ctx.lineTo(px - r * 0.85, py + r * 0.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(px, py - r * 1.3); ctx.lineTo(px + r * 0.38, py - r * 0.4); ctx.lineTo(px, py - r * 0.55); ctx.lineTo(px - r * 0.38, py - r * 0.4); ctx.closePath(); ctx.fill();
  }
}
const reduceMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function drawCourse(ctx: CanvasRenderingContext2D, g: Geo, holeIdx: number, X: (p: Pt) => number, Y: (p: Pt) => number, vs: number, W: number, H: number, ready: () => void) {
  if (drawLandscape(ctx, g, X, Y, vs, W, H, ready)) return;
  ctx.fillStyle = "#4a7a36"; ctx.fillRect(0, 0, W, H);
  const fr = g.hole.fr;
  ctx.imageSmoothingEnabled = true;
  if (g.hole.src === undefined) ctx.drawImage(treesCanvas(g, holeIdx), X([fr[0], 0]), Y([0, fr[1]]), g.hole.tw * 2 * vs, g.hole.th * 2 * vs);
  else {
    // a Night Nine hole: draw every real hole's tree map, each moved into this hole's frame
    dayGeos().forEach((o, i) => {
      const of = o.hole.fr; const S = (q: Pt): [number, number] => { const p = toFrame(g, toWorld(o, q)); return [X(p), Y(p)]; };
      const p0 = S([of[0], of[1]]), px = S([of[0] + 2, of[1]]), py = S([of[0], of[1] - 2]);
      ctx.save(); ctx.transform(px[0] - p0[0], px[1] - p0[1], py[0] - p0[0], py[1] - p0[1], p0[0], p0[1]); ctx.drawImage(treesCanvas(o, i), 0, 0); ctx.restore();
    });
  }
  const fill = (k: string, col: string, edge: string | null) => {
    for (const q of g.polys) { if (q.k !== k) continue; ctx.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } ctx.fillStyle = col; ctx.fill("evenodd"); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke(); } }
  };
  fill("d", "#6aa64a", null); fill("f", "#79b852", "rgba(255,255,255,0.12)"); fill("t", "#86c45c", "rgba(255,255,255,0.25)");
  ctx.lineCap = "round"; for (const r of g.rivers) { ctx.beginPath(); r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.strokeStyle = "#3f86c9"; ctx.lineWidth = Math.max(2, 8 * vs); ctx.stroke(); }
  fill("w", "#3f86c9", "rgba(255,255,255,0.3)"); fill("g", "#9bd874", "rgba(255,255,255,0.35)"); fill("b", "#eadfb4", "rgba(120,100,60,0.35)");
}

type Pose = { v: View; a: number };
type Layer = Pose & { cv: HTMLCanvasElement };
interface Cam { r: ShotResult; h: HoleCtx; from: Pose; close: Layer; end: Layer; last: Pose; wide: HTMLCanvasElement; settle: number }
const TV_MIN = 40; // yards of carry before the camera moves: a chip is already on screen
const smooth = (x: number): number => { const q = Math.max(0, Math.min(1, x)); return q * q * (3 - 2 * q); };
/** Partway from one camera to another. Zoom runs evenly to the eye, and the slide keeps pace with it. */
function between(a: Pose, b: Pose, m: number): Pose {
  if (m <= 0) return a; if (m >= 1) return b;
  const s = Math.exp(Math.log(a.v.s) + (Math.log(b.v.s) - Math.log(a.v.s)) * m), f = Math.abs(b.v.s / a.v.s - 1) < .01 ? m : (1 / a.v.s - 1 / s) / (1 / a.v.s - 1 / b.v.s), d = Math.atan2(Math.sin(b.a - a.a), Math.cos(b.a - a.a));
  return { v: { ...a.v, s, cx: a.v.cx + (b.v.cx - a.v.cx) * f, cy: a.v.cy + (b.v.cy - a.v.cy) * f }, a: a.a + d * m };
}

/** Does this picture fill the screen from here? Then nothing under it needs drawing. */
/** Putting zoom steps. The last two are close-ups of the hole: 10 times, and as big as it goes. */
export const PUTT_ZOOMS = [2.5, 3, 5, 10, 99], MAX_SCALE = 300;
const closeUp = (s: number, z: number): number => z === 99 ? Math.max(MAX_SCALE, s * 16) : z >= 10 ? s * z : 0;
/** The next step that looks different from this one: on a long putt the middle steps are all the same size, because the ball and the hole both stay in view. */
export function nextZoom(z: number, feet: number, w: number, h: number): number {
  const d = feet / 3, base = Math.min(w, h - 240) / Math.max(d * 1.5 + 14, 36), fit = Math.min((w / 2 - 34) / 3, (h / 2 - 120) / (d / 2 + 3)), size = (q: number) => closeUp(base, q) || Math.max(base, Math.min(base * q, fit));
  for (let k = 1, i = PUTT_ZOOMS.indexOf(z); k <= PUTT_ZOOMS.length; k++) { const q = PUTT_ZOOMS[(i + k) % PUTT_ZOOMS.length]; if (Math.abs(size(q) / size(z) - 1) > .04) return q; } return PUTT_ZOOMS[0];
}
const covers = (l: Layer, v: View, a: number, W: number, H: number): boolean => Math.abs(l.a - a) < 1e-4 && Math.abs(l.v.cx - v.cx) * 2 * v.s <= W * (v.s / l.v.s - 1) + 1 && Math.abs(l.v.cy - v.cy) * 2 * v.s <= H * (v.s / l.v.s - 1) + 1;

export default function MapCanvas(p: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const cvRef = useRef<HTMLCanvasElement | null>(null), sideRef = useRef<string | null>(null), restRef = useRef<(Drop & { h: HoleCtx }) | null>(null);
  const baseRef = useRef<{ key: string; cv: HTMLCanvasElement | null }>({ key: "", cv: null });
  const sizeRef = useRef({ w: 390, h: 700, dpr: 2, safeB: 0, safeT: 0 });
  const aimRef = useRef<Pt | null>(null); // live aim while dragging
  const paceRef = useRef<number | null>(null);
  const dragRef = useRef<{
    id: number; x0: number; y0: number; moved: boolean; h: HoleCtx; ball: BallState; s: Setup; zoom: number | undefined; size: typeof sizeRef.current;
    putt: PuttDrag | null;
  } | null>(null);
  const rafRef = useRef(0), stageRef = useRef<Stage | null>(null), cloth = useRef(false), labelY = useRef(0);
  const flowTimer = useRef(0);
  const doneRef = useRef<ShotResult | null>(null);
  const impacts = useRef<{ result: ShotResult | null; seen: Set<string>; rings: Impact[] }>({ result: null, seen: new Set(), rings: [] });
  const burstPool = useRef<BurstParticle[]>(createBurstPool());
  const burstAt = useRef<{ pos: Pt; x: number; y: number } | null>(null);
  const inRef = useRef(false), tickRef = useRef(0); // is the aim line in the hole, and when it last said so
  const puttSmoothRef = useRef<{ sx: number; sy: number; tx: number; ty: number; t: number } | null>(null);
  const propsRef = useRef(p); propsRef.current = p;

  // Two-finger drag pans the map; the offset resets on a new hole, a new ball position or a zoom change.
  const panRef = useRef<{ x: number; y: number; z: number; key: string }>({ x: 0, y: 0, z: 1, key: "" });
  const ptrs = useRef(new Map<number, [number, number]>());
  const panning = useRef<{ mx: number; my: number; d: number } | null>(null);
  const viewOf = (): View => {
    const v = viewBase(); const P = propsRef.current; const key = `${P.h.holeIdx}|${P.ball.pos[0].toFixed(2)},${P.ball.pos[1].toFixed(2)}|${P.zoom ?? 1}`;
    if (panRef.current.key !== key) panRef.current = { x: 0, y: 0, z: 1, key };
    return { ...v, cx: v.cx + panRef.current.x, cy: v.cy + panRef.current.y, s: v.s * panRef.current.z };
  };
  // Putts always go up the screen: on the green the map is turned about the cup so the ball is straight below it.
  const turnRef = useRef<{ hole: HoleCtx | null; a: number }>({ hole: null, a: 0 });
  const turnOf = (): number => {
    const { h, ball, clubs, s } = propsRef.current, T = turnRef.current;
    if (ball.holed && T.hole === h) return T.a; // stay put while the last putt is on screen
    const d = dist(ball.pos, h.cup), on = clubs[s.clubIdx]?.id === "P" && !ball.holed && d < 32;
    if (!on) { T.a = 0; T.hole = h; } else if (d > 0.05) { T.a = Math.atan2(h.cup[0] - ball.pos[0], h.cup[1] - ball.pos[1]); T.hole = h; }
    return T.a;
  };
  /** World to the turned frame, and back with dir -1. */
  const turn = (q: Pt, a: number, dir = 1): Pt => { if (!a) return q; const c = propsRef.current.h.cup, x = q[0] - c[0], y = q[1] - c[1], C = Math.cos(a), S = Math.sin(a) * dir; return [c[0] + x * C - y * S, c[1] + x * S + y * C]; };
  const mid = (): [number, number] => { let x = 0, y = 0; for (const p of ptrs.current.values()) { x += p[0]; y += p[1]; } const n = ptrs.current.size || 1; return [x / n, y / n]; };
  const spread = (): number => { const p = [...ptrs.current.values()]; return p.length >= 2 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0; };
  const pDown = (e: React.PointerEvent) => {
    if (cam.current?.settle) { cam.current = null; request(); } // a touch ends the camera move, so aiming is exact
    ptrs.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.current.size >= 2) { if (dragRef.current) clearDrag(); const [mx, my] = mid(); panning.current = { mx, my, d: spread() }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ } return; }
    if (!panning.current) { const top = Math.min(...[".dock", ".meter"].map((q) => document.querySelector(q)?.getBoundingClientRect().top ?? 1e9)); if (e.clientY >= top - 10) { ptrs.current.delete(e.pointerId); return; } onDown(e); } // never aim from the hit bar or below
  };
  const pMove = (e: React.PointerEvent) => {
    if (ptrs.current.has(e.pointerId)) ptrs.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (panning.current) { if (ptrs.current.size >= 2) { const [mx, my] = mid(); const d = spread(); const pr = panRef.current; const s = viewBase().s * pr.z;
      pr.x -= (mx - panning.current.mx) / s; pr.y += (my - panning.current.my) / s;
      if (panning.current.d > 20 && d > 20) pr.z = Math.max(0.4, Math.min(8, pr.z * d / panning.current.d)); // pinch to zoom in/out
      panning.current = { mx, my, d }; request(); } return; }
    onMove(e);
  };
  const pUp = (e: React.PointerEvent) => {
    ptrs.current.delete(e.pointerId);
    if (panning.current) { if (ptrs.current.size === 0) panning.current = null; else if (ptrs.current.size === 1) { const [mx, my] = mid(); panning.current = { mx, my, d: 0 }; } return; }
    onUp(e);
  };
  const pCancel = (e: React.PointerEvent) => { ptrs.current.delete(e.pointerId); if (panning.current) { if (ptrs.current.size === 0) panning.current = null; return; } onCancel(e); };
  // Lift the ball clear of the dock (and of the swing meter above it), zooming out a touch only if the flag has no room to move up.
  const viewBase = (): View => {
    const v = viewFit(), P = propsRef.current, { w, h: H, safeB, safeT } = sizeRef.current;
    if (w > H) return { ...v, cx: v.cx + w * 0.18 / v.s }; // sideways, the dock and meter fill the right half
    // Keep the flag under the top bar and the shot message below it (kept free even after the message fades, so the map never jumps), and the ball above the buttons (and the swing meter): slide first, shrink only if both can't fit.
    // What stands above the buttons, in the same sizes as the tidy row in styles.css: the wind on the left, the round buttons on the right, the swing meter across the middle or below them.
    const small = w < 375 || H < 620, base = (w <= 345 ? 87 : 94) + (document.documentElement.classList.contains("big") ? 8 : 0) /* bigger buttons, see .big in styles.css */, btn = small ? 44 : 48, edge = small ? 5 : 10, green = dist(P.ball.pos, P.h.cup) < 32, circle = P.meter === "circle", bars = !!P.meter && !circle;
    const under = bars ? base + 90 : base, wind = green ? circle ? small ? 96 : 112 : small ? 126 : 142 : small ? bars ? 72 : 84 : 96, sides = bars ? btn : 2 * btn + 6, bx = w / 2 + (turn(P.ball.pos, turnOf())[0] - v.cx) * v.s;
    const beside = bx < edge + wind + 26 ? under + wind : bx > w - edge - (bars ? 3 * btn + 12 : 2 * btn + 6) - 26 ? under + sides : 0, tall = Math.max(beside, circle ? base + (small ? 104 : 122) : bars ? base + 80 : base);
    const box = Math.max(24, Math.min(56, 14 * v.s)); // room for the rest of the tee box behind the ball
    const bar = document.querySelector<HTMLElement>(".hud"), strip = document.querySelector<HTMLElement>(".invite-strip")?.offsetHeight ?? 0, hud = bar?.offsetHeight ? Math.min(safeT + (bar.querySelector(".slope-view") ? 215 : 150), bar.getBoundingClientRect().bottom) : safeT + 68, top = (strip ? strip + 6 : 0) + hud + 38 + (dist(P.ball.pos, P.h.tee) > 1 ? 72 : small ? 30 : 40), bot = H - safeB - tall - (green ? 26 : box);
    if (green && v.cx === P.h.cup[0] && v.cy === P.h.cup[1] && closeUp(1, P.zoom ?? 1)) return { ...v, cy: v.cy + (top + (bot - top) * .42 - H / 2) / v.s };
    const at = turn(P.ball.pos, turnOf()), y = (q: Pt) => H / 2 - (q[1] - v.cy) * v.s, by = y(at), cy = y(P.h.cup), span = by - cy;
    if ((by <= bot && cy >= top) || span < 0) return v;
    if (span <= bot - top) { const to = by > bot ? bot : top + span; return { ...v, cy: v.cy - (by - to) / v.s }; }
    const s = v.s * Math.max(H < 620 ? 0.48 : 0.6, (bot - top) / span); return { ...v, s, cy: at[1] + (H / 2 - (H - bot)) / s };
  };
  const viewFit = (): View => {
    const { h } = propsRef.current, ball = { pos: turn(propsRef.current.ball.pos, turnOf()) }; const { w, h: H } = sizeRef.current;
    const mode = dist(ball.pos, h.cup) < 32 ? "green" : "hole";
    const v = computeView(h.g, mode, ball.pos, h.tee, h.cup, w, H);
    if (mode === "hole" && propsRef.current.frozen) { const s2 = v.s * 1.55; const m: Pt = [ball.pos[0] + (h.cup[0] - ball.pos[0]) * 0.5, ball.pos[1] + (h.cup[1] - ball.pos[1]) * 0.5]; return { ...v, s: s2, cx: m[0], cy: m[1] - 40 / s2 }; }
    // Sideways phones can't fit the whole hole: show the ball and the next 280 yards.
    if (mode === "hole" && w > H) { const s2 = Math.min(v.s, (H - 120) / Math.max(60, Math.min(280, h.cup[1] - ball.pos[1] + 15))); return { ...v, s: s2, cy: ball.pos[1] + (H / 2 - 50) / s2 }; }
    if (mode === "hole") return { ...v, cy: v.cy - 40 / v.s }; // lift the hole clear of the thumb dock
    const z = propsRef.current.zoom ?? 1; if (z === 1) return v;
    const c = ball.pos, m: Pt = [(ball.pos[0] + h.cup[0]) / 2, (ball.pos[1] + h.cup[1]) / 2]; const f = Math.min(1, 0.4 * z); // zoom toward the ball
    // Zoom in, but never so far that the hole leaves the screen: fit ball and cup with a margin (dock + HUD).
    const fx = Math.abs(h.cup[0] - ball.pos[0]) / 2 + 3, fy = Math.abs(h.cup[1] - ball.pos[1]) / 2 + 3; const sFit = Math.min((w / 2 - 34) / fx, (H / 2 - 120) / fy);
    const near = closeUp(v.s, z); if (near > sFit) return { cx: h.cup[0], cy: h.cup[1], s: near }; // too close for both: look at the hole (viewBase puts it clear of the bars)
    const sz = Math.max(v.s, Math.min(near || v.s * z, sFit)); const ff = 0; void f; // centre between ball and cup so both stay on screen
    return { cx: m[0] + (c[0] - m[0]) * ff, cy: m[1] + (c[1] - m[1]) * ff + 36 / sz, s: sz };
  };

  /** The course itself, painted once for a view. */
  const paint = (b: HTMLCanvasElement, v: View, ta: number, readMode: string, ready: () => void) => {
    const P = propsRef.current, { w: W, h: H, dpr } = sizeRef.current, TC = Math.cos(ta), TS = Math.sin(ta), [ox, oy] = P.h.cup; b.width = W * dpr; b.height = H * dpr;
    const X = (q: Pt) => W / 2 + (ox + (q[0] - ox) * TC - (q[1] - oy) * TS - v.cx) * v.s, Y = (q: Pt) => H / 2 - (oy + (q[0] - ox) * TS + (q[1] - oy) * TC - v.cy) * v.s;
      const bx = b.getContext("2d"); if (bx) { bx.setTransform(dpr, 0, 0, dpr, 0, 0); if (P.frozen) drawFrozen(bx, P.h.g, X, Y, v.s, W, H); else drawCourse(bx, P.h.g, P.h.holeIdx, X, Y, v.s, W, H, ready);
        if (P.h.g.hole.tour28) { // Horizon Golf 2028: clean early-morning light, a warm horizon glow up top
          const sky = bx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "rgba(255,190,120,0.22)"); sky.addColorStop(0.35, "rgba(255,220,170,0.06)"); sky.addColorStop(1, "rgba(40,90,140,0.10)");
          bx.fillStyle = sky; bx.fillRect(0, 0, W, H);
        }
        if (P.frozen) { // light flurries
          let sd = P.h.holeIdx * 977 + 13; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
          bx.fillStyle = "rgba(255,255,255,0.9)"; for (let k = 0; k < 70; k++) { bx.beginPath(); bx.arc(rnd() * W, rnd() * H, 1 + rnd() * 1.8, 0, Math.PI * 2); bx.fill(); }
        } else if (P.night) { // under the lights: dark sky, a floodlit green
          bx.fillStyle = "rgba(3,8,26,0.66)"; bx.fillRect(0, 0, W, H);
          const gx = X(P.h.cup), gy = Y(P.h.cup), rr = Math.max(60, 40 * v.s);
          const lg = bx.createRadialGradient(gx, gy, 0, gx, gy, rr); lg.addColorStop(0, "rgba(255,244,214,0.38)"); lg.addColorStop(1, "rgba(255,244,214,0)");
          bx.globalCompositeOperation = "lighter"; bx.fillStyle = lg; bx.fillRect(gx - rr, gy - rr, rr * 2, rr * 2); bx.globalCompositeOperation = "source-over";
        }
        if (readMode === "contours") drawRead(bx, P.h.g, X, Y); }
  };

  // green read: putting, not on Tour, within 45 yds, ball at rest
  const readNow = () => { const P = propsRef.current; return P.diff !== "Tour" && P.clubs[P.s.clubIdx].id === "P" && !P.flight && !P.ball.holed && dist(P.ball.pos, P.h.cup) < 45 ? P.puttReadMode : "off"; };
  /** The painted course for where things stand now, made once and kept until the view changes. */
  const base = (): string => {
    const P = propsRef.current, { w: W, h: H, dpr } = sizeRef.current, v = viewOf(), a = turnOf(), read = readNow() ?? "off", key = `${P.frozen ? "f" : P.night ? "n" : P.h.g.hole.tour28 ? "28" : "d"}${P.h.g.w.id}|${read}|${dpr}|${P.h.holeIdx}|${W}x${H}|${v.cx.toFixed(1)},${v.cy.toFixed(1)},${v.s.toFixed(3)},${a.toFixed(3)}`;
    if (baseRef.current.key !== key) { const cv = baseRef.current.cv ?? document.createElement("canvas"); paint(cv, v, a, read, () => { baseRef.current.key = ""; request(); }); baseRef.current = { key, cv }; }
    return key;
  };

  // ---------- TV camera: the whole hole while the ball climbs, a push in to where it comes down, then the ball and the flag ----------
  // The course is painted once for each stop, and the camera slides over those pictures, so a slow phone never repaints it mid-flight.
  const cam = useRef<Cam | null>(null);
  const planShot = (F: Flight): Cam | null => {
    const P = propsRef.current, r = F.r; if (r.putt || r.carry < TV_MIN || P.tv === false || reduceMotion()) return null;
    base(); const began = performance.now(), from: Pose = { v: viewOf(), a: turnOf() }, pan = panRef.current, old = turnRef.current;
    propsRef.current = { ...P, flight: null, ball: { ...P.ball, pos: r.end } }; turnRef.current = { hole: P.h, a: 0 }; const end: Pose = { v: viewBase(), a: 0 }; propsRef.current = P; panRef.current = pan; turnRef.current = old;
    const s = Math.max(from.v.s * 2.1, Math.min(end.v.s, 7)), close: Pose = { v: { ...from.v, s, cx: r.land[0], cy: r.land[1] }, a: 0 }, layer = (p: Pose): Layer => { const cv = document.createElement("canvas"); paint(cv, p.v, p.a, "off", () => { /* a late picture is there by the next view */ }); return { ...p, cv }; };
    const c: Cam = { r, h: P.h, from, close: layer(close), end: layer(end), last: from, wide: baseRef.current.cv!, settle: 0 }; F.t0 += performance.now() - began; return c; // the ball waits for the pictures instead of skipping ahead
  };
  /** Where the camera is now, and how much each picture shows. */
  const shoot = (now: number): (Pose & { layers: [Layer, number][] }) | null => {
    const P = propsRef.current, F = P.flight; let c = cam.current;
    if (F && c?.r !== F.r) { c = cam.current = null; if (doneRef.current !== F.r && baseRef.current.cv) c = cam.current = planShot(F); now = performance.now(); }
    if (!c) return null; const wide: Layer = { ...c.from, cv: c.wide };
    if (F) {
      const t = (now - F.t0) / 1000, u = Math.max(0, t / F.d1), k = smooth((t - F.d1) / (F.d2 + .1) * 1.05), push = smooth((u - .5) / .2), pose = between(between(c.from, c.close, push), c.end, k); c.last = pose;
      return { ...pose, layers: [[wide, 1], [c.close, smooth((push - .55) / .4)], [c.end, smooth(k * 1.6)]] };
    }
    if (c.h !== P.h || P.ball.holed) { cam.current = null; return null; } // straight to the next hole
    if (!c.settle) { baseRef.current = { key: "", cv: null }; base(); c.settle = now = performance.now(); } // the wide picture stays with the camera
    const k = smooth((now - c.settle) / 480), pose = between(c.last, { v: viewOf(), a: turnOf() }, k); if (k >= 1) { cam.current = null; return null; }
    return { ...pose, layers: [[wide, 1], [c.end, 1], [{ v: viewOf(), a: turnOf(), cv: baseRef.current.cv! }, smooth(k * 1.4)]] };
  };

  const draw = () => {
    rafRef.current = 0;
    const cv = cvRef.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    const P = propsRef.current; const { w: W, h: H, dpr } = sizeRef.current; const shot = shoot(performance.now()), v = shot?.v ?? viewOf();
    const ta = shot?.a ?? turnOf(), TC = Math.cos(ta), TS = Math.sin(ta), [ox, oy] = P.h.cup;
    const X = (q: Pt) => W / 2 + (ox + (q[0] - ox) * TC - (q[1] - oy) * TS - v.cx) * v.s; const Y = (q: Pt) => H / 2 - (oy + (q[0] - ox) * TS + (q[1] - oy) * TC - v.cy) * v.s;
    cv.dataset.flagY = Y(P.h.cup).toFixed(0); cv.dataset.ballY = Y(P.ball.pos).toFixed(0); cv.dataset.aimY = Y(P.s.aim).toFixed(0); cv.dataset.flagX = X(P.h.cup).toFixed(0); cv.dataset.ballX = X(P.ball.pos).toFixed(0); cv.dataset.aimX = X(P.s.aim).toFixed(0); cv.dataset.mode = dist(P.ball.pos, P.h.cup) < 32 ? "green" : "hole"; // read by test/chip-ui.mjs and test/putt-ui.mjs
    const dial = document.querySelector<HTMLElement>(".wind-dial"); // let the ball, target and flag show through the wind dial
    if (dial) { const R = dial.offsetWidth / 2 + 8, x0 = dial.offsetLeft + R - 8, y0 = dial.offsetTop + R - 8; dial.toggleAttribute("data-under", !P.ball.holed && [P.ball.pos, P.s.aim, P.h.cup].some((q) => Math.hypot(X(q) - x0, Y(q) - y0) < R)); }
    const readMode = shot ? "off" : readNow();
    // static course layer, cached per hole + view
    const key = shot ? `tv${performance.now()}` : base(); // no water sparkle while the camera moves
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!shot) ctx.drawImage(baseRef.current.cv as HTMLCanvasElement, 0, 0);
    else for (const [l, show] of shot.layers.slice(Math.max(0, shot.layers.map(([l, on]) => on >= 1 && covers(l, v, ta, W, H)).lastIndexOf(true)))) if (show > 0) { // the painted pictures, moved to where the camera is
      const k = v.s / l.v.s; ctx.save(); ctx.globalAlpha = show; ctx.scale(dpr, dpr); ctx.translate(W / 2 + v.s * (ox - v.cx), H / 2 - v.s * (oy - v.cy)); ctx.rotate(l.a - ta); ctx.scale(k, k);
      ctx.translate(l.v.s * (l.v.cx - ox) - W / 2, -l.v.s * (l.v.cy - oy) - H / 2); ctx.drawImage(l.cv, 0, 0, W, H); ctx.restore();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let flowLive = false;
    if (readMode === "flow") { const still = reduceMotion(); drawFlow(ctx, P.h.g, X, Y, v.s, W, H, still ? null : performance.now(), [P.ball.pos, P.h.cup], !!P.frozen, toWorld(W / 2, H / 2)); flowLive = !still && !document.hidden; }

    const club = P.clubs[P.s.clubIdx]; const putt = club.id === "P"; const ball = P.ball;
    // past shots this hole
    ctx.strokeStyle = P.tracer || (P.h.g.hole.tour28 ? "#ff8b30" : "rgba(255,255,255,0.55)"); ctx.lineWidth = 1.5; ctx.setLineDash([]); ctx.globalAlpha = P.tracer ? .75 : 1;
    const traceAir = (from: Pt, land: Pt, bulge: number, until = 1) => {
      ctx.moveTo(X(from), Y(from));
      for (let j = 1; j <= 20; j++) {
        const q = airPoint(from, land, bulge, j * until / 20);
        ctx.lineTo(X(q), Y(q));
      }
    };
    const green = putt && dist(ball.pos, P.h.cup) < 32; // the close-up of a putt: no old shot lines across the read
    if (!green) for (const [from, land, end, bulge = 0, impact] of ball.trails) {
      ctx.beginPath();
      if (bulge || impact) traceAir(from, impact?.target ?? land, bulge, impact?.fraction);
      else { ctx.moveTo(X(from), Y(from)); ctx.lineTo(X(land), Y(land)); }
      if (impact) ctx.lineTo(X(land), Y(land));
      ctx.lineTo(X(end), Y(end)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (P.onSide && !P.flight) { // keep the leaderboard off the pin, the ball and the aim point
      const el = document.querySelector<HTMLElement>(".top-stack .tower"), box = el?.offsetParent as HTMLElement | null;
      if (el && box) {
        const top = box.offsetTop + el.offsetTop, L = box.offsetLeft, R = L + box.offsetWidth, w = el.offsetWidth + 8, inset = matchMedia("(orientation: landscape) and (max-height: 500px)").matches ? 56 : 0, full = top + el.querySelectorAll("span").length * 26 + 4;
        // The flag stands up from the cup, and the ball and aim ring have some size of their own.
        const pts = ([[P.h.cup, 14, 40], [ball.pos, 10, 10], [aimRef.current || P.s.aim, 20, 20]] as const).map(([q, r, up]) => [X(q), Y(q), r, up]);
        const hit = (x0: number, x1: number, y1: number) => pts.some(([x, y, r, up]) => x + r > x0 && x - r < x1 && y + r > top && y - up < y1), l = (y: number) => hit(L, L + w, y), r = (y: number) => hit(R - w - inset, R, y);
        const only = putt && dist(ball.pos, P.h.cup) < 32; // the pace bar has the right side then
        const left = only || r(full) && !l(full) || r(full) && r(top + 28) && !l(top + 28), slim = el.querySelectorAll("span").length > 2 && (left ? l(full) : r(full)), key = (left ? "l" : "r") + (slim ? "s" : "");
        if (sideRef.current !== key) { sideRef.current = key; setTimeout(() => propsRef.current.onSide?.(left, slim), 0); }
      }
    }
    // pin
    const cx = X(P.h.cup), cy = Y(P.h.cup), CUP = green ? Math.max(8.6, .059 * v.s) : 3 /* a real 4.25 inch hole, true to the ball */, DROPS = green ? Math.max(CUP, puttCap(P.diff)[0] * v.s) : 3 /* what counts as in on this level: the faint ring */, F = P.flight, into = F && green && F.r.holed && isPuttRoll(F.r) ? dropOf(F.r.path!, puttCap(P.diff)[0]) : null, line = F && isPuttRoll(F.r) ? into ? rollLine(F.r.path!, true, CUP / v.s, into) : rollLine(F.r.path!, F.r.holed) : null;
    const fallIn: Drop | null = into && { kind: into.kind, side: into.side, dir: Math.atan2(Y([P.h.cup[0] + into.u[0], P.h.cup[1] + into.u[1]]) - cy, X([P.h.cup[0] + into.u[0], P.h.cup[1] + into.u[1]]) - cx) }; if (fallIn) restRef.current = { ...fallIn, h: P.h };
    if (!green) { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(cx, cy, CUP, 0, Math.PI * 2); ctx.fill(); }
    if (green) { drawCup(ctx, cx, cy, CUP); drawLip(ctx, cx, cy, CUP); if (DROPS > CUP + 3) { ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(cx, cy, DROPS, 0, Math.PI * 2); ctx.arc(cx, cy, CUP + 1, 0, Math.PI * 2, true); ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy, DROPS, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); } }
    const [wx, wy] = P.wind.v, wl = Math.hypot(wx, wy) || 1, air: [number, number] = [(wx * TC - wy * TS) / wl, -(wx * TS + wy * TC) / wl], flagColor = P.h.g.hole.tour28 ? "#ff8114" : "#ff5a4e";
    const rolled = line ? rollAt(line, (performance.now() - F!.t0) / 1000 / F!.d2) : null;
    const noFlag = !!rolled && dist(rolled, P.h.cup) < 2.5 || green && ball.holed;
    if (!noFlag) { // someone pulls the flag as the ball gets there
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx, cy + (green ? CUP * .25 : 0)); ctx.lineTo(cx, cy - 26 - CUP); ctx.stroke(); ctx.lineCap = "butt";
      if (!cloth.current) drawFlag(ctx, [cx, cy - 26 - CUP], flagColor, air, 12, 0); // the moving one is drawn by Ambient
    }
    stageRef.current = { W, H, dpr, s: v.s, key, g: P.h.g, green, night: !!P.night, frozen: !!P.frozen, toWorld: shot ? (x, y) => turn([v.cx + (x - W / 2) / v.s, v.cy - (y - H / 2) / v.s], ta, -1) : toWorld, flag: noFlag ? null : [cx, cy - 26 - CUP], color: flagColor, air, mph: P.wind.mph, gust: Math.max(P.wind.mph, P.gust ?? 0), sky: land(P.h.g.w)?.patch?.worlds[P.h.g.hole.n - 1]?.wx.k };

    let puttSmoothing = false;
    if (!F && !ball.holed && !P.still) {
      const ps = puttSmoothRef.current, dr = dragRef.current;
      if (putt && ps && dr?.putt && dr.moved) {
        const nowSmooth = performance.now();
        const dtSec = Math.min(0.05, Math.max(0.001, (nowSmooth - ps.t) / 1000));
        ps.t = nowSmooth;
        const alpha = reduceMotion() ? 1 : 1 - Math.exp(-dtSec * 28);
        ps.sx += (ps.tx - ps.sx) * alpha;
        ps.sy += (ps.ty - ps.sy) * alpha;
        if (Math.hypot(ps.tx - ps.sx, ps.ty - ps.sy) > 0.35) puttSmoothing = true;
        else { ps.sx = ps.tx; ps.sy = ps.ty; }
        const smoothedPt = toWorld(ps.sx, ps.sy);
        const yd = dist(dr.ball.pos, smoothedPt);
        aimRef.current = yd < 0.05 ? aimRef.current ?? dr.s.aim : smoothedPt;
        const ft = Math.max(1, Math.min(120, yd * 3));
        paceRef.current = ft;
        propsRef.current.onPuttPreview?.(Math.round(ft));
      }
      const aim = aimRef.current || P.s.aim; const sAim = { ...P.s, aim, puttFt: paceRef.current ?? P.s.puttFt };
      const target = putt ? puttTarget(ball, sAim, P.h.cup) : aim;
      if (putt) {
        if (P.peek && !dragRef.current || P.showRead && readMode !== "off") {
          const pr = rollPutt(P.h.g, ball.pos, target, P.h.cup, 1, 0, puttCap(P.diff), P.wind.greenFrictionMult ?? 1);
          const dg = dragRef.current?.putt ? dragRef.current : null; if (dg?.moved && pr.holed && !inRef.current && performance.now() - tickRef.current > 180) { tickRef.current = performance.now(); setTimeout(() => propsRef.current.onLine?.(), 0); } inRef.current = pr.holed;
speedLine(ctx, aimLine(pr.path, pr.holed).map((q) => [X(q), Y(q)]), pr.holed);
          if (pr.holed) { const ring = (w: number, col: string) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cx, cy, Math.max(DROPS, CUP + 5), 0, Math.PI * 2); ctx.stroke(); }; ring(13, "rgba(57,255,20,.3)"); ring(7.5, "rgba(4,32,10,.85)"); ring(4.4, "#39ff14"); } // locked in
        }
      } else {
        const di = dispersionInfo(P.h.g, ball.pos, aim, lieForShot(ball), club, P.s.power, P.wind, P.shape, P.diff, P.boost);
        const tr = treeRisk(P.h.g, ball.pos, di, lieForShot(ball));
        const treeDanger = tr.center || tr.pct >= 40, treeWarn = !treeDanger && tr.pct >= 15;
        ctx.save();
        const over = P.s.power >= 110 ? 2 : P.s.power > 100 ? 1 : 0; // swinging too hard
        ctx.strokeStyle = treeDanger || over === 2 ? "rgba(255,60,48,0.98)" : treeWarn || over ? "rgba(255,214,60,0.98)" : "rgba(255,255,255,0.85)"; ctx.lineWidth = treeDanger || treeWarn || over ? 2.8 : 2; ctx.setLineDash([6, 4]);
        ctx.beginPath(); traceAir(ball.pos, di.center, di.bulge); ctx.stroke(); ctx.restore();
        const col = di.hazardPct >= 34 ? "255,122,110" : di.hazardPct >= 9 ? "255,196,80" : "120,230,140";
        // where it can run to after it lands
        const ro = rolloutInfo(P.h.g, ball.pos, di, club, P.shape, P.wind, P.h.cup);
        if (ro) {
          const ax = X(di.center), ay = Y(di.center), fx2 = X(ro.far), fy2 = Y(ro.far), L = Math.hypot(fx2 - ax, fy2 - ay) || 1, nx = -(fy2 - ay) / L, ny = (fx2 - ax) / L, w0 = di.rx * v.s * 0.75, w1 = di.rx * v.s * 0.85, ta = Math.atan2(fy2 - ay, fx2 - ax);
          ctx.save(); ctx.beginPath(); ctx.moveTo(ax + nx * w0, ay + ny * w0); ctx.lineTo(fx2 + nx * w1, fy2 + ny * w1); ctx.ellipse(fx2, fy2, Math.max(3, di.ry * v.s * 0.45), w1, ta, Math.PI / 2, -Math.PI / 2, true); ctx.lineTo(ax - nx * w0, ay - ny * w0); ctx.closePath();
          ctx.fillStyle = ro.wet ? "rgba(255,122,110,.34)" : P.frozen ? "rgba(20,45,85,.16)" : "rgba(255,255,255,.2)"; ctx.fill();
          ctx.fillStyle = ro.wet ? "#ffb1a8" : P.frozen ? "rgba(20,45,85,.8)" : "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(X(ro.end), Y(ro.end), 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        ctx.save(); ctx.translate(X(di.center), Y(di.center)); ctx.rotate(-di.angle);
        ctx.beginPath(); ctx.ellipse(0, 0, di.rx * v.s, di.ry * v.s, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},0.16)`; ctx.fill(); ctx.strokeStyle = `rgba(${col},0.9)`; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        if (tr.hit && (treeDanger || treeWarn)) {
          const hx = X(tr.hit), hy = Y(tr.hit), c = treeDanger ? "#ff5a4e" : "#ffc450";
          ctx.save(); ctx.setLineDash([]); ctx.lineCap = "round";
          ctx.strokeStyle = "rgba(4,29,23,.8)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx - 7, hy - 7); ctx.lineTo(hx + 7, hy + 7); ctx.moveTo(hx + 7, hy - 7); ctx.lineTo(hx - 7, hy + 7); ctx.stroke();
          ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
          const label = treeDanger ? "Trees likely" : "Tree risk";
          ctx.font = "700 12px system-ui, -apple-system, sans-serif"; ctx.textAlign = "center";
          const halfW = ctx.measureText(label).width / 2 + 10;
          const lx = Math.max(halfW, Math.min(W - halfW, hx));
          const below = hy < 115;
          ctx.textBaseline = below ? "top" : "bottom";
          const ly = below ? Math.max(108, hy + 11) : hy - 11;
          ctx.lineWidth = 4; ctx.strokeStyle = "rgba(4,29,23,.85)"; ctx.strokeText(label, lx, ly); ctx.fillStyle = c; ctx.fillText(label, lx, ly);
          ctx.restore();
        }
      }
      // Faint straight reference to the aim reticle, separate from estimated flight.
      ctx.strokeStyle = P.frozen ? (putt ? "rgba(20,45,85,0.9)" : "rgba(20,45,85,0.45)") : putt ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.35)"; ctx.lineWidth = P.frozen ? 2 : 1.5; ctx.beginPath(); ctx.moveTo(X(ball.pos), Y(ball.pos)); ctx.lineTo(X(target), Y(target)); ctx.stroke();
      if (putt) {
        const held = !!dragRef.current?.putt && (dragRef.current.putt.grabbed || dragRef.current.moved), tx = X(target), ty = Y(target);
        if (held) { ctx.fillStyle = "rgba(255,255,255,.38)"; ctx.beginPath(); ctx.arc(tx, ty, 18, 0, Math.PI * 2); ctx.fill(); } drawCoin(ctx, tx, ty, Math.max(8, Math.min(12, Math.hypot(tx - cx, ty - cy) - CUP)), myCoin()); // smaller next to the hole, so it never hides it
      } else {
        ctx.strokeStyle = P.frozen ? "rgba(20,45,85,0.95)" : "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(X(target), Y(target), 9, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(target) - 14, Y(target)); ctx.lineTo(X(target) + 14, Y(target)); ctx.moveTo(X(target), Y(target) - 14); ctx.lineTo(X(target), Y(target) + 14); ctx.stroke();
      }
    }

    // The rings are independent of shot playback; the cup cue does not defer scoring.
    const now = performance.now(), reduceImpact = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fx = impacts.current;
    if (F && fx.result !== F.r) { fx.result = F.r; fx.seen.clear(); fx.rings = []; }
    const impact = (stage: Impact["stage"], lie: Lie, pos: Pt) => {
      if (fx.seen.has(stage)) return;
      fx.seen.add(stage); fx.rings.push({ stage, lie, pos, at: now });
      if (!reduceImpact) { spawnBurst(burstPool.current, stage, lie, X(pos), Y(pos), now, !!P.frozen); burstAt.current = { pos, x: X(pos), y: Y(pos) }; }
      P.onImpact?.(stage, lie);
    };
    for (const o of P.others ?? []) { // a friend's ball, with their name
      const x = X(o.pos), y = Y(o.pos); if (x < 4 || x > W - 4 || y < 4 || y > H - 4) continue;
      ctx.save(); ctx.fillStyle = o.color; ctx.strokeStyle = "rgba(0,0,0,.75)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = "700 12px system-ui, sans-serif"; ctx.textAlign = x > W - 80 ? "right" : "left"; ctx.textBaseline = "middle"; const tx = x + (x > W - 80 ? -9 : 9); ctx.lineWidth = 3; ctx.strokeText(o.name || "Friend", tx, y); ctx.fillText(o.name || "Friend", tx, y); ctx.restore();
    }
    // ball (in flight or at rest)
    let bp: Pt = ball.pos; let lift = 0; let animating = false; let drop = 0; let roll: { dir: number; turns: number } | null = null; let fallen = -1; // seconds since the ball crossed the lip
    if (F) {
      const t = (now - F.t0) / 1000; const r = F.r;
      if (r.putt && r.path) {
        const k = reduceImpact ? 1 : Math.max(0, Math.min(1, t / F.d2)); bp = line ? rollAt(line, k) : r.path[r.path.length - 1];
        if (line && !reduceImpact) { const q = rollAt(line, k - 0.02), n = Math.max(1, Math.floor(k * (line.length - 1))); let far = 0; const slid = Math.max(1, dist(line[0], line[1] ?? line[0]) / .04 * 2 / 7 / SKID / .04); for (let i = 1; i <= n; i++) far += dist(line[i - 1], line[i]) * Math.min(1, i / slid); /* it slides off the putter and picks up its roll */ roll = { dir: Math.atan2(Y(bp) - Y(q), X(bp) - X(q)), turns: far * v.s / 9 }; }
        if (k === 1 && r.holed) { fallen = reduceImpact || !fallIn ? -1 : t - F.d2; if (fallen < 0 || fallen >= DROP_HIT[fallIn!.kind]) impact("cup", "green", P.h.cup); drop = reduceImpact ? 1 : Math.min(1, (t - F.d2) / (fallIn ? DROP_TIME[fallIn.kind] : DROP)); }
        animating = k < 1 || (r.holed && drop < 1);
      } else {
        const still=reduceImpact
        const u=still?1:Math.max(0,Math.min(1,t/F.d1))
        const k=still?1:Math.min(1,Math.max(0,(t-F.d1)/F.d2))
        const ease=k*(2-k)
        const height=(p:Pt,z:number)=>Math.min(Math.max(0,Y(p)-16),z*v.s*.72,56)
        ctx.save();ctx.setLineDash([]);ctx.lineCap='round';ctx.lineJoin='round'
        const pts:[number,number][]=[]
        for(let j=0;j<=48;j++){
          const [p,z]=inFlight(r,u*j/48)
          bp=p;lift=height(p,z)
          pts.push([X(p),j===0?Y(p):Y(p)-lift])
        }
        const coreColor=P.tracer||(P.frozen?'#142d55':'#ffffff'),edge=P.tracer?tracerEdge(P.tracer):P.frozen?'rgba(255,255,255,.7)':'rgba(4,29,23,.42)' // one thin line, the way a broadcast draws it
        ctx.beginPath()
        for(let j=0;j<pts.length;j++){if(j===0)ctx.moveTo(pts[j][0],pts[j][1]);else ctx.lineTo(pts[j][0],pts[j][1])}
        ctx.strokeStyle=edge;ctx.lineWidth=4.2;ctx.stroke()
        ctx.strokeStyle=coreColor;ctx.lineWidth=2.1;ctx.stroke()
        if(u===1){
          const dx=r.end[0]-r.land[0],dy=r.end[1]-r.land[1]
          const rl=r.roll
          bp=rl&&rl.length>1?rl[Math.min(rl.length-1,Math.floor(ease*(rl.length-1)))]:[r.land[0]+dx*ease,r.land[1]+dy*ease]
          lift=k<.38?Math.sin(Math.PI*k/.38)*Math.min(8,Math.hypot(dx,dy)*v.s*.55,r.apex*.35):0
          impact("land", r.impact ? "trees" : lieAt(P.h.g, r.land), r.land);
          if (k === 1 && r.holed) impact("cup", "green", P.h.cup);
          ctx.beginPath();ctx.moveTo(X(r.land),Y(r.land))
          if(rl&&rl.length>1){const n=Math.floor(ease*(rl.length-1));for(let i=1;i<=n;i++)ctx.lineTo(X(rl[i]),Y(rl[i]))}
          ctx.lineTo(X(bp),Y(bp))
          ctx.strokeStyle=P.tracer?edge:'rgba(4,29,23,.42)';ctx.lineWidth=4.2;ctx.stroke();ctx.strokeStyle=coreColor;ctx.globalAlpha=.8;ctx.lineWidth=2.1;ctx.stroke();ctx.globalAlpha=1
        }
        if(r.carry>=30){ // height and distance, counting up beside the shot
          if(!labelY.current)labelY.current=(document.querySelector('.hud')?.getBoundingClientRect().bottom??96)-cv.getBoundingClientRect().top+24
          const ft=Math.round(3*r.apex*(u<.5?4*u*(1-u):1)),yds=Math.round(dist(ball.pos,bp));ctx.font="800 17px Inter, system-ui, sans-serif";ctx.textBaseline='middle';ctx.textAlign='right'
          ;[`${yds} yds`,`${ft} ft high`].forEach((s,i)=>{const w=ctx.measureText(s).width+20,y=labelY.current+i*34,right=W>H?382:W-12;ctx.fillStyle='rgba(6,17,11,.82)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(right-w,y-14,w,28,7);else ctx.rect(right-w,y-14,w,28);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(s,right-10,y+.5)})
        }
        ctx.restore()
        animating=still?t<1.15:t<F.d1+F.d2+.24
      }
      if (!animating && doneRef.current !== r) { doneRef.current = r; setTimeout(() => propsRef.current.onFlightDone(), 0); }
    }
    fx.rings = fx.rings.filter(f => now - f.at < IMPACT_MS);
    for (const f of fx.rings) drawImpact(ctx, f, X(f.pos), Y(f.pos), now - f.at, reduceImpact);
    const ba = burstAt.current; ctx.save(); if (ba && shot) ctx.translate(X(ba.pos) - ba.x, Y(ba.pos) - ba.y); const burstLive = !reduceImpact && drawBursts(ctx, burstPool.current, now); ctx.restore(); // dirt stays where it was kicked up
    const rest = green && (ball.holed && !F && restRef.current?.h === P.h || fallIn && drop === 1) ? restRef.current : null;
    if (fallIn && fallen >= 0 && drop < 1 || rest) { // in the hole: below the grass, in the shade, and still there when it settles
      const d = fallIn ?? rest!, q = dropAt(d, rest ? 9 : fallen), c = Math.cos(d.dir), sn = Math.sin(d.dir), x = cx + (q.along * c - q.off * sn) * CUP, y = cy + (q.along * sn + q.off * c) * CUP + q.deep * CUP * .15, R = CUP * BALL * (1 - .22 * q.deep), tint = (P.ballColor || "#ffffff").split("/")[0], col = P.night && tint === "#ffffff" ? "#c8ff7a" : tint;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, CUP + R * Math.max(0, 1 - q.deep * 5), 0, Math.PI * 2); ctx.clip();
      if (q.deep > .08) { ctx.fillStyle = `rgba(0,0,0,${.45 * q.deep})`; ctx.beginPath(); ctx.ellipse(x + CUP * .06, y + CUP * .09, R * 1.12, R * .95, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
      const lit = ctx.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R); lit.addColorStop(0, "rgba(255,255,255,.35)"); lit.addColorStop(.6, "rgba(0,0,0,0)"); lit.addColorStop(1, "rgba(0,0,0,.3)"); ctx.fillStyle = lit; ctx.fill();
      if (!P.night) { ctx.fillStyle = `rgba(8,18,12,${.34 * q.deep})`; ctx.beginPath(); ctx.arc(x, y, R + .5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); if (q.deep > .15) drawLip(ctx, cx, cy, CUP);
    }
    else if ((!ball.holed || F) && drop < 1) {
      const fall = drop > 0; ctx.save(); if (fall) { ctx.beginPath(); ctx.arc(cx, cy, CUP, 0, Math.PI * 2); ctx.clip(); }
      if (green && !fall) { ctx.fillStyle = "rgba(8,34,12,.42)"; ctx.beginPath(); ctx.ellipse(X(bp) + 2.6, Y(bp) + 3, 4.8, 3.9, 0.6, 0, Math.PI * 2); ctx.fill(); }
      if (lift > 0) { ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.arc(X(bp), Y(bp), 3.5, 0, Math.PI * 2); ctx.fill(); }
      const [tint = "#ffffff", pattern, second] = (P.ballColor || "#ffffff").split("/"), R = (F && !F.r.putt ? 6.5 : green ? CUP / 2.53 /* a real hole is about two and a half balls wide */ : 4.5) * (fall ? 1 - 0.3 * drop : 1), bx = X(bp), by = Y(bp) - lift + (fall ? 3 * drop : 0);
      if (P.night) { ctx.shadowColor = tint !== "#ffffff" ? tint : "#b6ff6a"; ctx.shadowBlur = 14; }
      ctx.fillStyle = P.night && tint === "#ffffff" ? "#c8ff7a" : tint; ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      if (pattern) { // two-color balls tumble in the air
        ctx.save(); ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.clip(); ctx.translate(bx, by); if (F) ctx.rotate(now / 90); ctx.fillStyle = second; ctx.strokeStyle = second;
        if (pattern === "split") ctx.fillRect(-R, 0, 2 * R, R); else if (pattern === "stripe") ctx.fillRect(-R, -R * .3, 2 * R, R * .6);
        else if (pattern === "dots") { for (const [x, y] of [[0, 0], [-.7, -.55], [.7, -.55], [-.7, .6], [.7, .6]]) { ctx.beginPath(); ctx.arc(x * R, y * R, R * .27, 0, 7); ctx.fill(); } }
        else { ctx.beginPath(); ctx.arc(0, 0, R * .5, 0, 7); ctx.lineWidth = R * .3; ctx.stroke(); } ctx.restore();
      }
      else if (roll) { // a stripe that rolls over the top, so you can see it turning
        const o = Math.sin(roll.turns) * R, c = Math.cos(roll.turns); if (c > 0.12) { const w = Math.sqrt(Math.max(0, R * R - o * o)); ctx.save(); ctx.translate(bx, by); ctx.rotate(roll.dir); ctx.strokeStyle = tint === "#ffffff" ? "#d8322a" : "rgba(0,0,0,.55)"; ctx.lineWidth = Math.max(0.8, 1.9 * c); ctx.beginPath(); ctx.moveTo(o, -w); ctx.lineTo(o, w); ctx.stroke(); ctx.restore(); }
      }
      if (fall) { ctx.fillStyle = `rgba(0,0,0,${0.75 * drop})`; ctx.beginPath(); ctx.arc(bx, by, R + 1, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (animating || fx.rings.length || burstLive || puttSmoothing || cam.current) request();
    else if (flowLive) { if (!flowTimer.current) flowTimer.current = window.setTimeout(() => { flowTimer.current = 0; request(); }, 33); } // ~30 fps, only while putting
  };
  const waiting = useRef(true); // the first picture waits for the menu to show and the grass photo to load, so it is painted once and not twice
  const request = () => { if (!rafRef.current && !waiting.current) rafRef.current = requestAnimationFrame(draw); };
  useEffect(() => {
    const go = () => { if (waiting.current) { waiting.current = false; request(); } }, t = window.setTimeout(go, 400), r = requestAnimationFrame(() => window.setTimeout(() => { if (groundImage(go, propsRef.current.h.g.w.land?.img)) go(); }));
    return () => { clearTimeout(t); cancelAnimationFrame(r); };
  }, []);

  // size to the container (the play screen owns the full viewport)
  useEffect(() => {
    const el = wrapRef.current; const cv = cvRef.current; if (!el || !cv) return;
    const upd = () => {
      const r = el.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { w: Math.max(200, Math.round(r.width)), h: Math.max(300, Math.round(r.height)), dpr, safeB: parseFloat(getComputedStyle(el).scrollPaddingBottom) || 0, safeT: parseFloat(getComputedStyle(el).scrollPaddingTop) || 0 };
      cv.width = sizeRef.current.w * dpr; cv.height = sizeRef.current.h * dpr; cv.style.width = sizeRef.current.w + "px"; cv.style.height = sizeRef.current.h + "px";
      baseRef.current.key = ""; cam.current = null; request();
    };
    upd(); const ro = new ResizeObserver(upd); ro.observe(el); window.addEventListener("resize", upd); return () => { ro.disconnect(); window.removeEventListener("resize", upd); };
  }, []);
  useEffect(() => { impacts.current.rings = []; for (const b of burstPool.current) b.active = false; }, [p.h.holeIdx, p.night]);
  useEffect(() => { labelY.current = 0; }, [p.flight]);
  useEffect(() => { const again = () => request(); window.addEventListener("newport-redraw", again); return () => window.removeEventListener("newport-redraw", again); }, []);
  // redraw whenever game state changes
  useEffect(() => {
    if (!dragRef.current) { aimRef.current = null; paceRef.current = null; }
    request();
  }, [p.h, p.ball, p.s, p.wind, p.diff, p.shape, p.boost, p.flight, p.clubs, p.showRead, p.puttReadMode, p.zoom, p.meter, p.still, p.others?.map((o) => o.name + o.pos.join()).join("|")]);
  useEffect(() => () => { if (flowTimer.current) clearTimeout(flowTimer.current); if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const toWorld = (sx: number, sy: number): Pt => { const v = viewOf(); const { w, h } = sizeRef.current; return turn([v.cx + (sx - w / 2) / v.s, v.cy - (sy - h / 2) / v.s], turnOf(), -1); };
  const local = (e: React.PointerEvent): [number, number] => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const blocked = () => !!propsRef.current.still || !!propsRef.current.flight || propsRef.current.ball.holed;

  const validDrag = (d: NonNullable<typeof dragRef.current>) => {
    const P = propsRef.current;
    return !blocked() && d.h === P.h && d.ball === P.ball && d.s === P.s &&
      d.size === sizeRef.current && d.zoom === P.zoom && !!d.putt === (P.clubs[P.s.clubIdx]?.id === "P");
  };
  const onDown = (e: React.PointerEvent) => {
    if (blocked() || dragRef.current || e.button !== 0) return; // one pointer at a time
    const [x, y] = local(e), P = propsRef.current;
    let putt: PuttDrag | null = null;
    if (P.clubs[P.s.clubIdx]?.id === "P") {
      const t = turn(puttTarget(P.ball, P.s, P.h.cup), turnOf()), v = viewOf(), { w, h } = sizeRef.current;
      const tx = w / 2 + (t[0] - v.cx) * v.s, ty = h / 2 - (t[1] - v.cy) * v.s;
      putt = { x: tx, y: ty, grabbed: Math.hypot(x - tx, y - ty) <= PUTT_GRAB_RADIUS };
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id: e.pointerId, x0: x, y0: y, moved: false, h: P.h, ball: P.ball, s: P.s, zoom: P.zoom, size: sizeRef.current, putt };
    puttSmoothRef.current = putt ? { sx: putt.x, sy: putt.y, tx: putt.x, ty: putt.y, t: performance.now() } : null;
    if (putt?.grabbed) request();
  };
  const dragPoint = (d: NonNullable<typeof dragRef.current>, x: number, y: number): { aim: Pt; ft?: number } => {
    if (!d.putt) return { aim: toWorld(x, d.moved ? y - THUMB_OFFSET : y) };
    const point = d.moved ? toWorld(d.putt.x + x - d.x0, d.putt.y + y - d.y0) : toWorld(x, y);
    const yd = dist(d.ball.pos, point);
    // Putter and slider share bounds. At the ball itself retain the last direction, not a zero vector.
    return { aim: yd < 0.05 ? aimRef.current ?? d.s.aim : point, ft: Math.max(1, Math.min(120, yd * 3)) };
  };
  const clearDrag = () => {
    dragRef.current = null; aimRef.current = null; paceRef.current = null; puttSmoothRef.current = null;
    propsRef.current.onPuttPreview?.(null); request();
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d || d.id !== e.pointerId) return;
    if (!validDrag(d)) { clearDrag(); return; }
    const [x, y] = local(e);
    if (!d.moved && Math.hypot(x - d.x0, y - d.y0) < (d.putt?.grabbed ? 1 : 8)) return;
    d.moved = true;
    if (d.putt && puttSmoothRef.current) {
      puttSmoothRef.current.tx = d.putt.x + x - d.x0;
      puttSmoothRef.current.ty = d.putt.y + y - d.y0;
      request();
      return;
    }
    const { aim, ft } = dragPoint(d, x, y);
    aimRef.current = aim; paceRef.current = ft ?? null;
    if (ft !== undefined) propsRef.current.onPuttPreview?.(Math.round(ft));
    request();
  };
  const onUp = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d || d.id !== e.pointerId) return;
    if (!validDrag(d) || (d.putt?.grabbed && !d.moved)) { clearDrag(); return; }
    const [x, y] = local(e); const { aim, ft } = dragPoint(d, x, y);
    dragRef.current = null; puttSmoothRef.current = null; aimRef.current = aim; paceRef.current = ft ?? null;
    propsRef.current.onPuttPreview?.(null);
    propsRef.current.onAim(aim, ft); request();
  };
  const onCancel = (e: React.PointerEvent) => { if (dragRef.current?.id === e.pointerId) clearDrag(); };

  return (
    <div ref={wrapRef} className="map" onPointerDown={pDown} onPointerMove={pMove} onPointerUp={pUp} onPointerCancel={pCancel} onLostPointerCapture={pCancel}>
      <canvas ref={cvRef} aria-label="Hole map. Tap or drag to aim." />
      <Ambient stage={stageRef} live={cloth} on={p.scenery !== false} rain={!!p.rain} />
    </div>
  );
}
