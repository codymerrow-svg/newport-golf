// The swing meter drawn as a swing: the ball is at the bottom, the club goes back and up to the right, over the top, then down and left through the ball, the way a right-handed golfer sees it looking down.
import { useRef, type ReactNode } from "react";
import { myCoinURL } from "./coin";
import { useMeterEnd, type End } from "./knows";
import { tracerHex, pickedTracer } from "./tracer";
import { HI, LO } from "./tempo";
import { NEEDLES, needleEdge, useNeedle } from "./needle";

const R = 50; // the ring
// The clock method from the golfer's own eyes, right-handed: the lead arm is the hour hand, the ball is at 6. Swinging back to 4:30 sends it about half of a full shot,
// 3:00 (arm level with the ground) about 75%, 1:30 about 90%, and 12:00 is full. A coach facing you reads the same swings as 7:30, 9:00 and 10:30. Past that is an overswing. Anything through the ball mirrors it.
const CLOCK: [number, number][] = [[0, 0], [.5, 45], [.75, 90], [.9, 135], [1, 180], [1.2, 225]];
export const armAt = (p: number): number => { if (p < 0) return p * 90; for (let i = 1; i < CLOCK.length; i++) { const [a, x] = CLOCK[i - 1], [b, y] = CLOCK[i]; if (p <= b) return x + (p - a) / (b - a) * (y - x); } return 225; };
/** A putter swings far less, and a little more for a longer putt. */
export const puttArc = (ft: number): number => 45 + Math.min(1, Math.max(0, ft - 5) / 45) * 30;
/** The clock time to swing back to, to the quarter hour. */
export const clockOf = (deg: number): string => { const q = Math.round((18 - deg / 30) * 4), h = Math.floor(q / 4); return `${h > 12 ? h - 12 : h}:${["00", "15", "30", "45"][q % 4]}`; };
type Turn = (p: number) => number;
const rad = (d: number) => (90 - d) * Math.PI / 180, spot = (d: number, r = R): [number, number] => [60 + r * Math.cos(rad(d)), 60 + r * Math.sin(rad(d))];
const arc = (a: number, b: number, r = R) => { const [x, y] = spot(a, r), [u, v] = spot(b, r); return `M${x.toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${u.toFixed(2)} ${v.toFixed(2)}`; };
const tick = (d: number, a: number, b: number) => { const [x, y] = spot(d, a), [u, v] = spot(d, b); return `M${x.toFixed(2)} ${y.toFixed(2)}L${u.toFixed(2)} ${v.toFixed(2)}`; };

const DIMPLES = [[-.4, -.35], [.1, -.5], [.5, -.1], [-.05, 0], [-.5, .2], [.3, .4], [-.15, .5]];
const glow = (): string => tracerHex(pickedTracer()) || "#5fe9ff";
/** What rides on the end of the arm, centered on 0,0, with the middle of the ring below it. Every one is centered on the exact spot that counts. */
function endArt(k: End, n = 0): ReactNode {
  if (k === "ball") return <><circle r="8.5" fill="#fff" stroke="#0c100e" strokeWidth="1.8" />{DIMPLES.map(([x, y]) => <circle key={x + "," + y} cx={x * 8.5} cy={y * 8.5} r="1.1" fill="#97a3b1" />)}</>;
  if (k === "coin") return <image href={myCoinURL()} x="-11.5" y="-11.5" width="23" height="23" />;
  if (k === "comet") { const c = glow(); return <><circle r="7.5" fill={c} stroke="#0c100e" strokeWidth="1.6" /><circle r="4" fill="#fff" /></>; }
  if (k === "fire") return <><circle r="9" fill="#e0360a" /><circle r="7" fill="#ff7a12" /><circle r="4.8" fill="#ffd23f" /><circle r="2.4" fill="#fffbe0" /></>;
  if (k === "needle") return <path d="M0 11L-5-6H5Z" fill={n ? NEEDLES[n][1] : "#ff3b4e"} stroke={n === 0 || n === NEEDLES.length - 1 ? "#fff" : "#0c100e"} strokeWidth="1.6" strokeLinejoin="round" />;
  return <circle r="7.5" fill="#fff" stroke="#0c100e" strokeWidth="2.6" />;
}
/** A small picture of one, for the picker. */
export const EndPic = ({ k }: { k: End }) => <svg viewBox="-22 -26 44 44" aria-hidden="true">{(k === "comet" || k === "fire") && (k === "fire" ? ["#ff6a12", "#ffd23f"] : [glow()]).map((c, i) => <path key={c} d={`M-20 ${-14 - i}Q-6 ${-12 + i * 2} 0 ${-6 + i * 3}L0 ${6 - i * 3}Q-12 ${0 - i * 3}-20 ${-14 - i}Z`} fill={c} opacity=".7" />)}<path d="M0-24V0" stroke="#e4eae6" strokeWidth="3.6" strokeLinecap="round" />{endArt(k)}</svg>;

