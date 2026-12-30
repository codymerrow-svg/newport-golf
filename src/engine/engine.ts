// Newport Golf Club simulator engine, extracted from v9 (canvas_src_v9.tsx, sha256 de38bb1e...).
// Pure game logic: geometry, lies, physics, putting, caddie, strokes gained, swing outcomes, XP.
// No React, no DOM, no storage. Call initEngine(course) once before anything else.
// Changes from v9 are mechanical only (see extract_engine.py): course passed in, Math.random -> rng(), exports.

import { LAND } from "./landscape.ts";
import { PLAN, type Oval } from "./h2030";
import { WORK27, WORK28 } from "./h2028";
import { hug } from "./shapes";

export let COURSE: CourseRaw;
/** Random source for all shot physics. Default Math.random; pass a seeded one (mulberry(seed)) to replay shots exactly. */
export let rng: () => number = Math.random;
export function setRng(r: () => number): void { rng = r; }
export function initEngine(course: CourseRaw, random?: () => number): void {
  COURSE = course; aimMemo.clear(); AWAY.clear(); awayId = "";
  const o = course.H[0]?.o; HOME = makeWorld("", course, course.H.length === 18 && Math.abs(o[0] - 129.9) < 0.1 && Math.abs(o[1] + 230.6) < 0.1 ? LAND as unknown as Land : null);
  GEOS = DAY_GEOS = COURSE.H.map((h) => buildGeo(h)); NIGHT_GEOS = [];
  fixGreens(); fixTees(); markGold(); fixPins(); clearCorridors();
  if (random) rng = random;
}
export function getGeos(): Geo[] { return GEOS; }
let DAY_GEOS: Geo[] = []; let NIGHT_GEOS: Geo[] = []; let FROZEN_GEOS: Geo[] = [];
export function dayGeos(): Geo[] { return DAY_GEOS; }
/** Night Nine swaps the active hole list; everything that reads getGeos() follows. */
export function nightGeos(): Geo[] {
  if (!NIGHT_GEOS.length && DAY_GEOS.length >= 18) NIGHT_GEOS = buildNight();
  return NIGHT_GEOS;
}
/** Frozen Open (2027 Newport Winter Carnival): 9 holes on snow near the clubhouse, played to ice greens; real greens are covered. */
export function frozenGeos(): Geo[] {
  if (!FROZEN_GEOS.length && DAY_GEOS.length >= 18) FROZEN_GEOS = buildFrozen();
  return FROZEN_GEOS;
}
export function setCourseMode(night: boolean | "frozen" | "tiger" | number): void {
  GEOS = night === ROUTE_2027 ? build2027() : night === ROUTE_2030 ? build2030() : typeof night === "number" ? build2028(night) : night === "tiger" ? tigerGeos() : night === "frozen" ? frozenGeos() : night ? nightGeos() : DAY_GEOS;
  awayId = "";
}
/** Play Away: another course in the same format as Newport, with its own ground, trees and map. */
export type AwayRaw = Omit<CourseRaw, "FC" | "OBS" | "FCAT"> & { id: string; land: Land };
const AWAY = new Map<string, Geo[]>(); let awayId = "";
export function addAway(c: AwayRaw): Geo[] {
  const seen = AWAY.get(c.id); if (seen) return seen;
  const w = makeWorld(c.id, c, c.land), geos = c.H.map((h) => buildGeo(h, c, w)); AWAY.set(c.id, geos); return geos;
}
export const awayGeos = (id: string): Geo[] => id === "newport" ? DAY_GEOS : AWAY.get(id) ?? []; // Newport itself, for Road to the Tour
/** Put an away course on the tee. `order` is the holes to play, by index; a hole can come round twice. */
export function setAwayCourse(id: string, order: number[]): boolean {
  const g = awayGeos(id); if (!g.length || !order.every((i) => g[i])) return false;
  if (id === "newport" && order.length === 18) { GEOS = [...g]; awayId = ""; return true; }
  GEOS = order.map((i, k) => k >= g.length ? { ...g[i], hole: { ...g[i].hole, n: g[i].hole.n + g.length } } : g[i]); awayId = id === "newport" ? "" : id; return true;
}
export const awayNow = (): string => awayId;
export const isNight = (): boolean => GEOS === NIGHT_GEOS && GEOS.length > 0;
// world <-> hole frame
export function toWorld(g: Geo, p: Pt): Pt { const o = g.hole.o; return [o[0] + p[0] * g.ca + p[1] * g.sa, o[1] - p[0] * g.sa + p[1] * g.ca]; }
export function toFrame(g: Geo, w: Pt): Pt { const o = g.hole.o, dx = w[0] - o[0], dy = w[1] - o[1]; return [dx * g.ca - dy * g.sa, dx * g.sa + dy * g.ca]; }


export type Pt = [number, number];
export interface HoleRaw { n: number; par: number; si: number; yd: number[]; line: Pt[]; o: Pt; a: number; g: number; pin: Pt; f: number[]; len: number; fr: number[]; tm: string; tw: number; th: number; gc: Pt; gk: number[]; pins: [string, number, number][]; graw: number; src?: number; tf?: (Pt | null)[]; ice?: boolean; tour28?: boolean; }
export interface ElevRaw { x0: number; y0: number; c: number; nx: number; ny: number; base: number; m: string; }
export interface CourseRaw { F: [string, Pt[][]][]; R: Pt[][]; H: HoleRaw[]; B: Pt[]; E: ElevRaw; FC: number[][]; OBS: { t: string; tempF: number; mph: number; dir: number; station: string }; FCAT: string; }
export const PPY = 3;
export const TEES = ["Blue", "White", "Gold"];
/** Gold is Newport's women's tee (women's rating 69.1 / slope 117), so Ladies mode plays from Gold. */
export const teeLabel = (i: number, ladies?: boolean): string => (ladies && i === 2 ? "Ladies" : TEES[i] ?? "");
/** Auto caddie: a typical driver carry when someone doesn't know theirs. */
export const AUTO_CARRY: Record<string, number[]> = { Men: [170, 200, 225, 250], Ladies: [120, 140, 160, 185], Senior: [145, 170, 190, 210], Junior: [120, 145, 175, 215] };
export const AUTO_LEVELS = ["Just starting", "Casual", "Regular", "Low handicap"];
export function autoTee(carry: number, who: string): { tee: number; ladies: boolean } { if (who === "Ladies") return { tee: 2, ladies: true }; return { tee: carry < 175 ? 2 : carry < 230 ? 1 : 0, ladies: false }; }
export const TEE_COLORS = ["#2f6fe0", "#f4f4f4", "#e8b83a"];
export const RATING: [number, number][] = [[71.9, 127], [70.0, 125], [63.3, 105]];
export const ATTRIB = "Imagery: Esri, Maxar, Earthstar Geographics, and the GIS User Community · Powered by Esri · Map data © OpenStreetMap contributors (ODbL) · Elevation: USGS 3DEP lidar · Weather: National Weather Service";
export const ATTRIB_SHORT = "© Esri, Maxar, Earthstar · © OpenStreetMap · USGS · NWS";
export const PILL_SHADOW = "0 2px 8px rgba(0,0,0,0.35)";
export const PLAYER_COLORS = ["#ffffff", "#ffd23f", "#4fc3f7", "#ff7a7a"];
export type Lie = "tee" | "fairway" | "rough" | "sand" | "water" | "green" | "fringe" | "trees" | "ob" | "tall";
export const LIE_LABEL: Record<Lie, string> = { tee: "Tee box", fairway: "Fairway", rough: "Rough", sand: "Bunker", water: "Water", green: "Green", fringe: "Fringe", trees: "Trees", ob: "Out of bounds", tall: "Tall grass" };
export const B62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export interface Club { sandFactor?: number; /** share of the extra spread kept in rough, sand and trees; under 1 helps */ trouble?: number; id: string; short: string; name: string; carry: number; roll: number; disp: number; apex: number; lr: number; sb: number; sp: number; }
export const BASE_CLUBS: [string, string, string, number, number, number, number][] = [
  ["D", "Dr", "Driver", 230, 0.11, 0.068, 32], ["3W", "3w", "3 Wood", 210, 0.09, 0.064, 30], ["5W", "5w", "5 Wood", 195, 0.08, 0.06, 30],
  ["4H", "4h", "4 Hybrid", 180, 0.065, 0.058, 29], ["5i", "5i", "5 Iron", 170, 0.055, 0.056, 28], ["6i", "6i", "6 Iron", 160, 0.05, 0.054, 28],
  ["7i", "7i", "7 Iron", 150, 0.045, 0.052, 28], ["8i", "8i", "8 Iron", 140, 0.04, 0.05, 29], ["9i", "9i", "9 Iron", 130, 0.035, 0.048, 29],
  ["PW", "PW", "Pitching W", 110, 0.03, 0.046, 29], ["GW", "GW", "Gap W", 100, 0.025, 0.046, 27], ["SW", "SW", "Sand W", 85, 0.02, 0.05, 25],
  ["LW", "LW", "Lob W", 65, 0.012, 0.055, 24], ["P", "Putt", "Putter", 0, 0, 0, 0],
];
export const DEFAULT_CLUBS: Club[] = BASE_CLUBS.map((c: [string, string, string, number, number, number, number]) => ({ id: c[0], short: c[1], name: c[2], carry: c[3], roll: c[4], disp: c[5], apex: c[6], lr: 0, sb: 0, sp: 1 }));
export const WEDGES = ["PW", "GW", "SW", "LW"];

// ---------- elevation (USGS 3DEP 1 m lidar, resampled to an 8-yd grid, feet) ----------
export function decodeElev(E: ElevRaw): Float32Array {
  const out = new Float32Array(E.nx * E.ny); let i = 0, k = 0;
  for (let r = 0; r < E.ny; r++) { let prev = 0; for (let c = 0; c < E.nx; c++) { const ch = E.m[i++]; let v: number; if (ch === "_") { v = B62.indexOf(E.m[i]) * 3844 + B62.indexOf(E.m[i + 1]) * 62 + B62.indexOf(E.m[i + 2]); i += 3; } else v = prev + B62.indexOf(ch) - 31; prev = v; out[k++] = (E.base + v) / 2; } }
  return out;
}
export function elevWorld(wx: number, wy: number, w: World = HOME): number {
  const E = w.E, ELEV = w.elev; const fx = (wx - E.x0) / E.c, fy = (wy - E.y0) / E.c;
  const c0 = Math.max(0, Math.min(E.nx - 2, Math.floor(fx))), r0 = Math.max(0, Math.min(E.ny - 2, Math.floor(fy)));
  const tx = Math.max(0, Math.min(1, fx - c0)), ty = Math.max(0, Math.min(1, fy - r0));
  const a = ELEV[r0 * E.nx + c0], b = ELEV[r0 * E.nx + c0 + 1], c = ELEV[(r0 + 1) * E.nx + c0], d = ELEV[(r0 + 1) * E.nx + c0 + 1];
  return a * (1 - tx) * (1 - ty) + b * tx * (1 - ty) + c * (1 - tx) * ty + d * tx * ty;
}

export interface Poly { k: string; rings: Pt[][]; bb: number[]; }
export interface Geo { hole: HoleRaw; polys: Poly[]; rivers: Pt[][]; streams: { p: Pt[]; bb: number[] }[]; bound: Pt[]; line: Pt[]; center: Pt; green: Poly; xmin: number; xmax: number; ymax: number; trees: Uint8Array | null; ca: number; sa: number; w: World; }
export function bbox(rings: Pt[][]): number[] { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const r of rings) for (const p of r) { if (p[0] < a) a = p[0]; if (p[1] < b) b = p[1]; if (p[0] > c) c = p[0]; if (p[1] > d) d = p[1]; } return [a, b, c, d]; }
export function decodeTrees(h: HoleRaw): Uint8Array {
  const w = h.tw, ht = h.th, m = h.tm; const out = new Uint8Array(w * ht); let i = 0;
  for (let r = 0; r < ht; r++) { let x = 0, cur = 0; while (x < w && i < m.length) { const n = B62.indexOf(m[i++]); if (cur) out.fill(1, r * w + x, r * w + Math.min(w, x + n)); x += n; cur ^= 1; } }
  return out;
}
export function buildGeo(h: HoleRaw, course: Pick<CourseRaw, "F" | "R" | "B"> = COURSE, w: World = HOME): Geo {
  const ca = Math.cos(h.a), sa = Math.sin(h.a);
  const tr = (p: Pt): Pt => { const dx = p[0] - h.o[0], dy = p[1] - h.o[1]; return [dx * ca - dy * sa, dx * sa + dy * ca]; };
  const polys: Poly[] = course.F.map((f: [string, Pt[][]]) => { const rings = f[1].map((r: Pt[]) => r.map(tr)); return { k: f[0], rings, bb: bbox(rings) }; });
  const line = h.line.map(tr);
  let xmin = 1e9, xmax = -1e9, ymax = -1e9;
  for (const p of line) { xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); ymax = Math.max(ymax, p[1]); }
  const green = polys[h.g]; ymax = Math.max(ymax, green.bb[3]);
  return { hole: h, polys, rivers: course.R.map((r: Pt[]) => r.map(tr)), streams: w.land ? w.land.streams.map((r) => { const p = r.map((q) => tr(q as Pt)); return { p, bb: bbox([p]) }; }) : [], bound: (w.land ? w.land.ob as Pt[] : course.B).map(tr), line, center: tr(h.pin), green, xmin, xmax, ymax, trees: null, ca, sa, w };
}
export let GEOS: Geo[] = [];
export function elevHole(g: Geo, p: Pt): number { const h = g.hole; return elevWorld(h.o[0] + p[0] * g.ca + p[1] * g.sa, h.o[1] - p[0] * g.sa + p[1] * g.ca, g.w); }
export function slopeAt(g: Geo, p: Pt): Pt { const e = 4; return [(elevHole(g, [p[0] + e, p[1]]) - elevHole(g, [p[0] - e, p[1]])) / (2 * e * 3), (elevHole(g, [p[0], p[1] + e]) - elevHole(g, [p[0], p[1] - e])) / (2 * e * 3)]; }
// green surface: cubic fit to smoothed lidar, scaled to a playable average slope
export function greenZ(g: Geo, p: Pt): number {
  if (g.hole.src !== undefined && !g.hole.ice) { const o = DAY_GEOS[g.hole.src]; return greenZ(o, toFrame(o, toWorld(g, p))); }
  const k = g.hole.gk, c = g.hole.gc; const u = Math.max(-2.5, Math.min(2.5, (p[0] - c[0]) / 15)), v = Math.max(-2.5, Math.min(2.5, (p[1] - c[1]) / 15));
  return k[0] + k[1] * u + k[2] * v + k[3] * u * u + k[4] * u * v + k[5] * v * v + k[6] * u * u * u + k[7] * u * u * v + k[8] * u * v * v + k[9] * v * v * v;
}
export function greenGrad(g: Geo, p: Pt): Pt {
  if (g.hole.src !== undefined && !g.hole.ice) { const e = 0.5; return [(greenZ(g, [p[0] + e, p[1]]) - greenZ(g, [p[0] - e, p[1]])) / (2 * e), (greenZ(g, [p[0], p[1] + e]) - greenZ(g, [p[0], p[1] - e])) / (2 * e)]; }
  const k = g.hole.gk, c = g.hole.gc; const u = (p[0] - c[0]) / 15, v = (p[1] - c[1]) / 15;
  if (Math.abs(u) > 2.5 || Math.abs(v) > 2.5) return [0, 0];
  const du = k[1] + 2 * k[3] * u + k[4] * v + 3 * k[6] * u * u + 2 * k[7] * u * v + k[8] * v * v;
  const dv = k[2] + k[4] * u + 2 * k[5] * v + k[7] * u * u + 2 * k[8] * u * v + 3 * k[9] * v * v;
  return [du / 45, dv / 45];
}

