// The putt from the side: how much it climbs or drops between the ball and the hole, and which way it breaks. Turned on in Options.
import { greenGrad, greenZ, type Geo, type Pt } from "./engine/engine";

const KEY = "newport-slope-view";
export const slopeViewOn = (): boolean => { try { return localStorage.getItem(KEY) === "on"; } catch { return false; } };
export const keepSlopeView = (on: boolean): void => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* lasts until the game closes */ } };

const N = 24, FLAT = .006, W = 200, H = 52;
/** rise: inches from ball to hole. zs: feet above the ball along the line. turn: which way it breaks, in words. */
export function slopeOf(g: Geo, ball: Pt, cup: Pt): { rise: number; zs: number[]; feet: number; turn: string } {
  const d = Math.hypot(cup[0] - ball[0], cup[1] - ball[1]) || 1e-6, u: Pt = [(cup[0] - ball[0]) / d, (cup[1] - ball[1]) / d], z0 = greenZ(g, ball), at = (i: number): Pt => [ball[0] + u[0] * d * i / N, ball[1] + u[1] * d * i / N];
  const zs = Array.from({ length: N + 1 }, (_, i) => greenZ(g, at(i)) - z0), unit = g.hole.src === undefined || g.hole.ice ? 1 : 1 / 3; // night holes measure slope in feet per yard
  // ground that is higher on the right sends the ball left. Later parts of the roll count for more, because the ball is slower there.
  const side = (a: number, b: number): number => { let t = 0, n = 0; for (let i = a; i <= b; i++) { const q = greenGrad(g, at(i)), w = .5 + i / N; t += (q[0] * u[1] - q[1] * u[0]) * unit * w; n += w; } return t / n; };
  const all = side(0, N), first = side(0, N / 2), last = side(N / 2, N), way = (x: number) => x > 0 ? "left" : "right";
  const turn = first * last < 0 && Math.min(Math.abs(first), Math.abs(last)) > FLAT * 1.3 ? `Breaks ${way(first)}, then ${way(last)}` : Math.abs(all) < FLAT ? "Straight" : `Breaks ${Math.abs(all) < .014 ? "a little " : ""}${way(all)}`;
  return { rise: Math.round(zs[N] * 12), zs, feet: d * 3, turn };
}
/** `words` is off on Pro, where the break is the player's to read. */
export default function SlopeView({ g, ball, cup, words }: { g: Geo; ball: Pt; cup: Pt; words: boolean }) {
  const s = slopeOf(g, ball, cup), up = s.rise > 0, name = !s.rise ? "Level" : `${up ? "Uphill" : "Downhill"} ${Math.abs(s.rise)} in`;
  // The picture is steeper than life, by the same amount on every putt, so a steeper hill always looks steeper.
  const lo = Math.min(...s.zs), hi = Math.max(...s.zs), k = Math.min(W * 7 / Math.max(3, s.feet), (H - 31) / Math.max(.01, hi - lo)), base = H - 6 - Math.max(0, (H - 31 - (hi - lo) * k) / 2), x = (i: number) => 14 + (W - 42) * i / N, y = (z: number) => base - (z - lo) * k, pts = s.zs.map((z, i) => `${x(i).toFixed(1)} ${y(z).toFixed(1)}`), yb = y(0), yc = y(s.zs[N]);
  return <span className="slope-view" role="img" aria-label={`${name}${words ? `. ${s.turn}` : ""}`}>
    <span className="sv-words" aria-hidden="true"><b className={!s.rise ? "" : up ? "up" : "down"}>{name}</b>{words && <small>{s.turn}</small>}</span>
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={`M0 ${yb.toFixed(1)}L${pts.join("L")}L${W} ${yc.toFixed(1)}V${H}H0Z`} fill="#3f8f3c" /><path d={`M0 ${yb.toFixed(1)}L${pts.join("L")}L${W} ${yc.toFixed(1)}`} fill="none" stroke="#b4f58a" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx={x(0)} cy={yb - 5} r="4.5" fill="#fff" /><path d={`M${x(N)} ${yc.toFixed(1)}v-22`} stroke="#fff" strokeWidth="2" /><path d={`M${x(N)} ${(yc - 22).toFixed(1)}l12 4.500-12 4.500z`} fill="#ff5a4e" /></svg>
  </span>;
}
