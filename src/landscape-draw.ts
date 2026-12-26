// Draws the course map from measured data: photo-based ground colour, paths, streams and every real tree with its shadow.
import { land, landTrees, toFrame, STREAM_HALF, type Geo, type Pt } from "./engine/engine";

type Fn = (p: Pt) => number;
const grounds = new Map<string, HTMLImageElement>();
/** The ground texture, or null until it has loaded; `ready` runs once when it arrives. */
export function groundImage(ready: () => void, src = "ground.webp"): HTMLImageElement | null {
  const im = grounds.get(src); if (im) return im.complete && im.naturalWidth ? im : null;
  if (typeof Image !== "undefined") { const n = new Image(); grounds.set(src, n); n.onload = ready; n.onerror = () => grounds.delete(src); n.src = src; }
  return null;
}

// Crown sprites: a few pines (dark, star-edged) and hardwoods (rounder, lighter), lit from the upper left.
const SP = 72; let sprites: { pine: HTMLCanvasElement[]; leaf: HTMLCanvasElement[]; bloom: HTMLCanvasElement[] } | null = null;
function crown(seed: number, pine: boolean, tint?: number[]): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = c.height = SP; const x = c.getContext("2d")!; let s = seed * 7919 + 17; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const R = SP / 2 - 2; x.translate(SP / 2, SP / 2);
  const tone = tint ?? (pine ? [[34, 66, 38], [30, 60, 36], [40, 74, 40], [36, 68, 44]][seed % 4] : [[64, 104, 44], [74, 112, 46], [56, 96, 44], [82, 116, 50]][seed % 4]);
  const col = (k: number, a = 1) => `rgba(${tone.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(",")},${a})`;
  const n = pine ? 13 : 11, edge: [number, number][] = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + rnd() * 0.12, r = R * (pine ? (i % 2 ? 0.76 : 0.98) : (i % 2 ? 0.88 : 0.99)) * (0.94 + rnd() * 0.06); edge.push([Math.cos(a) * r, Math.sin(a) * r]); }
  x.beginPath(); edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length]; if (!i) x.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); const m = edge[(i + 2) % edge.length]; if (pine) x.lineTo(q[0], q[1]); else x.quadraticCurveTo(q[0], q[1], (q[0] + m[0]) / 2, (q[1] + m[1]) / 2); }); x.closePath();
  x.fillStyle = col(0.72); x.fill(); x.save(); x.clip();
  const g = x.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.1); g.addColorStop(0, col(1.42)); g.addColorStop(0.55, col(1)); g.addColorStop(1, col(0.62)); x.fillStyle = g; x.fillRect(-R, -R, R * 2, R * 2);
  if (pine) { x.lineWidth = 1.6; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.1; x.strokeStyle = Math.cos(a + 2.4) > 0 ? col(1.55, 0.55) : col(0.45, 0.5); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * R, Math.sin(a) * R); x.stroke(); } x.fillStyle = col(1.7, 0.8); x.beginPath(); x.arc(-1.5, -1.5, 3, 0, 7); x.fill(); }
  else for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * R * 0.86, px = Math.cos(a) * r, py = Math.sin(a) * r, lit = (px + py) < 0; x.fillStyle = lit ? col(1.5, 0.35) : col(0.5, 0.3); x.beginPath(); x.arc(px, py, 3 + rnd() * 5, 0, 7); x.fill(); }
  x.restore(); return c;
}
function getSprites() { return sprites ??= { pine: [1, 2, 3, 4].map((i) => crown(i, true)), leaf: [5, 6, 7, 8].map((i) => crown(i, false)), bloom: [[196, 62, 122], [214, 96, 150], [222, 214, 220], [178, 48, 96]].map((c, i) => crown(9 + i, false, c)) }; }

const trace = (ctx: CanvasRenderingContext2D, pts: Pt[], X: Fn, Y: Fn) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); };

