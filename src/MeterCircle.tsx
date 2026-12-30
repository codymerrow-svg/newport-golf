// The swing meter drawn as a swing: the ball is at the bottom, the club goes back and up to the right, over the top, then down and left through the ball, the way a right-handed golfer sees it looking down.
import { HI, LO } from "./tempo";

const R = 50; // the ring
// The clock method from the golfer's own eyes, right-handed: the lead arm is the hour hand, the ball is at 6. Swinging back to 4:30 sends it about half of a full shot,
// 3:00 (arm level with the ground) about 75%, 1:30 about 90%, and 12:00 is full. A coach facing you reads the same swings as 7:30, 9:00 and 10:30. Past that is an overswing. Anything through the ball mirrors it.
const CLOCK: [number, number][] = [[0, 0], [.5, 45], [.75, 90], [.9, 135], [1, 180], [1.2, 225]];
export const armAt = (p: number): number => { if (p < 0) return p * 90; for (let i = 1; i < CLOCK.length; i++) { const [a, x] = CLOCK[i - 1], [b, y] = CLOCK[i]; if (p <= b) return x + (p - a) / (b - a) * (y - x); } return 225; };
/** A putter swings far less: from about 4:30 on a short one to 3:30 on a long lag. */
export const puttArc = (ft: number): number => 45 + Math.min(1, Math.max(0, ft - 5) / 45) * 30;
/** The clock time to swing back to, to the quarter hour. */
export const clockOf = (deg: number): string => { const q = Math.round((18 - deg / 30) * 4), h = Math.floor(q / 4); return `${h > 12 ? h - 12 : h}:${["00", "15", "30", "45"][q % 4]}`; };
type Turn = (p: number) => number;
const rad = (d: number) => (90 - d) * Math.PI / 180, spot = (d: number, r = R): [number, number] => [60 + r * Math.cos(rad(d)), 60 + r * Math.sin(rad(d))];
const arc = (a: number, b: number, r = R) => { const [x, y] = spot(a, r), [u, v] = spot(b, r); return `M${x.toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${u.toFixed(2)} ${v.toFixed(2)}`; };
const tick = (d: number, a: number, b: number) => { const [x, y] = spot(d, a), [u, v] = spot(d, b); return `M${x.toFixed(2)} ${y.toFixed(2)}L${u.toFixed(2)} ${v.toFixed(2)}`; };

export interface Dial { /** The yellow: from late to early. */ a: number; b: number; target: number; /** Where the club stopped at the top. */ top?: number; /** Where the club is now. */ pos?: number; /** A practice swing. */ ghost?: number | null; good?: boolean; /** A putt this many feet: a short, even stroke. */ putt?: number; /** The meter's own number for a full putt. */ scale?: number; }
export default function MeterCircle({ a, b, target, top, pos, ghost, good, putt, scale = 1, bare }: Dial & { /** Small picture: no words. */ bare?: boolean }) {
  const turn: Turn = putt === undefined ? armAt : (p) => p / scale * puttArc(putt), lo = turn(LO), hi = Math.min(230, turn(HI)), [cx, cy] = spot(turn(pos ?? 0)), [gx, gy] = spot(turn(ghost ?? 0)), stop = turn(target), y0 = Math.min(turn(a), -1.5), y1 = Math.max(turn(b), 1.5);
  return <svg className="swing-dial" viewBox="0 0 120 120" aria-hidden="true">
    <g fill="none" strokeWidth="13"><path d={arc(-45, 225)} stroke="#4a6b58" strokeOpacity={putt === undefined ? 1 : .4} />{putt !== undefined && <path d={arc(lo, turn(scale))} stroke="#4a6b58" />}<path d={arc(turn(putt === undefined ? 1 : scale), turn(putt === undefined ? 1.1 : (scale + HI) / 2))} stroke="#ffaa28" /><path d={arc(turn(putt === undefined ? 1.1 : (scale + HI) / 2), hi)} stroke="#eb322d" />
      <path d={arc(Math.max(lo, y0), y1)} stroke="#ffe63c" strokeWidth="20" /></g>
    {!bare && ([45, 90, 135, 180]).filter((d) => Math.abs(d - stop) > 11).map((d) => <path key={d} d={tick(d, 44, 56)} stroke="#0c100e" strokeOpacity=".6" strokeWidth="1.8" />)}
    <path d={tick(0, 41, 59)} stroke="#7a4b00" strokeWidth="2.6" /><path d={tick(stop, 39, 61)} stroke="#fff" strokeWidth="3.4" />
    {!bare && pos === undefined && <><path d={`M60 60L${spot(stop, 37).map((n) => n.toFixed(2)).join(" ")}`} stroke="#fff" strokeOpacity=".45" strokeWidth="2.4" strokeDasharray="3 3.500" strokeLinecap="round" /><circle cx="60" cy="60" r="3" fill="#fff" fillOpacity=".7" /><text x={stop > 20 && stop < 200 ? 55 : 60} y="83" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="800" fontFamily="Inter, system-ui, sans-serif">{clockOf(stop)}</text></>}
    {top !== undefined && <path d={tick(turn(top), 40, 60)} stroke="#4fc3ff" strokeWidth="4" />}
    {ghost != null && <circle cx={gx} cy={gy} r="5" fill="#17201b" stroke="#ffd23f" strokeWidth="2.4" />}
    {pos !== undefined && <><path d={`M60 60L${cx.toFixed(2)} ${cy.toFixed(2)}`} stroke="#e4eae6" strokeWidth="3.6" strokeLinecap="round" /><circle cx="60" cy="60" r="4.5" fill="#e4eae6" /><circle cx={cx} cy={cy} r="7.5" fill={good === undefined || good ? "#fff" : "#ffb3a6"} stroke="#0c100e" strokeWidth="2.6" /></>}
  </svg>;
}
