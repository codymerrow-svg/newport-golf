// On the green the map turns so every putt runs up the screen. This shows where you really are: the green's shape, its front and back, and the compass.
import { memo, useId, type ReactNode } from "react";
import { dist, type Geo, type Pt } from "./engine/engine";
const D = 180 / Math.PI, O = 71, BAND = 45, LONG = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
const at = (deg: number, r: number): Pt => [O + r * Math.sin(deg / D), O - r * Math.cos(deg / D)], n1 = (p: Pt) => p.map((v) => v.toFixed(1)).join(" ");
const turn = (deg: number) => ((deg % 360) + 360) % 360;

/** How far the map is turned for this putt, in degrees. The same rule as the map: only within 32 yards of the cup. */
export const puttTurn = (ball: Pt, cup: Pt): number => dist(ball, cup) < 32 && dist(ball, cup) > .05 ? Math.atan2(cup[0] - ball[0], cup[1] - ball[1]) * D : 0;
/** Where north and the front of the green are on screen, clockwise from straight up. The front is the side you play in from. */
export function greenWay(g: Geo, ball: Pt, cup: Pt) {
  const t = puttTurn(ball, cup), L = g.line, a = L[L.length - 2], b = L[L.length - 1];
  return { t, north: turn(-(g.hole.a * D + t)), front: turn(Math.atan2(b[0] - a[0], b[1] - a[1]) * D + 180 - t), putt: turn(g.hole.a * D + Math.atan2(cup[0] - ball[0], cup[1] - ball[1]) * D) };
}

function Band({ deg, id, text, bg, ink }: { deg: number; id: string; text: string; bg: string; ink: string }) {
  const low = deg > 90 && deg < 270, r = low ? BAND + 4.4 : BAND - 4.4, a = at(deg - 34, BAND), c = at(deg + 34, BAND), m = at(deg - 70, r), n = at(deg + 70, r); // words on the lower half read left to right too
  return <><path d={`M${n1(a)}A${BAND} ${BAND} 0 0 1 ${n1(c)}`} fill="none" stroke={bg} strokeWidth="15" strokeLinecap="round" />
    <path id={id} fill="none" d={low ? `M${n1(n)}A${r} ${r} 0 0 0 ${n1(m)}` : `M${n1(m)}A${r} ${r} 0 0 1 ${n1(n)}`} /><text fontSize="12.500" fontWeight="800" fill={ink}><textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{text}</textPath></text></>;
}

export const GreenDial = memo(function GreenDial({ g, ball, cup, meter, children }: { g: Geo; ball: Pt; cup: Pt; meter: boolean; children?: ReactNode }) {
  const w = greenWay(g, ball, cup), id = useId().replace(/:/g, ""), ring = g.green.rings[0], bb = g.green.bb, mx = (bb[0] + bb[2]) / 2, my = (bb[1] + bb[3]) / 2;
  const s = 33 / Math.max(...ring.map((q) => Math.hypot(q[0] - mx, q[1] - my))), c = Math.cos(w.t / D), n = Math.sin(w.t / D);
  const put = (q: Pt): Pt => { const x = (q[0] - mx) * s, y = (q[1] - my) * s, X = x * c - y * n, Y = x * n + y * c, k = Math.min(1, 35 / (Math.hypot(X, Y) || 1)); return [O + X * k, O - Y * k]; };
  const B = put(ball), C = put(cup), ahead = Math.abs(((w.front + 540) % 360) - 180);
  return <div className={"wind-dial green-dial" + (meter ? " over-meter" : "")}><div role="img" aria-label={`Putting ${LONG[Math.round(w.putt / 45) % 8]}, ${ahead < 60 ? "toward the front of the green" : ahead > 120 ? "toward the back of the green" : "across the green"}`}>
    <svg viewBox="0 0 142 142" aria-hidden="true"><circle cx={O} cy={O} r="69.500" fill="rgba(14,20,16,.9)" stroke="rgba(255,255,255,.45)" strokeWidth="1.500" />
      {["N", "E", "S", "W"].map((x, k) => { const p = at(w.north + k * 90, 61); return <text key={x} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={k ? 12.5 : 15} fontWeight="800" fill={k ? "#fff" : "#ffd23f"}>{x}</text>; })}
      <polygon points={ring.map((q) => n1(put(q))).join(" ")} fill="#8fd66b" stroke="#e9ffd8" strokeWidth="1.400" strokeLinejoin="round" />
      <Band deg={w.front} id={id + "f"} text="FRONT" bg="#ffd23f" ink="#1a1a08" /><Band deg={turn(w.front + 180)} id={id + "b"} text="BACK" bg="#4b584f" ink="#fff" />
      <path d={`M${n1(B)}L${n1(C)}`} stroke="#fff" strokeWidth="2.200" /><circle cx={C[0]} cy={C[1]} r="2.400" fill="#111" /><path d={`M${n1(C)}v-13l9 4-9 4`} fill="#f04b3a" stroke="#fff" strokeWidth="1.100" strokeLinejoin="round" /><circle cx={B[0]} cy={B[1]} r="3.900" fill="#fff" stroke="#111" strokeWidth="1.200" />
    </svg></div>{children}</div>;
});