export function pipRing(p: Pt, r: Pt[]): boolean { let c = false; const n = r.length; for (let i = 0, j = n - 1; i < n; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
export function inPoly(p: Pt, poly: Poly): boolean { const b = poly.bb; if (p[0] < b[0] || p[0] > b[2] || p[1] < b[1] || p[1] > b[3]) return false; let c = false; for (const r of poly.rings) if (pipRing(p, r)) c = !c; return c; }
export function distSeg(p: Pt, a: Pt, b: Pt): number { const dx = b[0] - a[0], dy = b[1] - a[1]; const L = dx * dx + dy * dy; let t = L > 0 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
export function distRing(p: Pt, r: Pt[], closed: boolean): number { let m = 1e9; const n = r.length; for (let i = 0; i < n - 1; i++) m = Math.min(m, distSeg(p, r[i], r[i + 1])); if (closed && n > 2) m = Math.min(m, distSeg(p, r[n - 1], r[0])); return m; }
export const dist = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const add = (a: Pt, b: Pt, k: number): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
export function norm(a: Pt, b: Pt): Pt { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }
export function gauss(): number { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
export function mulberry(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- real trees ----------
// Every tree on and around the course, measured: where it stands, how wide its crown is and how tall it is. The map
// draws these and the ball hits these, so what you see is what you get. A made-up test course has none (`landed` false)
// and falls back to its own tree squares.
export interface Land { x0: number; y0: number; w?: number; h?: number; img?: string; bloom?: number; tv?: number; trees: string[]; cart: Pt[][]; roads: [number, Pt[]][]; bld: Pt[][]; park: Pt[][]; streams: Pt[][]; ob: Pt[]; stakes: Pt[]; look?: Look30; patch?: Patch; }
/** Patchwork Planet: a grid of invented worlds, one hole in each. Colors: fairway, green, sand, water, its edge, path. */
export interface PatchWorld { name: string; f: string; g: string; b: string; w: string; e: string; p: string; /** Its weather: kind, name, wind, degrees and ground. */ wx: { k: string; n: string; mph: [number, number]; t: number; s: "Soft" | "Normal" | "Firm" }; }
export interface Patch { cw: number; ch: number; cols: number; rows: number; seams: Pt[][]; paths: Pt[][]; worlds: PatchWorld[]; }
/** Extras drawn on the Horizon 2030 map, in course yards. */
export interface Look30 { tall: Pt[][]; walls: Pt[][]; rocks: [Pt, number][]; bridges: [Pt, Pt][]; }
export interface Trees { n: number; x: Float32Array; y: Float32Array; r: Float32Array; h: Float32Array; pine: Uint8Array; }
/** One course's ground: heights, measured trees and map vectors. Every hole knows which one it stands on. */
export interface World { id: string; E: ElevRaw; elev: Float32Array; land: Land | null; T: Trees; top: { w: number; h: number; d: Uint8Array } } // top: canopy height, half-yards, on a 1-yd grid
let HOME: World;
function makeWorld(id: string, c: Pick<CourseRaw, "E">, land: Land | null): World {
  const none = () => new Float32Array(0), w: World = { id, E: c.E, elev: decodeElev(c.E), land, T: { n: 0, x: none(), y: none(), r: none(), h: none(), pine: new Uint8Array(0) }, top: { w: 0, h: 0, d: new Uint8Array(0) } };
  if (land) { plantTrees(w, land); rasterTrees(w); } return w;
}
export const landTrees = (w: World = HOME): Trees | null => (w.land ? w.T : null);
export const land = (w: World = HOME): Land | null => w.land;
function plantTrees(w: World, L: Land): void {
  const B = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", at: Record<string, number> = {}; for (let i = 0; i < 64; i++) at[B[i]] = i;
  const n = L.trees.reduce((t, s) => t + s.length / 5, 0), T = w.T = { n, x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), h: new Float32Array(n), pine: new Uint8Array(n) };
  const nv = L.tv ?? 1, nb = L.trees.length / 2, nk = nb / nv; // tiles 1,024 yards wide and 2,048 deep, pines first
  let k = 0; L.trees.forEach((s, q) => { for (let i = 0; i < s.length; i += 5) { let v = 0; for (let c = 0; c < 5; c++) v = v * 64 + at[s[i + c]];
    T.x[k] = L.x0 + (q % nb % nk) * 1024 + (v >>> 20); T.y[k] = L.y0 + Math.floor(q % nb / nk) * 2048 + ((v >>> 9) & 2047); T.r[k] = 1.5 + ((v >>> 5) & 15) * 0.6; T.h[k] = 2 + (v & 31); T.pine[k++] = q < nb ? 1 : 0; } });
}
function rasterTrees(w: World): void {
  const T = w.T, L = w.land!, TOP = w.top; TOP.w = L.w ?? 1760; TOP.h = L.h ?? 1680; TOP.d = new Uint8Array(TOP.w * TOP.h);
  for (let k = 0; k < T.n; k++) { const r = T.r[k], h = T.h[k], cx = T.x[k] - L.x0, cy = T.y[k] - L.y0; if (r <= 0) continue;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(TOP.h - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(TOP.w - 1, cx + r); x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r; if (d > 1) continue; // pines taper to a point, hardwoods are domes
      const t = Math.round(2 * h * (T.pine[k] ? 1 - 0.6 * d : 1 - 0.4 * d * d)), i = y * TOP.w + x; if (t > TOP.d[i]) TOP.d[i] = t; } }
}
const topWorld = (p: Pt, w: World = HOME): number => { const T = w.top, x = Math.floor(p[0] - w.land!.x0), y = Math.floor(p[1] - w.land!.y0); return x < 0 || y < 0 || x >= T.w || y >= T.h ? 0 : T.d[y * T.w + x] / 2; };
/** Height of the canopy over a spot, yards; 0 in the open. */
export function treeTop(g: Geo, p: Pt): number { return g.w.land ? topWorld(toWorld(g, p), g.w) : treeAt(g, p) ? TREE_H : 0; }
/** True when a ball `t` of the way along its flight is still below the tree standing there, hills included. */
export function hitsTree(g: Geo, p: Pt, t: number, apex: number, from: Pt, to: Pt): boolean {
  const top = treeTop(g, p); if (!top) return false; const ball = 4 * apex * t * (1 - t); if (!g.w.land) return ball < top;
  const z0 = elevHole(g, from), z1 = elevHole(g, to); return ball + (z0 + (z1 - z0) * t - elevHole(g, p)) / 3 < top;
}
export function treeAt(g: Geo, p: Pt): boolean {
  if (g.w.land) return topWorld(toWorld(g, p), g.w) > 0;
  if (g.hole.src !== undefined) { const w = toWorld(g, p); for (const o of DAY_GEOS) if (treeAt(o, toFrame(o, w))) return true; return false; }
  if (!g.trees) g.trees = decodeTrees(g.hole);
  const fr = g.hole.fr; const cx = Math.floor((p[0] - fr[0]) / 2), cy = Math.floor((fr[1] - p[1]) / 2);
  if (cx < 0 || cy < 0 || cx >= g.hole.tw || cy >= g.hole.th) return false;
  return g.trees[cy * g.hole.tw + cx] === 1;
}
/** Half the width of the small streams, yards. */
export const STREAM_HALF = 1.1;
export function lieAt(g: Geo, p: Pt): Lie {
  if (!pipRing(p, g.bound)) return g.w.land || distRing(p, g.bound, true) > 30 ? "ob" : "trees";
  if (inPoly(p, g.green)) return "green";
  for (const q of g.polys) if (q.k === "b" && inPoly(p, q)) return "sand";
  for (const q of g.polys) if (q.k === "w" && inPoly(p, q)) return "water";
  for (const r of g.rivers) if (distRing(p, r, false) < 5) return "water";
  for (const s of g.streams) if (p[0] > s.bb[0] - 2 && p[0] < s.bb[2] + 2 && p[1] > s.bb[1] - 2 && p[1] < s.bb[3] + 2 && distRing(p, s.p, false) < STREAM_HALF) return "water";
  if (distRing(p, g.green.rings[0], true) < 2.5) return "fringe";
  for (const q of g.polys) if (q.k === "g" && inPoly(p, q)) return "fringe";
  for (const q of g.polys) if (q.k === "t" && inPoly(p, q)) return "tee";
  for (const q of g.polys) if ((q.k === "f" || q.k === "d") && inPoly(p, q)) return "fairway";
  if (treeAt(g, p)) return "trees";
  for (const q of g.polys) if (q.k === "e" && inPoly(p, q)) return "tall";
  return "rough";
}
export function teePos(g: Geo, yards: number): Pt { const L = g.line; let rem = yards; for (let i = L.length - 1; i > 0; i--) { const s = dist(L[i], L[i - 1]); if (rem <= s) return add(L[i], norm(L[i], L[i - 1]), rem); rem -= s; } return add(L[0], norm(L[1], L[0]), rem); }
export function carryMult(lie: Lie, c: Club): number {
  if (lie === "tee") return 1;
  if (lie === "fairway" || lie === "fringe" || lie === "green") return c.id === "D" ? 0.92 : 1;
  if (lie === "rough") return WEDGES.indexOf(c.id) >= 0 ? 0.9 : 0.86;
  if (lie === "tall") return WEDGES.indexOf(c.id) >= 0 ? 0.8 : 0.7;
  if (lie === "sand") return WEDGES.indexOf(c.id) >= 0 ? 0.85 : 0.68;
  if (lie === "trees") return 0.55;
  return 1;
}
export function dispMult(lie: Lie, c: Club): number { const base: Record<Lie, number> = { tee: 0.9, fairway: 1, fringe: 1, green: 1, rough: 1.45, sand: 1.9, trees: 2.4, water: 1, ob: 1, tall: 1.8 }; let m = base[lie]; if (lie === "sand" && WEDGES.indexOf(c.id) >= 0) m = 1.45; if (c.trouble && m > 1) m = 1 + (m - 1) * c.trouble; if (c.id === "D" && lie !== "tee") m *= 1.25; return m * c.sp * (lie === "sand" ? c.sandFactor ?? 1 : 1); }
export function rollMult(lie: Lie): number { const m: Record<Lie, number> = { tee: 1, fairway: 1, fringe: 0.8, green: 0.55, rough: 0.3, sand: 0, water: 0, trees: 0.15, ob: 0, tall: 0.1 }; return m[lie]; }

export interface Wind { mph: number; v: Pt; tempF: number; fairwayRollMult?: number; roughCarryMult?: number; greenFrictionMult?: number; }
// Aerodynamic wind & air-density model informed by libgolf / Simple-Golf-Simulator (Newport ~850 ft ASL)
// Reference calibration at 10 mph. Distance approximates speed class, apex the hang time.
export function windK(tail: number, apex = 28, yards = 170): number {
  const exposure = Math.min(1.25, Math.max(.45, Math.sqrt(apex / 30) * (1.36 - .00175 * Math.min(300,yards))));
  const k = tail >= 0 ? .00225 * tail + .000025 * tail * tail : .004 * tail - .00005 * tail * tail;
  return Math.max(.55, Math.min(1.4, 1 + k * exposure));
}
export function sideWind(cross: number, apex: number, carry: number): number {
  return cross * (.0022 * carry + .65 * Math.sqrt(apex / 30) * Math.min(1, carry / 100));
}
export function tempK(t: number): number { return 1 + 0.0011 * (t - 70) + 0.015; }
export interface PlaysLikeDetail { raw: number; pl: number; dzFt: number; elevYd: number; windYd: number; tempYd: number; tailMph: number; crossMph: number; }
export function playsLikeBreakdown(g: Geo, from: Pt, to: Pt, w: Wind, apex = 28, windMult = 1): PlaysLikeDetail {
  const raw = dist(from, to);
  const d = norm(from, to); const right: Pt = [d[1], -d[0]];
  const tailMph = w.v[0] * d[0] + w.v[1] * d[1];
  const crossMph = w.v[0] * right[0] + w.v[1] * right[1];
  const dzFt = elevHole(g, to) - elevHole(g, from);
  const elevYd = dzFt / 3;
  const wk = windK(tailMph * windMult, apex, raw);
  const tk = tempK(w.tempF);
  const pl = (raw + elevYd) / wk / tk;
  const windYd = raw * (1 / wk - 1);
  const tempYd = raw * (1 / tk - 1);
  return { raw, pl, dzFt, elevYd, windYd, tempYd, tailMph, crossMph };
}
export function playsLikeInfo(g: Geo, from: Pt, to: Pt, w: Wind): { pl: number; dzFt: number } {
  const b = playsLikeBreakdown(g, from, to, w);
  return { pl: b.pl, dzFt: b.dzFt };
}
export interface DispEllipse { center: Pt; rx: number; ry: number; angle: number; hazardPct: number; bulge: number; apex: number; source?: Lie; }
function elevatedLanding(g: Geo, from: Pt, d: Pt, right: Pt, carry: number, lat: number): Pt {
  const provisional = add(add(from, d, carry), right, lat);
  const dz = (elevHole(g, provisional) - elevHole(g, from)) / 3;
  return add(add(from, d, Math.max(3, carry - dz)), right, lat);
}
export function dispersionInfo(g: Geo, from: Pt, aim: Pt, lie: Lie, c: Club, power: number, w: Wind, shape: string, diff: string, boostOn: boolean, accAttr = 70): DispEllipse {
  const d = norm(from, aim); const right: Pt = [d[1], -d[0]];
  const sh = shapeFx(shape, c);
  const pm = boostOn ? 1.1 : 1;
  const base = c.carry * (power / 100) * pm;
  const dm = dispMult(lie, c) * sh.disp * (DIFF_DM[diff] ?? 1) * (boostOn ? 1.6 : 1) * attrK(accAttr) * strain(power);
  const tail = w.v[0] * d[0] + w.v[1] * d[1]; const cross = w.v[0] * right[0] + w.v[1] * right[1];
  const un = uneven(g, from, d, lie);
  const apex = Math.max(6, c.apex * (0.55 + 0.45 * power / 100) * sh.apex * (1 + un.along * .75));
  const roughWeather = lie === "rough" || lie === "tall" ? (w.roughCarryMult ?? 1) : 1;
  const expectedBase = base * carryMult(lie, c) * roughWeather * sh.carry + c.sb * power / 100;
  // Mean of min(carry, uniform tree cap) before modeled weather/terrain.
  const capStart = shape === "Punch" ? 100 : 65;
  const excess = Math.max(0, Math.min(35, expectedBase - capStart));
  const limited = lie === "trees" ? Math.min(expectedBase, capStart + 35) - excess * excess / 70 : expectedBase;
  const flat = limited * (1 - un.along * 0.5);
  const rawCarry = flat * windK(tail * sh.wind, apex, flat) * tempK(w.tempF);
  const ec = Math.max(3, rawCarry);
  const drift = sideWind(cross * sh.wind, apex, rawCarry);
  const lateral = c.lr * power / 100 - un.cross * flat * 0.6 + drift;
  // Expected unobstructed landing; the hazard sampling is not a canopy-path prediction.
  const center = elevatedLanding(g, from, d, right, ec, lateral);
  const rx = Math.max(2.5, c.disp * base * dm * 1.45 + Math.abs(cross) * 0.0014 * ec);
  const ry = Math.max(2.5, ec * (lie === "rough" || lie === "tall" ? .065 : .045) * Math.sqrt(Math.max(0.2, dm)) * 1.45 + 2);
  let haz = 0; const samples = 12;
  for (let i = 0; i < samples; i++) {
    const th = (i / samples) * Math.PI * 2;
    const p = add(add(center, right, Math.cos(th) * rx * 0.85), d, Math.sin(th) * ry * 0.85);
    const l = lieAt(g, p);
    if (l === "water" || l === "ob" || l === "sand" || l === "trees") haz++;
  }
  return { center, rx, ry, angle: Math.atan2(-right[1], right[0]), hazardPct: Math.round((haz / samples) * 100), bulge: shotBulge(sh.bulge, ec, drift), apex, source:lie };
}
/** Tree warning for the shot preview: walks flight lanes across the dispersion width the way simulate() checks canopy
 * (below TREE_H only) and reports a weighted share that clip a tree, whether the center line does, and the first clip point. */
export function treeRisk(g: Geo, from: Pt, di: DispEllipse, lie: Lie): { pct: number; center: boolean; hit: Pt | null } {
  const d = norm(from, di.center); const right: Pt = [d[1], -d[0]];
  const lanes: [number, number][] = [[0, 3], [-0.35, 2], [0.35, 2], [-0.7, 1], [0.7, 1], [-1, 1], [1, 1]];
  const skip = lie === "trees" ? 10 : 2; let w = 0, tot = 0, center = false; let hit: Pt | null = null;
  for (const [o, wt] of lanes) {
    tot += wt; const land = add(di.center, right, o * di.rx); const L = dist(from, land);
    for (let k = skip; k < L - 1; k += 1.5) {
      const t = k / L;
      const p = airPoint(from, land, di.bulge, t);
      if (hitsTree(g, p, t, di.apex, from, land)) { w += wt; if (o === 0) center = true; if (!hit || o === 0) hit = p; break; }
    }
  }
  return { pct: Math.round((w / tot) * 100), center, hit };
}

export interface ShotResult { from: Pt; land: Pt; end: Pt; final: Pt; lie: Lie; penalty: number; holed: boolean; note: string; carry: number; total: number; putt: boolean; apex: number; path: Pt[] | null; roll?: Pt[]; bulge: number; impact?: {target:Pt; fraction:number}; fx?: ShotFx; }
/** What moved this ball, in yards (right and long are positive). For explaining the shot only; it changes nothing. */
export interface ShotFx { push: number; stray: number; slope: number; wind: number; contact: number; uphill: number; tail: number; power: number; carry: number; lie: "" | "flyer" | "buried"; clipped: boolean; }
/** Penalty drop: the nearest fairway spot (else fringe) that is no nearer the hole. Casual "drop zone" relief. */
export function fairwayDrop(g: Geo, pos: Pt, cup: Pt): Pt | null {
  const d0 = dist(pos, cup);
  for (const want of ["fairway", "fringe"] as Lie[]) for (let r = 2; r <= 90; r += 2) {
    let best: Pt | null = null, bd = 1e9;
    for (let a = 0; a < 36; a++) { const t = (a / 36) * Math.PI * 2; const p: Pt = [pos[0] + Math.cos(t) * r, pos[1] + Math.sin(t) * r];
      if (dist(p, cup) + 0.5 < d0) continue; if (lieAt(g, p) !== want || treeAt(g, p)) continue;
      const q: Pt = [p[0] + (p[0] - pos[0]) / r * 2, p[1] + (p[1] - pos[1]) / r * 2]; // settle a step inside the edge
      const pick = lieAt(g, q) === want && !treeAt(g, q) && dist(q, cup) + 0.5 >= d0 ? q : p; const dd = dist(pick, cup) - d0; if (dd < bd) { bd = dd; best = pick; } }
    if (best) return best;
  }
  return null;
}
export function waterDrop(g: Geo, entry: Pt, from: Pt): Pt { const d = norm(entry, from); let p = entry; const max = dist(entry, from); for (let k = 0; k < max; k += 1) { p = add(entry, d, k); if (lieAt(g, p) !== "water") { const q = add(p, d, 2); const l = lieAt(g, q); return l === "water" || l === "ob" || dist(q, g.center) < dist(p, g.center) ? p : q; } } return from; } // p is where it crossed the edge; a pond past the green must not give a drop nearer the hole
export function cupCheck(from: Pt, stop: Pt, cup: Pt, tol: number, maxOver: number): boolean { const L = dist(from, stop); if (L < 0.01) return dist(stop, cup) < tol; const u = norm(from, stop); const along = (cup[0] - from[0]) * u[0] + (cup[1] - from[1]) * u[1]; const lat = Math.abs((cup[0] - from[0]) * u[1] - (cup[1] - from[1]) * u[0]); const over = L - along; if (along < 0 || over < -0.05) return false; return lat < (over > maxOver ? tol * 0.35 : tol); }

// ---------- putting physics on the sloped green ----------
export const FRICTION = 0.6; // yd/s^2, about stimp 10
export const GRAV = 10.73 * 5 / 7; // yd/s^2 per unit grade. A rolling ball gains speed 5/7 as fast as a sliding one: the rest goes into its spin
// Straight-line energy estimate, not a prediction of break or capture.
function effectivePuttFrictionMult(g: Geo, frictionMult: number): number { return g.hole.tour28 ? frictionMult * 0.88 : frictionMult; }
export function puttElevationInfo(g: Geo, from: Pt, cup: Pt, frictionMult = 1): { inches: number; playsFt: number } {
  const riseFt = greenZ(g, cup) - greenZ(g, from);
  return { inches: Math.round(riseFt * 12), playsFt: Math.max(0, dist(from, cup) * 3 + (GRAV / (FRICTION * effectivePuttFrictionMult(g, frictionMult))) * riseFt) };
}
// Off the green (fringe, collars, runoffs) the ball still feels the ground: lidar slope near the green.
export function offGreenSlope(g: Geo, p: Pt): Pt { const l = lieAt(g, p); if (l !== "fringe" && l !== "fairway" && l !== "rough") return [0, 0]; const s = slopeAt(g, p); return [Math.max(-0.25, Math.min(0.25, s[0])), Math.max(-0.25, Math.min(0.25, s[1]))]; }
export function rollPutt(g: Geo, from: Pt, aim: Pt, cup: Pt, vMul: number, angErr: number, cap?: [number, number], frictionMult = 1): { path: Pt[]; end: Pt; holed: boolean } {
  if (g.hole.ice) cap = [0.5, Math.max(2.2, (cap ?? [0, 2.2])[1] * 1.25)]; // Frozen Open: the "hole" is a 3-ft circle
  const capR = cap ? cap[0] : 1; const capV = cap ? cap[1] : 5.5;
  const D = Math.max(0.05, dist(from, aim)); const u0 = norm(from, aim);
  const ca = Math.cos(angErr), sa = Math.sin(angErr); const u: Pt = [u0[0] * ca - u0[1] * sa, u0[0] * sa + u0[1] * ca];
  const fr = FRICTION * effectivePuttFrictionMult(g, frictionMult);
  const onG0 = inPoly(from, g.green); const k0 = onG0 ? fr : fr * 2.5;
  let v0 = Math.sqrt(2 * k0 * D) * vMul; let p: Pt = [from[0], from[1]]; let vx = u[0] * v0, vy = u[1] * v0;
  let lipped = false;
  const path: Pt[] = [[p[0], p[1]]]; const dt = 0.01;
  for (let i = 0; i < 1500; i++) {
    const s = Math.hypot(vx, vy); const onG = inPoly(p, g.green); const k = onG ? fr : fr * 2.5;
    const gr = onG ? greenGrad(g, p) : offGreenSlope(g, p); const gx = -GRAV * gr[0], gy = -GRAV * gr[1];
    if (s < 0.03) { if (Math.hypot(gx, gy) < k * 1.15) break; vx += gx * dt; vy += gy * dt; }
    else { vx += (gx - k * vx / s) * dt; vy += (gy - k * vy / s) * dt; if (vx * vx + vy * vy > s * s && Math.hypot(gx, gy) < k) { const f = s / Math.hypot(vx, vy); vx *= f; vy *= f; } }
    const p0: Pt = [p[0], p[1]];
    p = [p[0] + vx * dt, p[1] + vy * dt];
    if (i % 4 === 0) path.push([p[0], p[1]]);
    const sx = p[0] - p0[0], sy = p[1] - p0[1]; const sl2 = sx * sx + sy * sy; const tt = sl2 > 1e-12 ? Math.max(0, Math.min(1, ((cup[0] - p0[0]) * sx + (cup[1] - p0[1]) * sy) / sl2)) : 0;
    const dc = Math.hypot(p0[0] + sx * tt - cup[0], p0[1] + sy * tt - cup[1]); const sp = Math.hypot(vx, vy);
    // Judge at closest approach. Preserve large arcade targets and the ice circle.
    const rim = !!cap && !g.hole.ice; // the ball has to fall into the hole while it crosses it: less hole to cross near the edge, so less speed allowed
    const edge = dc / Math.max(.001,capR);
    if (dc >= capR) {
      if (i % 10 === 0 && lieAt(g,p) === "water") break;
      continue;
    }
    const limit = rim ? capV * Math.sqrt(Math.max(.05, 1 - edge * edge)) : capV;
    if (rim && !lipped && tt < 1 && edge > .5 && edge < 1 && sp >= limit && sp < capV * 1.25) {
      lipped = true;
      const start = Math.atan2(p[1]-cup[1],p[0]-cup[0]);
      const sign = (p[0]-cup[0])*vy-(p[1]-cup[1])*vx < 0 ? -1 : 1;
      const sweep = Math.min(2.6, .35 + 3.2 * Math.max(0, 1.25 - sp / capV));
      for(let j=1;j<=8;j++){
        const a=start+sign*sweep*j/8;
        p=[cup[0]+capR*1.02*Math.cos(a),cup[1]+capR*1.02*Math.sin(a)];
        path.push(p);
      }
      const a=start+sign*sweep;
      vx=-sign*Math.sin(a)*sp*.48; vy=sign*Math.cos(a)*sp*.48;
      continue;
    }
    if (dc < capR && sp < limit && (!rim || tt < 1)) { path.push([cup[0], cup[1]]); return { path, end: cup, holed: true }; }
    if (i % 10 === 0 && lieAt(g, p) === "water") break;
  }
  path.push([p[0], p[1]]);
  if (dist(p, cup) < capR) { path.push([cup[0], cup[1]]); return { path, end: cup, holed: true }; } // came to rest over the hole
  return { path, end: p, holed: false };
}
function readIce(g: Geo, from: Pt, cup: Pt, cap?: [number, number], frictionMult = 1): Pt {
  // reads both the break and the speed: sweep the line, then the pace, then tighten both a few times
  const d = norm(from, cup); const right: Pt = [d[1], -d[0]]; const L = dist(from, cup); const past = Math.min(0.35, L * 0.35);
  const at = (o: number, m: number): Pt => add(add(from, d, (L + past) * m), right, o);
  const holes = (o: number, m: number): boolean => rollPutt(g, from, at(o, m), cup, 1, 0, cap, frictionMult).holed;
  const score = (o: number, m: number): number => { const r = rollPutt(g, from, at(o, m), cup, 1, 0, undefined, frictionMult); return r.holed ? -1 + Math.abs(o) * 0.001 + Math.abs(m - 1) * 0.001 : dist(r.end, cup); };
  let bo = 0, bm = 1, be = 1e9;
  const span = Math.min(4, 0.6 + L * 0.5);
  for (let o = -span; o <= span + 0.001; o += span / 25) { const e = score(o, 1); if (e < be) { be = e; bo = o; } }
  for (let m = 0.6; m <= 1.8001; m += 0.04) { const e = score(bo, m); if (e < be) { be = e; bm = m; } }
  let so = span / 25, sm = 0.04;
  for (let it = 0; it < 4; it++) {
    for (let k = -4; k <= 4; k++) { const o = bo + k * so / 4; const e = score(o, bm); if (e < be) { be = e; bo = o; } }
    for (let k = -4; k <= 4; k++) { const m = bm + k * sm / 4; const e = score(bo, m); if (e < be) { be = e; bm = m; } }
    so /= 3; sm /= 3;
  }
  // pick the most forgiving line and pace: the drop-in spot with the most winners around it, leaning firm
  if (holes(bo, bm)) {
    const NI = 17, NJ = 13; const H: boolean[][] = [];
    for (let i = 0; i < NI; i++) { H.push([]); for (let j = 0; j < NJ; j++) H[i].push(holes(bo + (i - 8) * 0.04, bm + (j - 6) * 0.04)); }
    let best = -1, bi = 8, bj = 6;
    for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
      if (!H[i][j]) continue; let c = 0;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < NI && y < NJ && H[x][y]) c++; }
      const sc = c + j * 0.01; if (sc > best) { best = sc; bi = i; bj = j; }
    }
    bo = bo + (bi - 8) * 0.04; bm = bm + (bj - 6) * 0.04;
  }
  return at(bo, bm);
}

/** How a putt goes past the hole if nothing stops it: nearest distance and the speed there. */
function passBy(g: Geo, from: Pt, aim: Pt, cup: Pt, frictionMult: number): { near: number; v: number } {
  const q = rollPutt(g, from, aim, cup, 1, 0, [0, 0], frictionMult).path; let near = 1e9, v = 0;
  for (let i = 1; i < q.length; i++) {
    const a = q[i - 1], x = q[i][0] - a[0], y = q[i][1] - a[1], l2 = x * x + y * y, t = l2 > 1e-12 ? Math.max(0, Math.min(1, ((cup[0] - a[0]) * x + (cup[1] - a[1]) * y) / l2)) : 0, d = Math.hypot(a[0] + x * t - cup[0], a[1] + y * t - cup[1]);
    if (d < near) { near = d; v = Math.sqrt(l2) / 0.04; }
  }
  return { near, v: near > .05 && dist(q[q.length - 1], cup) <= near + .01 ? 0 : v };
}
/** The line and pace that roll the ball over the middle of the hole and a little past it: a foot on a short putt, two feet on a long one. */
export function readPutt(g: Geo, from: Pt, cup: Pt, cap?: [number, number], frictionMult = 1): Pt {
  if (g.hole.ice) return readIce(g, from, cup, cap, frictionMult);
  const d = norm(from, cup), right: Pt = [d[1], -d[0]], L = dist(from, cup), past = Math.max(.3, Math.min(.7, .25 + .03 * L)), want = Math.sqrt(2 * FRICTION * effectivePuttFrictionMult(g, frictionMult) * past);
  const at = (o: number, m: number): Pt => add(add(from, d, (L + past) * m), right, o), score = (o: number, m: number): number => { const r = passBy(g, from, at(o, m), cup, frictionMult); return r.near + .1 * Math.abs(r.v - want); };
  let bo = 0, bm = 1, be = score(0, 1); const take = (o: number, m: number): void => { if (m < .15) return; const e = score(o, m); if (e < be) { be = e; bo = o; bm = m; } };
  const span = Math.min(4, .6 + L * .5), n = 6; for (let m = .55; m <= 2; m *= 1.35) for (let i = -n; i <= n; i++) take(i * span / n, m);
  for (let so = span / n / 1.8, sm = .14, it = 0; it < 18 && be > .004; it++) { const was = be, o0 = bo, m0 = bm; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) take(o0 + i * so, m0 + j * sm); if (be > was * .8) { so /= 2; sm /= 2; } }
  return at(bo, bm);
}

