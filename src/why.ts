// "Why it went there": one or two plain reasons for where a shot finished, from the forces the engine recorded.
import { dist, type Pt, type ShotResult } from "./engine/engine";

const yd = (v: number) => `${Math.round(Math.abs(v))} yd`;
const way = (v: number) => (v > 0 ? "right" : "left");

export function whyShot(r: ShotResult, cup: Pt, aim: Pt): string {
  if (r.putt) return r.holed || r.penalty ? "" : whyPutt(r, cup);
  const f = r.fx; if (!f || r.holed) return "";
  if (f.clipped) return "Clipped a tree on the way.";
  const c: [number, string][] = [];
  if (Math.abs(f.push) >= 3) c.push([Math.abs(f.push), `Your timing ${f.push > 0 ? "pushed" : "pulled"} it ${yd(f.push)} ${way(f.push)}.`]);
  if (Math.abs(f.wind) >= 3) c.push([Math.abs(f.wind), `Wind moved it ${yd(f.wind)} ${way(f.wind)}.`]);
  if (Math.abs(f.slope) >= 3) c.push([Math.abs(f.slope), `The sidehill lie sent it ${yd(f.slope)} ${way(f.slope)}.`]);
  if (Math.abs(f.stray) >= 4) c.push([Math.abs(f.stray), `The strike was a touch off, ${yd(f.stray)} ${way(f.stray)}.`]);
  if (f.lie === "flyer") c.push([Math.abs(f.contact) + 6, "It jumped out of the rough and ran."]);
  else if (f.lie === "buried") c.push([Math.abs(f.contact) + 6, `The rough grabbed the club, ${yd(f.contact)} short.`]);
  else if (Math.abs(f.contact) >= 6) c.push([Math.abs(f.contact), f.contact > 0 ? `Caught it pure, ${yd(f.contact)} long.` : `Caught it a little heavy, ${yd(f.contact)} short.`]);
  if (Math.abs(f.power) >= 5) c.push([Math.abs(f.power), `Your swing was ${yd(f.power)} ${f.power > 0 ? "too big" : "too soft"}.`]);
  if (Math.abs(f.uphill) >= 5) c.push([Math.abs(f.uphill), f.uphill < 0 ? `The uphill lie cost ${yd(f.uphill)}.` : `The downhill lie added ${yd(f.uphill)}.`]);
  c.sort((a, b) => b[0] - a[0]);
  if (!c.length) return Math.abs(f.tail) >= 8 ? `${f.tail < 0 ? "Headwind cost" : "Tailwind added"} ${yd(f.tail)}.` : dist(r.land, aim) < 8 ? "Right where you aimed." : "";
  return c.slice(0, c[1] && c[1][0] >= 5 ? 2 : 1).map((x) => x[1]).join(" ");
}
function whyPutt(r: ShotResult, cup: Pt): string {
  const D = dist(r.from, cup); if (D < 0.1) return "";
  const u: Pt = [(cup[0] - r.from[0]) / D, (cup[1] - r.from[1]) / D], v: Pt = [r.end[0] - cup[0], r.end[1] - cup[1]];
  const along = (v[0] * u[0] + v[1] * u[1]) * 3, side = (v[0] * u[1] - v[1] * u[0]) * 3, ft = (x: number) => `${Math.max(1, Math.round(Math.abs(x)))} ft`;
  const len = along > 1 ? `${ft(along)} too firm` : along < -1 ? `${ft(along)} short` : "", off = Math.abs(side) > .5 ? `${Math.abs(side) < 1.5 ? "just" : ft(side)} ${way(side)}` : "";
  return len || off ? `Missed ${[len, off].filter(Boolean).join(" and ")}.` : "";
}

// ---------- the whole story, for the page you open yourself ----------
export interface Cause { label: string; /** yards or feet, right and long are positive */ v: number; say: string; side: boolean; teach: string; }
export interface WhyCard { title: string; unit: "yd" | "ft"; side: number; long: number; causes: Cause[]; teach: string; }
const TEACH = {
  early: "An early tap leaves the face open. The ball starts about where the face points, then curves the same way. Wait a touch longer.",
  late: "A late tap lets the face close. The ball starts about where the face points, then curves the same way. Tap a touch sooner.",
  wind: "The higher the ball flies and the longer it's up there, the more the wind moves it. Aim into the wind by about that much, or hit it lower.",
  slope: (right: boolean) => right ? "The ball was below your feet. For a right-hander that sends it right, so aim a little left." : "The ball was above your feet. For a right-hander that sends it left, so aim a little right.",
  stray: "Nobody hits it dead center every time. Shorter clubs and smoother swings miss by less, so leave yourself room.",
  flyer: "Grass got between the face and the ball, so it came out with less spin. Less spin means more roll. Take less club.",
  buried: "Deep rough slows the club down before it reaches the ball. Take more loft and plan on coming up short.",
  heavy: "The club caught some ground before the ball. It happens more from bad lies than from the fairway.",
  pure: "You caught the middle of the face. That's worth a few extra yards.",
  soft: "Your swing stopped short of the power you picked. Stop it closer to the white line.",
  big: "Your swing went past the power you picked. Stop it closer to the white line.",
  up: "Uphill lies add loft, so the ball goes higher and shorter. Take one more club.",
  down: "Downhill lies take loft off, so the ball comes out lower and longer. Take one less club.",
  into: "A headwind costs more than a tailwind helps. Take more club and swing easy.",
  with: "A tailwind keeps it up longer and it lands with less stop. Take less club." };
