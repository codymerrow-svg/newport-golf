import { drawRead } from './greenRead';
// The hole map: drawn course from OSM geometry (no satellite tiles), aim, dispersion, putt read, ball flight.
// Draws on demand only (no idle loop). Aim drags live in refs and redraw once per frame; the parent
// hears about the aim once, on release.
import { useEffect, useRef } from "react";
import {
  Club, BallState, Pt, Wind, ShotResult, View, Geo,
  computeView, decodeTrees, dispersionInfo, rollPutt, dist, PUTT_CAP,
} from "./engine/engine";
import { HoleCtx, Setup, lieForShot, puttTarget, Diff } from "./game";

export interface Flight { r: ShotResult; t0: number; d1: number; d2: number; }
interface Props {
  h: HoleCtx; ball: BallState; clubs: Club[]; s: Setup; wind: Wind; diff: Diff; shape: string; boost: boolean;
  flight: Flight | null; onFlightDone: () => void; onAim: (p: Pt) => void; showRead: boolean;
}
const THUMB_OFFSET = 64; // px the aim sits above the finger while dragging, so the thumb doesn't hide it

const treeCache = new Map<number, HTMLCanvasElement>();
function treesCanvas(g: Geo, holeIdx: number): HTMLCanvasElement {
  let c = treeCache.get(holeIdx); if (c) return c;
  if (!g.trees) g.trees = decodeTrees(g.hole);
  c = document.createElement("canvas"); c.width = g.hole.tw; c.height = g.hole.th; const x = c.getContext("2d");
  if (x) { const id = x.createImageData(c.width, c.height); for (let i = 0; i < g.trees.length; i++) if (g.trees[i]) { id.data[i * 4] = 38; id.data[i * 4 + 1] = 74; id.data[i * 4 + 2] = 34; id.data[i * 4 + 3] = 235; } x.putImageData(id, 0, 0); }
  treeCache.set(holeIdx, c); return c;
}

function drawCourse(ctx: CanvasRenderingContext2D, g: Geo, holeIdx: number, X: (p: Pt) => number, Y: (p: Pt) => number, vs: number, W: number, H: number) {
  ctx.fillStyle = "#4a7a36"; ctx.fillRect(0, 0, W, H);
  const fr = g.hole.fr;
  ctx.imageSmoothingEnabled = true; ctx.drawImage(treesCanvas(g, holeIdx), X([fr[0], 0]), Y([0, fr[1]]), g.hole.tw * 2 * vs, g.hole.th * 2 * vs);
  const fill = (k: string, col: string, edge: string | null) => {
    for (const q of g.polys) { if (q.k !== k) continue; ctx.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } ctx.fillStyle = col; ctx.fill("evenodd"); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke(); } }
  };
  fill("d", "#6aa64a", null); fill("f", "#79b852", "rgba(255,255,255,0.12)"); fill("t", "#86c45c", "rgba(255,255,255,0.25)");
  ctx.lineCap = "round"; for (const r of g.rivers) { ctx.beginPath(); r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.strokeStyle = "#3f86c9"; ctx.lineWidth = Math.max(2, 8 * vs); ctx.stroke(); }
  fill("w", "#3f86c9", "rgba(255,255,255,0.3)"); fill("g", "#9bd874", "rgba(255,255,255,0.35)"); fill("b", "#eadfb4", "rgba(120,100,60,0.35)");
}

