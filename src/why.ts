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
