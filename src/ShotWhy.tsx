// "Why it went there", opened from the top card after a shot: a picture of the line you aimed on and the one it took, what moved it, and one thing to know.
import { airPoint, dist, type Pt, type ShotResult } from "./engine/engine";
import { whyCard, type WhyCard } from "./why";

export interface LastShot { r: ShotResult; cup: Pt; aim: Pt; /** how early (+) or late (-) the last tap was */ off: number; club: string; }
export const canExplain = (x: LastShot | null): boolean => !!x && !!whyCard(x.r, x.cup, x.aim, x.off);
function Picture({ x, c }: { x: LastShot; c: WhyCard }) {
  const { r } = x, to = r.putt ? x.cup : x.aim, D = dist(r.from, to) || 1, u: Pt = [(to[0] - r.from[0]) / D, (to[1] - r.from[1]) / D];
  const raw = r.putt ? (r.path?.length ? r.path : [r.from, r.end]) : Array.from({ length: 25 }, (_, i) => airPoint(r.from, r.land, r.bulge, i / 24)), local = raw.map((p): Pt => { const v: Pt = [p[0] - r.from[0], p[1] - r.from[1]]; return [v[0] * u[1] - v[1] * u[0], v[0] * u[0] + v[1] * u[1]]; });
  const far = Math.max(D, ...local.map((p) => p[1])), wide = Math.max(...local.map((p) => Math.abs(p[0])), .001), ky = 172 / far, kx = Math.min(104 / wide, ky * (r.putt ? 6 : 4)), X = (p: Pt) => 160 + p[0] * kx, Y = (p: Pt) => 196 - p[1] * ky, end = local[local.length - 1], ty = 196 - D * ky;
  const line = local.map((p, i) => `${i ? "L" : "M"}${X(p).toFixed(1)} ${Y(p).toFixed(1)}`).join(""), ex = X(end), ey = Y(end), gap = Math.abs(ex - 160) > 26;
  return <svg className="why-pic" viewBox="0 0 320 212" role="img" aria-label={`${c.title}. ${c.causes.map((k) => `${k.label}, ${k.say}`).join(". ")}`}>
    <path d={`M160 196V${ty.toFixed(1)}`} stroke="#fff" strokeWidth="2.4" strokeDasharray="6 7" opacity=".6" />{r.putt ? <ellipse cx="160" cy={ty} rx="9" ry="6" fill="#07110b" stroke="#fff" strokeWidth="2" /> : <g stroke="#fff" strokeWidth="2.4" fill="none"><circle cx="160" cy={ty} r="8" /><path d={`M146 ${ty}h28M160 ${ty - 14}v28`} /></g>}
    <path d={line} fill="none" stroke="#ffd23f" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />{gap && <path d={`M160 ${ey}H${ex}`} stroke="#ffd23f" strokeWidth="2" strokeDasharray="2 5" />}<circle cx="160" cy="196" r="5.500" fill="#fff" /><circle cx={ex} cy={ey} r="6.500" fill="#fff" stroke="#111" strokeWidth="1.500" /></svg>;
}
export default function ShotWhy({ x }: { x: LastShot }) {
  const c = whyCard(x.r, x.cup, x.aim, x.off); if (!c) return null; const top = Math.max(1, ...c.causes.map((k) => Math.abs(k.v)));
  return <div className="why"><Picture x={x} c={c} /><p className="why-key"><span><i className="a" />{x.r.putt ? "Straight to the hole" : "Where you aimed"}</span><span><i className="b" />Where it went</span></p>
    {c.causes.length > 0 && <ul>{c.causes.map((k) => <li key={k.label}><span>{k.label}</span><b>{k.say}</b><i aria-hidden="true"><u style={{ width: `${Math.max(4, Math.abs(k.v) * 100 / top)}%` }} /></i></li>)}</ul>}
    <p className="why-teach">{c.teach}</p></div>;
}