export type HeadKind = "driver" | "wood" | "hybrid" | "iron" | "wedge" | "putter";
export const headOf = (club = "", putt = false): HeadKind => putt || club === "P" ? "putter" : /^d/i.test(club) ? "driver" : /w$/i.test(club) && /^\d/.test(club) ? "wood" : /h/i.test(club) ? "hybrid" : /^\d+i?$/i.test(club) ? "iron" : "wedge";
/** How much of a mistimed shot's miss is its start line. The rest is curve, and it lands in the same place either way. Less loft curves more. */
export const MISS_START: Record<HeadKind, number> = { driver: .4, wood: .46, hybrid: .52, iron: .6, wedge: .8, putter: 1 };
function shotBulge(shapeBulge: number, carry: number, drift: number): number {
  return Math.max(-.14 * carry, Math.min(.14 * carry, shapeBulge * carry * Math.min(1.12,.75 + carry / 640) - drift * .25));
}

// Signed midpoint offset in yards, perpendicular to the landing chord.
export function airPoint(a:Pt,b:Pt,bend:number,t:number):Pt {
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const k=4*t*(1-t)*bend/(Math.hypot(dx,dy)||1)
  return [a[0]+dx*t+dy*k,a[1]+dy*t-dx*k]
}
export function inFlight(r:ShotResult,t:number):[Pt,number] {
  if(t>=1)return [r.land,0]
  const hit=r.impact
  const f=hit?.fraction??1
  const u=hit?Math.min(f,t*f/.82):t
  const p=airPoint(r.from,hit?.target??r.land,r.bulge,u)
  const drop=hit?Math.max(0,(t-.82)/.18):0
  return [[p[0]+(r.land[0]-p[0])*drop,p[1]+(r.land[1]-p[1])*drop],4*r.apex*u*(1-u)*(1-drop)]
}
// Resolve the normal strike once per shot or preview. Distances in yards.
function landingResponse(g:Geo, land:Pt, dir:Pt, lie:Lie, club:Club, carry:number,
  apex:number, shape:string, w:Wind, source:Lie, spinScale=1) {
  const green=lie==="green" || lie==="fringe";
  const turf=lie==="tee" || lie==="fairway";
  const slope=green ? greenGrad(g,land) : turf ? slopeAt(g,land) : [0,0];
  const grade=Math.max(-.12,Math.min(.12,slope[0]*dir[0]+slope[1]*dir[1]));
  const firmness=Math.max(.65,Math.min(1.35,w.fairwayRollMult??1));
  const descent=Math.min(1.6,4*apex/Math.max(20,carry));
  const kick=Math.max(.52,Math.min(1.38,1.23-.35*descent-3*grade));
  const sh=shapeFx(shape,club);
  const wedge=/^(PW|GW|SW|LW)$/.test(club.id);
  const clean=source==="tee" || source==="fairway" || source==="fringe";
  const spin=Math.min(1.5,descent*(wedge?1.18:.7)*Math.min(1,carry/Math.max(1,club.carry))
    *(clean?1:.46)*spinScale*(shape==="Punch"?.35:1));
  const len=carry*club.roll*sh.roll*rollMult(lie)*kick*(turf?firmness:green?Math.sqrt(firmness):1);
  const check=green && !g.hole.ice ? Math.min(2.6,Math.max(0,spin-.64)*2.9) : 0;
  const side=turf ? Math.max(-.23,Math.min(.23,3*(dir[1]*slope[0]-dir[0]*slope[1]))) : 0;
  const exit:Pt=side ? norm([0,0],[dir[0]-side*dir[1],dir[1]+side*dir[0]]) : dir;
  return {len,check,exit};
}
export function simulate(g: Geo, from: Pt, lie: Lie, club: Club, power: number, aim: Pt, wind: Wind, cup: Pt, shape: string, sw?: SwingMods): ShotResult {
  const d0 = norm(from, aim); const ra = sw && club.id !== "P" ? sw.ang : 0; const d: Pt = [d0[0] * Math.cos(ra) - d0[1] * Math.sin(ra), d0[0] * Math.sin(ra) + d0[1] * Math.cos(ra)]; const right: Pt = [d[1], -d[0]];
  const swDm = sw ? sw.dm : 1;
  if (club.id === "P") {
    const want = dist(from, aim); const off = lie !== "green" ? 1.6 : 1;
    const vMul = (1 + gauss() * PUTT_SPEED_SD * off * swDm) * (sw ? sw.pm : 1); const ang = gauss() * ((PUTT_ANG_SD * Math.PI / 180) + 0.012 / Math.max(want, 0.3)) * off * swDm + (sw ? sw.ang : 0);
    const r = rollPutt(g, from, aim, cup, vMul, ang, sw ? sw.cap : undefined, wind.greenFrictionMult ?? 1);
    let final = r.end; let fl: Lie = r.holed ? "green" : lieAt(g, final); let penalty = 0; let note = r.holed ? "In the hole!" : "";
    if (fl === "water") { penalty = 1; final = waterDrop(g, r.end, from); note = "Rolled into the water. 1-stroke penalty, drop taken."; fl = lieAt(g, final); }
    else if (fl === "ob") { penalty = 1; final = from; fl = lie; note = "Out of bounds. Stroke and distance."; }
    return { from, land: from, end: r.end, final, lie: fl, penalty, holed: r.holed, note, carry: 0, total: dist(from, r.end), putt: true, apex: 0, path: r.path, bulge: 0 };
  }
  const sh = shapeFx(shape, club);
  const base = club.carry * power / 100 * (sw ? sw.pm : 1); let dm = dispMult(lie, club) * sh.disp * swDm * strain(power); if (lie === "trees" && shape === "Punch") dm *= 0.6;
  // Reuse the strike sample to keep seeded replays stable.
  const strike = gauss();
  const flyer = lie === "rough" && strike > 1.25 && (wind.roughCarryMult ?? 1) >= .98;
  const buried = (lie === "rough" && strike < -1.15) || (lie === "tall" && strike < -.7);
  const contact = flyer ? 1.055 : buried ? .925 : 1;
  const roughWeather = lie === "rough" || lie === "tall" ? (wind.roughCarryMult ?? 1) : 1;
  let carry = base * carryMult(lie, club) * roughWeather * sh.carry * contact * (1 + Math.max(-3,Math.min(3,strike)) * 0.045 * Math.sqrt(dm)) + club.sb * power / 100;
  if (lie === "trees") carry = Math.min(carry, (shape === "Punch" ? 100 : 65) + rng() * 35);
  let lat = gauss() * club.disp * base * dm * (.94 + .06 * Math.min(4,strike*strike)) + club.lr * power / 100;
  const strikeMult = contact * (1 + Math.max(-3,Math.min(3,strike)) * 0.045 * Math.sqrt(dm));
  const fx: ShotFx = { push: 0, stray: lat, slope: 0, wind: 0, contact: carry * (1 - 1 / strikeMult), uphill: 0, tail: 0, power: 0, carry: 0, lie: flyer ? "flyer" : buried ? "buried" : "", clipped: false };
  const un = uneven(g, from, d, lie); fx.uphill = -carry * un.along * 0.5; carry *= 1 - un.along * 0.5; fx.slope = -un.cross * carry * 0.6; lat -= un.cross * carry * 0.6;
  const apex = Math.max(6, club.apex * (0.55 + 0.45 * power / 100) * sh.apex * (1 + un.along * .75));
  const tail = wind.v[0] * d[0] + wind.v[1] * d[1]; const cross = wind.v[0] * right[0] + wind.v[1] * right[1];
  fx.tail = carry * (windK(tail * sh.wind, apex, carry) - 1);
  carry *= windK(tail * sh.wind, apex, carry) * tempK(wind.tempF);
  const drift = sideWind(cross * sh.wind, apex, carry);
  lat += drift;
  carry = Math.max(3, carry);
  fx.wind = drift; fx.push = -Math.sin(ra) * carry; fx.carry = carry;
  let land = elevatedLanding(g, from, d, right, carry, lat);
  if (sw && sw.land) land = sw.land;
  // Trees stop a ball flying lower than they are tall. It clears them only where its arc is above that tree,
  // so getting over a close tree line takes a high, shorter shot (High shape, more loft).
  // Wind already contributes to landing. Delay that drift until later in flight.
  // The face points the start line, then sidespin bends it further the same way. The landing spot is already set above, so this only shapes the flight.
  const miss=ra*.25*(1-MISS_START[headOf(club.id)])
  const bulge=shotBulge(sh.bulge + miss, carry, drift)
  let impact:ShotResult['impact']
  let clipped = false;
  { const L = dist(from, land); const u = norm(from, land); const skip = lie === "trees" ? 10 : 2;
    for (let k = skip; k < L - 1; k += 1.5) {
      const t = k / L;
      const p = airPoint(from,land,bulge,t);
      if (hitsTree(g, p, t, apex, from, land)) { impact={target:land,fraction:t}; land = add(add(p, u, -(1 + rng() * 3)), right, gauss() * 2); carry = Math.max(1, dist(from, land)); clipped = fx.clipped = true; break; }
    } }
  const landLie = lieAt(g, land);
  const mk = (end: Pt, final: Pt, fl: Lie, penalty: number, holed: boolean, note: string): ShotResult => ({ from, land, end, final, lie: fl, penalty, holed, note, carry: dist(from, land), total: dist(from, end), putt: false, apex, path: null, bulge, impact, fx });
  if (landLie === "ob") return mk(land, from, lie, 1, false, "Out of bounds. Stroke and distance: replay from the same spot.");
  if (landLie === "water") { const dr = waterDrop(g, land, from); return mk(land, dr, lieAt(g, dr), 1, false, "Splash! In the water. 1-stroke penalty, drop taken."); }
  const incoming = clipped || dist(from, land) < 2 ? norm(from, land) : norm(airPoint(from, land, bulge, 0.96), land); // roll leaves along the flight's arrival line, so curved shots don't kink at landing
  const response = landingResponse(g,land,incoming,landLie,club,carry,apex,shape,wind,lie,flyer?.4:1);
  const rdir=response.exit;
  const rollLen=response.len*(clipped?.1:1)*(sw?.roll??1)*(.72+.56*rng())*(flyer?1.3:buried?.8:1);
  let end = land; let endLie: Lie = landLie;
  // On the green or fringe the ball rolls with the slope: it breaks, and runs back down a slope it can't hold.
  const nearGreen = landLie === "green" || landLie === "fringe" || ((landLie === "fairway" || landLie === "rough") && dist(land, cup) < 35);
  if (!clipped && nearGreen && rollLen > 0.05) {
    const rp = checkedRoll(g,land,rdir,rollLen,response.check,cup,wind);
    const ml: Lie = lieAt(g, rp.end);
    const res = (e: Pt, fl: Lie, holed: boolean, note: string) => { const o = mk(e, e, fl, 0, holed, note); o.roll = rp.path; return o; };
    if (rp.holed) return res(cup, "green", true, "It's in! Holed from off the green.");
    if (ml === "water") { const dr = waterDrop(g, rp.end, from); const o = mk(rp.end, dr, lieAt(g, dr), 1, false, "Rolled into the water. 1-stroke penalty, drop taken."); o.roll = rp.path; return o; }
    if (ml === "ob") { const o = mk(rp.end, from, lie, 1, false, "Rolled out of bounds. Stroke and distance."); o.roll = rp.path; return o; }
    const back = dist(from, rp.end) < dist(from, land) - 1;
    const nt: Partial<Record<Lie, string>> = { sand: "In the bunker.", rough: "In the rough.", tall: "In the tall grass.", green: "On the green.", fairway: "Fairway.", fringe: "Just off the green." };
    return res(rp.end, ml, false, (back ? "Checked back. " : "") + (nt[ml] || ""));
  }
  for (let k = 0.5; k <= rollLen; k += 0.5) { const p = add(land, rdir, k); const l = lieAt(g, p); end = p; endLie = l; if (l === "water" || l === "sand" || l === "ob" || l === "trees") break; }
  if ((landLie === "green" || landLie === "fringe" || endLie === "green") && cupCheck(land, end, cup, 0.08, 2.5)) return mk(cup, cup, "green", 0, true, "It's in! Holed from off the green.");
  if (endLie === "water") { const dr = waterDrop(g, end, from); return mk(end, dr, lieAt(g, dr), 1, false, "Rolled into the water. 1-stroke penalty, drop taken."); }
  if (endLie === "ob") return mk(end, from, lie, 1, false, "Rolled out of bounds. Stroke and distance.");
  const notes: Partial<Record<Lie, string>> = { sand: "In the bunker.", trees: "In the trees. Punch-out territory.", rough: "In the rough.", tall: "In the tall grass.", green: "On the green.", fairway: "Fairway.", fringe: "Just off the green." };
  return mk(end, end, endLie, 0, false, clipped ? "Clipped the trees. " + (notes[endLie] || "") : notes[endLie] || "");
}
export const TREE_H = 25; // canopy height, yds (~75 ft)
export function expCarry(c: Club, lie: Lie): number { return (c.carry + c.sb) * carryMult(lie, c) * (lie === "trees" ? 0.8 : 1); }
export function pickClub(clubs: Club[], d: number, lie: Lie): { idx: number; power: number } {
  const P = clubs.length - 1;
  if (lie === "green" || (lie === "fringe" && d < 22)) return { idx: P, power: 100 };
  const order = clubs.map((c: Club, i: number) => i).filter((i: number) => clubs[i].id !== "P" && (lie === "tee" || clubs[i].id !== "D")).sort((a: number, b: number) => clubs[a].carry - clubs[b].carry);
  for (const i of order) { const e = expCarry(clubs[i], lie); if (e >= d) return { idx: i, power: Math.max(25, Math.min(100, Math.round(d / e * 100))) }; }
  return { idx: order[order.length - 1], power: 100 };
}
/** Yards still to play from p, along the hole rather than across the corner. */
export function toPlay(g: Geo, p: Pt): number {
  const L = g.line; let best = 1e9, rest = 0;
  for (let i = L.length - 2; i >= 0; i--) { const u = norm(L[i], L[i + 1]), s = dist(L[i], L[i + 1]); const t = Math.max(0, Math.min(s, (p[0] - L[i][0]) * u[0] + (p[1] - L[i][1]) * u[1])); const off = dist(p, add(L[i], u, t)); if (off + (s - t) + rest < best) best = off + (s - t) + rest; rest += s; }
  return best;
}
/** The next bend of the hole that is still in front of p. A forward tee can sit past the first one. */
export function aheadOf(g: Geo, p: Pt): Pt | null {
  const L = g.line; let bs = 1e9, seg = 0, on = 0;
  for (let i = 0; i < L.length - 1; i++) { const u = norm(L[i], L[i + 1]), t = Math.max(0, Math.min(dist(L[i], L[i + 1]), (p[0] - L[i][0]) * u[0] + (p[1] - L[i][1]) * u[1])), o = dist(p, add(L[i], u, t)); if (o < bs - 0.01) { bs = o; seg = i; on = t; } }
  if (seg === 0 && dist(L[0], L[1]) - on > 25) return L[1];
  for (let i = seg + 1; i < L.length; i++) if (dist(p, L[i]) > 25) return L[i];
  return null;
}
/** True when the straight line a to p would skip a corner of the hole by more than 30 yd: driving over the woods, not down the fairway. */
export function cutsCorner(g: Geo, a: Pt, p: Pt): boolean {
  const L = g.line, u = norm(a, p), d = dist(a, p); let seg = 0, bs = 1e9;
  for (let i = 0; i < L.length - 1; i++) { const v = norm(L[i], L[i + 1]), t = Math.max(0, Math.min(dist(L[i], L[i + 1]), (p[0] - L[i][0]) * v[0] + (p[1] - L[i][1]) * v[1])), o = dist(p, add(L[i], v, t)); if (o < bs) { bs = o; seg = i; } }
  if (bs > 35) return true;
  for (let i = 1; i <= seg; i++) { const t = Math.max(0, Math.min(d, (L[i][0] - a[0]) * u[0] + (L[i][1] - a[1]) * u[1])); if (dist(L[i], add(a, u, t)) > 30) return true; }
  return false;
}
/** True when a ball on this arc clears the canopy, for the centre line and a normal push or pull. */
function laneOpen(g: Geo, from: Pt, to: Pt, apex: number, spread: number): boolean {
  const u = norm(from, to), d = dist(from, to);
  for (const o of [0, -1, 1]) for (let k = 3; k < d - 1; k += 3) { const t = k / d; if (hitsTree(g, add(add(from, u, k), [u[1], -u[0]], o * spread * t), t, apex, from, to)) return false; }
  return true;
}
/** Tee-shot aim on par 4s and 5s: the furthest fairway spot this player reaches through an open lane. */
export type AimStyle = "normal" | "safe" | "bold";
const aimMemo = new Map<string, Pt | null>();
function teeAim(g: Geo, pos: Pt, clubs: Club[], maxE: number, cup: Pt, style: AimStyle = "normal"): Pt | null {
  const bold = style === "bold", safe = style === "safe";
  const key = [g.w.id, DAY_GEOS === GEOS, g.hole.n, g.hole.src ?? "", !!g.hole.tour28, pos[0].toFixed(1), pos[1].toFixed(1), Math.round(maxE), style].join("|"); const seen = aimMemo.get(key); if (seen !== undefined) return seen;
  const base = norm(pos, aheadOf(g, pos) || cup); let best: Pt | null = null, bs = 1e9; const list: [number, Pt, number][] = [];
  for (let d = maxE * 0.98; d >= Math.min(100, maxE * 0.5); d -= 6) for (let deg = bold ? -45 : -36; deg <= (bold ? 45 : 36); deg += 3) {
    const a = (deg * Math.PI) / 180, u: Pt = [base[0] * Math.cos(a) - base[1] * Math.sin(a), base[0] * Math.sin(a) + base[1] * Math.cos(a)]; const p = add(pos, u, d);
    const on = lieAt(g, p); if (on !== "fairway" && on !== "rough" && !(bold && on === "green")) continue; const w = safe ? Math.max(9, d * 0.075) : Math.max(6, d * 0.05); let edge = 0, bad = false;
    for (const q of [[u[1], -u[0]], [-u[1], u[0]], u, [-u[0], -u[1]]] as Pt[]) { const l = lieAt(g, add(p, q, w)); if (l !== "fairway") edge++; if (l === "water" || l === "ob" || l === "trees") bad = true; }
    for (const m of [1.07, 1.13]) { const q = add(pos, u, d * m), l = lieAt(g, q); if (l === "trees" || l === "ob" || l === "water" || treeAt(g, q)) edge += 2; } // leave room for one hit a little long
    let wet = 0; for (const m of [1, 1.08, 1.14]) for (const o of [-w, 0, w]) if (lieAt(g, add(add(pos, u, d * m), [u[1], -u[0]], o)) === "water") wet++; // where it can land and run out: a ball in the water costs about 100 yards
    const sc = bold ? Math.min(toPlay(g, p), dist(p, cup) + 12) + (on === "rough" ? 40 : 0) + edge * 3 + (bad ? 6 : 0) + wet * 7 // closest to the hole that still has a gap
      : safe ? toPlay(g, p) * 0.55 + (on === "rough" ? 90 : 0) + edge * 11 + (bad ? 45 : 0) + wet * 22 // short grass on every side
      : toPlay(g, p) + (on === "rough" ? 60 : 0) + edge * 7 + (bad ? 18 : 0) + wet * 12;
    if (!bold && cutsCorner(g, pos, p)) continue; list.push([sc, p, d]);
  }
  // Best-looking spots first, then hit a few dozen practice balls down each line (same luck for every line) and count trouble.
  list.sort((x, y) => x[0] - y[0]); let looked = 0; const keep = rng, calm: Wind = { mph: 0, v: [0, 0], tempF: 70 }, N = g.w.land ? 40 : 0, near: Pt[] = [];
  try {
    for (const [sc, p, d] of list) {
      if (sc >= bs || looked >= 14) break; if (near.some((q) => dist(q, p) < 7)) continue;
      const pk = pickClub(clubs, d, "tee"), c = clubs[pk.idx]; if (!laneOpen(g, pos, p, c.apex, d * 0.03)) continue; looked++; near.push(p);
      let hit = 0; rng = mulberry(4242); for (let i = 0; i < N; i++) { const r = simulate(g, pos, "tee", c, pk.power, p, calm, cup, "Straight"); if (r.impact) hit++; else if (r.lie === "trees") hit += 0.4; if (r.penalty) hit += bold ? 0.5 : 1; }
      let over = 0; if (!bold && g.w.land) { const v = norm(pos, p); for (let k = 6; k < d; k += 6) if (treeTop(g, add(pos, v, k)) > 5) over++; } // play around the woods, not over them
      const t = sc + (N ? hit / N : 0) * (bold ? 60 : safe ? 260 : 170) + Math.min(18, over * 2); if (t < bs) { bs = t; best = p; }
    }
  } finally { rng = keep; }
  if (aimMemo.size > 200) aimMemo.clear(); aimMemo.set(key, best); return best;
}
/** Tee aim for the Safe and Bold buttons. Null when this hole has no such line. */
export function styledAim(g: Geo, pos: Pt, clubs: Club[], cup: Pt, style: AimStyle): Pt | null {
  let maxE = 0; for (const c of clubs) if (c.id !== "P") maxE = Math.max(maxE, expCarry(c, "tee"));
  return style === "normal" ? defaultAim(g, pos, "tee", clubs, cup) : (() => {
    const p = teeAim(g, pos, clubs, maxE, cup, style); if (!p || style !== "bold") return p;
    const base = defaultAim(g, pos, "tee", clubs, cup); return dist(p, cup) < dist(base, cup) - 7 ? p : null; // bold has to buy something
  })();
}
/** Where a normal strike finishes after it lands: middle and far end of the roll, and whether water is in reach. */
function checkedRoll(g:Geo, land:Pt, dir:Pt, len:number, check:number, cup:Pt, w:Wind) {
  const hop=check>0 ? Math.min(.55,len*.42,dist(land,cup)*.5) : 0;
  const first=add(land,dir,hop);
  const start=hop && lieAt(g,first)==="green" ? first : land;
  const remain=len-dist(start,land)-check;
  const r=rollPutt(g,start,add(start,dir,remain),cup,1,0,[.07,2.2],w.greenFrictionMult??1);
  if(start!==land) for(let i=5;i>=0;i--)r.path.unshift(add(land,dir,hop*i/6));
  return r;
}
export function rolloutInfo(g: Geo, from: Pt, di: DispEllipse, c: Club, shape: string, w: Wind, cup: Pt): { end: Pt; far: Pt; wet: boolean } | null {
  const land = di.center, l = lieAt(g, land); if (l === "water" || l === "ob") return null;
  const carry = dist(from,land), incoming=norm(airPoint(from,land,di.bulge,.96),land);
  const {len,check,exit:dir}=landingResponse(g,land,incoming,l,c,carry,di.apex,shape,w,di.source??"fairway");
  if(len<2.5 && !check)return null;
  const near=l==="green" || l==="fringe" || ((l==="fairway" || l==="rough") && dist(land,cup)<35);
  const roll=(k:number):Pt=>near ? checkedRoll(g,land,dir,len*k,check,cup,w).end : add(land,dir,len*k);
  const end = roll(1), far = roll(1.28), right: Pt = [dir[1], -dir[0]]; let wet = false;
  for (let k = 0; k <= 1.001 && !wet; k += 0.1) for (const o of [-0.7, 0, 0.7]) if (lieAt(g, add(add(land, dir, len * 1.28 * k), right, di.rx * o)) === "water") wet = true;
  return { end, far, wet };
}
/** Why the tee club isn't driver: the first thing a driver on this line would find. Distances are from the tee. */
export function teeReason(g: Geo, pos: Pt, aim: Pt, clubs: Club[], idx: number): string {
  const long = clubs.filter((c) => c.id !== "P").sort((a, b) => b.carry - a.carry)[0], c = clubs[idx]; if (!long || !c || c.id === "P" || c.id === long.id) return "";
  const d = dist(pos, aim), u = norm(pos, aim), r: Pt = [u[1], -u[0]], reach = expCarry(long, "tee") * 1.12; if (reach < d + 8) return "";
  let rough = 0;
  for (let k = d + 6; k <= reach; k += 3) for (const o of [0, -0.06, 0.06]) { const l = lieAt(g, add(add(pos, u, k), r, o * k)), at = Math.round(k / 5) * 5;
    if (l === "water") return `water at ${at}`; if (l === "ob") return `out of bounds at ${at}`; if (l === "trees") return `trees at ${at}`; if (l === "sand") return `bunker at ${at}`; if (l === "rough" && o === 0 && !rough) rough = at; }
  return rough ? `fairway runs out at ${rough}` : "best angle to the green";
}
export function defaultAim(g: Geo, pos: Pt, lie: Lie, clubs: Club[], cup: Pt, plain = false): Pt {
  const dp = dist(pos, cup);
  if (lie === "green" || (lie === "fringe" && dp < 22)) return add(cup, norm(pos, cup), Math.min(0.35, dp * 0.35));
  let maxE = 0; for (const c of clubs) if (c.id !== "P" && (lie === "tee" || c.id !== "D")) maxE = Math.max(maxE, expCarry(c, lie));
  if (g.hole.tour28 && lie==="tee" && [2,3,8].includes(g.hole.n)) {
    const target = safeElbow(g,pos,maxE);
    if(target) return target;
  }
  if (g.hole.tour28 && lie === "tee" && g.hole.n === 8 && dist(pos, [38, 172]) <= maxE * 1.02 && dist(pos, [38, 172]) < dist(pos, cup) - 20) return [38, 172]; // 2028: tested conservative line (97/100 fairway in ChatGPT review)
  if (g.hole.tour28 && lie === "tee" && (g.hole.n === 13 || g.hole.n === 8)) { const t = safeLand(g, pos, maxE, cup); if (t) return t; } // 2028: shorter hitters get a dry landing line on 13
  if (!plain && lie === "tee" && g.hole.par >= 4 && !g.hole.ice) { const t = teeAim(g, pos, clubs, maxE, cup); if (t) return t; } // down the fairway, not across the corner
  if (dp <= maxE * 1.02) return cup;
  const L = g.line; let best: Pt | null = null;
  for (let i = 0; i < L.length - 1; i++) { const s = dist(L[i], L[i + 1]); for (let k = 0; k <= s; k += 2) { const p = add(L[i], norm(L[i], L[i + 1]), k); if (p[1] > pos[1] && dist(p, pos) <= maxE * 0.98) best = p; } }
  return best || add(pos, norm(pos, cup), maxE * 0.98);
}
export function greenFrontBack(g: Geo, from: Pt): [number, number] | null {
  const u = norm(from, g.center); const ds: number[] = [];
  for (const r of g.green.rings) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; const ex = b[0] - a[0], ey = b[1] - a[1]; const den = u[0] * ey - u[1] * ex; if (Math.abs(den) < 1e-9) continue; const t = ((a[0] - from[0]) * ey - (a[1] - from[1]) * ex) / den; const s = ((a[0] - from[0]) * u[1] - (a[1] - from[1]) * u[0]) / den; if (t > 0 && s >= 0 && s <= 1) ds.push(t); }
  if (ds.length < 2) return null; return [Math.min(...ds), Math.max(...ds)];
}

