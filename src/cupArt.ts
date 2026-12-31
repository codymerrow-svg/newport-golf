// The hole on a putting green, and how a ball drops into it. Sizes are in cup radii, so the ball is always true to the hole.
export interface Drop { /** How the ball goes in: topples over the front, hits the back wall, or swings round the edge. */ kind: "soft" | "firm" | "edge"; /** Where it crosses the lip, -1 to 1: right of the line it was rolling on is positive. */ side: number; /** Which way it was rolling on screen, in radians. */ dir: number; }
export const BALL = 1 / 2.53; // a real hole is about two and a half balls wide
/** Seconds each drop takes, and when the ball hits the bottom. */
export const DROP_TIME = { soft: .8, firm: .95, edge: 1.2 }, DROP_HIT = { soft: .3, firm: .42, edge: .74 };
const cl = (v: number) => Math.max(0, Math.min(1, v)), sin = Math.sin;
/** `along` the line and `off` to its right, in cup radii, and how deep it is: 0 at the grass, 1 at the bottom. */
export function dropAt(d: Drop, t: number): { along: number; off: number; deep: number } {
  const s = Math.max(-1, Math.min(1, d.side)), x0 = -Math.sqrt(1 - s * s);
  if (d.kind === "soft") { const k = cl(t / .3), b = t - .3, q = Math.max(0, 1 - b / .45); if (b <= 0) return { along: x0 + (.05 - x0) * k, off: s + (s * .3 - s) * k, deep: k * k }; return { along: .05 - sin(b * 22) * .11 * q, off: s * .3 * (.4 + .6 * q), deep: 1 - Math.abs(sin(b * 14)) * .16 * q }; }
  if (d.kind === "firm") {
    const k = cl(t / .12), b = t - .12; if (b <= 0) return { along: x0 + (.58 - x0) * k, off: s + (s * .5 - s) * k, deep: .35 * k };
    const j = cl(b / .3), c = b - .3; if (c <= 0) return { along: .58 - .82 * j, off: s * .5 * (1 - j), deep: .35 - .22 * sin(j * Math.PI) + .65 * j * j };
    const q = Math.max(0, 1 - c / .5); return { along: -.24 * q + sin(c * 24) * .13 * q, off: sin(c * 17) * .14 * q, deep: 1 - Math.abs(sin(c * 15)) * .2 * q };
  }
  const k = cl(t / .74), a = Math.atan2(s, x0) - Math.sign(s) * k * 4.4, r = 1 - .2 * cl(t / .08) - .56 * k * k, b = t - .74, q = b > 0 ? Math.max(0, 1 - b / .4) : 1; return { along: Math.cos(a) * r * q, off: sin(a) * r * q, deep: k * k * k * (4 - 3 * k) };
}

/** Turf edge, soil, white liner, then the dark bottom. */
export function drawCup(ctx: CanvasRenderingContext2D, x: number, y: number, R: number): void {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  let g = ctx.createLinearGradient(0, y - R, 0, y + R); g.addColorStop(0, "#5d4a33"); g.addColorStop(.13, "#6e5a3f"); g.addColorStop(.15, "#eef0ec"); g.addColorStop(.42, "#a9aea8"); g.addColorStop(1, "#4a4f4b"); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  g = ctx.createRadialGradient(x, y + R * .25, R * .42, x, y + R * .25, R * .82); g.addColorStop(0, "#121a15"); g.addColorStop(.7, "#18221c"); g.addColorStop(1, "rgba(24,34,28,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + R * .25, R * .82, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
/** Drawn over the ball once it is below the grass. */
export function drawLip(ctx: CanvasRenderingContext2D, x: number, y: number, R: number): void {
  ctx.strokeStyle = "rgba(30,70,22,.5)"; ctx.lineWidth = Math.max(1, R * .08); ctx.beginPath(); ctx.arc(x, y, R + ctx.lineWidth, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = Math.max(1.2, R * .055); ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
}
