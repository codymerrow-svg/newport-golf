// The ground: Newport's real holes, streams, roads and trees, seen from a hill to the south with the afternoon sun on the left.
import { COURSE, land, landTrees, mulberry, type Pt } from "../engine/engine";
import { groundImage } from "../landscape-draw";
import { PLOTS } from "./things";

/** How far the view leans back: 1 would be straight down. UP is how much height shows. */
export const LEAN = 0.66, UP = 0.75;
export type Look = "spring" | "summer" | "fall" | "winter";
/** What you can see: the middle of the screen in course yards, and pixels per yard. */
export interface View { x: number; y: number; s: number; w: number; h: number; }
export const EDGE = { x0: -820, x1: 920, y0: -860, y1: 790 };
export const sx = (v: View, x: number) => (x - v.x) * v.s + v.w / 2, sy = (v: View, y: number, z = 0) => (v.y - y) * v.s * LEAN - z * v.s * UP + v.h / 2;
/** Keeps the view on the land, never past the edge of it. */
export function hold(v: View): View {
  const s = Math.min(4.2, Math.max(v.s, v.w / (EDGE.x1 - EDGE.x0), v.h / (EDGE.y1 - EDGE.y0) / LEAN)), a = v.w / 2 / s, b = v.h / 2 / s / LEAN;
  return { ...v, s, x: Math.min(EDGE.x1 - a, Math.max(EDGE.x0 + a, v.x)), y: Math.min(EDGE.y1 - b, Math.max(EDGE.y0 + b, v.y)) };
}