export interface View { cx: number; cy: number; s: number; }
export function computeView(g: Geo, mode: "hole" | "green", pos: Pt, tee: Pt, cup: Pt, W: number, H: number): View {
  if (mode === "green") { const c: Pt = [(pos[0] + cup[0]) / 2, (pos[1] + cup[1]) / 2]; const span = Math.max(dist(pos, cup) * 1.5 + 14, 36); const sg = Math.min(W, H - 240) / span; return { cx: c[0], cy: c[1] + 36 / sg, s: sg }; }
  const pastTee = pos[1] > tee[1] + 25;
  const y0 = (pastTee ? pos[1] : Math.min(tee[1], pos[1])) - 20;
  const y1 = Math.max(g.ymax, cup[1] + 18) + 22;
  const fr = g.hole.fr;
  const x0 = Math.min(g.xmin, pos[0], pastTee ? pos[0] : tee[0]) - 18;
  const x1 = Math.max(g.xmax, pos[0], pastTee ? pos[0] : tee[0]) + 18;
  const minSatScale = fr && fr[2] > 0 ? (W / fr[2]) * 0.94 : 0;
  const fitY = (H - 210) / Math.max(60, y1 - y0);
  const fitX = W / Math.max(50, x1 - x0);
  const s = Math.min(fitX, Math.max(fitY, Math.min(fitX, minSatScale)));
  let cx = (x0 + x1) / 2;
  if (fr && fr[2] > 0 && W / s <= fr[2]) {
    const halfW = W / (2 * s);
    cx = Math.max(fr[0] + halfW, Math.min(fr[0] + fr[2] - halfW, cx));
  }
  const cy = (y0 + y1) / 2 + 34 / s;
  return { cx, cy, s };
}

