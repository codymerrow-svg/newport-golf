// Where every Play Away course really is, the course map's projection, and the passport of places you have played.
import { AWAY, awayDone, awayRound, type AwayCourse } from "./away";
/** Latitude, longitude (OpenStreetMap) and state. Central Meadow Club is invented, so its pin is on Central Park. */
export const PLACES: Record<string, [number, number, string]> = {
  gatorbasin: [30.1975, -81.3926, "FL"], glidercliffs: [32.8972, -117.2476, "CA"], steelfurrow: [40.5292, -79.8232, "PA"], tradewindridge: [21.0036, -156.6405, "HI"], coliseumsands: [33.6401, -111.916, "AZ"], cogvalley: [44.2531, -71.4323, "NH"], longfescue: [40.8974, -72.44, "NY"], gravelworks: [47.2066, -122.5754, "WA"], bluegrassfalls: [38.2431, -85.4715, "KY"], slotcanyon: [36.8372, -114.0574, "NV"],
  kestrelledge: [42.837, -72.067, "NH"], tidebell: [41.7558, -70.0539, "MA"], loonwater: [43.3678, -71.9078, "NH"], cavalrybend: [39.0853, -96.8815, "KS"], flintspur: [39.2124, -96.6407, "KS"], birchfall: [43.868, -71.653, "NH"], woolcomb: [42.703, -73.206, "MA"], saltweir: [41.685, -70.721, "MA"], tarnbrook: [44.94, -72.501, "VT"], marblegate: [43.155, -73.065, "VT"], pinedrum: [43.401, -71.948, "NH"], patchwork: [-80, 0, "Another world"], claremont: [43.3611, -72.3567, "NH"], windsor: [43.5038, -72.3935, "VT"], grantham: [43.503, -72.1207, "NH"], springfield: [43.341, -72.4741, "VT"], brinecrest: [33.7632, -78.7993, "SC"], granitewake: [36.5643, -121.9394, "CA"], rosinwood: [33.501, -82.0229, "GA"], heronbell: [43.4895, -73.1989, "VT"], kettlecrown: [43.2449, -88.4019, "WI"], gullbreak: [43.1995, -124.392, "OR"], neonorbit: [36.1259, -115.1598, "NV"], emberhollow: [35.3986, -79.2139, "NC"], lanternsound: [32.1307, -80.8093, "SC"], mossveil: [33.4528, -79.1507, "SC"], sprucenotch: [43.6981, -72.8249, "VT"], cathedral: [44.0516, -71.1373, "NH"], suncook: [43.1646, -71.4866, "NH"], greyfriar: [56.3518, -2.8143, "Scotland"], blackthorn: [40.7487, -73.4458, "NY"], sundial: [33.4578, -111.9603, "AZ"], blastrock: [47.5435, -92.296, "MN"], juniperbench: [44.0322, -121.3602, "OR"], burrmeadow: [42.3563, -71.3622, "MA"], coyoterun: [41.1214, -85.1972, "IN"], kahalashore: [21.2746, -157.7754, "HI"], rockybend: [35.3662, -80.691, "NC"], lynncommon: [42.4871, -70.9738, "MA"], cedarshoal: [33.7685, -83.9165, "GA"], redplainstrace: [35.9915, -97.027, "OK"], copperbackridge: [36.0064, -115.0494, "NV"], marchwind: [33.875, -117.2805, "CA"], foxhollowridge: [42.6788, -72.5259, "MA"], stoningtonpines: [41.4852, -71.9472, "CT"], pautipaugridge: [41.6385, -72.1144, "CT"], oneidavalley: [43.0951, -75.5339, "NY"], centralmeadow: [40.7829, -73.9654, "NY"], hobesoundpines: [27.0789, -80.2184, "FL"], montgomeryoaks: [30.3138, -95.7903, "TX"], larkspurpines: [39.2671, -104.9114, "CO"], milehighpark: [39.7526, -104.9503, "CO"], aurorameadow: [39.7139, -104.8738, "CO"], redstonemonolith: [39.4534, -105.0823, "CO"], goldenmesatrace: [39.7414, -105.2113, "CO"], longleafno2: [35.1912, -79.4622, "NC"], lakebluffstraits: [43.8511, -87.7341, "WI"], barrierisland: [32.6121, -80.0212, "SC"], coosridge: [43.1806, -124.3879, "OR"], burlcoast: [43.1901, -124.3943, "OR"], mojaveoasis: [36.2573, -115.1093, "NV"], driftlesslido: [44.1916, -89.8515, "WI"],
};
export const NEWPORT: [number, number] = [43.3497, -72.1746];
export const REGIONS: { name: string; states: string[] }[] = [
  { name: "New England", states: ["NH", "VT", "ME", "MA", "CT", "RI"] }, { name: "New York and Pennsylvania", states: ["NY", "PA"] }, { name: "South", states: ["NC", "SC", "GA", "FL", "TX", "OK", "TN", "KY", "VA", "AL", "AR", "LA", "MS", "WV", "MD", "DE"] }, { name: "Midwest", states: ["WI", "MN", "IN", "MI", "IL", "OH", "IA", "KS", "MO", "NE", "SD", "ND"] },
  { name: "Rockies", states: ["CO", "UT", "WY", "MT", "ID"] }, { name: "West", states: ["CA", "OR", "NV", "AZ", "WA", "NM"] }, { name: "Hawaii", states: ["HI"] }, { name: "Scotland", states: ["Scotland"] }, { name: "Another world", states: ["Another world"] },
];
export const inRegion = (name: string): AwayCourse[] => { const s = REGIONS.find((r) => r.name === name)!.states; return AWAY.filter((c) => s.includes(PLACES[c.id]?.[2])); };
export type Box = { x: number; y: number; w: number; h: number };
const R = Math.PI / 180, K = 1300, S1 = Math.sin(29.5 * R), N = (S1 + Math.sin(45.5 * R)) / 2, C = 1 + S1 * (2 * N - S1), rho = (la: number) => Math.sqrt(C - 2 * N * Math.sin(la * R)) / N, R0 = rho(38.7);
/** Map units, about 3 miles each. The lower 48 states sit in 1000 by 640; Hawaii and Scotland have their own patches below. scripts/coursemap.mjs draws the outlines with this too. */
export function mapXY(lat: number, lon: number): [number, number] {
  if (lat < -60) return [520, 1600];
  if (lat < 24 && lon < -150) return [200 + (lon + 157.6) * Math.cos(21 * R) * 22.7, 1100 - (lat - 20.7) * 22.7];
  if (lat > 50 && lon > -20) return [800 + (lon + 4) * Math.cos(57 * R) * 22.7, 1100 - (lat - 57) * 22.7];
  const p = rho(lat), t = (lon + 96) * N * R; return [510 + K * p * Math.sin(t), 300 + K * (p * Math.cos(t) - R0) * 1];
}
export const FULL: Box = { x: 38, y: -30, w: 944, h: 655 }, PATCH: Record<string, Box> = { Hawaii: { x: 70, y: 1030, w: 260, h: 160 }, Scotland: { x: 700, y: 1012, w: 200, h: 160 }, "Another world": { x: 420, y: 1520, w: 200, h: 160 } };
export const spotOf = (id: string): [number, number] => { const p = PLACES[id]; return mapXY(p[0], p[1]); };
export const milesHome = (id: string): number => { const [a, b] = PLACES[id], h = Math.sin((a - NEWPORT[0]) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(NEWPORT[0] * R) * Math.sin((b - NEWPORT[1]) * R / 2) ** 2; return Math.round(7918 * Math.asin(Math.sqrt(h))); };
/** The part of the map that shows these courses with room around them. */
export function boxOf(ids: string[], min = 18): Box {
  const far = ids.length && ids.every((i) => PLACES[i][2] === PLACES[ids[0]][2]) ? PATCH[REGIONS.find((r) => r.states.includes(PLACES[ids[0]][2]))!.name] : null; if (far) return far;
  const q = ids.map(spotOf), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(min, (x1 - x0) * 1.4), h = Math.max(min * .62, (y1 - y0) * 1.5);
  return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}
export type Pin = { x: number; y: number; ids: string[] };
/** Pins that would touch become one numbered pin. x and y are on-screen pixels. */
export function cluster(pts: { id: string; x: number; y: number }[], gap: number): Pin[] {
  let g: Pin[] = pts.map((p) => ({ x: p.x, y: p.y, ids: [p.id] }));
  for (;;) { let a = -1, b = -1, d = gap; g.forEach((p, i) => { for (let j = i + 1; j < g.length; j++) { const e = Math.hypot(p.x - g[j].x, p.y - g[j].y); if (e < d) { d = e; a = i; b = j; } } }); if (a < 0) return g;
    const p = g[a], q = g[b], n = p.ids.length, m = q.ids.length; g = [...g.filter((_, i) => i !== a && i !== b), { x: (p.x * n + q.x * m) / (n + m), y: (p.y * n + q.y * m) / (n + m), ids: [...p.ids, ...q.ids] }]; }
}

export interface Stamp { best: number | null; layout: string; date: string; }
const KEY = "newport-away-passport-v1";
/** Every Play Away course finished on this phone. Kept on its own, because the round list drops its oldest rounds. */
export function passport(): Record<string, Stamp> {
  let book: Record<string, Stamp> = {}; try { const x = JSON.parse(localStorage.getItem(KEY) || "{}"); if (x && typeof x === "object" && !Array.isArray(x)) for (const [k, v] of Object.entries(x as Record<string, Stamp>)) if (PLACES[k] && v && typeof v === "object") book[k] = { best: Number.isFinite(v.best) ? v.best : null, layout: String(v.layout ?? ""), date: String(v.date ?? "") }; } catch { book = {}; }
  const was = JSON.stringify(book);
  for (const r of awayDone()) { const a = awayRound(r.id); if (!a || !PLACES[a.course.id] || a.game === "road" || a.game === "major" || a.game === "celeb") continue; const s = book[a.course.id] ??= { best: null, layout: "", date: r.date }; if (a.game === "stroke" && (s.best === null || r.toPar < s.best)) { s.best = r.toPar; s.layout = a.layout; s.date = r.date; } }
  if (JSON.stringify(book) !== was) try { localStorage.setItem(KEY, JSON.stringify(book)); } catch { /* storage is optional */ }
  return book;
}
export const stateCount = (ids: string[]): number => new Set(ids.map((i) => PLACES[i][2]).filter((s) => s !== "Scotland" && s !== "Another world")).size;