export interface Dial { /** The yellow: from late to early. */ a: number; b: number; target: number; /** How far either side of the target still counts as right on it. */ band?: number; /** Where the club stopped at the top. */ top?: number; /** Where the club is now. */ pos?: number; /** A practice swing. */ ghost?: number | null; good?: boolean; /** A putt this many feet: a short, even stroke. */ putt?: number; /** The meter's own number for a full putt. */ scale?: number; }
export default function MeterCircle({ a, b, target, band = 0, top, pos, ghost, good, putt, scale = 1, bare }: Dial & { /** Small picture: no words. */ bare?: boolean }) {
  const turn: Turn = putt === undefined ? armAt : (p) => p / scale * puttArc(putt), lo = turn(LO), hi = Math.min(230, turn(HI)), [cx, cy] = spot(turn(pos ?? 0)), [gx, gy] = spot(turn(ghost ?? 0)), stop = turn(target), y0 = Math.min(turn(a), -1.5), y1 = Math.max(turn(b), 1.5);
  const nd = useNeedle(), arm = nd ? NEEDLES[nd][1] : "#e4eae6", end = useMeterEnd(), spots = useRef<[number, number][]>([]), at = turn(pos ?? 0), tail = end === "comet" ? [glow()] : end === "fire" ? ["#ff6a12", "#ffd23f"] : null;
  if (pos === undefined || good !== undefined || !tail) spots.current = []; else { const now = performance.now(); spots.current = [...spots.current.filter(([, t]) => now - t < 130), [at, now]]; } // where it has been, for the tail: a faster swing leaves a longer one
  const run = spots.current;
  return <svg className="swing-dial" viewBox="0 0 120 120" aria-hidden="true">
    <g fill="none" strokeWidth="13"><path d={arc(-45, 225)} stroke="#4a6b58" strokeOpacity={putt === undefined ? 1 : .4} />{putt !== undefined && <path d={arc(lo, turn(scale))} stroke="#4a6b58" />}<path d={arc(turn(putt === undefined ? 1 : scale), turn(putt === undefined ? 1.1 : (scale + HI) / 2))} stroke="#ffaa28" /><path d={arc(turn(putt === undefined ? 1.1 : (scale + HI) / 2), hi)} stroke="#eb322d" />
      <path d={arc(Math.max(lo, y0), y1)} stroke="#ffe63c" strokeWidth="20" />{band > 0 && <path d={arc(turn(target - band), Math.min(230, turn(target + band)))} stroke="#fff" strokeOpacity=".5" strokeWidth="20" />}</g>
    {!bare && putt === undefined /* hours of the clock are for full swings: nobody putts by the clock */ && ([45, 90, 135, 180]).filter((d) => Math.abs(d - stop) > 11).map((d) => <path key={d} d={tick(d, 44, 56)} stroke="#0c100e" strokeOpacity=".6" strokeWidth="1.8" />)}
    <path d={tick(0, 41, 59)} stroke="#7a4b00" strokeWidth="2.9" /><path d={tick(stop, 39, 61)} stroke="#fff" strokeWidth="3.8" />
    {!bare && pos === undefined && <><path d={`M60 60L${spot(stop, 37).map((n) => n.toFixed(2)).join(" ")}`} stroke="#fff" strokeOpacity=".45" strokeWidth="2.4" strokeDasharray="3 3.500" strokeLinecap="round" /><circle cx="60" cy="60" r="3" fill="#fff" fillOpacity=".7" /><text x={stop > 20 && stop < 200 ? 55 : 60} y="83" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="800" fontFamily="Inter, system-ui, sans-serif">{putt === undefined ? clockOf(stop) : `${Math.round(putt)} ft`}</text></>}
    {top !== undefined && <path d={tick(turn(top), 40, 60)} stroke="#4fc3ff" strokeWidth="4" />}
    {ghost != null && <circle cx={gx} cy={gy} r="5" fill="#17201b" stroke="#ffd23f" strokeWidth="2.4" />}
    {tail && run.length > 1 && tail.map((c, j) => run.slice(1).map(([d], i) => Math.abs(d - run[i][0]) < .15 ? null : <path key={j + "-" + i} d={arc(...(d > run[i][0] ? [run[i][0], d] : [d, run[i][0]]) as [number, number])} fill="none" stroke={c} strokeOpacity={(i + 1) / run.length * .85} strokeWidth={(j ? 5 : 11) * (i + 1) / run.length} />))}
    {pos !== undefined && <>{nd > 0 && <path d={`M60 60L${cx.toFixed(2)} ${cy.toFixed(2)}`} stroke={needleEdge(nd)} strokeWidth="6" strokeLinecap="round" />}<path d={`M60 60L${cx.toFixed(2)} ${cy.toFixed(2)}`} stroke={arm} strokeWidth="3.6" strokeLinecap="round" /><circle cx="60" cy="60" r="4.5" fill={arm} />{end === "dot" ? <circle cx={cx} cy={cy} r="7.5" fill={good === undefined || good ? NEEDLES[nd][1] : "#ffb3a6"} stroke={needleEdge(nd)} strokeWidth="2.6" /> : <g transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${(-at).toFixed(2)})`}>{endArt(end, nd)}{good === false && <circle r="12" fill="none" stroke="#ff6a5a" strokeWidth="2.6" />}</g>}</>}
  </svg>;
}
