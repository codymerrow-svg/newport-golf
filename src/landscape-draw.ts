// Draws the course map from measured data: photo-based ground colour, paths, streams and every real tree with its shadow.
import { land, landTrees, toFrame, STREAM_HALF, type Geo, type Pt } from "./engine/engine";
import { drawPatch } from "./patch-draw";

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
// Horizon 2030 is played in early October: maples, birches and a few pines.
let autumn: HTMLCanvasElement[] | null = null; const FALL = [[176, 52, 30], [214, 112, 28], [226, 164, 44], [150, 38, 34], [206, 88, 26], [120, 138, 56]];
const fallSprites = () => autumn ??= FALL.map((c, i) => crown(20 + i, false, c));
/** Knee-high golden grass, as a repeating tile. */
let grassTile: HTMLCanvasElement | null = null;
function grass(ctx: CanvasRenderingContext2D): CanvasPattern | string {
  if (!grassTile) { const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d")!; let s = 77; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); x.fillStyle = "#b8974c"; x.fillRect(0, 0, 96, 96);
    for (let i = 0; i < 620; i++) { const a = r() * 96, b = r() * 96, k = r(); x.strokeStyle = k < .3 ? "rgba(112,92,40,.55)" : k < .75 ? "rgba(222,192,112,.6)" : "rgba(244,224,160,.6)"; x.lineWidth = 1; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - .3) * 5, b - 3 - r() * 4); x.stroke(); } grassTile = c; }
  return ctx.createPattern(grassTile, "repeat") ?? "#b8974c";
}
function getSprites() { return sprites ??= { pine: [1, 2, 3, 4].map((i) => crown(i, true)), leaf: [5, 6, 7, 8].map((i) => crown(i, false)), bloom: [[196, 62, 122], [214, 96, 150], [222, 214, 220], [178, 48, 96]].map((c, i) => crown(9 + i, false, c)) }; }

const trace = (ctx: CanvasRenderingContext2D, pts: Pt[], X: Fn, Y: Fn) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); };

const tiles: Record<string, HTMLCanvasElement> = {};
/** What the open ground is made of on each away course. Anything not named is parkland and woods. */
const GROUND: Record<string, string> = Object.fromEntries([..."sundial juniperbench copperbackridge marchwind goldenmesatrace redstonemonolith mojaveoasis coliseumsands slotcanyon".split(" ").map((k) => [k, "desert"]), ..."gullbreak granitewake greyfriar kettlecrown burlcoast lakebluffstraits barrierisland driftlesslido glidercliffs longfescue gravelworks saltweir".split(" ").map((k) => [k, "coast"])]);
const SURF = new Set(["gullbreak", "granitewake", "glidercliffs"]);
/** Fine ground detail as a repeating grey tile: gravel and pebbles, needles and rock, or wind-combed fescue. */
function grain(kind: string): HTMLCanvasElement {
  if (tiles[kind]) return tiles[kind]; const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; let s = 91; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256);
  const wrap = (px: number, py: number, m: number, f: (a: number, b: number) => void) => { for (const i of px < m ? [0, 256] : px > 256 - m ? [0, -256] : [0]) for (const j of py < m ? [0, 256] : py > 256 - m ? [0, -256] : [0]) f(px + i, py + j); };
  if (kind === "desert") { for (let i = 0; i < 2600; i++) { const a = r() * 256, b = r() * 256, q = .5 + r() * r() * 3.4, k = r(); wrap(a, b, 5, (u, v) => { x.fillStyle = "rgba(0,0,0,.42)"; x.beginPath(); x.ellipse(u + q * .4, v + q * .45, q, q * .8, 0, 0, 7); x.fill(); x.fillStyle = k < .5 ? "#a8a8a8" : k < .85 ? "#d4d4d4" : "#6a6a6a"; x.beginPath(); x.ellipse(u, v, q, q * .8, k * 3, 0, 7); x.fill(); }); } }
  else for (let i = 0; i < (kind === "coast" ? 3600 : 2400); i++) { const a = r() * 256, b = r() * 256, k = r(), l = 5 + r() * 9, d = kind === "coast" ? .5 + (r() - .5) * .8 : r() * 6.28; wrap(a, b, 15, (u, v) => { x.strokeStyle = k < .45 ? "rgba(30,30,30,.4)" : k < .8 ? "rgba(200,200,200,.45)" : "rgba(250,250,250,.4)"; x.lineWidth = .7 + r() * .9; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(d) * l * .5 + 1, v - Math.sin(d) * l * .5, u + Math.cos(d + .3) * l, v - Math.sin(d + .3) * l); x.stroke(); }); }
  return tiles[kind] = c;
}

