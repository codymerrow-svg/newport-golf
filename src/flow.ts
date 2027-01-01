// The Flow read: streaks that run downhill over the green. Steeper ground makes them longer, faster and redder.
import { greenGrad, inPoly, type Geo, type Pt } from "./engine/engine";
type F = (p: Pt) => number;
type Streak = { pts: Pt[]; h: number; k: number; col: string }; // k: 0 almost flat, 1 very steep
type Field = { gap: number; at: string; streaks: Streak[]; flat: Pt[] };
const N = 12, FLAT = .004;
const STOPS: [number, number[]][] = [[0, [255, 255, 255]], [.01, [205, 240, 255]], [.02, [255, 226, 92]], [.032, [255, 146, 48]], [.048, [240, 52, 52]]];
/** Streak color for a slope (0.02 is 2 feet of fall in 100). */
export function flowColor(m: number): number[] {
  for (let i = 1; i < STOPS.length; i++) if (m < STOPS[i][0]) { const [a, A] = STOPS[i - 1], [b, B] = STOPS[i], t = (m - a) / (b - a); return A.map((v, j) => Math.round(v + (B[j] - v) * t)); }
  return STOPS[STOPS.length - 1][1];
}
const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const cache = new WeakMap<Geo, Field>();
/** Where the streaks run. Worked out once per green and zoom level, then only moved. */
export function flowField(g: Geo, gap: number, box?: [number, number, number, number]): Field {
  const at = box?.join() ?? "", had = cache.get(g); if (had && Math.abs(had.gap - gap) < .01 && had.at === at) return had;
  const unit = g.hole.src === undefined || g.hole.ice ? 1 : 1 / 3, bb = box ? [Math.max(box[0], g.green.bb[0]), Math.max(box[1], g.green.bb[1]), Math.min(box[2], g.green.bb[2]), Math.min(box[3], g.green.bb[3])] : g.green.bb, streaks: Streak[] = [], flat: Pt[] = []; // night holes measure slope in feet per yard
  for (let i = Math.floor(bb[0] / gap); i <= bb[2] / gap; i++) for (let j = Math.floor(bb[1] / gap); j <= bb[3] / gap; j++) {
    const h = hash(i, j), p0: Pt = [(i + (j & 1 ? .5 : 0) + (h - .5) * .35) * gap, (j + (hash(j, i) - .5) * .35) * gap]; if (!inPoly(p0, g.green)) continue;
    const [a0, b0] = greenGrad(g, p0), m = Math.hypot(a0, b0) * unit; if (m < FLAT) { flat.push(p0); continue; }
    const k = Math.min(1, m / .045), run = gap * (1.1 + k * 1.5), pts: Pt[] = [p0]; let p = p0;
    for (let q = 0; q < N; q++) { const [a, b] = greenGrad(g, p), l = Math.hypot(a, b) || 1; p = [p[0] - a / l * run / N, p[1] - b / l * run / N]; pts.push(p); }
    streaks.push({ pts, h, k, col: flowColor(Math.round(m * 250) / 250).join(",") });
  }
  const f = { gap, at, streaks, flat }; cache.set(g, f); return f;
}
/** Draws one frame. `now` in ms; null holds the streaks still (reduced motion). */
export function drawFlow(c: CanvasRenderingContext2D, g: Geo, X: F, Y: F, vs: number, W: number, H: number, now: number | null, clear: Pt[], ice = false, mid?: Pt) {
  const R0 = Math.ceil(Math.hypot(W, H) / 2 / vs + 2), close = vs > 75 && mid, mx = Math.round(mid?.[0] ?? 0), my = Math.round(mid?.[1] ?? 0); // a close-up only works out the ground in view
  const f = close ? flowField(g, Math.round(5600 / vs) / 100, [mx - R0, my - R0, mx + R0, my + R0]) : flowField(g, Math.max(.9, Math.round(330 / vs) / 10)), edge = ice ? "16,42,84" : "18,56,20", keep = clear.map((p) => [X(p), Y(p)]);
  c.save(); c.beginPath(); for (const r of g.green.rings) r.forEach((p, i) => (i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p)))); c.clip("evenodd");
  for (const p of f.flat) { const x = X(p), y = Y(p); c.fillStyle = `rgba(${edge},.35)`; c.beginPath(); c.arc(x, y, 3, 0, 6.283); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(x, y, 1.9, 0, 6.283); c.fill(); }
  const inks = new Map<string, Path2D>(), ink = (k: string) => { let q = inks.get(k); if (!q) inks.set(k, q = new Path2D()); return q; }, step = (v: number) => (Math.round(v * 8) / 8).toFixed(3); // same-looking pieces are painted together, which keeps old phones quick
  for (const s of f.streaks) {
    const col = ice && s.k < .4 ? "34,96,176" : s.col; // pale streaks would vanish on ice
    const x0 = X(s.pts[0]), y0 = Y(s.pts[0]); if (x0 < -70 || y0 < -70 || x0 > W + 70 || y0 > H + 70) continue;
    const ph = now === null ? .72 : (now / (2700 - s.k * 1500) + s.h) % 1, fade = Math.min(1, ph * 5, (1 - ph) * 5), len = N * (.4 + s.k * .16);
    const line: [number, number][] = []; for (let q = 0; q <= 6; q++) { const z = Math.max(0, Math.min(N - .001, ph * N - len * (1 - q / 6))), i = Math.floor(z), t = z - i, A = s.pts[i], B = s.pts[i + 1], p: Pt = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; line.push([X(p), Y(p)]); }
    const [hx, hy] = line[6]; let near = 1; for (const [x, y] of keep) near = Math.min(near, Math.max(0, (Math.hypot(hx - x, hy - y) - 9) / 9)); if (near * fade < .03) continue; // nothing crowds the ball or the cup
    const an = Math.atan2(hy - line[4][1], hx - line[4][0]), R = 2.1 + s.k * .9;
    const comet = (from: number, grow: number, style: string) => { const c = ink(style); for (let q = from; q <= 6; q++) { const w = (R * (q / 6) ** .8 + grow), a = line[Math.max(0, q - 1)], b = line[Math.min(6, q + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const x = line[q][0] - (b[1] - a[1]) / l * w, y = line[q][1] + (b[0] - a[0]) / l * w; q === from ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.arc(hx, hy, R + grow, an + Math.PI / 2, an - Math.PI / 2, true);
      for (let q = 6; q >= from; q--) { const w = (R * (q / 6) ** .8 + grow), a = line[Math.max(0, q - 1)], b = line[Math.min(6, q + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; c.lineTo(line[q][0] + (b[1] - a[1]) / l * w, line[q][1] - (b[0] - a[0]) / l * w); } c.closePath(); };
    const al = fade * near; if (al < .07) continue; comet(2, 1.1, `0rgba(${edge},${step(.42 * al)})`); comet(0, 0, `1rgba(${col},${step(.5 * al)})`); comet(3, 0, `2rgba(${col},${step(.95 * al)})`);
  }
  for (const k of [...inks.keys()].sort()) { c.fillStyle = k.slice(1); c.fill(inks.get(k)!); }
  c.restore();
}