export default function MapCanvas(p: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const baseRef = useRef<{ key: string; cv: HTMLCanvasElement | null }>({ key: "", cv: null });
  const sizeRef = useRef({ w: 390, h: 700, dpr: 2 });
  const aimRef = useRef<Pt | null>(null); // live aim while dragging
  const dragRef = useRef<{ id: number; x0: number; y0: number; moved: boolean } | null>(null);
  const rafRef = useRef(0);
  const doneRef = useRef<ShotResult | null>(null);
  const propsRef = useRef(p); propsRef.current = p;

  const viewOf = (): View => {
    const { h, ball } = propsRef.current; const { w, h: H } = sizeRef.current;
    const mode = dist(ball.pos, h.cup) < 32 ? "green" : "hole";
    const v = computeView(h.g, mode, ball.pos, h.tee, h.cup, w, H);
    return mode === "hole" ? { ...v, cy: v.cy - 40 / v.s } : v; // lift the hole clear of the thumb dock
  };

  const draw = () => {
    rafRef.current = 0;
    const cv = cvRef.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    const P = propsRef.current; const { w: W, h: H, dpr } = sizeRef.current; const v = viewOf();
    const X = (q: Pt) => W / 2 + (q[0] - v.cx) * v.s; const Y = (q: Pt) => H / 2 - (q[1] - v.cy) * v.s;
    const readOn = P.showRead && P.clubs[P.s.clubIdx].id === "P" && dist(P.ball.pos,P.h.cup)<32;
    // static course layer, cached per hole + view
    const key = `${readOn}|${dpr}|${P.h.holeIdx}|${W}x${H}|${v.cx.toFixed(1)},${v.cy.toFixed(1)},${v.s.toFixed(3)}`;
    if (baseRef.current.key !== key) {
      const b = baseRef.current.cv || document.createElement("canvas"); b.width = W * dpr; b.height = H * dpr;
      const bx = b.getContext("2d"); if (bx) { bx.setTransform(dpr, 0, 0, dpr, 0, 0); drawCourse(bx, P.h.g, P.h.holeIdx, X, Y, v.s, W, H); if(readOn) drawRead(bx,P.h.g,X,Y); }
      baseRef.current = { key, cv: b };
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(baseRef.current.cv as HTMLCanvasElement, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const club = P.clubs[P.s.clubIdx]; const putt = club.id === "P"; const ball = P.ball;
    // past shots this hole
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.5; ctx.setLineDash([]);
    for (const t of ball.trails) { ctx.beginPath(); ctx.moveTo(X(t[0]), Y(t[0])); ctx.lineTo(X(t[1]), Y(t[1])); ctx.lineTo(X(t[2]), Y(t[2])); ctx.stroke(); }
    // pin
    const cx = X(P.h.cup), cy = Y(P.h.cup);
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 26); ctx.stroke();
    ctx.fillStyle = "#ff5a4e"; ctx.beginPath(); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 14, cy - 21); ctx.lineTo(cx, cy - 16); ctx.closePath(); ctx.fill();

    const F = P.flight;
    if (!F && !ball.holed) {
      const aim = aimRef.current || P.s.aim; const sAim = { ...P.s, aim };
      const target = putt ? puttTarget(ball, sAim, P.h.cup) : aim;
      if (putt) {
        if (P.showRead) {
          const pr = rollPutt(P.h.g, ball.pos, target, P.h.cup, 1, 0, PUTT_CAP[P.diff]);
          ctx.strokeStyle = pr.holed ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.6)"; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
          ctx.beginPath(); pr.path.forEach((q, i) => (i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.stroke(); ctx.setLineDash([]);
        }
      } else {
        const di = dispersionInfo(P.h.g, ball.pos, aim, lieForShot(ball), club, P.s.power, P.wind, P.shape, P.diff, P.boost);
        const col = di.hazardPct >= 34 ? "255,122,110" : di.hazardPct >= 9 ? "255,196,80" : "120,230,140";
        ctx.save(); ctx.translate(X(di.center), Y(di.center)); ctx.rotate(-di.angle);
        ctx.beginPath(); ctx.ellipse(0, 0, di.rx * v.s, di.ry * v.s, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col},0.16)`; ctx.fill(); ctx.strokeStyle = `rgba(${col},0.9)`; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      }
      // aim line + reticle
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(ball.pos), Y(ball.pos)); ctx.lineTo(X(target), Y(target)); ctx.stroke();
      ctx.beginPath(); ctx.arc(X(target), Y(target), 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(target) - 14, Y(target)); ctx.lineTo(X(target) + 14, Y(target)); ctx.moveTo(X(target), Y(target) - 14); ctx.lineTo(X(target), Y(target) + 14); ctx.stroke();
    }

    // ball (in flight or at rest)
    let bp: Pt = ball.pos; let lift = 0; let animating = false;
    if (F) {
      const t = (performance.now() - F.t0) / 1000; const r = F.r;
      if (r.putt && r.path) {
        const k = Math.min(1, t / F.d2); const e = 1 - Math.pow(1 - k, 2); const idx = Math.min(r.path.length - 1, Math.floor(e * (r.path.length - 1))); bp = r.path[idx];
        animating = k < 1;
      } else if (t < F.d1) {
        const k = t / F.d1; bp = [r.from[0] + (r.land[0] - r.from[0]) * k, r.from[1] + (r.land[1] - r.from[1]) * k]; lift = Math.sin(Math.PI * k) * Math.min(60, r.apex * 1.6) * Math.min(1.4, v.s * 0.9 + 0.4); animating = true;
        ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(r.from), Y(r.from)); ctx.lineTo(X(bp), Y(bp) - lift); ctx.stroke();
      } else {
        const k = Math.min(1, (t - F.d1) / F.d2); const e = 1 - Math.pow(1 - k, 2); bp = [r.land[0] + (r.end[0] - r.land[0]) * e, r.land[1] + (r.end[1] - r.land[1]) * e]; animating = k < 1;
      }
      if (!animating && doneRef.current !== r) { doneRef.current = r; setTimeout(() => propsRef.current.onFlightDone(), 0); }
    }
    if (!ball.holed || F) {
      if (lift > 0) { ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.arc(X(bp), Y(bp), 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X(bp), Y(bp) - lift, 4.5 + lift / 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (animating) request();
  };
  const request = () => { if (!rafRef.current) rafRef.current = requestAnimationFrame(draw); };

  // size to the container (the play screen owns the full viewport)
  useEffect(() => {
    const el = wrapRef.current; const cv = cvRef.current; if (!el || !cv) return;
    const upd = () => {
      const r = el.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { w: Math.max(200, Math.round(r.width)), h: Math.max(300, Math.round(r.height)), dpr };
      cv.width = sizeRef.current.w * dpr; cv.height = sizeRef.current.h * dpr; cv.style.width = sizeRef.current.w + "px"; cv.style.height = sizeRef.current.h + "px";
      baseRef.current.key = ""; request();
    };
    upd(); const ro = new ResizeObserver(upd); ro.observe(el); return () => ro.disconnect();
  }, []);
  // redraw whenever game state changes
  useEffect(() => { aimRef.current = null; request(); }, [p.h, p.ball, p.s, p.wind, p.diff, p.shape, p.boost, p.flight, p.clubs, p.showRead]);

  const toWorld = (sx: number, sy: number): Pt => { const v = viewOf(); const { w, h } = sizeRef.current; return [v.cx + (sx - w / 2) / v.s, v.cy - (sy - h / 2) / v.s]; };
  const local = (e: React.PointerEvent): [number, number] => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const blocked = () => !!propsRef.current.flight || propsRef.current.ball.holed;

  const onDown = (e: React.PointerEvent) => {
    if (blocked() || dragRef.current) return; // one finger at a time
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const [x, y] = local(e); dragRef.current = { id: e.pointerId, x0: x, y0: y, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d || d.id !== e.pointerId) return;
    const [x, y] = local(e); if (!d.moved && Math.hypot(x - d.x0, y - d.y0) < 8) return;
    d.moved = true; aimRef.current = toWorld(x, y - THUMB_OFFSET); request();
  };
  const onUp = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d || d.id !== e.pointerId) return; dragRef.current = null;
    const [x, y] = local(e); const aim = d.moved ? toWorld(x, y - THUMB_OFFSET) : toWorld(x, y); // tap = exact spot
    aimRef.current = aim; request(); propsRef.current.onAim(aim);
  };
  const onCancel = (e: React.PointerEvent) => { if (dragRef.current?.id === e.pointerId) { dragRef.current = null; aimRef.current = null; request(); } };

  return (
    <div ref={wrapRef} className="map" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel} onLostPointerCapture={onCancel}>
      <canvas ref={cvRef} aria-label="Hole map. Tap or drag to aim." />
    </div>
  );
}
