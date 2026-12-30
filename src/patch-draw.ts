// Patchwork Planet: one world for every hole, with sculpted ground, inked edges and glowing seams where the worlds meet. All of it invented.
import { land, landTrees, toFrame, toWorld, type Geo, type PatchWorld, type Pt, type World } from "./engine/engine";

type Fn = (p: Pt) => number;
type Pen = CanvasRenderingContext2D;
const SP = 160, INK = "#17111d", TAU = Math.PI * 2;
/** Which world a spot is in. Rows run back and forth, so neighbors on the card are neighbors on the map. */
export function worldAt(w: Pt, at?: World): number { const L = land(at), P = L?.patch; if (!L || !P) return 0; const c = Math.max(0, Math.min(P.cols - 1, Math.floor((w[0] - L.x0) / P.cw))), r = Math.max(0, Math.min(P.rows - 1, Math.floor((w[1] - L.y0) / P.ch))); return r * P.cols + (r % 2 ? P.cols - 1 - c : c); }
/** What a world's weather does, in one line. */
export function worldSky(g: Geo): { name: string; line: string } | null { const x = land(g.w)?.patch?.worlds[g.hole.n - 1]?.wx; if (!x) return null; const wind = x.mph[1] >= 24 ? "Brutal wind." : x.mph[1] >= 15 ? "Strong wind." : x.mph[1] >= 10 ? "Some wind." : "Light wind."; return { name: x.n, line: `${wind} ${x.s === "Soft" ? "Soft ground, so the ball stops fast." : x.s === "Firm" ? "Hard ground, so the ball runs." : "Normal ground."}` }; }
/** The name of the world a hole is played on, or nothing anywhere else. */
export const worldName = (g: Geo): string => land(g.w)?.patch?.worlds[g.hole.n - 1]?.name ?? "";

const got = new Map<string, HTMLImageElement>();
/** A picture that asks for a fresh drawing once it's in. */
function art(name: string): HTMLImageElement | null { let im = got.get(name); if (!im) { im = new Image(); got.set(name, im); im.onload = () => window.dispatchEvent(new Event("newport-redraw")); im.src = `./away/patchwork-${name}.webp`; } return im.complete && im.naturalWidth ? im : null; }
const tiles = new Map<string, HTMLCanvasElement>();
/** One of two seamless textures: light on liquid, tinted, or the grain of turf and sand. */
function tile(k: "wave" | "grain", color = ""): HTMLCanvasElement | null { const id = k + color; let c = tiles.get(id); if (c) return c; const im = art("tiles"); if (!im) return null; c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; x.drawImage(im, k === "wave" ? 0 : 256, 0, 256, 256, 0, 0, 256, 256); if (color) { x.globalCompositeOperation = "source-in"; x.fillStyle = color; x.fillRect(0, 0, 256, 256); } tiles.set(id, c); return c; }

