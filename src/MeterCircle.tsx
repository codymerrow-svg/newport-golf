// The swing meter drawn as a swing: the ball is at the bottom, the club goes back and up to the left, over the top, then down through the ball.
import { HI, LO } from "./tempo";

const FULL = 190, R = 50; // degrees round the circle for a full swing, and the size of the ring
const rad = (p: number) => (90 + p * FULL) * Math.PI / 180, at = (p: number, r = R): [number, number] => [60 + r * Math.cos(rad(p)), 60 + r * Math.sin(rad(p))];
const arc = (a: number, b: number, r = R) => { const [x, y] = at(a, r), [u, v] = at(b, r); return `M${x.toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${(b - a) * FULL > 180 ? 1 : 0} 1 ${u.toFixed(2)} ${v.toFixed(2)}`; };
const tick = (p: number, a: number, b: number) => { const [x, y] = at(p, a), [u, v] = at(p, b); return `M${x.toFixed(2)} ${y.toFixed(2)}L${u.toFixed(2)} ${v.toFixed(2)}`; };

export interface Dial { /** The yellow: from late to early. */ a: number; b: number; target: number; /** Where the club stopped at the top. */ top?: number; /** Where the club is now. */ pos?: number; /** A practice swing. */ ghost?: number | null; good?: boolean; }
export default function MeterCircle({ a, b, target, top, pos, ghost, good }: Dial) {
  const [cx, cy] = at(pos ?? 0), [gx, gy] = at(ghost ?? 0, 37);
  return <svg className="mc" viewBox="0 0 120 120" aria-hidden="true">
    <g fill="none" strokeWidth="13"><path d={arc(LO, 1)} stroke="#4a6b58" /><path d={arc(1, 1.1)} stroke="#ffaa28" /><path d={arc(1.1, HI)} stroke="#eb322d" />
      <path d={arc(Math.max(LO, Math.min(a, -.012)), Math.max(b, .012))} stroke="#ffe63c" strokeWidth="17" /></g>
    <path d={tick(0, 41, 59)} stroke="#7a4b00" strokeWidth="2.6" /><path d={tick(target, 40, 60)} stroke="#fff" strokeWidth="3" />
    {top !== undefined && <path d={tick(top, 40, 60)} stroke="#4fc3ff" strokeWidth="4" />}
    {ghost != null && <circle cx={gx} cy={gy} r="4.5" fill="#17201b" stroke="#ffd23f" strokeWidth="2.2" />}
    {pos !== undefined && <><path d={`M60 60L${cx.toFixed(2)} ${cy.toFixed(2)}`} stroke="#e4eae6" strokeWidth="3.6" strokeLinecap="round" /><circle cx="60" cy="60" r="4.5" fill="#e4eae6" /><circle cx={cx} cy={cy} r="7.5" fill={good === undefined || good ? "#fff" : "#ffb3a6"} stroke="#0c100e" strokeWidth="2.6" /></>}
  </svg>;
}