type Tone = { base: string; photo: number; wash: string; f: [string, string]; fe: string; t: string; g: string; ge: string; water: string; bank: string; sand: string; road: string; path: string; lot: string; shade: string };
const TONE: Record<Look, Tone> = {
  spring: { base: "#5f8a41", photo: .8, wash: "rgba(196,190,96,.16)", f: ["#a5a95c", "#86b456"], fe: "rgba(120,150,72,.6)", t: "#90bd5f", g: "#9ccf74", ge: "#7fae58", water: "#4b83ab", bank: "rgba(92,82,50,.7)", sand: "#eadcb4", road: "#98978f", path: "#cdbf9b", lot: "#8c8c87", shade: "rgba(20,34,26,.30)" },
  summer: { base: "#4c7738", photo: .9, wash: "rgba(90,140,60,.10)", f: ["#a3a257", "#6faa4a"], fe: "rgba(84,132,58,.7)", t: "#7cb856", g: "#96d571", ge: "#6ba34c", water: "#3b77ab", bank: "rgba(84,78,50,.7)", sand: "#f0e2b8", road: "#908f88", path: "#cbbd98", lot: "#85867f", shade: "rgba(12,30,18,.34)" },
  fall: { base: "#7f8141", photo: .7, wash: "rgba(206,138,52,.24)", f: ["#b0a056", "#94ab4c"], fe: "rgba(132,136,62,.7)", t: "#9fb556", g: "#a8cf6c", ge: "#86a650", water: "#3d6f9c", bank: "rgba(94,74,42,.75)", sand: "#eedcae", road: "#928f88", path: "#cfbd95", lot: "#888680", shade: "rgba(34,26,18,.34)" },
  winter: { base: "#eef3f9", photo: .12, wash: "rgba(232,241,252,.5)", f: ["#fafcff", "#fafcff"], fe: "rgba(198,212,228,.8)", t: "#fbfdff", g: "#fdfeff", ge: "#cddae8", water: "#a9c8de", bank: "rgba(150,164,180,.7)", sand: "#dfe8f1", road: "#a4a9b0", path: "#dbe3ec", lot: "#b3b9c1", shade: "rgba(60,84,120,.28)" },
};
const mix = (a: string, b: string, k: number) => { const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)).join()})`; };

// Trees stand up: a few pines and hardwoods per season, drawn once. Each picture is 64 wide and 128 tall, trunk at the bottom middle.
const TW = 72, TH = 144, sets: Partial<Record<Look, { pine: HTMLCanvasElement[]; leaf: HTMLCanvasElement[] }>> = {};
const LEAF: Record<Look, number[][]> = {
  spring: [[134, 168, 74], [152, 178, 82], [116, 156, 70], [168, 176, 92], [126, 160, 62], [150, 168, 96]],
  summer: [[74, 118, 52], [86, 128, 54], [64, 106, 50], [94, 134, 60], [70, 112, 46], [82, 122, 62]],
  fall: [[168, 66, 40], [196, 116, 46], [206, 160, 64], [142, 52, 42], [184, 92, 42], [140, 138, 68]],
  winter: [[132, 122, 116], [146, 134, 126], [120, 112, 110], [138, 124, 112], [128, 120, 118], [140, 130, 120]],
};
function tree(seed: number, pine: boolean, tone: number[], snow: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = TW; c.height = TH; const x = c.getContext("2d")!, r = mulberry(seed * 7919 + 5), col = (k: number, a = 1) => `rgba(${tone.map((v) => Math.min(255, Math.round(v * k))).join()},${a})`, m = TW / 2;
  const blob = (px: number, py: number, q: number, f: string) => { x.fillStyle = f; x.beginPath(); x.arc(px, py, q, 0, 7); x.fill(); };
  if (pine) {
    x.fillStyle = "#4d3d30"; x.fillRect(m - 3, TH - 16, 6, 16);
    for (let i = 0; i < 7; i++) { const k = i / 6, w = 31 * (1 - k * .86), y = TH - 10 - k * 112, h = 34 - k * 10; // skirts from the ground up, lit on the left
      const g = x.createLinearGradient(m - w, 0, m + w, 0); g.addColorStop(0, col(1.34)); g.addColorStop(.42, col(1)); g.addColorStop(1, col(.58)); x.fillStyle = g;
      x.beginPath(); x.moveTo(m, y - h); for (let j = 0; j <= 8; j++) { const t = j / 8, e = m + w - 2 * w * t; x.lineTo(e, y + (j % 2 ? -4 : 0) - Math.abs(t - .5) * 7 + r() * 2); } x.closePath(); x.fill();
      if (snow) { x.fillStyle = "rgba(246,250,255,.92)"; x.beginPath(); x.moveTo(m - 1, y - h); x.lineTo(m + w * .5, y - h * .34); x.lineTo(m + w * .1, y - h * .42); x.lineTo(m - w * .3, y - h * .14); x.lineTo(m - w * .9, y - 7); x.closePath(); x.fill(); } }
    return c;
  }
  if (snow) { // bare branches
    x.lineCap = "round"; const limb = (a: number, b: number, t: number, l: number, w: number) => { const e = a + Math.cos(t) * l, f = b + Math.sin(t) * l; x.strokeStyle = w > 2.4 ? col(.72) : col(.95, .8); x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); if (w > .8) for (let i = 0; i < 3; i++) limb(e, f, t + (i - 1) * .5 + (r() - .5) * .34, l * (.68 + r() * .12), w * .6); };
    limb(m, TH - 2, -1.57, 38, 5.4); return c;
  }
  x.fillStyle = "#5b4939"; x.fillRect(m - 3.5, TH - 44, 7, 44);
  const puffs: [number, number, number][] = []; for (let i = 0; i < 15; i++) { const a = r() * 6.28, d = Math.sqrt(r()); puffs.push([m + Math.cos(a) * d * 19, 60 + Math.sin(a) * d * 40, 13 + r() * 4]); } puffs.sort((a, b) => b[1] - a[1]);
  for (const [a, b, q] of puffs) blob(a + 1.5, b + 3, q, col(.62)); for (const [a, b, q] of puffs) { const k = 1.12 - (a - m) / 70 - (b - 60) / 210; blob(a - 1, b - 1, q * .9, col(k)); }
  for (const [a, b, q] of puffs) for (let i = 0; i < 5; i++) { const t = 2.4 + r() * 2.6, d = q * (.25 + r() * .55); blob(a + Math.cos(t) * d - 1, b + Math.sin(t) * d - 1, 2 + r() * 2.2, col(1.34 - (a - m) / 90, .5)); }
  return c;
}
const trees = (k: Look) => sets[k] ??= { pine: [[40, 78, 50], [46, 86, 52], [36, 70, 46], [52, 90, 58]].map((c, i) => tree(i + 1, true, c, k === "winter")), leaf: LEAF[k].map((c, i) => tree(i + 9, false, c, k === "winter")) };

interface Wood { n: number; x: ArrayLike<number>; y: ArrayLike<number>; r: ArrayLike<number>; h: ArrayLike<number>; pine: ArrayLike<number> }
let wood: Wood | null = null, from: unknown = null, order: Uint16Array | null = null; // every tree, and their order from the far side to the near side
/** The measured trees, plus more where the photo shows deep woods out past the property. */
function forest(im: HTMLImageElement | null): Wood | null {
  const T = landTrees(); if (!T) return null; if (wood && from === (im ?? T)) return wood; from = im ?? T; const x = Array.from(T.x), y = Array.from(T.y), r = Array.from(T.r), h = Array.from(T.h), pine = Array.from(T.pine), W = 174, H = 165;
  if (im) { const c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d")!; q.drawImage(im, 0, 0, W, H); const d = q.getImageData(0, 0, W, H).data, near = new Uint8Array(W * H), R = mulberry(8); for (let i = 0; i < T.n; i++) { const a = Math.floor((T.x[i] - EDGE.x0) / 10), b = Math.floor((EDGE.y1 - T.y[i]) / 10); for (let u = -2; u <= 2; u++) for (let w = -2; w <= 2; w++) if (a + u >= 0 && a + u < W && b + w >= 0 && b + w < H) near[(b + w) * W + a + u] = 1; }
    for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { const k = b * W + a; if (near[k] || d[k * 4 + 1] > 84) continue; x.push(EDGE.x0 + (a + R()) * 10); y.push(EDGE.y1 - (b + R()) * 10); r.push(3 + R() * 3); h.push(13 + R() * 11); pine.push(+(R() < .66)); } }
  order = null; return wood = { n: x.length, x, y, r, h, pine };
}
let clumps: [number, number, number][] | null = null;
/** Where the golden grass grows: near the bunkers, never on a fairway, a green, a tee or in the water. */
function tall(): [number, number, number][] { if (clumps) return clumps; const keep = COURSE.F.filter(([k]) => k !== "b").map(([, r]) => r[0]), r = mulberry(12), L = land(), lines = [...L?.cart ?? [], ...L?.streams ?? [], ...COURSE.R].flatMap((p) => p.flatMap((q, i) => i ? [0, .25, .5, .75].map((f): Pt => [p[i - 1][0] + (q[0] - p[i - 1][0]) * f, p[i - 1][1] + (q[1] - p[i - 1][1]) * f]) : [])), into = (x: number, y: number, p: Pt[]) => { let w = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) w = !w; return w; }; clumps = [];
  for (const [k, rs] of COURSE.F) if (k === "b") { const p = rs[0], cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length; for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = 15 + r() * 14, q = 4 + r() * 4, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (!lines.some((g) => Math.hypot(g[0] - x, g[1] - y) < q + 3.5) && !PLOTS.some((g) => Math.hypot(g.x - x, g.y - y) < g.r + q) && !keep.some((g) => [[0, 0], [q, 0], [-q, 0], [0, q], [0, -q]].some(([u, w]) => into(x + u, y + w, g)))) clumps.push([x, y, q]); } } return clumps.sort((a, b) => b[1] - a[1]); }
/** Draws the land. `cond` is the course's condition, 0 to 100. `bare` are the spots kept clear of trees: x, y and how wide. */
export function drawLand(ctx: CanvasRenderingContext2D, v: View, look: Look, cond: number, bare: [number, number, number][], extra: { sand: boolean; grass: boolean; thin: boolean; tees: boolean }, ready: () => void) {
  const T = TONE[look], L = land(), s = v.s, X = (p: Pt) => sx(v, p[0]), Y = (p: Pt) => sy(v, p[1]), snow = look === "winter", ok = Math.max(0, Math.min(1, (cond - 25) / 55));
  ctx.save(); ctx.lineCap = ctx.lineJoin = "round"; ctx.fillStyle = T.base; ctx.fillRect(0, 0, v.w, v.h);
  const im = groundImage(ready), TR = forest(im); if (im) { ctx.globalAlpha = T.photo; ctx.imageSmoothingQuality = "high"; const w = (EDGE.x1 - EDGE.x0) * s; ctx.drawImage(im, sx(v, EDGE.x0), sy(v, EDGE.y1), w, w * im.naturalHeight / im.naturalWidth * LEAN); ctx.globalAlpha = 1; }
  ctx.fillStyle = T.wash; ctx.fillRect(0, 0, v.w, v.h);
  const line = (p: Pt[], c: string, w: number) => { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q))); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
  const rings = (k: string, grow = 0) => { ctx.beginPath(); for (const [kind, rs] of COURSE.F) if (kind === k) for (const r of rs) { r.forEach((q, i) => i ? ctx.lineTo(X(q) + grow, Y(q) + grow) : ctx.moveTo(X(q) + grow, Y(q) + grow)); ctx.closePath(); } };
  const poly = (k: string, f: string, e: string, w: number) => { rings(k); ctx.strokeStyle = e; ctx.lineWidth = w; ctx.stroke(); ctx.fillStyle = f; ctx.fill("evenodd"); };
  const stripes = (k: string, a: number, yd: number, lean: number) => { ctx.save(); rings(k); ctx.clip("evenodd"); ctx.fillStyle = `rgba(255,255,240,${a})`; const g = yd * s, o = (sx(v, 0) % (2 * g)); ctx.transform(1, 0, lean, 1, 0, 0); for (let x = o - v.h * Math.abs(lean) - 2 * g; x < v.w + v.h * Math.abs(lean) + g; x += 2 * g) ctx.fillRect(x, 0, g, v.h); ctx.restore(); };
  if (L) { for (const [w, p] of L.roads) line(p, "rgba(40,44,40,.16)", (w + 2.5) * s); for (const [w, p] of L.roads) line(p, T.road, Math.max(1.5, w * s)); for (const [w, p] of L.roads) if (w > 7.5 && s > .7) { ctx.setLineDash([5 * s, 7 * s]); line(p, snow ? "rgba(255,255,255,.4)" : "rgba(255,236,170,.5)", Math.max(.6, .35 * s)); ctx.setLineDash([]); } }
  if (L) for (const p of L.park) { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q))); ctx.closePath(); ctx.fillStyle = T.lot; ctx.fill(); ctx.strokeStyle = T.lot; ctx.lineWidth = 3 * s; ctx.stroke(); }
  const fair = mix(T.f[0], T.f[1], ok); poly("d", fair, T.fe, 2 * s); poly("f", fair, T.fe, 5 * s); if (!snow) { stripes("f", .05 + ok * .07, 7, -.5); }
  if (!snow && ok < .8) { const r = mulberry(4); ctx.save(); rings("f"); ctx.clip("evenodd"); for (let i = 0; i < 520; i++) { const x = EDGE.x0 + r() * 1740, y = EDGE.y0 + r() * 1650, q = 4 + r() * 12; if (r() > .92 - ok) continue; ctx.fillStyle = `rgba(168,146,84,${.2 + r() * .2})`; ctx.beginPath(); ctx.ellipse(sx(v, x), sy(v, y), q * s, q * s * LEAN * .7, r() * 3, 0, 7); ctx.fill(); } ctx.restore(); } // worn patches, until the grass gets looked after
  poly("t", T.t, "rgba(255,255,255,.25)", s);
  if (extra.tees) for (const h of COURSE.H) { const l = h.line, far = h.par === 3 ? .42 : .3, t = l.reduce((a, q, i) => i ? a + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0, 0) * far, n = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]), ux = (l[1][0] - l[0][0]) / n, uy = (l[1][1] - l[0][1]) / n, d = Math.min(t, n * .9), x = l[0][0] + ux * d, y = l[0][1] + uy * d, at = (a: number, b: number): Pt => [x + ux * a - uy * b, y + uy * a + ux * b]; ctx.beginPath(); ([[-6, -5], [6, -5], [6, 5], [-6, 5]] as Pt[]).forEach((q, i) => { const p = at(q[0], q[1]); i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)); }); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle = snow ? "#fff" : "#a5dc7c"; ctx.lineWidth = 3 * s; ctx.stroke(); ctx.fill(); for (const b of [-3.6, 3.6]) { const p = at(2, b); ctx.fillStyle = "#e0342e"; ctx.beginPath(); ctx.arc(X(p), Y(p) - s, Math.max(1.6, 1.3 * s), 0, 7); ctx.fill(); } } // the new short tees
  if (L) for (const p of L.cart) { line(p, snow ? "rgba(150,166,186,.35)" : "rgba(88,80,58,.5)", Math.max(1.4, 3.6 * s)); line(p, T.path, Math.max(1, 2.5 * s)); }
  for (const r of COURSE.R) { line(r, T.bank, 14 * s); line(r, T.water, 10.5 * s); line(r.map((q): Pt => [q[0] - 1.5, q[1] + 1]), snow ? "rgba(255,255,255,.35)" : "rgba(190,222,240,.28)", 2.4 * s); }
  if (L) for (const r of L.streams) { line(r, T.bank, 5.4 * s); line(r, T.water, 2.6 * s); }
  poly("w", T.water, T.bank, 3.4 * s); ctx.save(); rings("w"); ctx.clip("evenodd"); ctx.fillStyle = snow ? "rgba(255,255,255,.3)" : "rgba(200,228,244,.2)"; { const r = mulberry(31); for (let i = 0; i < 900; i++) { const x = 230 + r() * 400, y = -500 + r() * 840, l = (3 + r() * 9) * s; ctx.beginPath(); ctx.ellipse(sx(v, x), sy(v, y), l, .5 * s, 0, 0, 7); ctx.fill(); } } rings("w"); ctx.strokeStyle = "rgba(14,34,60,.3)"; ctx.lineWidth = 5 * s; ctx.stroke(); ctx.restore();
  poly("g", T.g, T.ge, 4.6 * s); if (!snow) stripes("g", .1, 2.6, .4);
  if (extra.sand) poly("b", snow ? T.sand : "#fbf1d2", snow ? T.fe : "rgba(60,92,40,.9)", 2.4 * s); else poly("b", snow ? T.sand : mix("#cbb98c", T.sand.startsWith("#") ? T.sand : "#eadcb4", ok), snow ? T.fe : "rgba(74,92,44,.6)", 1.5 * s);
  ctx.save(); rings("b"); ctx.clip("evenodd"); rings("b", -1.2 * s); ctx.strokeStyle = snow ? "rgba(120,146,178,.25)" : "rgba(96,70,30,.34)"; ctx.lineWidth = 2 * s; ctx.stroke(); ctx.restore();
  if (extra.grass) for (const [x, y, q] of tall()) { const r = mulberry(Math.round(x * 7 + y)), a = sx(v, x), b = sy(v, y); ctx.fillStyle = snow ? "rgba(206,190,146,.35)" : "rgba(196,158,76,.5)"; ctx.beginPath(); ctx.ellipse(a, b, q * s, q * .8 * s * LEAN, 0, 0, 7); ctx.fill(); ctx.lineWidth = Math.max(.6, .42 * s); for (let i = 0; i < 46; i++) { const t = r() * 6.28, d = Math.sqrt(r()) * q * 1.05, px = a + Math.cos(t) * d * s, py = b + Math.sin(t) * d * .8 * s * LEAN; ctx.strokeStyle = snow ? "rgba(178,156,104,.7)" : ["#dcbc68", "#c39a48", "#ecd592", "#a98440"][i % 4]; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (r() - .3) * 1.6 * s, py - (1.5 + r() * 1.4) * s); ctx.stroke(); } }
  if (L && TR) { const S = trees(look), n = TR.n; if (!order || order.length !== n) order = Uint16Array.from({ length: n }, (_, i) => i).sort((a, b) => TR.y[b] - TR.y[a]);
    const see: number[] = [], m = 40 * s; for (const i of order) { const r = TR.r[i]; if (r <= 0) continue; const x = TR.x[i], y = TR.y[i], a = sx(v, x), b = sy(v, y); if (a < -m || a > v.w + m || b < -m / 2 || b > v.h + m * 1.6) continue; if (bare.some((q) => Math.abs(x - q[0]) < q[2] && Math.hypot(x - q[0], (y - q[1]) * 1.15) < q[2] + r * .5)) continue; if (extra.thin && i % 7 === 0 && r < 4) continue; see.push(i); }
    ctx.fillStyle = T.shade; ctx.beginPath(); for (const i of see) { const r = TR.r[i] * s, h = Math.min(16, TR.h[i]) * s, a = sx(v, TR.x[i]), b = sy(v, TR.y[i]), e = a + h * .62, f = b - h * .2; ctx.moveTo(e + r, f); ctx.ellipse(e, f, r * 1.15, r * .74, 0, 0, 7); } ctx.fill();
    for (const i of see) { const p = TR.pine[i], r = TR.r[i], h = Math.max(7, TR.h[i] * .8), w = Math.max(r * (p ? 2.2 : 2), h * (p ? .42 : .56)) * s, tall = Math.max(h * s, w / s * (p ? 1.7 : 1.45) * s); ctx.drawImage(p ? S.pine[i & 3] : S.leaf[(i * 5 + Math.floor(TR.x[i] / 40) + Math.floor(TR.y[i] / 46) + 99) % 6], sx(v, TR.x[i]) - w / 2, sy(v, TR.y[i]) - tall + r * .3 * s, w, tall); } }
  for (const h of COURSE.H) { const a = sx(v, h.pin[0]), b = sy(v, h.pin[1]), t = Math.max(8, 9 * s); ctx.strokeStyle = "rgba(20,30,20,.3)"; ctx.lineWidth = Math.max(1, .6 * s); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + t * .6, b - t * .2); ctx.stroke(); if (snow) continue; ctx.strokeStyle = "#fbfbf6"; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a, b - t); ctx.stroke(); ctx.fillStyle = "#e0342e"; ctx.beginPath(); ctx.moveTo(a, b - t); ctx.lineTo(a + t * .62, b - t * .8); ctx.lineTo(a, b - t * .58); ctx.fill(); }
  ctx.restore();
}