/** True when it drew the map; false for a course with no measured data. */
export function drawLandscape(ctx: CanvasRenderingContext2D, g: Geo, X: Fn, Y: Fn, vs: number, W: number, H: number, ready: () => void): boolean {
  const L = land(g.w), T = landTrees(g.w); if (!L || !T) return false;
  // one straight-line transform takes course yards to screen pixels
  const at = (w: Pt): [number, number] => { const p = toFrame(g, w); return [X(p), Y(p)]; };
  const o = at([0, 0]), ex = at([1, 0]), ey = at([0, 1]), a = ex[0] - o[0], b = ex[1] - o[1], c = ey[0] - o[0], d = ey[1] - o[1];
  const WX: Fn = (w) => o[0] + w[0] * a + w[1] * c, WY: Fn = (w) => o[1] + w[0] * b + w[1] * d;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.fillStyle = "#4c7738"; ctx.fillRect(0, 0, W, H);
  const im = groundImage(ready, L.img);
  if (im) { const k = (L.w ?? 1740) / im.naturalWidth, p = at([L.x0, L.h ? L.y0 + L.h : 790]); ctx.save(); ctx.transform(a * k, b * k, -c * k, -d * k, p[0], p[1]); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, 0, 0); ctx.restore(); }
  // roads, parking, buildings
  for (const [w, p] of L.roads) { trace(ctx, p, WX, WY); ctx.strokeStyle = "#8f9089"; ctx.lineWidth = Math.max(1.5, w * vs); ctx.stroke(); }
  for (const p of L.park) { trace(ctx, p, WX, WY); ctx.closePath(); ctx.fillStyle = "#94958d"; ctx.fill(); }
  const poly = (k: string, fill: string | null, edge: string | null, lw = 1) => { for (const q of g.polys) { if (q.k !== k) continue; ctx.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } if (fill) { ctx.fillStyle = fill; ctx.fill("evenodd"); } } };
  const stripes = (k: string, alpha: number, w: number) => { ctx.save(); ctx.beginPath(); for (const q of g.polys) if (q.k === k) for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } ctx.clip("evenodd"); ctx.fillStyle = `rgba(255,255,255,${alpha})`; const s = w * vs, x0 = X([0, 0]) % (2 * s); for (let x = x0 - 2 * s; x < W + s; x += 2 * s) ctx.fillRect(x, 0, s, H); ctx.restore(); };
  poly("d", "#6b9f4b", null); poly("f", "#76ad50", "rgba(108,156,74,.75)", Math.max(2, 5 * vs)); stripes("f", 0.055, 6);
  poly("t", "#83bd5b", "rgba(255,255,255,.22)");
  // cart paths
  for (const p of L.cart) { trace(ctx, p, WX, WY); ctx.strokeStyle = "rgba(96,88,66,.55)"; ctx.lineWidth = Math.max(1.6, 3.4 * vs); ctx.stroke(); ctx.strokeStyle = "#c9bd9c"; ctx.lineWidth = Math.max(1, 2.5 * vs); ctx.stroke(); }
  // small streams: worn banks, then water
  for (const s of g.streams) { trace(ctx, s.p, X, Y); ctx.strokeStyle = "rgba(92,84,52,.75)"; ctx.lineWidth = Math.max(3.5, 5.4 * vs); ctx.stroke(); ctx.strokeStyle = "#3f7fb4"; ctx.lineWidth = Math.max(1.8, 2 * STREAM_HALF * vs); ctx.stroke(); }
  for (const r of g.rivers) { trace(ctx, r, X, Y); ctx.strokeStyle = "rgba(84,78,50,.7)"; ctx.lineWidth = Math.max(4, 13 * vs); ctx.stroke(); ctx.strokeStyle = "#3b77ab"; ctx.lineWidth = Math.max(2, 10 * vs); ctx.stroke(); }
  poly("w", "#3b77ab", "rgba(84,78,50,.7)", Math.max(2, 3.2 * vs));
  poly("g", null, "rgba(120,178,86,.95)", Math.max(2, 4.5 * vs)); poly("g", "#9ad676", "#9ad676", 1); stripes("g", 0.07, 2.5);
  poly("b", "#ecdfb6", "rgba(74,92,44,.8)", Math.max(1.2, 1.6 * vs));
  for (const p of L.bld) { trace(ctx, p, WX, WY); ctx.closePath(); ctx.fillStyle = "#6f665c"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1; ctx.stroke(); }
  // trees: shadows first, then crowns from the shortest up so tall ones sit on top
  const S = getSprites(), seen: number[] = [], sx: number[] = [], sy: number[] = [], m = 14 * vs;
  for (let i = 0; i < T.n; i++) { if (T.r[i] <= 0) continue; const x = o[0] + T.x[i] * a + T.y[i] * c, y = o[1] + T.x[i] * b + T.y[i] * d; if (x < -m || y < -m || x > W + m || y > H + m) continue; seen.push(i); sx[i] = x; sy[i] = y; }
  ctx.fillStyle = "rgba(14,30,14,.3)"; ctx.beginPath();
  for (const i of seen) { const r = T.r[i] * vs, k = Math.min(9, T.h[i] * 0.34) * vs; ctx.moveTo(sx[i] + k + r, sy[i] + k * 0.75); ctx.arc(sx[i] + k, sy[i] + k * 0.75, r * 0.95, 0, 6.2832); }
  ctx.fill("nonzero");
  seen.sort((p, q) => T.h[p] - T.h[q]);
  for (const i of seen) { const r = T.r[i] * vs * 1.08, v = (i * 7 + Math.round(T.x[i])) & 3; ctx.drawImage((T.pine[i] ? S.pine : L.bloom && T.h[i] < 8 && i % 4 ? S.bloom : S.leaf)[v], sx[i] - r, sy[i] - r, r * 2, r * 2); }
  // white out-of-bounds stakes
  const sr = Math.max(1.5, Math.min(3, 0.9 * vs));
  for (const w of L.stakes) { const x = WX(w), y = WY(w); if (x < -5 || y < -5 || x > W + 5 || y > H + 5) continue; ctx.beginPath(); ctx.arc(x, y, sr, 0, 6.2832); ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 1; ctx.fill(); ctx.stroke(); }
  return true;
}