/** True when it drew the map; false for a course with no measured data. */
export function drawLandscape(ctx: CanvasRenderingContext2D, g: Geo, X: Fn, Y: Fn, vs: number, W: number, H: number, ready: () => void, /** Cutscenes stand the trees up themselves: leave them out here, and stretch the shadows this much for a low sun. */ low = 0): boolean {
  const L = land(g.w), T = landTrees(g.w); if (!L || !T) return false;
  if (L.patch) { drawPatch(ctx, g, X, Y, vs, W, H, groundImage(ready, L.img)); return true; }
  // one straight-line transform takes course yards to screen pixels
  const at = (w: Pt): [number, number] => { const p = toFrame(g, w); return [X(p), Y(p)]; };
  const o = at([0, 0]), ex = at([1, 0]), ey = at([0, 1]), a = ex[0] - o[0], b = ex[1] - o[1], c = ey[0] - o[0], d = ey[1] - o[1];
  const WX: Fn = (w) => o[0] + w[0] * a + w[1] * c, WY: Fn = (w) => o[1] + w[0] * b + w[1] * d;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.fillStyle = "#4c7738"; ctx.fillRect(0, 0, W, H);
  const im = groundImage(ready, L.img);
  if (im) { const k = (L.w ?? 1740) / im.naturalWidth, p = at([L.x0, L.h ? L.y0 + L.h : 790]); ctx.save(); ctx.transform(a * k, b * k, -c * k, -d * k, p[0], p[1]); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, 0, 0); ctx.restore(); }
  const id = /([a-z0-9]+)\.webp/.exec(L.img ?? "")?.[1] ?? "", kind = GROUND[id] ?? "mtn"; // gravel, fescue or needles over the photo, so it stays crisp up close
  if (L.img) { const pat = ctx.createPattern(grain(kind), "repeat"); if (pat) for (const [yd, al] of [[34, kind === "mtn" ? .38 : .55], [9, Math.min(kind === "mtn" ? .55 : .8, vs / 14)]]) { const k = yd * vs / 256; pat.setTransform(new DOMMatrix([k, 0, 0, k, o[0], o[1]])); ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = al; ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  // roads, parking, buildings
  for (const [w, p] of L.roads) { trace(ctx, p, WX, WY); ctx.strokeStyle = "#8f9089"; ctx.lineWidth = Math.max(1.5, w * vs); ctx.stroke(); }
  for (const p of L.park) { trace(ctx, p, WX, WY); ctx.closePath(); ctx.fillStyle = "#94958d"; ctx.fill(); }
  const poly = (k: string, fill: string | null, edge: string | null, lw = 1) => { for (const q of g.polys) { if (q.k !== k) continue; ctx.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } if (fill) { ctx.fillStyle = fill; ctx.fill("evenodd"); } } };
  const stripes = (k: string, alpha: number, w: number) => { ctx.save(); ctx.beginPath(); for (const q of g.polys) if (q.k === k) for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } ctx.clip("evenodd"); ctx.fillStyle = `rgba(255,255,255,${alpha})`; const s = w * vs, x0 = X([0, 0]) % (2 * s); for (let x = x0 - 2 * s; x < W + s; x += 2 * s) ctx.fillRect(x, 0, s, H); ctx.restore(); };
  if (L.look) { ctx.fillStyle = "rgba(150,110,40,.10)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = grass(ctx); for (const r of L.look.tall) { trace(ctx, r, WX, WY); ctx.closePath(); ctx.strokeStyle = "rgba(178,146,74,.35)"; ctx.lineWidth = Math.max(2, 3 * vs); ctx.stroke(); ctx.fill(); } }
  poly("d", "#6b9f4b", null); poly("f", "#76ad50", "rgba(108,156,74,.75)", Math.max(2, 5 * vs)); stripes("f", 0.055, 6);
  poly("t", "#83bd5b", "rgba(255,255,255,.22)");
  // cart paths
  for (const p of L.cart) { trace(ctx, p, WX, WY); ctx.strokeStyle = "rgba(96,88,66,.55)"; ctx.lineWidth = Math.max(1.6, 3.4 * vs); ctx.stroke(); ctx.strokeStyle = "#c9bd9c"; ctx.lineWidth = Math.max(1, 2.5 * vs); ctx.stroke(); }
  // small streams: worn banks, then water
  for (const s of g.streams) { trace(ctx, s.p, X, Y); ctx.strokeStyle = "rgba(92,84,52,.75)"; ctx.lineWidth = Math.max(3.5, 5.4 * vs); ctx.stroke(); ctx.strokeStyle = "#3f7fb4"; ctx.lineWidth = Math.max(1.8, 2 * STREAM_HALF * vs); ctx.stroke(); }
  for (const r of g.rivers) { trace(ctx, r, X, Y); ctx.strokeStyle = "rgba(84,78,50,.7)"; ctx.lineWidth = Math.max(4, 13 * vs); ctx.stroke(); ctx.strokeStyle = "#3b77ab"; ctx.lineWidth = Math.max(2, 10 * vs); ctx.stroke(); }
  const sea = SURF.has(id);
  if (sea) { poly("w", "rgba(24,92,116,.62)", null);
    for (const q of g.polys) if (q.k === "w" && (q.bb[2] - q.bb[0] > 150 || q.bb[3] - q.bb[1] > 150)) { const ring = () => { ctx.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } };
      ring(); ctx.strokeStyle = "rgba(110,88,58,.4)"; ctx.lineWidth = 22 * vs; ctx.stroke(); ctx.save(); ring(); ctx.clip("evenodd");
      for (const [w, al, c] of [[70, .2, "96,190,186"], [40, .26, "120,206,196"], [22, .3, "236,248,246"], [9, .55, "250,254,252"]] as [number, number, string][]) { ring(); ctx.strokeStyle = `rgba(${c},${al})`; ctx.lineWidth = w * vs; ctx.stroke(); }
      ctx.setLineDash([26 * vs, 9 * vs, 44 * vs, 14 * vs]); for (const [w, al] of [[34, .5], [58, .34]] as [number, number][]) { ring(); ctx.strokeStyle = `rgba(255,255,255,${al})`; ctx.lineWidth = w * vs; ctx.stroke(); ring(); ctx.setLineDash([]); ctx.strokeStyle = "rgba(70,150,160,.55)"; ctx.lineWidth = (w - 4) * vs; ctx.stroke(); ctx.setLineDash([31 * vs, 12 * vs, 50 * vs, 10 * vs]); } ctx.setLineDash([]);
      ring(); ctx.strokeStyle = "rgba(250,254,252,.8)"; ctx.lineWidth = 7 * vs; ctx.stroke(); ctx.restore(); } }
  else poly("w", L.bog ? "rgba(40,92,116,.5)" : "#3b77ab", "rgba(84,78,50,.7)", Math.max(2, 3.2 * vs));
  poly("g", null, "rgba(120,178,86,.95)", Math.max(2, 4.5 * vs)); poly("g", "#9ad676", "#9ad676", 1); stripes("g", 0.07, 2.5);
  if (sea) { const big = (q: { bb: number[] }) => q.bb[2] - q.bb[0] > 170 || q.bb[3] - q.bb[1] > 170, all = g.polys; for (const q of all) if (q.k === "b") { ctx.beginPath(); for (const r of q.rings) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } if (big(q)) { ctx.fillStyle = "rgba(238,220,176,.5)"; ctx.fill("evenodd"); } else { ctx.strokeStyle = "rgba(74,92,44,.8)"; ctx.lineWidth = Math.max(1.2, 1.6 * vs); ctx.stroke(); ctx.fillStyle = "#ecdfb6"; ctx.fill("evenodd"); } } } else
  poly("b", "#ecdfb6", "rgba(74,92,44,.8)", Math.max(1.2, 1.6 * vs));
  if (g.hole.tour28 || L.look) for (const q of g.polys) if (q.k === "b") { // Horizon bunkers: a grass lip that throws shade on the far side, and long grass on the islands
    if (X([q.bb[2], 0]) < -20 || X([q.bb[0], 0]) > W + 20) continue;
    const ring = (r: Pt[], dx: number, dy: number) => r.forEach((p, i) => (i ? ctx.lineTo(X(p) + dx, Y(p) + dy) : ctx.moveTo(X(p) + dx, Y(p) + dy))), all = () => { ctx.beginPath(); for (const r of q.rings) { ring(r, 0, 0); ctx.closePath(); } };
    ctx.save(); all(); ctx.clip("evenodd"); // light comes from the upper left, as it does for the trees
    for (const [w, al] of [[3.2, .13], [2, .17], [1, .26]] as [number, number][]) { ctx.beginPath(); for (const r of q.rings) { ring(r, w * .16 * vs, w * .3 * vs); ctx.closePath(); } ctx.strokeStyle = `rgba(92,70,34,${al})`; ctx.lineWidth = w * vs; ctx.stroke(); }
    ctx.beginPath(); for (const r of q.rings) { ring(r, -.5 * vs, -.8 * vs); ctx.closePath(); } ctx.strokeStyle = "rgba(255,251,232,.55)"; ctx.lineWidth = .9 * vs; ctx.stroke(); ctx.restore();
    for (const r of q.rings.slice(1)) { ctx.beginPath(); ring(r, 0, 0); ctx.closePath(); ctx.fillStyle = "#5f8f3e"; ctx.fill(); ctx.strokeStyle = "#8f9c4e"; ctx.lineWidth = Math.max(.6, .28 * vs); for (let i = 0; i < r.length; i++) { const p = r[i], c = r[(i + (r.length >> 1)) % r.length], t = .12 + (i * 7 % 5) * .08, x = X(p) + (X(c) - X(p)) * t, y = Y(p) + (Y(c) - Y(p)) * t; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ((i % 3) - 1) * .5 * vs, y - 1.1 * vs); ctx.stroke(); } }
  }
  if (L.look) {
    let sd = 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), stone = (x: number, y: number, r: number) => { const g0 = 118 + rnd() * 56; ctx.fillStyle = `rgb(${g0},${g0 + 2},${g0 + 1})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * .78, rnd() * 3, 0, 7); ctx.fill(); };
    for (const w of L.look.walls) { trace(ctx, w.map((p): Pt => [p[0] + .6, p[1] - .8]), WX, WY); ctx.strokeStyle = "rgba(10,20,10,.4)"; ctx.lineWidth = Math.max(2, 1.9 * vs); ctx.stroke(); trace(ctx, w, WX, WY); ctx.strokeStyle = "#6f726e"; ctx.lineWidth = Math.max(1.6, 1.5 * vs); ctx.stroke(); for (let i = 1; i < w.length; i++) { const n = Math.ceil(Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]) / .85); for (let k = 0; k < n; k++) { const p: Pt = [w[i - 1][0] + (w[i][0] - w[i - 1][0]) * k / n, w[i - 1][1] + (w[i][1] - w[i - 1][1]) * k / n]; stone(WX(p) + (rnd() - .5) * vs * .7, WY(p) + (rnd() - .5) * vs * .7, Math.max(.8, vs * (.42 + rnd() * .25))); } } }
    for (const [p, r] of L.look.rocks) { const x = WX(p), y = WY(p), q = r * vs; ctx.fillStyle = "rgba(10,20,10,.35)"; ctx.beginPath(); ctx.ellipse(x + q * .3, y + q * .35, q, q * .8, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#7d817f"; ctx.beginPath(); for (let k = 0; k < 8; k++) { const t = k / 8 * 6.283, m = q * (.82 + rnd() * .28); ctx.lineTo(x + Math.cos(t) * m, y + Math.sin(t) * m * .82); } ctx.closePath(); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.ellipse(x - q * .25, y - q * .25, q * .5, q * .36, .4, 0, 7); ctx.fill(); }
    for (const [p, q] of L.look.bridges) { const x = WX(p), y = WY(p), ln = Math.hypot(WX(q) - x, WY(q) - y), e = 2.5 * vs, h = 2.9 * vs; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(WY(q) - y, WX(q) - x)); ctx.fillStyle = "rgba(6,14,10,.42)"; ctx.fillRect(-e + vs, -h + 1.4 * vs, ln + 2 * e, 2 * h); ctx.fillStyle = "#b93a2b"; ctx.fillRect(-e, -h, ln + 2 * e, h); ctx.fillStyle = "#86261c"; ctx.fillRect(-e, 0, ln + 2 * e, h); ctx.fillStyle = "rgba(0,0,0,.16)"; for (let k = -e; k < ln + e; k += Math.max(2, 1.1 * vs)) ctx.fillRect(k, -h, Math.max(.6, .16 * vs), 2 * h); ctx.fillStyle = "#f4e6d8"; ctx.fillRect(-e, -.2 * vs, ln + 2 * e, .4 * vs); ctx.fillStyle = "#fff"; ctx.fillRect(-e - .4 * vs, -h, .8 * vs, 2 * h); ctx.fillRect(ln + e - .4 * vs, -h, .8 * vs, 2 * h); ctx.restore(); }
  }
  for (const p of L.bld) { trace(ctx, p, WX, WY); ctx.closePath(); ctx.fillStyle = "#6f665c"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1; ctx.stroke(); }
  // trees: shadows first, then crowns from the shortest up so tall ones sit on top
  const S = getSprites(), FS = L.look ? fallSprites() : [], seen: number[] = [], sx: number[] = [], sy: number[] = [], m = 14 * vs;
  for (let i = 0; i < T.n; i++) { if (T.r[i] <= 0) continue; const x = o[0] + T.x[i] * a + T.y[i] * c, y = o[1] + T.x[i] * b + T.y[i] * d; if (x < -m || y < -m || x > W + m || y > H + m) continue; seen.push(i); sx[i] = x; sy[i] = y; }
  ctx.fillStyle = "rgba(14,30,14,.3)"; ctx.beginPath();
  for (const i of seen) { const r = T.r[i] * vs, k = Math.min(9, T.h[i] * 0.34) * vs * (low || 1); ctx.moveTo(sx[i] + k + r, sy[i] + k * 0.75); ctx.arc(sx[i] + k, sy[i] + k * 0.75, r * 0.95, 0, 6.2832); }
  ctx.fill("nonzero");
  if (low) return true;
  seen.sort((p, q) => T.h[p] - T.h[q]);
  for (const i of seen) { const r = T.r[i] * vs * 1.08, v = (i * 7 + Math.round(T.x[i])) & 3; ctx.drawImage((L.look && (!T.pine[i] || i % 3) ? FS : T.pine[i] ? S.pine : L.bloom && T.h[i] < 8 && i % 4 ? S.bloom : S.leaf)[L.look && (!T.pine[i] || i % 3) ? (i * 5 + Math.floor(T.x[i] / 26) + Math.floor(T.y[i] / 31)) % 6 : v], sx[i] - r, sy[i] - r, r * 2, r * 2); }
  // white out-of-bounds stakes
  const sr = Math.max(1.5, Math.min(3, 0.9 * vs));
  for (const w of L.stakes) { const x = WX(w), y = WY(w); if (x < -5 || y < -5 || x > W + 5 || y > H + 5) continue; ctx.beginPath(); ctx.arc(x, y, sr, 0, 6.2832); ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 1; ctx.fill(); ctx.stroke(); }
  return true;
}
