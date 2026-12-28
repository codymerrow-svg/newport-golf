// Bunker shapes. Everything is in a hole's own yards: x left/right of the tee-to-green line, y yards up from the tee.
type P = [number, number]; type Ring = P[];
const TAU = Math.PI * 2;
/** Smooth closed curve through hand-placed points. */
export function smooth(c: P[], per = 5): Ring {
  const n = c.length, out: Ring = [];
  for (let i = 0; i < n; i++) { const [a, b, d, e] = [c[(i + n - 1) % n], c[i], c[(i + 1) % n], c[(i + 2) % n]];
    for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t, f = (j: 0 | 1) => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3); out.push([f(0), f(1)]); } }
  return out;
}
/** Points drawn around 0,0, turned (degrees, counter-clockwise) and set down at a spot. */
export const place = (r: P[], [x, y]: P, turn = 0, size = 1): P[] => { const a = turn * Math.PI / 180, c = Math.cos(a) * size, s = Math.sin(a) * size; return r.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); };
const reach = (ring: Ring, c: P, a: number): number => { // how far the green's edge is from its middle, in one direction
  const u: P = [Math.cos(a), Math.sin(a)]; let best = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const p = ring[j], q = ring[i], e: P = [q[0] - p[0], q[1] - p[1]], d = u[0] * e[1] - u[1] * e[0]; if (Math.abs(d) < 1e-9) continue; const w: P = [p[0] - c[0], p[1] - c[1]], t = (w[0] * e[1] - w[1] * e[0]) / d, k = (w[0] * u[1] - w[1] * u[0]) / d; if (t > 0 && k >= 0 && k <= 1) best = Math.max(best, t); }
  return best;
};
/** A greenside bunker that follows the green's own edge from one angle to another (0 = right, 90 = back, 180 = left, 270 = front). */
export function hug(green: Ring, from: number, to: number, gap: number, depth: number, lobes = 2, seed = 1): Ring {
  const c: P = [green.reduce((t, p) => t + p[0], 0) / green.length, green.reduce((t, p) => t + p[1], 0) / green.length], N = 22, inner: Ring = [], outer: Ring = [];
  for (let k = 0; k <= N; k++) { const s = k / N, a = (from + (to - from) * s) * Math.PI / 180, r = [-.12, -.06, 0, .06, .12].reduce((t, d) => t + reach(green, c, a + d), 0) / 5, end = Math.pow(Math.max(0, 1 - Math.pow(2 * s - 1, 4)), .5), wave = 1 + .17 * Math.sin(s * TAU * lobes / 2 + seed * 1.9) + .07 * Math.sin(s * TAU * (lobes + 1) + seed), mid = r + gap + depth * .45;
    const at = (d: number): P => [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
    inner.push(at(mid - depth * .45 * end)); outer.push(at(mid + depth * .55 * end * wave)); }
  return [...inner, ...outer.reverse().slice(1, -1)];
}
/** A small, deep, nearly round pot. */
export const pot = (c: P, r: number, seed = 1): Ring => Array.from({ length: 26 }, (_, k): P => { const t = k / 26 * TAU, m = 1 + .05 * Math.sin(2 * t + seed) + .035 * Math.sin(3 * t + seed * 2); return [c[0] + Math.cos(t) * r * m, c[1] + Math.sin(t) * r * m]; });
export const area = (r: Ring): number => Math.abs(r.reduce((t, p, i) => { const q = r[(i + 1) % r.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