export function whyCard(r: ShotResult, cup: Pt, aim: Pt, off = 0): WhyCard | null {
  if (r.holed || r.penalty && r.putt) return null; if (r.putt) return puttCard(r, cup, off); const f = r.fx; if (!f) return null;
  const D = dist(r.from, aim) || 1, u: Pt = [(aim[0] - r.from[0]) / D, (aim[1] - r.from[1]) / D], v: Pt = [r.land[0] - r.from[0], r.land[1] - r.from[1]], side = v[0] * u[1] - v[1] * u[0], long = v[0] * u[0] + v[1] * u[1] - D, c: Cause[] = [];
  const add = (ok: boolean, label: string, x: number, isSide: boolean, teach: string) => { if (ok) c.push({ label, v: x, side: isSide, teach, say: `${yd(x)} ${isSide ? way(x) : x > 0 ? "long" : "short"}` }); };
  add(Math.abs(f.push) >= 1, f.push > 0 ? "Tapped early, face open" : "Tapped late, face closed", f.push, true, f.push > 0 ? TEACH.early : TEACH.late);
  add(Math.abs(f.wind) >= 1, "Side wind", f.wind, true, TEACH.wind); add(Math.abs(f.slope) >= 1, f.slope > 0 ? "Ball below your feet" : "Ball above your feet", f.slope, true, TEACH.slope(f.slope > 0));
  add(Math.abs(f.stray) >= 1, "Strike a little off center", f.stray, true, TEACH.stray);
  if (f.lie === "flyer") add(true, "Jumped out of the rough", f.contact, false, TEACH.flyer); else if (f.lie === "buried") add(true, "Rough grabbed the club", f.contact, false, TEACH.buried); else add(Math.abs(f.contact) >= 2, f.contact > 0 ? "Caught it pure" : "Caught it heavy", f.contact, false, f.contact > 0 ? TEACH.pure : TEACH.heavy);
  add(Math.abs(f.power) >= 2, f.power > 0 ? "Swung harder than planned" : "Swung softer than planned", f.power, false, f.power > 0 ? TEACH.big : TEACH.soft); add(Math.abs(f.uphill) >= 2, f.uphill < 0 ? "Uphill lie" : "Downhill lie", f.uphill, false, f.uphill < 0 ? TEACH.up : TEACH.down); add(Math.abs(f.tail) >= 2, f.tail < 0 ? "Headwind" : "Tailwind", f.tail, false, f.tail < 0 ? TEACH.into : TEACH.with);
  c.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)); const S = Math.abs(side), L = Math.abs(long), big = f.clipped ? null : c.find((x) => S >= L ? x.side && x.v * side > 0 : !x.side && x.v * long > 0) ?? c[0];
  return { title: f.clipped ? "It hit a tree" : S < 5 && L < 7 ? "Right where you aimed" : S >= L ? `Why it went ${way(side)}` : long > 0 ? "Why it went long" : "Why it came up short", unit: "yd", side, long, causes: c.slice(0, 4), teach: f.clipped ? "A ball only clears a tree when its flight is higher than the tree at that spot. Use more loft, or go around it." : big?.teach ?? "Good swing, good plan. Do that again." };
}
function puttCard(r: ShotResult, cup: Pt, off: number): WhyCard | null {
  const D = dist(r.from, cup); if (D < .1) return null; const u: Pt = [(cup[0] - r.from[0]) / D, (cup[1] - r.from[1]) / D], v: Pt = [r.end[0] - cup[0], r.end[1] - cup[1]], long = (v[0] * u[0] + v[1] * u[1]) * 3, side = (v[0] * u[1] - v[1] * u[0]) * 3, c: Cause[] = [], ft = (x: number) => Math.abs(x) < 1 ? "under 1 ft" : `${Math.round(Math.abs(x))} ft`;
  if (Math.abs(long) > .5) c.push({ label: long > 0 ? "Too firm" : "Not enough pace", v: long, side: false, say: `${ft(long)} ${long > 0 ? "past" : "short"}`, teach: long > 0 ? "A firm putt breaks less, and a hole plays smaller when the ball gets there fast. Try for a foot or two past." : "A putt that stops short can't go in. Try to roll it a foot or two past the hole." });
  if (Math.abs(side) > .3) c.push({ label: Math.abs(off) > 1 ? off > 0 ? "Tapped early, started right" : "Tapped late, started left" : "Wrong line for that pace", v: side, side: true, say: `${ft(side)} ${way(side)}`, teach: Math.abs(off) > 1 ? "On a putt the face sets almost all of the start line. A square face matters more than anything else you do." : Math.abs(long) > 3 ? "Line and pace go together. The slower it rolls, the more it breaks, so a different pace needs a different line." : "It broke more or less than you played for. Play most of the break near the hole, where the ball is slowest." });
  c.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)); return { title: Math.abs(long) >= Math.abs(side) * 1.5 ? long > 0 ? "Why it ran past" : "Why it came up short" : `Why it missed ${way(side)}`, unit: "ft", side, long, causes: c, teach: c[0]?.teach ?? "That one just burned the edge. Good putt." };
}