// ---------- weather: NWS hourly forecast for Newport NH, captured when the page was built ----------

export interface LogEntry { text: string; }
export type SGCat = "OTT" | "APP" | "ARG" | "PUTT";
export interface SGTotals { ott: number; app: number; arg: number; putt: number; total: number; }
export const ZERO_SG: SGTotals = { ott: 0, app: 0, arg: 0, putt: 0, total: 0 };
// PGA Tour baseline interpolation (from python_strokes_gained tables; values are estimates)
export const SG_TBL: Record<string, [number, number][]> = {
  green: [[1, 1.001], [3, 1.053], [5, 1.256], [8, 1.515], [10, 1.626], [15, 1.797], [20, 1.878], [30, 1.988], [40, 2.09], [60, 2.24], [90, 2.42]],
  fairway: [[10, 2.18], [20, 2.40], [40, 2.60], [60, 2.70], [80, 2.75], [100, 2.80], [120, 2.85], [150, 2.945], [175, 3.04], [200, 3.16], [250, 3.44], [300, 3.68], [400, 4.02]],
  rough: [[10, 2.34], [20, 2.59], [40, 2.78], [60, 2.91], [80, 2.96], [100, 3.02], [120, 3.08], [150, 3.19], [175, 3.29], [200, 3.42], [250, 3.70], [300, 3.96], [400, 4.30]],
  sand: [[10, 2.43], [20, 2.53], [40, 2.82], [60, 3.15], [80, 3.24], [100, 3.23], [150, 3.35], [200, 3.55]],
  tee: [[100, 2.92], [150, 2.98], [200, 3.12], [250, 3.38], [300, 3.65], [350, 3.85], [400, 3.99], [450, 4.17], [500, 4.41], [550, 4.65]],
};
export function sgExpected(lie: Lie, distYd: number): number {
  const key = lie === "green" ? "green" : lie === "sand" ? "sand" : lie === "tee" ? "tee" : (lie === "fairway" || lie === "fringe") ? "fairway" : "rough";
  const val = lie === "green" ? distYd * 3 : distYd;
  const pts = SG_TBL[key];
  if (val <= pts[0][0]) return pts[0][1];
  const last = pts[pts.length - 1];
  if (val >= last[0]) { const prev = pts[pts.length - 2]; return last[1] + ((last[1] - prev[1]) / (last[0] - prev[0])) * (val - last[0]); }
  for (let i = 0; i < pts.length - 1; i++) {
    if (val >= pts[i][0] && val <= pts[i + 1][0]) {
      const t = (val - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
      return pts[i][1] + t * (pts[i + 1][1] - pts[i][1]);
    }
  }
  return last[1];
}
export function shotSG(startLie: Lie, startYd: number, endLie: Lie, endYd: number, holed: boolean, penalty: number, par: number, strokeNum: number): { cat: SGCat; val: number } {
  const cat: SGCat = startLie === "green" ? "PUTT" : (startLie === "tee" && strokeNum === 1 && par >= 4) ? "OTT" : startYd <= 30 ? "ARG" : "APP";
  const e0 = sgExpected(startLie, startYd);
  const e1 = holed ? 0 : sgExpected(endLie, endYd);
  return { cat, val: e0 - e1 - (1 + penalty) };
}
export function sumSG(hs: HoleRec[]): SGTotals {
  let ott = 0, app = 0, arg = 0, putt = 0;
  for (const h of hs) { if (!h.sg) continue; ott += h.sg.ott; app += h.sg.app; arg += h.sg.arg; putt += h.sg.putt; }
  return { ott, app, arg, putt, total: ott + app + arg + putt };
}
export function fmtSG(v: number): string { return (v >= 0 ? "+" : "") + v.toFixed(2); }
export interface Prefs { teeIdx?: number; swingMode?: string; diff?: string; autoFly?: boolean; gimme?: boolean; format?: string; }

export interface BallState { pos: Pt; lie: Lie; strokes: number; putts: number; holed: boolean; log: LogEntry[]; trails: [Pt, Pt, Pt, number?, ShotResult["impact"]?][]; fir: boolean | null; gir: boolean; sg: SGTotals; }
export interface HoleRec { playedOrder?: number; score: number | null; putts: number | null; fir: boolean | null; gir: boolean | null; sg?: SGTotals; }
export interface Player { name: string; color: string; clubs: Club[]; holes: HoleRec[]; ball: BallState; }
export interface Anim { t0: number; r: ShotResult; d1: number; d2: number; args?: SimArgs; spun?: boolean; }
export function scoreName(diff: number): string { const n: Record<string, string> = { "-3": "Albatross", "-2": "Eagle", "-1": "Birdie", "0": "Par", "1": "Bogey", "2": "Double bogey", "3": "Triple bogey" }; return n[String(diff)] || (diff > 0 ? "+" + diff : String(diff)); }
export function fmtDist(y: number, onGreen: boolean): string { return onGreen && y < 30 ? Math.round(y * 3) + " ft" : Math.round(y) + " yds"; }
export function newBall(p: Pt): BallState { return { pos: p, lie: "tee", strokes: 0, putts: 0, holed: false, log: [], trails: [], fir: null, gir: false, sg: { ...ZERO_SG } }; }
export function emptyHoles(): HoleRec[] { return GEOS.map(() => ({ score: null, putts: null, fir: null, gir: null })); }
export function dateSeed(): number { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
export function dailyPin(h: HoleRaw): number { const r = mulberry(dateSeed() * 31 + h.n * 977); r(); return Math.floor(r() * h.pins.length); }

export const DARK = "rgba(22,24,23,0.82)";

export const SHAPES = ["Straight", "Draw", "Fade", "Punch", "High"];
export function shapeFx(shape: string, c: Club): { carry: number; roll: number; apex: number; disp: number; wind: number; bulge: number } {
  if (shape === "Draw") return { carry: 0.99, roll: 1.35, apex: 0.95, disp: 1.05, wind: 1, bulge: 0.06 };
  if (shape === "Fade") return { carry: 0.97, roll: 0.7, apex: 1.05, disp: 0.95, wind: 1, bulge: -0.05 };
  if (shape === "Punch") return { carry: 0.85, roll: 2, apex: 0.45, disp: 0.85, wind: 0.5, bulge: 0 };
  if (shape === "High") return WEDGES.indexOf(c.id) >= 0 ? { carry: 0.7, roll: 0.25, apex: 1.7, disp: 1.25, wind: 1.3, bulge: 0 } : { carry: 0.95, roll: 0.6, apex: 1.35, disp: 1.1, wind: 1.2, bulge: 0 };
  return { carry: 1, roll: 1, apex: 1, disp: 1, wind: 1, bulge: 0 };
}
export function uneven(g: Geo, from: Pt, d: Pt, lie: Lie): { along: number; cross: number } {
  if (lie === "tee" || lie === "green" || lie === "water") return { along: 0, cross: 0 };
  const sl = slopeAt(g, from); const right: Pt = [d[1], -d[0]];
  const cl = (x: number) => Math.max(-0.15, Math.min(0.15, x));
  return { along: cl(sl[0] * d[0] + sl[1] * d[1]), cross: cl(sl[0] * right[0] + sl[1] * right[1]) };
}
export function unevenText(u: { along: number; cross: number }): string {
  const parts: string[] = [];
  if (Math.abs(u.along) > 0.03) parts.push((u.along > 0 ? "uphill lie (higher, shorter)" : "downhill lie (lower, runs out)") + " " + Math.round(Math.abs(u.along) * 100) + "%");
  if (Math.abs(u.cross) > 0.03) parts.push((u.cross > 0 ? "ball above your feet (pulls left)" : "ball below your feet (pushes right)") + " " + Math.round(Math.abs(u.cross) * 100) + "%");
  return parts.join(", ");
}
export function expStrokes(lie: Lie, d: number): number {
  if (lie === "green") { const ft = d * 3; return ft < 3 ? 1.04 : ft < 6 ? 1.35 : ft < 10 ? 1.6 : ft < 20 ? 1.85 : ft < 35 ? 2.0 : ft < 60 ? 2.15 : 2.3; }
  const base = d < 30 ? 2.25 + 0.012 * d : 2.35 + 0.0065 * d;
  const add2: Record<Lie, number> = { tee: 0, fairway: 0, fringe: -0.1, rough: 0.3, sand: 0.5, trees: 0.9, green: 0, water: 1, ob: 1, tall: 0.55 };
  return base + add2[lie];
}
export interface Advice { aim: Pt; idx: number; power: number; text: string; }
export function caddieAdvice(g: Geo, b: BallState, lie: Lie, clubs: Club[], wind: Wind, cup: Pt, shape: string): Advice {
  const P = clubs.length - 1; const dp = dist(b.pos, cup);
  if (lie === "green" || (lie === "fringe" && dp < 22)) {
    const aim = readPutt(g, b.pos, cup, undefined, wind.greenFrictionMult ?? 1); const d = norm(b.pos, cup); const right: Pt = [d[1], -d[0]];
    const o = (aim[0] - cup[0]) * right[0] + (aim[1] - cup[1]) * right[1]; const inch = Math.round(Math.abs(o) * 36);
    const dz = (greenZ(g, cup) - greenZ(g, b.pos)) * 12;
    const brk = inch < 2 ? "Straight putt: aim inside the cup" : "Aim " + (inch >= 24 ? (inch / 12).toFixed(1) + " ft" : inch + " in.") + " " + (o > 0 ? "right" : "left") + " of the cup";
    return { aim, idx: P, power: 100, text: brk + ". It plays " + (Math.abs(dz) < 1 ? "level" : (dz > 0 ? "uphill " : "downhill ") + Math.abs(dz).toFixed(0) + " in.") + ", so " + (dz > 2 ? "give it a firm rap." : dz < -2 ? "just die it at the hole." : "roll it a foot past.") };
  }
  const N = 14; const sims = (aim: Pt, idx: number, pw: number) => {
    let E = 0, haz = 0, sand = 0, trees = 0, green = 0;
    for (let i = 0; i < N; i++) { const r = simulate(g, b.pos, lie, clubs[idx], pw, aim, wind, cup, shape); const dd = dist(r.final, cup); E += r.holed ? 1 : 1 + r.penalty + expStrokes(r.lie, dd); if (r.penalty) haz++; if (r.lie === "sand") sand++; if (r.lie === "trees") trees++; if (r.lie === "green" || r.holed) green++; }
    return { E: E / N, haz: haz / N, sand: sand / N, trees: trees / N, green: green / N };
  };
  const toCup = norm(b.pos, cup); const rot = (v: Pt, deg: number): Pt => { const a = deg * Math.PI / 180; return [v[0] * Math.cos(a) + v[1] * Math.sin(a), -v[0] * Math.sin(a) + v[1] * Math.cos(a)]; };
  const dists: number[] = [];
  clubs.forEach((c: Club) => { if (c.id === "P" || (c.id === "D" && lie !== "tee")) return; const e = expCarry(c, lie) * 1.03; if (e < dp - 8) dists.push(e); });
  dists.push(dp);
  let best: { aim: Pt; idx: number; pw: number; r: number; th: number; s: { E: number; haz: number; sand: number; trees: number; green: number } } | null = null;
  let aggr: { r: number; idx: number; s: { E: number; haz: number; sand: number; trees: number; green: number } } | null = null;
  const lineAim = defaultAim(g, b.pos, lie, clubs, cup); const bearings: Pt[] = [toCup, rot(toCup, -7), rot(toCup, 7), rot(toCup, -14), rot(toCup, 14)];
  if (dp > 260) bearings.push(norm(b.pos, lineAim), rot(norm(b.pos, lineAim), -7), rot(norm(b.pos, lineAim), 7));
  for (const r of dists) bearings.forEach((dir: Pt, bi: number) => {
    const aim = r >= dp - 0.5 && bi === 0 ? cup : add(b.pos, dir, r); const info = playsLikeInfo(g, b.pos, aim, wind); const pk = pickClub(clubs, info.pl, lie);
    const s2 = sims(aim, pk.idx, pk.power);
    if (!best || s2.E < best.s.E) best = { aim, idx: pk.idx, pw: pk.power, r, th: bi, s: s2 };
    if (bi === 0 && (!aggr || r > aggr.r)) aggr = { r, idx: pk.idx, s: s2 };
  });
  const bb = best as unknown as { aim: Pt; idx: number; pw: number; r: number; th: number; s: { E: number; haz: number; sand: number; trees: number; green: number } };
  const ag = aggr as unknown as { r: number; idx: number; s: { E: number; haz: number; sand: number; trees: number; green: number } };
  const info = playsLikeInfo(g, b.pos, bb.aim, wind); const c = clubs[bb.idx];
  const dz = Math.round(info.dzFt); const tail = wind.v[0] * toCup[0] + wind.v[1] * toCup[1];
  const plays = "Plays " + Math.round(info.pl) + (Math.abs(dz) >= 3 ? (dz > 0 ? ", up " + dz + " ft" : ", down " + (-dz) + " ft") : "") + (wind.mph >= 4 ? (tail > 2 ? ", wind helping" : tail < -2 ? ", into the wind" : ", crosswind") : "") + ".";
  let why = "";
  if (ag && bb.r < ag.r - 15 && ag.s.haz + ag.s.trees * 0.6 > bb.s.haz + bb.s.trees * 0.6 + 0.08) why = "Lay up: going for it with the " + clubs[ag.idx].name + " finds trouble " + Math.round((ag.s.haz + ag.s.trees) * 100) + "% of the time.";
  else if (bb.th > 0) { const side = bb.th % 2 === 1 ? "left" : "right"; why = "Favor the " + side + " side: it keeps " + (bb.s.haz < 0.05 ? "the hazards" : "most misses") + " out of play."; }
  else if (bb.r >= dp - 0.5) why = "Go at the flag: you find the green about " + Math.round(bb.s.green * 100) + "% of the time from here.";
  else why = "Straight down the middle leaves the best next shot.";
  const un = unevenText(uneven(g, b.pos, norm(b.pos, bb.aim), lie));
  return { aim: bb.aim, idx: bb.idx, power: bb.pw, text: c.name + (bb.pw < 100 ? " at " + bb.pw + "%" : "") + (dist(b.pos, bb.aim) > expCarry(c, lie) + 40 ? ", as far as it goes. " : " to " + Math.round(dist(b.pos, bb.aim)) + " yds. ") + why + " " + plays + (un ? " Watch the " + un + "." : "") };
}
export interface RoundRec { id: string; date: string; player: string; tee: number; holes: HoleRec[]; }
export interface Stats { holes: number; score: number; par: number; firHit: number; firOpp: number; gir: number; putts: number; byPar: Record<number, [number, number]>; }
export function statsOf(hs: HoleRec[]): Stats {
  const st: Stats = { holes: 0, score: 0, par: 0, firHit: 0, firOpp: 0, gir: 0, putts: 0, byPar: { 3: [0, 0], 4: [0, 0], 5: [0, 0] } };
  hs.forEach((h: HoleRec, i: number) => { if (h.score === null) return; const par = COURSE.H[i].par; st.holes++; st.score += h.score; st.par += par; st.putts += h.putts || 0; if (h.gir) st.gir++; if (h.fir !== null) { st.firOpp++; if (h.fir) st.firHit++; } st.byPar[par][0] += h.score; st.byPar[par][1]++; });
  return st;
}
export interface TroubleHole { n: number; par: number; rounds: number; avg: number; }
export function troubleHolesOf(rds: RoundRec[], curHoles?: HoleRec[]): TroubleHole[] {
  const byH: number[][] = COURSE.H.map(() => []);
  const all = curHoles ? rds.concat([{ id: "cur", date: "", player: "", tee: 1, holes: curHoles }]) : rds;
  for (const r of all) {
    for (let i = 0; i < Math.min(r.holes.length, COURSE.H.length); i++) {
      const sc = r.holes[i]?.score;
      if (sc !== null && sc !== undefined) byH[i].push(sc - COURSE.H[i].par);
    }
  }
  const out: TroubleHole[] = [];
  for (let i = 0; i < byH.length; i++) {
    if (byH[i].length) out.push({ n: COURSE.H[i].n, par: COURSE.H[i].par, rounds: byH[i].length, avg: byH[i].reduce((a, b) => a + b, 0) / byH[i].length });
  }
  return out.sort((a, b) => b.avg - a.avg);
}
export function pointFromGreen(g: Geo, yards: number): Pt { return teePos(g, Math.max(0, yards)); }
export interface Mesh { hole: number; nx: number; ny: number; v: number[][]; }


// ---------- inspired by classic console golf games: swing styles, difficulty, golfer career, challenges, commentary ----------
export interface SwingMods { pm: number; ang: number; dm: number; land?: Pt; roll?: number; cap?: [number, number]; }
export interface SimArgs { from: Pt; lie: Lie; club: Club; power: number; aim: Pt; wind: Wind; cup: Pt; shape: string; mods: SwingMods; }
export const SWING_MODES = ["Easy", "3-Click", "Swipe"];
export const DIFFS = ["Beginner", "Amateur", "Pro", "Tour"];
export const DIFF_DM: Record<string, number> = { Beginner: 0.65, Amateur: 0.85, Pro: 1, Tour: 1.15 };
export const METER_TOL: Record<string, number> = { Beginner: 0.07, Amateur: 0.045, Pro: 0.03, Tour: 0.018 };
export const SWIPE_SENS: Record<string, [number, number]> = { Beginner: [0.25, 0.08], Amateur: [0.4, 0.05], Pro: [0.55, 0.03], Tour: [0.7, 0.015] };
export const SPIN_MAX: Record<string, number> = { Beginner: 0.08, Amateur: 0.06, Pro: 0.03, Tour: 0 };
export const XP_MULT: Record<string, number> = { Beginner: 0.5, Amateur: 1, Pro: 1.5, Tour: 2 };
export const PUTT_SPEED_SD = 0.022; // one-sigma speed error of a putt, before difficulty and golfer scaling
export const PUTT_ANG_SD = 0.55; // one-sigma line error in degrees
export const PUTT_DM: Record<string, number> = { Beginner: 0.5, Amateur: 0.8, Pro: 1.7, Tour: 2.1 };
export const PUTT_CAP: Record<string, [number, number]> = { Beginner: [.28, 2.6], Amateur: [.22, 2.3], Pro: [.165, 2.05], Tour: [.11, 1.8] }; // the hole: 10, 8, 6 and 4 inches either side of the middle, drawn as the faint ring round a real-size hole; then the fastest ball (yd/s) that still drops over the middle. A real hole takes about 1.7
export const PUTT_SNAP: Record<string, number> = { Beginner: 0.14, Amateur: 0.1, Pro: 0.06, Tour: 0.03 }; // meter/pad: error inside this share of the putt distance counts as perfect pace
export const PUTT_GIMME = 1; // yds = 3 ft
export const PUTT_SCALE = 0.8;
// A putt = a direction (the aim point) plus a roll length in feet on the putt control; the break is applied by the green itself.
export function puttAimPoint(pos: Pt, aim: Pt, ft: number, cup: Pt): Pt { const d = dist(pos, aim) < 0.05 ? norm(pos, cup) : norm(pos, aim); return add(pos, d, Math.max(0.2, ft / 3)); }
export function puttSetup(g: Geo, pos: Pt, cup: Pt, diff: string, frictionMult = 1): { aim: Pt; ft: number } {
  const a = readPutt(g, pos, cup, PUTT_CAP[diff], frictionMult);
  return { aim: a, ft: dist(pos, a) * 3 };
} // on the meter and the swing pad, the aimed putt distance sits at 80%
export const PAD_FULL = 0.42; // fraction of the swing pad's height that equals a full (100%) backswing
export function snapPace(raw: number, diff: string): number { const t = PUTT_SNAP[diff] ?? 0.06; const e = raw - 1; return Math.abs(e) <= t ? 1 : 1 + e - Math.sign(e) * t; }
/** Swinging past 100%: how much wider shots spray, and how much smaller the meter's yellow gets. Up to 109% it's a fair gamble. From 110% it gets wild fast. */
export const MAX_POWER = 115;
export const strain = (power: number): number => { const o = power - 100; return o <= 0 ? 1 : o < 10 ? 1 + o * .045 : 1.75 + (o - 10) * .1; };
export function meterOutcome(pPos: number, accPos: number, diff: string, putt: boolean): { power: number; mods: SwingMods; note: string } {
  const tol = METER_TOL[diff] ?? 0.03; const ex = Math.sign(accPos) * Math.max(0, Math.abs(accPos) - tol);
  const ang = -ex * (putt ? 0.15 : 0.45);
  let dm = 1; if (Math.abs(accPos) <= tol * 0.5) dm *= 0.85;
  const note = Math.abs(accPos) <= tol ? "pure strike" : accPos > 0 ? "tapped early, leaked right" : "tapped late, pulled left";
  if (putt) return { power: 100, mods: { pm: Math.sqrt(Math.max(0.02, snapPace(pPos / PUTT_SCALE, diff))), ang, dm }, note };
  return { power: Math.round(Math.max(0.05, Math.min(1.2, pPos)) * 100), mods: { pm: 1, ang, dm }, note: pPos >= 1.1 ? "overswing, " + note : note };
}
export function swipeOutcome(back: number, fwdAng: number, fwdSec: number, diff: string, putt: boolean): { power: number; mods: SwingMods; note: string } {
  const sv = SWIPE_SENS[diff] ?? [0.55, 0.03]; const k = putt ? sv[0] * 0.35 : sv[0];
  const ex = Math.sign(fwdAng) * Math.max(0, Math.abs(fwdAng) - sv[1] * (putt ? 2 : 1));
  let pw = Math.max(0.05, Math.min(1.15, back)); let dm = 1;
  let note = ex === 0 ? "on line" : ex > 0 ? "swiped right, pushed" : "swiped left, pulled";
  if (fwdSec > 0.6) { pw *= Math.max(0.75, 1 - (fwdSec - 0.6) * 0.5); dm *= 1.2; note += ", slow tempo"; }
  if (!putt && pw > 1) { dm *= 1 + (pw - 1) * 5; note = "overswing, " + note; }
  if (putt) return { power: 100, mods: { pm: Math.sqrt(Math.max(0.02, snapPace(pw / PUTT_SCALE, diff))), ang: -ex * k, dm: dm * 0.8 }, note };
  return { power: Math.round(Math.min(1.1, pw) * 100), mods: { pm: 1, ang: -ex * k, dm }, note };
}
export interface Attrs { pow: number; acc: number; sg: number; putt: number; }
export interface Golfer { xp: number; pts: number; a: Attrs; done: string[]; }
export const GOLFER0: Golfer = { xp: 0, pts: 0, a: { pow: 60, acc: 60, sg: 60, putt: 60 }, done: [] };
export const ATTR_NAMES: [keyof Attrs, string, string][] = [["pow", "Power", "how far every club carries"], ["acc", "Accuracy", "spread on full shots"], ["sg", "Short game", "spread inside 100 yds, wedges and sand"], ["putt", "Putting", "speed and line control"]];
export const XP_PER_LEVEL = 300;
export const HOLE_CARD_MS = 2500;
export const HUD_BG = "rgba(16,18,17,0.80)";
export function levelOf(xp: number): number { return 1 + Math.floor(xp / XP_PER_LEVEL); }
export function addXp(gf: Golfer, xp: number, milestone?: string): Golfer {
  if (milestone && gf.done.indexOf(milestone) >= 0) return gf;
  const nx = gf.xp + Math.round(xp); const gained = levelOf(nx) - levelOf(gf.xp);
  return { ...gf, xp: nx, pts: gf.pts + gained * 2, done: milestone ? gf.done.concat([milestone]) : gf.done };
}
export function attrK(v: number): number { return 1 + (70 - v) * 0.012; }
export function powK(v: number): number { return 1 + (v - 70) * 0.0025; }
export function attrMods(a: Attrs, club: Club, d: number, lie: Lie): { pm: number; dm: number } {
  if (club.id === "P") return { pm: 1, dm: 1 + (attrK(a.putt) - 1) * 0.5 };
  const short = d < 100 || lie === "sand" || WEDGES.indexOf(club.id) >= 0;
  return { pm: powK(a.pow), dm: short ? attrK(a.sg) : attrK(a.acc) };
}
export const MILESTONES: [string, string, number][] = [["birdie", "Make a birdie", 100], ["eagle", "Make an eagle", 250], ["round", "Finish an 18-hole round", 100], ["b100", "Break 100 over 18 holes", 150], ["b90", "Break 90 over 18 holes", 250], ["b80", "Break 80 over 18 holes", 400], ["fir50", "Hit half your fairways in an 18-hole round", 150], ["gir8", "8+ greens in regulation in a round", 200], ["sf36", "36+ Stableford points in a round", 250], ["ctp10", "Closest to the pin: inside 10 ft", 150], ["ld250", "Long drive: 250+ yds in the fairway", 150], ["tourpar", "Par or better on a hole at Tour difficulty", 100], ["click", "Pure strike with the 3-click meter", 50], ["swipe", "Pure, on-line swipe swing", 50]];
export function msXp(id: string): number { const m = MILESTONES.find((x: [string, string, number]) => x[0] === id); return m ? m[2] : 0; }
export function holeXp(score: number, par: number, diff: string): number { const d = score - par; const base = d <= -2 ? 100 : d === -1 ? 50 : d === 0 ? 25 : d === 1 ? 12 : 5; return Math.round(base * (XP_MULT[diff] ?? 1)); }
export function stablefordPts(score: number, par: number): number { return Math.max(0, 2 - (score - par)); }
export interface ChShot { p: number; v: number | null; ok: boolean; end: Pt; }
export interface Challenge { kind: "ctp" | "ld"; hole: number; balls: number; shots: ChShot[]; done: boolean; }
export function chBest(c: Challenge, p: number): number | null { const v = c.shots.filter((x: ChShot) => x.p === p && x.ok && x.v !== null).map((x: ChShot) => x.v as number); if (!v.length) return null; return c.kind === "ctp" ? Math.min(...v) : Math.max(...v); }
export function fmtCh(c: Challenge, v: number | null): string { if (v === null) return "-"; return c.kind === "ctp" ? (v * 3 < 100 ? Math.round(v * 3) + " ft" : Math.round(v) + " yds") : Math.round(v) + " yds"; }
export function pickOne(a: string[]): string { return a[Math.floor(rng() * a.length)]; }
export function commentLine(r: ShotResult, o: { tee: boolean; par: number; strokes: number; dCup: number }): string {
  if (r.holed) return pickOne(o.strokes === 1 ? ["Are you kidding me? An ace!", "Hole in one! Drinks are on you."] : o.strokes - o.par <= -1 ? ["That's how you score.", "Drained it. Beautiful.", "Right in the heart of the cup."] : ["Gets it in the hole.", "Tidy finish.", "That'll do."]);
  if (r.penalty > 0) return pickOne(r.note.toLowerCase().indexOf("water") >= 0 ? ["Oh no, that's wet.", "The fish are going to enjoy that one.", "Splash. That's going to hurt."] : ["That one's gone. Reload.", "Way off line. Stroke and distance."]);
  const ft = o.dCup * 3;
  if (r.putt) return ft < 2 ? pickOne(["Leaves a tap-in.", "Lagged it close."]) : ft < 6 ? pickOne(["Burned the edge.", "Just missed. Knee-knocker coming back."]) : pickOne(["Speed was off on that one.", "Didn't play enough break.", "Still a long way to go."]);
  if (o.tee && o.par >= 4) {
    if (r.lie === "fairway") return r.total > 260 ? pickOne(["Absolutely crushed it!", "Bombed, and in the short grass."]) : pickOne(["Right down the middle.", "Fairway found. Good start.", "Nice and safe."]);
    if (r.lie === "trees") return pickOne(["Into the trees. Tough break.", "Timber! That's in the woods."]);
    if (r.lie === "sand") return "Found the fairway bunker.";
    return pickOne(["Missed the fairway. Rough lie.", "A little offline, in the rough."]);
  }
  if (r.lie === "green") return ft < 10 ? pickOne(["Stuffed it! Great look at it.", "Dart! That's tight.", "Fantastic approach."]) : ft < 30 ? pickOne(["On the dance floor.", "Safely on the green."]) : pickOne(["Green found, long putt left.", "On, but a long way away."]);
  if (r.lie === "fringe") return pickOne(["Just off the edge.", "On the fringe. Putter or chip?"]);
  if (r.lie === "sand") return pickOne(["In the sand. Up and down from here?", "Bunker. Open the face."]);
  if (r.lie === "trees") return pickOne(["Trouble. That's in the trees.", "Blocked out behind the trees."]);
  if (r.lie === "tall") return pickOne(["That's in the tall stuff. Just get it out.", "Knee-high grass. Take plenty of loft."]);
  if (r.lie === "rough") return pickOne(["In the rough. Lie looks heavy.", "Missed it a bit, in the long stuff."]);
  return pickOne(["Solid shot.", "Good contact.", "Right where you wanted it."]);
}

// The kit can put more than one <img> in a picture (a tiny blurred stand-in, then the real photo); use the largest decoded one.
// GPS-style vector map drawn from the OpenStreetMap shapes and the tree mask whenever the satellite photo is not on screen.


// ---------- Night Nine: a 9-hole crossover loop under the lights ----------
// Greens closest to 9 and 18 (holes 2, 3 and 4 skipped), each new hole teed off just beside the
// previous green, played to a different green. Start by the clubhouse, finish on 9 green.
export const NIGHT_ROUTE: { from: number | "start"; to: number; name: string }[] = [
  { from: "start", to: 8, name: "Lantern" }, { from: 8, to: 10, name: "Firefly" }, { from: 10, to: 12, name: "Crossover" },
  { from: 12, to: 15, name: "Moonrise" }, { from: 15, to: 16, name: "Searchlight" }, { from: 16, to: 14, name: "Short Fuse" },
  { from: 14, to: 18, name: "Glow Stick" }, { from: 18, to: 6, name: "Long Way Home" }, { from: 6, to: 9, name: "Last Call" },
];
const treeWorld = (w: Pt): boolean => HOME.land ? topWorld(w) > 0 : DAY_GEOS.some((o) => treeAt(o, toFrame(o, w)));
function nightTee(fromHole: number | "start", target: Pt): Pt {
  // Search around the previous green (or the 10th tee) for a spot on grass with the clearest line through the trees.
  const dg = DAY_GEOS[0];
  const c: Pt = fromHole === "start" ? [DAY_GEOS[9].hole.line[0][0], DAY_GEOS[9].hole.line[0][1]] : DAY_GEOS[fromHole - 1].hole.pin;
  // only the low parts of the flight matter: a ball clears the canopy mid-flight (see TREE_H in simulate)
  const blocked = (p: Pt): number => { const L = dist(p, target); const u = norm(p, target); let n = 0; for (let k = 2; k < L - 10; k += 3) { const t = k / L; if (t > 0.33 && t < 0.67) continue; if (treeWorld(add(p, u, k))) n += t < 0.33 ? 3 : 1; } return n; };
  let best: Pt = c; let bestScore = 1e9;
  for (let r = fromHole === "start" ? 0 : 20; r <= 70; r += 5) for (let k = 0; k < 24; k++) {
    const ang = (k / 24) * Math.PI * 2; const p: Pt = [c[0] + Math.cos(ang) * r, c[1] + Math.sin(ang) * r];
    const l = lieAt(dg, toFrame(dg, p)); if ((l !== "fairway" && l !== "rough" && l !== "tee") || treeWorld(p)) continue;
    const score = blocked(p) * 10 + r * 0.15 + (l === "rough" ? 1 : 0);
    if (score < bestScore) { bestScore = score; best = p; }
    if (r === 0) break;
  }
  return best;
}
function buildNight(): Geo[] {
  return NIGHT_ROUTE.map((r, i) => {
    const src = DAY_GEOS[r.to - 1]; const sh = src.hole; const pin = sh.pin;
    const tee = nightTee(r.from, pin); const dx = pin[0] - tee[0], dy = pin[1] - tee[1]; const L = Math.round(Math.hypot(dx, dy));
    const a = Math.atan2(dx, dy); const ca = Math.cos(a), sa = Math.sin(a);
    const fr = (w: Pt): Pt => { const ex = w[0] - tee[0], ey = w[1] - tee[1]; return [ex * ca - ey * sa, ex * sa + ey * ca]; };
    const conv = (q: Pt): Pt => fr(toWorld(src, q));
    const par = L < 250 ? 3 : L < 470 ? 4 : 5;
    const raw: HoleRaw = { ...sh, tf: undefined, n: i + 1, par, si: i + 1, yd: [L, L, L], line: [tee, pin], o: tee, a, f: [], len: L,
      fr: [0, 0, 0, 0], tm: "", tw: 0, th: 0, gc: conv(sh.gc), pins: sh.pins.map((p) => { const q = conv([p[1], p[2]]); return [p[0], q[0], q[1]] as [string, number, number]; }), src: r.to - 1 };
    const g = buildGeo(raw); g.trees = new Uint8Array(0); return g;
  });
}

export const FROZEN_NAMES = ["Snowbank", "Icicle", "Polar Plunge", "Sled Run", "Frostbite", "Snow Angel", "Whiteout", "Glacier", "Hot Cocoa"];
const FROZEN_PARS = [3, 3, 3, 3, 3, 3, 3, 3, 3]; // winter course: every hole 120 yd or less
function buildFrozen(): Geo[] {
  const dg = DAY_GEOS[0]; const c: Pt = [DAY_GEOS[9].hole.line[0][0], DAY_GEOS[9].hole.line[0][1]]; // clubhouse / 10th tee
  const lieW = (w: Pt): Lie => lieAt(dg, toFrame(dg, w));
  const greensF = dg.polys.filter((q) => q.k === "g");
  const nearGreen = (w: Pt, r: number): boolean => { const p = toFrame(dg, w); return greensF.some((q) => inPoly(p, q) || distRing(p, q.rings[0], true) < r); };
  const ok = (w: Pt, lies: Lie[]): boolean => lies.includes(lieW(w)) && !treeWorld(w) && !nearGreen(w, 25);
  const cands: Pt[] = [];
  for (let x = -110; x <= 200; x += 8) for (let y = 40; y <= 460; y += 8) { const w: Pt = [c[0] + x, c[1] + y]; if (ok(w, ["fairway"])) cands.push(w); }
  const blocked = (p: Pt, t: Pt): number => { const L = dist(p, t); const u = norm(p, t); let n = 0; for (let k = 2; k < L - 6; k += 3) { const f = k / L; if (f > 0.33 && f < 0.67) continue; if (treeWorld(add(p, u, k))) n += f < 0.33 ? 3 : 1; } return n; };
  const used: Pt[] = []; let tee: Pt = c; const holes: { tee: Pt; cup: Pt }[] = [];
  for (let i = 0; i < 9; i++) {
    const par = FROZEN_PARS[i]; let pick: Pt | null = null;
    for (const widen of [1, 1.3, 1.5, 1.7]) {
      const lo = 70 / widen, hi = 120; let best = 1e9; void par;
      for (const q of cands) {
        const L = dist(tee, q); if (L < lo || L > hi) continue;
        const sep = Math.min(1e3, ...used.map((u) => dist(u, q)), ...holes.map((h) => dist(h.tee, q)));
        if (sep < (widen === 1.5 ? 25 : 45)) continue;
        const pp: Pt = [norm(tee, q)[1], -norm(tee, q)[0]]; const bl = blocked(tee, q) + blocked(tee, add(q, pp, 10)) + blocked(tee, add(q, pp, -10)) + blocked(tee, add(q, norm(tee, q), -25)); if (bl > 0 && widen < 1.7) continue; if (widen === 1.5 && i < 8) continue;
        const sc = bl * 10 - Math.min(sep, 150) * 0.05 + (i === 8 ? dist(q, c) * 0.08 : 0);
        if (sc < best) { best = sc; pick = q; }
      }
      if (pick) break;
    }
    if (!pick) pick = cands[(i * 37) % cands.length];
    holes.push({ tee, cup: pick }); used.push(pick);
    let nt: Pt = add(pick, [0, 1], 25), bs = 1e9; // next tee: just off this ice green, on snow-covered grass
    for (let r = 22; r <= 50; r += 4) for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const w: Pt = [pick[0] + Math.cos(a) * r, pick[1] + Math.sin(a) * r];
      if (!ok(w, ["fairway", "rough", "tee"])) continue; const s = r * 0.2 + (used.some((u) => dist(u, w) < 20) ? 50 : 0); if (s < bs) { bs = s; nt = w; } }
    tee = nt;
  }
  return holes.map(({ tee, cup }, i) => {
    const src = DAY_GEOS[0]; const dx = cup[0] - tee[0], dy = cup[1] - tee[1]; const L = Math.round(Math.hypot(dx, dy));
    const a = Math.atan2(dx, dy); const par = 3;
    const raw: HoleRaw = { ...src.hole, tf: undefined, n: i + 1, par, si: i + 1, yd: [L, L, L], line: [tee, cup], o: tee, a, pin: cup, f: [], len: L,
      fr: [0, 0, 0, 0], tm: "", tw: 0, th: 0, gc: [0, L], gk: [0, 0.35, 0.25, 0, 0, 0, 0, 0, 0, 0], pins: [["Winter", 0, L]], src: 0, ice: true };
    const g = buildGeo(raw); g.trees = new Uint8Array(0);
    g.polys = g.polys.filter((q) => q.k !== "g");
    const ring: Pt[] = []; for (let k = 0; k < 28; k++) { const t = (k / 28) * Math.PI * 2; ring.push([Math.cos(t) * 12, L + Math.sin(t) * 10]); }
    g.green = { k: "g", rings: [ring], bb: bbox([ring]) } as Poly; g.ymax = Math.max(g.ymax, L + 10);
    return g;
  });
}

// ---------- tree corridor corrections ----------
// The tree map is traced from imagery and runs too close to some playing lines. On the course, Hole 16's
// left-side trees are never within 10 ft of the straight line from any tee to the green: clear canopy cells
// within that distance (plus half a 2-yd cell) on every hole's map, so all modes agree.
const CORRIDORS: { hole: number; clearYd: number }[] = [{ hole: 16, clearYd: 10 / 3 + 1 }];
function clearCorridors(): void {
  for (const c of CORRIDORS) {
    const h = DAY_GEOS[c.hole - 1]; if (!h) continue;
    const segs: [Pt, Pt][] = [0, 1, 2].map((t) => [toWorld(h, teeSpot(h, t)), toWorld(h, h.center)]);
    if (HOME.land) { const TREES = HOME.T; for (let k = 0; k < TREES.n; k++) for (const [a, b] of segs) TREES.r[k] = Math.max(0, Math.min(TREES.r[k], distSeg([TREES.x[k], TREES.y[k]], a, b) - c.clearYd)); rasterTrees(HOME); continue; }
    for (const g of DAY_GEOS) {
      if (!g.trees) g.trees = decodeTrees(g.hole); const fr = g.hole.fr, tw = g.hole.tw;
      for (let i = 0; i < g.trees.length; i++) { if (!g.trees[i]) continue;
        const cx = i % tw, cy = (i - cx) / tw; const w = toWorld(g, [fr[0] + cx * 2 + 1, fr[1] - cy * 2 - 1]);
        if (segs.some(([a, b]) => distSeg(w, a, b) < c.clearYd)) g.trees[i] = 0; }
    }
  }
}

// ---------- hole locations (USGA course set-up guidance) ----------
// No Rule fixes where a hole is cut, but USGA/R&A guidance is: at least 4 paces (about 4 yd) from any edge of
// the putting green, more where it slopes away, on ground with no severe slope so a putt at the right speed can
// stop around the hole (~3% at tournament green speeds). Pins that fail are moved to the nearest spot that passes.
export const PIN_EDGE_YD = 4, PIN_MAX_SLOPE = 0.03;
export function pinSlope(g: Geo, p: Pt): number {
  let m = 0; for (const q of [p, [p[0] + 1, p[1]], [p[0] - 1, p[1]], [p[0], p[1] + 1], [p[0], p[1] - 1]] as Pt[]) { const gr = greenGrad(g, q); m = Math.max(m, Math.hypot(gr[0], gr[1])); }
  return g.hole.src === undefined || g.hole.ice ? m : m / 3;
}
export function pinLegal(g: Geo, p: Pt): boolean {
  return inPoly(p, g.green) && distRing(p, g.green.rings[0], true) >= PIN_EDGE_YD && pinSlope(g, p) <= PIN_MAX_SLOPE;
}
// Final pin sheet (Dec 20, 2026): up to 6 per green (Front, Middle, Back, Left, Right, Sunday), USGA set-up guidance, >= 6 yd apart; names are as the player sees them coming in (Dec 22: 10 greens respaced after Codex's review).
export const PIN_SHEET: Record<number, [string, number, number][]> = {
  1: [["Middle", 0, 521], ["Front", 2, 512], ["Back", -5, 526], ["Left", -7, 520], ["Right", 7, 519], ["Sunday", 5, 525]],
  2: [["Middle", 0, 324], ["Front", -6, 316], ["Back", -4, 329], ["Left", -9, 323], ["Right", 6, 320], ["Sunday", 1, 316]],
  3: [["Middle", 0, 300], ["Front", 7, 301], ["Back", -5, 296], ["Left", 0, 292], ["Right", 8, 309], ["Sunday", 2, 307]],
  4: [["Middle", 0, 202], ["Front", -4, 194], ["Back", -3, 212], ["Left", -7, 200], ["Right", 6, 206], ["Sunday", 5, 212]],
  5: [["Middle", 0, 361], ["Front", 12, 359], ["Back", -8, 365], ["Left", 5, 357], ["Right", 7, 363], ["Sunday", -6, 359]],
  6: [["Middle", 0, 390], ["Front", 4, 374], ["Back", 6, 386], ["Left", 0, 384], ["Right", 8, 379], ["Sunday", 0, 396]],
  7: [["Middle", 0, 157], ["Front", 2.5, 148], ["Back", 2, 165], ["Left", -5, 153], ["Right", 5.5, 160], ["Sunday", 5.5, 153.5]],
  8: [["Middle", 0.5, 257], ["Front", 5, 250.5], ["Back", -5.5, 263], ["Left", -9.5, 256], ["Right", 13, 252.5], ["Sunday", -3, 252]],
  9: [["Front", 1.5, 365.5], ["Back", -1.5, 380], ["Left", -6.5, 376.5], ["Right", 2.5, 371.5], ["Sunday", -4, 370]],
  10: [["Middle", 0, 489], ["Front", -5, 481.5], ["Back", 10, 494.5], ["Left", -6.5, 487.5], ["Right", 6.5, 489.5], ["Sunday", 1, 483]],
  11: [["Middle", 2, 183], ["Front", 4.5, 175.5], ["Back", 2, 189.5], ["Left", -4, 186], ["Right", 9, 184], ["Sunday", -4, 178.5]],
  12: [["Middle", 0, 392], ["Front", 3, 381], ["Back", -5, 400], ["Left", -2, 385], ["Right", 4, 387], ["Sunday", -6, 394]],
  13: [["Front", -4, 377], ["Back", 1.5, 389.5], ["Left", -4, 384], ["Right", 8, 384], ["Sunday", 4, 379]],
  14: [["Middle", 1, 412.5], ["Front", 2.5, 404], ["Back", 1, 423.5], ["Left", -2.5, 417.5], ["Right", 5, 418], ["Sunday", 6, 409]],
  15: [["Front", 1, 319], ["Back", -1, 331.5], ["Left", -7, 330], ["Right", 5, 325], ["Sunday", -5, 322.5]],
  16: [["Middle", -0.5, 180.5], ["Front", 1, 174], ["Back", 3, 186.5], ["Left", -5, 175], ["Right", 9.5, 185], ["Sunday", 5.5, 179.5]],
  17: [["Middle", 3, 415], ["Front", 0.5, 404], ["Back", 0, 425], ["Left", -4.5, 410.5], ["Right", 9, 420], ["Sunday", -2.5, 418]],
  18: [["Middle", 0, 492], ["Front", -2, 483], ["Back", 3, 502], ["Left", -5, 500], ["Right", 5, 496], ["Sunday", -6, 488]],
};
export let PIN_MOVES = 0;
function fixPins(): void {
  PIN_MOVES = 0;
  for (const g of DAY_GEOS) {
    if (DAY_GEOS.length === 18 && PIN_SHEET[g.hole.n]) g.hole.pins = PIN_SHEET[g.hole.n].map((p) => [p[0], p[1], p[2]] as [string, number, number]);
    const b = g.green.bb; const spots: { p: Pt; edge: number; sl: number }[] = [];
    for (let x = Math.ceil(b[0]); x <= b[2]; x += 1) for (let y = Math.ceil(b[1]); y <= b[3]; y += 1) {
      const p: Pt = [x, y]; if (!inPoly(p, g.green)) continue; const edge = distRing(p, g.green.rings[0], true); if (edge < PIN_EDGE_YD) continue;
      spots.push({ p, edge, sl: pinSlope(g, p) });
    }
    if (!spots.length) continue;
    const legal = spots.filter((q) => q.sl <= PIN_MAX_SLOPE); const pool = legal.length ? legal : spots.slice().sort((a, c) => a.sl - c.sl).slice(0, Math.max(1, Math.ceil(spots.length / 5)));
    g.hole.pins = g.hole.pins.map((pin) => {
      const p: Pt = [pin[1], pin[2]]; if (pinLegal(g, p)) return pin;
      const others = g.hole.pins.filter((o) => o !== pin && pinLegal(g, [o[1], o[2]])).map((o) => [o[1], o[2]] as Pt); const far = pool.filter((q) => others.every((o) => dist(q.p, o) >= 5)); const pick = far.length ? far : pool; let best = pick[0]; for (const q of pick) if (dist(q.p, p) < dist(best.p, p)) best = q;
      PIN_MOVES++; return [pin[0], best.p[0], best.p[1]] as [string, number, number];
    });
  }
}

// ---------- tee corrections ----------
// QA (Golfr + ChatGPT, Dec 19) found these tee spots, placed by yardage along the centre line, sitting in
// the trees. Each is moved onto the nearest mapped OpenStreetMap tee box whose distance to the green best
// matches the card; the yardage shown becomes the real distance from that box. Hole 3 Gold uses the club
// scorecard yardage (259; the data had 334).
// `box`: always use the nearest mapped box to the line start, whatever its straight-line distance; the card yardage stays.
const TEE_FIXES: { hole: number; tee: number; target: number; box?: boolean }[] = [
  { hole: 2, tee: 0, target: 337, box: true }, { hole: 3, tee: 0, target: 334, box: true }, { hole: 3, tee: 2, target: 259 }, { hole: 8, tee: 0, target: 285 }, { hole: 8, tee: 2, target: 209 },
  { hole: 10, tee: 2, target: 379 }, { hole: 11, tee: 0, target: 151 }, { hole: 13, tee: 0, target: 420, box: true }, { hole: 16, tee: 2, target: 105 },
];
// green slopes checked against the club's 3D green maps (12/21/2026): [hole, gk index, new value]
const GREEN_FIXES: [number, number, number][] = [[5, 1, 0.4], [8, 2, 0.6], [9, 1, 0.3], [11, 2, 0.8], [13, 2, 0.95], [15, 2, 0.85]];
function fixGreens(): void { for (const [n, i, v] of GREEN_FIXES) { const g = DAY_GEOS[n - 1]; if (!g || DAY_GEOS.length !== 18) continue; const k = g.hole.gk.slice(); k[i] = v; g.hole.gk = k; } }
function fixTees(): void {
  for (const f of TEE_FIXES) {
    const g = DAY_GEOS[f.hole - 1]; if (!g) continue;
    { const yd0 = g.hole.yd.slice(); yd0[f.tee] = f.target; g.hole.yd = yd0; const tf0 = g.hole.tf ? g.hole.tf.slice() : [null, null, null]; tf0[f.tee] = null; g.hole.tf = tf0; }
    const line = teePos(g, g.hole.yd[f.tee]);
    let best: { c: Pt; d: number; score: number } | null = null;
    for (const q of g.polys) {
      if (q.k !== "t") continue; const r = q.rings[0]; if (!r || !r.length) continue;
      const c: Pt = [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length];
      if (dist(c, line) > 70 || lieAt(g, c) === "trees") continue;
      const d = dist(c, g.center); const score = f.box ? dist(c, g.line[0]) : Math.abs(d - f.target);
      if ((score <= 6 || (f.box && score < 20)) && (!best || score < best.score)) best = { c, d, score };
    }
    if (!best) {
      // no mapped tee box nearby: find the closest grass spot (within 40 yds) with an open first 30 yds toward the fairway
      let alt: { c: Pt; score: number } | null = null;
      for (let r = 0; r <= 40; r += 4) for (let k = 0; k < (r ? 16 : 1); k++) {
        const a = (k / 16) * Math.PI * 2; const c: Pt = [line[0] + Math.cos(a) * r, line[1] + Math.sin(a) * r];
        const l = lieAt(g, c); if (l === "trees" || l === "water" || l === "ob" || l === "sand") continue;
        const aim = defaultAim(g, c, "tee", DEFAULT_CLUBS, g.center, true); const u = norm(c, aim);
        let n = 0; for (let k2 = 2; k2 <= 30; k2 += 2) if (treeAt(g, add(c, u, k2))) n++;
        const score = n * 10 + r * 0.2; if (!alt || score < alt.score) alt = { c, score };
      }
      if (!alt) continue;
      const tf = g.hole.tf || [null, null, null]; tf[f.tee] = alt.c; g.hole.tf = tf; continue;
    }
    const tf = g.hole.tf || [null, null, null]; tf[f.tee] = best.c; g.hole.tf = tf;
    const yd = g.hole.yd.slice(); yd[f.tee] = f.target; g.hole.yd = yd;
  }
}
// Gold tees Cody marked on the map himself (12/28/2026): the middle of each mapped box, or the spot he circled on 3, which has none.
const GOLD_SPOTS: Record<number, Pt> = { 2: [-47.3, 140], 3: [80, 116], 5: [53.2, 91.7], 6: [-22.8, 75.6], 7: [15.5, 46], 11: [18.8, 93.3], 12: [-7.5, 81.2], 14: [10.2, 108.4], 15: [-46.7, 68.8], 18: [-33.2, 79.9] };
function markGold(): void { if (DAY_GEOS.length !== 18) return; for (const [n, p] of Object.entries(GOLD_SPOTS)) { const g = DAY_GEOS[+n - 1], tf = g.hole.tf ? g.hole.tf.slice() : [null, null, null]; tf[2] = p; g.hole.tf = tf; } }
/** Where a tee shot starts: the corrected tee box if there is one, else the card yardage along the centre line. */
export function teeSpot(g: Geo, teeIdx: number): Pt { const f = g.hole.tf?.[teeIdx]; return f ? [f[0], f[1]] : teePos(g, g.hole.yd[teeIdx]); }

// Keep immutable terrain shared. Only tee coordinates, scorecard yardages and pins vary.
export const ROUTE_2027 = 4; // setCourseMode number for Horizon 2027
export const ROUTE_2030 = 3; // bonus28's route number for Horizon 2030
let GEOS_2030: Geo[] = [], from2030: Geo[] = [];
/** Horizon 2030: the whole property gets the work, so a bunker built for one hole also shows from the next. */
export function build2030(): Geo[] {
  if (from2030 === DAY_GEOS && GEOS_2030.length) return GEOS_2030; from2030 = DAY_GEOS;
  const oval = (g: Geo, [x, y, rx, ry, a = 0]: Oval, seed: number): Pt[] => blob2028([x, y], rx, ry, 3 + (seed % 3), seed, a * Math.PI / 180).map((q) => toWorld(g, q));
  const grass = (g: Geo, [x, y, rx, ry]: Oval, seed: number): Pt[] => Array.from({ length: 40 }, (_, k): Pt => { const t = k / 40 * Math.PI * 2, m = 1 + .1 * Math.sin(3 * t + seed) + .06 * Math.sin(5 * t + seed * 2); return toWorld(g, [x + Math.cos(t) * rx * m, y + Math.sin(t) * ry * m]); }); // softer edge than a bunker
  const w27 = ground2027(), keep28: [string, Pt[][]][] = [], add: [string, Pt[]][] = [], dug: Pt[][] = [], gone: Pt[] = [...w27.gone], big = new Map<number, number>(), look: Look30 = { tall: [], walls: [], rocks: [], bridges: [] }, plant: Pt[] = [], cut: [Pt, number][] = [];
  const spots = new Map<number, { tf: (Pt | null)[]; yd: number[] }>(); let seed = 40;
  for (const g of DAY_GEOS) {
    const p = PLAN[g.hole.n], h = g.hole, at = (q: Pt) => toWorld(g, q); if (!p) continue;
    for (const o of p.tall ?? []) { const ring = grass(g, o, ++seed); look.tall.push(ring); add.push(["e", ring]); }
    const gc = mid2(g.green.rings[0]), ring = g.green.rings[0].map((q): Pt => [gc[0] + (q[0] - gc[0]) * (p.green ?? 1), gc[1] + (q[1] - gc[1]) * (p.green ?? 1)]);
    const famous = (WORK28[h.n]?.b(ring) ?? []).map((rings) => rings.map((r) => r.map((q) => toWorld(g, q)))), atGreen = famous.some((r) => r[0].some((q) => distRing(toFrame(g, q), ring, true) < 12)); // 2030 keeps the famous bunkers from 2028
    for (const r of famous) { keep28.push(["b", r]); dug.push(r[0]); cut.push(...r.flat().map((q): [Pt, number] => [q, 4])); } for (const q of WORK28[h.n]?.gone ?? []) gone.push(toWorld(g, q));
    for (const o of p.b ?? []) { // greenside sand follows the green's edge; the rest is set in the ground where it lies
      const c: Pt = [o[0], o[1]], ang = Math.atan2(c[1] - gc[1], c[0] - gc[0]) * 180 / Math.PI, near = distRing(c, ring, true) < 13,  half = Math.min(48, Math.max(o[2], o[3]) / dist(c, gc) * 57.3), r = near ? hug(ring, ang - half, ang + half, 2.4, Math.max(6, Math.min(o[2], o[3]) * 1.35), 2, ++seed).map((q) => toWorld(g, q)) : oval(g, o, ++seed);
      if ((near && atGreen) || dug.some((d) => touching(d, r, 4))) continue;
      add.push(["b", r]); dug.push(r); cut.push([at([o[0], o[1]]), Math.max(o[2], o[3]) + 4]); }
    for (const q of p.gone ?? []) gone.push(at(q));
    if (p.green) big.set(h.g, p.green);
    for (const w of p.wall ?? []) look.walls.push(w.map((q) => at(q as Pt))); for (const [x, y, r] of p.rock ?? []) look.rocks.push([at([x, y]), r]); for (const q of p.maple ?? []) plant.push(at(q)); for (const [x, y, r] of p.clear ?? []) cut.push([at([x, y]), r]);
    const yd = h.yd.slice(), tf = (h.tf?.slice() ?? [null, null, null]) as (Pt | null)[];
    for (const [t, more] of p.tee ?? []) { // a new tee straight back from (or ahead of) the old one, on its own pad
      const s = teeSpot(g, t), d = norm(s, more < 0 ? teePos(g, Math.max(0, yd[t] - 60)) : g.line[1] || g.center), q = addPt(s, d, -more), n: Pt = [d[1], -d[0]];
      add.push(["t", [[-4, -6], [4, -6], [5, -5], [5, 5], [4, 6], [-4, 6], [-5, 5], [-5, -5]].map(([u, v]) => at([q[0] + n[0] * u + d[0] * v, q[1] + n[1] * u + d[1] * v]))]); tf[t] = q; yd[t] += more; cut.push([at(q), 9]);
    }
    spots.set(h.n, { tf, yd });
  }
  // a covered bridge wherever the cart path crosses the river beside 13 green
  const g13 = DAY_GEOS[12];
  if (HOME.land && g13) for (const c of HOME.land.cart) for (let i = 1, on = false, a: Pt = c[0]; i < c.length; i++) { const L = dist(c[i - 1], c[i]); for (let k = 0; k < L; k++) { const q = addPt(c[i - 1], norm(c[i - 1], c[i]), k), f = toFrame(g13, q); if (Math.abs(f[0]) > 150 || f[1] < 260 || f[1] > 440) { on = false; continue; } const wet = lieAt(g13, f) === "water"; if (wet && !on) a = q; if (!wet && on && dist(a, q) > 6 && dist(a, q) < 40) look.bridges.push([a, q]); on = wet; } }
  const far = (r: Pt[]) => gone.every((q) => Math.hypot(r.reduce((t, x) => t + x[0], 0) / r.length - q[0], r.reduce((t, x) => t + x[1], 0) / r.length - q[1]) > 9);
  const F: [string, Pt[][]][] = COURSE.F.map(([k, rings], i) => { const m = big.get(i); if (m) { const r = rings[0], c: Pt = [r.reduce((t, x) => t + x[0], 0) / r.length, r.reduce((t, x) => t + x[1], 0) / r.length]; return [k, [r.map((x): Pt => [c[0] + (x[0] - c[0]) * m, c[1] + (x[1] - c[1]) * m])]]; } return k === "b" && (!far(rings[0]) || dug.some((d) => touching(d, rings[0], 2))) ? ["gone", rings] : [k, rings]; });
  F.push(...w27.sand.filter(([, r]) => !dug.some((d) => touching(d, r[0], 2))), ...keep28, ...add.map(([k, r]): [string, Pt[][]] => [k, [r]]));
  let w = HOME;
  if (HOME.land) { // its own trees: cleared where the work is, maples planted, everything else shared
    const T = HOME.T, n = T.n + plant.length, wide = (a: Float32Array, v: number[]) => { const x = new Float32Array(n); x.set(a); x.set(v, T.n); return x; }, pine = new Uint8Array(n); pine.set(T.pine);
    w = { ...HOME, id: "h30", land: { ...HOME.land, look }, T: { n, x: wide(T.x, plant.map((q) => q[0])), y: wide(T.y, plant.map((q) => q[1])), r: wide(T.r, plant.map(() => 4.2)), h: wide(T.h, plant.map(() => 9)), pine }, top: { w: 0, h: 0, d: new Uint8Array(0) } };
    for (let k = 0; k < T.n; k++) for (const [q, r] of cut) if (Math.hypot(w.T.x[k] - q[0], w.T.y[k] - q[1]) < r + w.T.r[k] * .5) w.T.r[k] = 0;
    rasterTrees(w);
  }
  GEOS_2030 = DAY_GEOS.map((g) => {
    const s = spots.get(g.hole.n), m = PLAN[g.hole.n]?.green ?? 1, c = g.center, h = { ...g.hole, ...(s ? { yd: s.yd, tf: s.tf } : {}) }, geo = { ...buildGeo(h, { F, R: COURSE.R, B: COURSE.B }, w), center: g.center };
    if (m > 1) { const pins = h.pins.map(([k, x, y]): [string, number, number] => { const q: Pt = [c[0] + (x - c[0]) * m, c[1] + (y - c[1]) * m]; return pinLegal(geo, q) ? [k, q[0], q[1]] : [k, x, y]; }); geo.hole = { ...h, pins }; }
    return geo;
  });
  return GEOS_2030;
}
const addPt = (p: Pt, d: Pt, k: number): Pt => [p[0] + d[0] * k, p[1] + d[1] * k];
const mid2 = (r: Pt[]): Pt => [r.reduce((t, x) => t + x[0], 0) / r.length, r.reduce((t, x) => t + x[1], 0) / r.length];
export const touching = (a: Pt[], b: Pt[], gap: number): boolean => dist(a[0], b[0]) < 90 && (a.some((p) => pipRing(p, b) || distRing(p, b, true) < gap) || b.some((p) => pipRing(p, a)));
/** 2027's small jobs, which 2028 and 2030 keep: forward tees, three greenside bunkers rebuilt against their greens, and two nobody needs filled in. */
export function tees2027(g: Geo): HoleRaw { // forward tees on their own pads
  const h = g.hole, yd = h.yd.slice(), tf = (h.tf?.slice() ?? [null, null, null]) as (Pt | null)[];
  for (const [t, more] of WORK27[h.n]?.tee ?? []) { const s = teeSpot(g, t); tf[t] = add(s, norm(s, teePos(g, Math.max(0, yd[t] - 60))), -more); yd[t] += more; }
  return { ...h, yd, tf };
}
function ground2027(): { add: [string, Pt[][]][]; gone: Pt[]; sand: [string, Pt[][]][] } {
  const pad: [string, Pt[][]][] = [], gone: Pt[] = [], sand: [string, Pt[][]][] = [];
  for (const g of DAY_GEOS) { const p = WORK27[g.hole.n], h = tees2027(g); if (!p) continue;
    for (const [t] of p.tee ?? []) { const q = h.tf![t] as Pt, d = norm(q, teePos(g, Math.max(0, h.yd[t] - 60))), n: Pt = [d[1], -d[0]]; pad.push(["t", [[[-4, -6], [4, -6], [5, -5], [5, 5], [4, 6], [-4, 6], [-5, 5], [-5, -5]].map(([u, v]) => toWorld(g, [q[0] + n[0] * u + d[0] * v, q[1] + n[1] * u + d[1] * v]))]]); }
    for (const r of p.b?.(g.green.rings[0]) ?? []) sand.push(["b", [r.map((q) => toWorld(g, q))]]); for (const q of p.gone ?? []) gone.push(toWorld(g, q)); }
  return { add: pad, gone, sand };
}
let W2027: Geo[] = [], from2027: Geo[] = [];
export function build2027(): Geo[] {
  if (from2027 === DAY_GEOS && W2027.length) return W2027; from2027 = DAY_GEOS; const w = ground2027();
  const F: [string, Pt[][]][] = COURSE.F.map(([k, r]) => k === "b" && w.gone.some((q) => dist(mid2(r[0]), q) < 5) ? ["gone", r] : [k, r]); F.push(...w.add, ...w.sand);
  return W2027 = DAY_GEOS.map((g) => ({ ...buildGeo(tees2027(g), { F, R: COURSE.R, B: COURSE.B }, g.w), center: g.center, trees: g.trees }));
}
let W2028: Geo[] = [], from2028: Geo[] = [];
/** The 2028 course itself: old sand filled in, the famous bunkers dug, a few trees cleared around them. Bunkers show from every hole. */
function course2028(): Geo[] {
  if (from2028 === DAY_GEOS && W2028.length) return W2028; from2028 = DAY_GEOS;
  const w27 = ground2027(), gone: Pt[] = [...w27.gone], add_: [string, Pt[][]][] = [], cut: Pt[] = [], dug: Pt[][] = [];
  for (const g of DAY_GEOS) { const p = WORK28[g.hole.n]; if (!p) continue; for (const q of p.gone ?? []) gone.push(toWorld(g, q)); for (const rings of p.b(g.green.rings[0])) { const w = rings.map((r) => r.map((q) => toWorld(g, q))); add_.push(["b", w]); cut.push(...w[0]); dug.push(w[0]); } }
  const F: [string, Pt[][]][] = COURSE.F.map(([k, rings]) => k === "b" && gone.some((q) => dist(mid2(rings[0]), q) < 5) ? ["gone", rings] : [k, rings]); F.push(...w27.add, ...w27.sand, ...add_);
  let w = HOME;
  if (HOME.land) { const T = HOME.T, r = new Float32Array(T.r); w = { ...HOME, id: "h28", T: { ...T, r }, top: { w: 0, h: 0, d: new Uint8Array(0) } }; for (let k = 0; k < T.n; k++) if (cut.some((q) => Math.abs(T.x[k] - q[0]) < 9 && Math.hypot(T.x[k] - q[0], T.y[k] - q[1]) < 3 + T.r[k]) || dug.some((q) => pipRing([T.x[k], T.y[k]], q))) r[k] = 0; rasterTrees(w); }
  return W2028 = DAY_GEOS.map((g) => ({ ...buildGeo(tees2027(g), { F, R: COURSE.R, B: COURSE.B }, w), center: g.center, trees: g.trees }));
}
export function build2028(route: number): Geo[] {
  return course2028().map(g => {
    const h = g.hole, yd = h.yd.slice(), tf = h.tf?.slice() ?? [null,null,null];
    const offset = route === 0 ? -12 : route === 2 ? 12 :
      h.n === 6 || h.n === 11 ? -10 : h.n === 14 || h.n === 16 || h.n === 17 ? 10 : h.n % 2 ? -5 : 5;
    for (let t=0; t<3; t++) {
      // Never lengthen a Gold par three or move the corrected dogleg markers.
      if ([2,3,8].includes(h.n) || (t===2 && h.par===3 && offset>0)) continue;
      const start = teeSpot(g,t), dir = norm(start, g.line[1] || g.center);
      for(let step=Math.abs(offset);step>=2;step--) {
        const delta = Math.sign(offset)*step;
        const p = add(start,dir,-delta);
        if (lieAt(g,p)!=="tee" || treeAt(g,p) || dist(p,teePos(g,yd[t]))>22) continue;
        if ((t>0 && yd[t]+delta>=yd[t-1]) || (t<2 && yd[t]+delta<=yd[t+1])) continue;
        if ((dist(p,g.center)-dist(start,g.center))*Math.sign(delta)<step*.7) continue;
        tf[t]=p; yd[t]+=delta; break;
      }
    }
    const legal = h.pins.filter(p=>pinLegal(g,[p[1],p[2]]));
    const pref = route===0 ? "Front" : route===1 ? (h.n%2 ? "Left":"Right") : "Sunday";
    const pick = legal.find(p=>p[0]===pref) ?? legal.find(p=>p[0]===(route===2?"Back":"Middle")) ?? legal[0];
    const pick2 = h.n === 17 && route === 2 ? (legal.find(p=>p[0]==="Middle") ?? pick) : pick; // fast greens: no Sunday pin on 17
    return improve2028({...g, hole:{...h, yd, tf, pins:pick2?[pick2]:h.pins.slice(0,1), tour28:true}});
  });
}
function safeElbow(g:Geo, pos:Pt, max:number):Pt | null {
  // Search short of the turn for an unobstructed fairway landing.
  let best:Pt|null=null, reach=0;
  for(let left=75;left<g.hole.yd[0];left+=4){
    const p=teePos(g,left), d=dist(pos,p);
    if(p[1]<=pos[1] || d>max*.94 || d<Math.max(60,reach) || lieAt(g,p)!=="fairway")continue;
    const u=norm(pos,p);
    let clear=true;
    for(let j=2;j<d;j+=2)if(treeAt(g,add(pos,u,j))){clear=false;break;}
    if(clear){best=p;reach=d;}
  }
  return best;
}

/** Newport 2028: the closest-to-the-hole landing spot within carry whose typical spread stays out of water and OB. */
function safeLand(g: Geo, pos: Pt, max: number, cup: Pt): Pt | null {
  const base = norm(pos, cup); let best: Pt | null = null, bs = 1e9;
  for (let d = max * 0.98; d >= max * 0.55; d -= 4) for (let deg = -45; deg <= 45; deg += 3) {
    const r = (deg * Math.PI) / 180, u: Pt = [base[0] * Math.cos(r) - base[1] * Math.sin(r), base[0] * Math.sin(r) + base[1] * Math.cos(r)];
    const p = add(pos, u, d); const rad = Math.max(7, d * 0.09); let ok = true;
    for (let k = 0; k < 9 && ok; k++) { const q: Pt = k === 0 ? p : [p[0] + Math.cos(k * 0.785) * rad, p[1] + Math.sin(k * 0.785) * rad]; const l = lieAt(g, q); if (l === "water" || l === "ob" || l === "trees") ok = false; }
    if (ok) { for (let k = 3; k < d - 3 && ok; k += 2) { const t = k / d; if (t > 0.28 && t < 0.78) continue; for (const off of [-3, 0, 3]) { const q = add(add(pos, u, k), [u[1], -u[0]], off); if (treeAt(g, q)) { ok = false; break; } } } } // clear launch and descent
    if (!ok) continue; const sc = dist(p, cup) + (lieAt(g, p) === "fairway" ? 0 : 60); if (sc < bs) { bs = sc; best = p; }
  }
  return best;
}

// ---------- Newport 2028 course improvements (Tour / USGA / PGA review, Dec 2026) ----------
// Only the 2028 bonus geos change; the day course is untouched.
// Organic bunker outline: lobed edges instead of plain ovals. Deterministic per spot. (Horizon 2030)
function blob2028(c: Pt, rx: number, ry: number, lobes: number, seed: number, rot = 0): Pt[] {
  const r: Pt[] = []; const ph = (seed * 2.399) % (Math.PI * 2), cr = Math.cos(rot), sr = Math.sin(rot);
  for (let k = 0; k < 36; k++) { const t = (k / 36) * Math.PI * 2; const m = 1 + 0.18 * Math.sin(lobes * t + ph) + 0.08 * Math.sin((lobes + 2) * t + ph * 1.7);
    const x = Math.cos(t) * rx * m, y = Math.sin(t) * ry * m; r.push([c[0] + x * cr - y * sr, c[1] + x * sr + y * cr]); }
  return r;
}
/** Horizon 2028 tees; its bunkers are in h2028.ts. */
function improve2028(g: Geo): Geo {
  const h = g.hole; let trees = g.trees;
  const okTurf = (p: Pt) => lieAt(g, p) === "tee" && !treeAt(g, p); // markers only on existing tee surfaces
  const gc = g.center;
  const tf = (h.tf?.slice() ?? [null, null, null]) as (Pt | null)[]; const yd = h.yd.slice();
  if (h.n === 11) { const t = teeSpot(g, 0), d = norm(t, gc); for (let k = 15; k >= 4; k--) { const p = add(t, d, k); if (okTurf(p)) { tf[0] = p; yd[0] -= k; break; } } } // Blue forward: a different club than 4 and 16
  if (h.n === 18) { const t = teeSpot(g, 0), d = norm(t, gc); const want = Math.max(0, 545 - yd[0]); for (let k = want; k >= 4; k -= 2) { const p = add(t, d, -k); if (okTurf(p) && pipRing(p, g.bound)) { tf[0] = p; yd[0] += k; break; } } } // longer closer
  if (h.n === 2 && !g.w.land) { // trim only branches on the stock line, not the whole corner
    if (!trees) trees = decodeTrees(h); trees = new Uint8Array(trees);
    const fr = h.fr, tw = h.tw; const segs = [0, 1, 2].map((t) => [teeSpot(g, t), teePos(g, Math.max(0, h.yd[t] - 215))] as [Pt, Pt]);
    for (let i = 0; i < trees.length; i++) { if (!trees[i]) continue; const cx = i % tw, cy = (i - cx) / tw; const p: Pt = [fr[0] + cx * 2 + 1, fr[1] - cy * 2 - 1]; if (segs.some(([a, b]) => distSeg(p, a, b) < 3)) trees[i] = 0; }
  }
  return { ...g, trees, hole: { ...h, tf, yd } };
}

// PGA Tour bonus: the black "Tiger Tees". Each hole's tee goes back from the Blue box along the opening line,
// as far as 40 yds, onto open turf (tee, fairway or rough, no trees, inside the property). Every tee slot plays it.
let TIGER_GEOS: Geo[] = [];
export function tigerGeos(): Geo[] {
  if (TIGER_GEOS.length === DAY_GEOS.length && TIGER_GEOS[0]?.hole.yd[0] >= (DAY_GEOS[0]?.hole.yd[0] ?? 0)) return TIGER_GEOS;
  TIGER_GEOS = DAY_GEOS.map((g) => {
    const h = g.hole, start = teeSpot(g, 0), dir = norm(start, g.line[1] || g.center);
    let spot: Pt = start, add_ = 0;
    for (let k = 40; k >= 4; k -= 2) {
      const p = add(start, dir, -k); const l = lieAt(g, p);
      if ((l !== "tee" && l !== "fairway" && l !== "rough") || treeAt(g, p) || !pipRing(p, g.bound)) continue;
      let blocked = 0; for (let j = 2; j <= k + 30; j += 2) if (treeAt(g, add(p, dir, j))) blocked++;
      if (blocked) continue; spot = p; add_ = k; break;
    }
    const yd0 = h.yd[0] + add_;
    return { ...g, hole: { ...h, yd: [yd0, yd0, yd0], tf: [spot, spot, spot] } };
  });
  return TIGER_GEOS;
}