export function drawPatch(ctx: Pen, g: Geo, X: Fn, Y: Fn, vs: number, W: number, H: number, ground: HTMLImageElement | null): void {
  const L = land(g.w)!, P = L.patch!, WX: Fn = (p) => X(toFrame(g, p)), WY: Fn = (p) => Y(toFrame(g, p)), at = (p: Pt): Pt => [WX(p), WY(p)], o = at([L.x0, L.y0]), ux = at([L.x0 + 100, L.y0]), uy = at([L.x0, L.y0 + 100]), a = (ux[0] - o[0]) / 100, b = (ux[1] - o[1]) / 100, c = (uy[0] - o[0]) / 100, d = (uy[1] - o[1]) / 100, lw = Math.max(1.4, Math.min(4.5, .62 * vs));
  ctx.save(); ctx.lineJoin = ctx.lineCap = "round"; ctx.fillStyle = "#120a26"; ctx.fillRect(0, 0, W, H);
  let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 130; i++) { ctx.fillStyle = ["#fff", "#ffd98a", "#9fd8ff", "#ff9fe6"][i & 3]; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, .6 + rnd() * 1.3, 0, TAU); ctx.fill(); } // past the edge of the planet
  if (ground) { const k = L.w! / ground.naturalWidth, p = at([L.x0, L.y0 + L.h!]); ctx.save(); ctx.transform(a * k, b * k, -c * k, -d * k, p[0], p[1]); ctx.imageSmoothingQuality = "high"; ctx.drawImage(ground, 0, 0); ctx.restore(); }
  /** Lays a texture over whatever is clipped. `yd` is how many yards one tile covers. */
  const cover = (k: "wave" | "grain", yd: number, alpha: number, color = "", shift = 0) => { const im = tile(k, color), p = im && ctx.createPattern(im, "repeat"); if (!p) return; const q = yd / 256; p.setTransform(new DOMMatrix([a * q, b * q, c * q, d * q, o[0] + shift * vs, o[1] + shift * vs])); ctx.globalAlpha = alpha; ctx.fillStyle = p; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; };
  const trace = (rs: Pt[][]) => { ctx.beginPath(); for (const r of rs) { r.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); } }, seen = g.polys.filter((q) => { const c = [[0, 1], [2, 1], [2, 3], [0, 3]].map(([m, n]) => [q.bb[m], q.bb[n]] as Pt), xs = c.map(X), ys = c.map(Y); return Math.max(...xs) > -20 && Math.min(...xs) < W + 20 && Math.max(...ys) > -20 && Math.min(...ys) < H + 20; }) /* all four corners, since the putting view is turned */.map((q) => ({ q, w: worldAt(toWorld(g, [(q.bb[0] + q.bb[2]) / 2, (q.bb[1] + q.bb[3]) / 2]), g.w) }));
  const each = (k: string, f: (q: Geo["polys"][number], w: PatchWorld, n: number) => void) => { for (const s of seen) if (s.q.k === k) f(s.q, P.worlds[s.w], s.w); };
  P.paths.forEach((p, i) => { if (p.length < 2) return; const go = () => { ctx.beginPath(); p.forEach((q, j) => (j ? ctx.lineTo(WX(q), WY(q)) : ctx.moveTo(WX(q), WY(q)))); }; go(); ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * vs + 2 * lw; ctx.stroke(); go(); ctx.strokeStyle = P.worlds[i].p; ctx.lineWidth = 3.4 * vs; ctx.stroke(); });
  const edge = (rs: Pt[][], col: string, w: number, alpha = 1) => { trace(rs); ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.globalAlpha = 1; };
  /** The shadow a bank throws into a hollow, from the upper left. Call it clipped. */
  const sink = (rs: Pt[][], deep: number) => { ctx.save(); ctx.translate(deep * .5 * vs, deep * .5 * vs); for (const [w, al] of [[2, .16], [1.2, .2], [.6, .26]]) edge(rs, "#0a0416", deep * w * vs, al); ctx.restore(); };
  // water, lava, acid, open sky and deep space
  each("w", (q, w) => { for (const [m, al] of [[11, .1], [8, .16], [5.6, .24]]) edge(q.rings, w.e, m * vs, al); edge(q.rings, "#0a0416", 3 * vs + lw); edge(q.rings, w.e, Math.max(1.4, 1.5 * vs)); trace(q.rings); ctx.save(); ctx.clip("evenodd"); ctx.fillStyle = w.w; ctx.fillRect(0, 0, W, H); for (const [m, al] of [[30, .1], [18, .13], [8, .2]]) edge(q.rings, w.e, m * vs, al); cover("wave", 46, .5, w.e); cover("wave", 23, .3, "#ffffff", 9); sink(q.rings, 3.2); ctx.restore(); });
  each("f", (q, w) => { edge(q.rings, "#0a0416", 5 * vs, .28); edge(q.rings, "#0a0416", 2 * lw, .8); trace(q.rings); ctx.save(); ctx.clip("evenodd"); ctx.fillStyle = w.f; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "rgba(255,255,255,.14)"; const st = 6 * vs, x0 = X([0, 0]) % (2 * st); for (let x = x0 - 2 * st; x < W + st; x += 2 * st) ctx.fillRect(x, 0, st, H); cover("grain", 26, .55); edge(q.rings, w.g, 2.6 * vs, .55); ctx.restore(); });
  each("t", (q, w) => { edge(q.rings, "#0a0416", 2 * lw); trace(q.rings); ctx.fillStyle = w.g; ctx.fill(); });
  each("g", (q, w) => { edge(q.rings, "#0a0416", 6 * vs + 4 * lw, .5); edge(q.rings, w.f, 6 * vs); edge(q.rings, "#0a0416", lw * 1.4, .7); trace(q.rings); ctx.save(); ctx.clip(); ctx.fillStyle = w.g; ctx.fillRect(0, 0, W, H); cover("grain", 14, .08); edge(q.rings, "#ffffff", .6 * vs, .35); ctx.restore(); });
  each("b", (q, w) => { edge(q.rings, w.f, 2.4 * vs + lw, .9); edge(q.rings, "#0a0416", 1.6 * lw, .85); trace(q.rings); ctx.save(); ctx.clip(); ctx.fillStyle = w.b; ctx.fillRect(0, 0, W, H); cover("grain", 18, .5); sink(q.rings, 2.6); ctx.restore(); });
  // the seams: torn edges with light coming through
  for (const s of P.seams) for (const [w, col] of [[13, "rgba(255,60,200,.16)"], [8, "rgba(255,120,210,.24)"], [4.4, INK], [2.8, "#ff4fd0"], [1.5, "#ffe27a"], [.6, "#fff"]] as [number, string][]) { ctx.beginPath(); s.forEach((q, j) => (j ? ctx.lineTo(WX(q), WY(q)) : ctx.moveTo(WX(q), WY(q)))); ctx.strokeStyle = col; ctx.lineWidth = Math.max(col === "#fff" ? .8 : 1.6, w * vs * .8); ctx.stroke(); }
  // everything standing up, shortest first
  const T = landTrees(g.w)!, m = 14 * vs, show: number[] = [], sx: number[] = [], sy: number[] = [];
  for (let i = 0; i < T.n; i++) { if (T.r[i] <= 0) continue; const u = T.x[i] - L.x0, v = T.y[i] - L.y0, x = o[0] + u * a + v * c, y = o[1] + u * b + v * d; if (x < -m || y < -m || x > W + m || y > H + m) continue; show.push(i); sx[i] = x; sy[i] = y; }
  ctx.fillStyle = "rgba(10,4,26,.42)"; ctx.beginPath(); for (const i of show) { const r = T.r[i] * vs, k = Math.min(9, T.h[i] * .34) * vs; ctx.moveTo(sx[i] + k + r, sy[i] + k * .75); ctx.arc(sx[i] + k, sy[i] + k * .75, r * .95, 0, TAU); } ctx.fill("nonzero");
  const im = art("things"); show.sort((p, q) => T.h[p] - T.h[q]);
  for (const i of show) { const r = T.r[i] * vs * 1.22, w = worldAt([T.x[i], T.y[i]], g.w), k = (i * 7 + Math.round(T.x[i])) % 3; if (im) ctx.drawImage(im, w * SP, k * SP, SP, SP, sx[i] - r, sy[i] - r, r * 2, r * 2); else { ctx.fillStyle = P.worlds[w].p; ctx.beginPath(); ctx.arc(sx[i], sy[i], r * .8, 0, TAU); ctx.fill(); } }
  ctx.restore();
}
