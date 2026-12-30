// Drivers and woods seen from above, the way you see them at address: a deep rounded teardrop with a gently curved face, the toe on the right and the shaft
// running into the heel on the left. Outlines follow the general size and shape of real heads (about 120 mm heel to toe by 100 mm deep). No brand's design.
import type { ReactNode } from "react";

interface Wood { id: string; /** Heel to toe and front to back, against a full-size head. */ w: number; d: number; /** More weight showing by the heel (0 to 1). */ heel?: number; /** Rounder at the back. */ round?: number; top: [string, string, string]; band?: string; weave?: boolean; edge?: string; mark?: string; grain?: boolean; }
const X0 = 60; // middle of the face, where the ball is
/** Heel-side start of the shaft, for the picture that draws it. */
export const socket = (w: number): [number, number] => [X0 - 33.5 * w, 82.1];
function outline(w: number, d: number, heel = 0, round = 0): string {
  const x = (n: number) => (X0 + n * w).toFixed(2), y = (n: number) => (76 + n * d).toFixed(2);
  return `M${x(-22)} ${y(2.6)}C${x(-19)} ${y(.7)} ${x(-14)} ${y(0)} ${x(-9)} ${y(-.4)}C${x(1)} ${y(-1)} ${x(11)} ${y(-.4)} ${x(16.5)} ${y(1.8)}C${x(22.5)} ${y(4.2)} ${x(26.5)} ${y(10.5)} ${x(26.500 + round * .2)} ${y(18.5)}`
    + `C${x(26.500 + round * .3)} ${y(32 + round)} ${x(16.500 + round * .7)} ${y(41)} ${x(3.5 - heel * 4)} ${y(41)}C${x(-6 - heel * 5 - round)} ${y(41)} ${x(-14.5 - heel * 4 - round * .5)} ${y(33 + heel * 2)} ${x(-19.5 - heel * 2 - round * .3)} ${y(19 + heel * 3)}C${x(-21.5 - heel)} ${y(13)} ${x(-23.5)} 86.4 ${x(-30)} 84.2L${x(-30)} 80C${x(-27)} 80 ${x(-24.5)} ${y(4.2)} ${x(-22)} ${y(2.6)}Z`;
}
export function WoodHead({ c, col }: { c: Wood; col: string }): ReactNode {
  const o = outline(c.w, c.d, c.heel, c.round), g = `wd-${c.id}`, x = (n: number) => X0 + n * c.w, y = (n: number) => 76 + n * c.d;
  return <g>
    <defs><radialGradient id={g} cx=".36" cy=".3" r=".85"><stop offset="0" stopColor={c.top[0]} /><stop offset=".45" stopColor={c.top[1]} /><stop offset="1" stopColor={c.top[2]} /></radialGradient><clipPath id={g + "c"}><path d={o} /></clipPath>
      <linearGradient id={g + "s"} x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      {c.weave && <pattern id={g + "w"} width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.2" height="1.2" fill="#fff" opacity=".17" /><rect x="1.2" y="1.2" width="1.2" height="1.2" fill="#fff" opacity=".17" /></pattern>}</defs>
    <path d={o} fill={`url(#${g})`} />
    <g clipPath={`url(#${g}c)`}>
      {c.weave && <path d={`M0 ${y(7.5)}H120V130H0Z`} fill={`url(#${g}w)`} />}
      {c.grain && [9, 14, 19.500, 25, 31, 36].map((n, i) => <path key={n} d={`M${x(-24)} ${y(n - 1)}Q${x(-4)} ${y(n + 4 - i)} ${x(27)} ${y(n - 3 + i)}`} fill="none" stroke="#4f2210" strokeOpacity=".5" strokeWidth=".8" />)}
      <path d={`M${x(-30)} 70H${x(30)}V${y(3.4)}Q${x(0)} ${y(2.1)} ${x(-30)} ${y(4.6)}Z`} fill={c.band ?? "#7d868c"} />
      <path d={`M${x(-20)} ${y(4.4)}Q${x(0)} ${y(2.7)} ${x(20)} ${y(4)}`} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth=".8" />
      <path d={`M${x(-15)} ${y(9)}C${x(-4)} ${y(5.5)} ${x(12)} ${y(6)} ${x(19)} ${y(11.5)}C${x(13)} ${y(13)} ${x(-2)} ${y(12.5)} ${x(-13)} ${y(19)}Q${x(-17)} ${y(13)} ${x(-15)} ${y(9)}Z`} fill={`url(#${g}s)`} />
      <path d={`M${x(25)} ${y(16)}C${x(25)} ${y(31)} ${x(15)} ${y(39.6)} ${x(3)} ${y(39.6)}C${x(-5)} ${y(39.6)} ${x(-13)} ${y(32)} ${x(-18)} ${y(19)}`} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1.7" strokeLinecap="round" />
      {c.edge && <path d={`M${x(24.5)} ${y(23)}C${x(22)} ${y(33)} ${x(13.5)} ${y(38.8)} ${x(3)} ${y(38.8)}C${x(-4)} ${y(38.8)} ${x(-9)} ${y(34)} ${x(-13)} ${y(28)}`} fill="none" stroke={c.edge} strokeWidth="1.3" strokeLinecap="round" />}
    </g>
    <path d={o} fill="none" stroke="#dfe6e2" strokeOpacity=".6" strokeWidth=".75" />
    <path d={`M${x(-1.6)} ${y(9.5)}L${X0} ${y(7)}L${x(1.6)} ${y(9.5)}`} fill="none" stroke={c.mark ?? "#fff"} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M${x(-34)} 80.2L${x(-29.5)} 79.8V84.4L${x(-34)} 84Z`} fill={c.grain ? "#17100c" : "#14181b"} stroke="#dfe6e2" strokeOpacity=".6" strokeWidth=".7" />
    <path d={`M${x(-19.5)} ${y(.5)}Q${x(-1)} ${y(-1.9)} ${x(15.5)} ${y(.6)}`} fill="none" stroke={col} strokeWidth="2.5" strokeLinecap="round" />
  </g>;
}
const BLACK: Wood["top"] = ["#59616a", "#23282d", "#07090b"], CARBON: Wood["top"] = ["#4a4d50", "#232527", "#0c0d0e"], NAVY: Wood["top"] = ["#4b6690", "#1a2b47", "#070d18"], WOOD: Wood["top"] = ["#c06a35", "#8a421d", "#4c1f0b"];
export const HEADS: Record<"all" | "max" | "low" | "draw" | "mini" | "old" | "fairway" | "hybrid", Wood> = {
  all: { id: "all", w: 1, d: 1, round: 1.5, top: BLACK },
  max: { id: "max", w: 1.03, d: 1.08, round: 4, top: CARBON, weave: true, edge: "#ffcc33" },
  low: { id: "low", w: .95, d: .9, round: 1, top: BLACK, weave: true, edge: "#e5484d", band: "#4b5258" },
  draw: { id: "draw", w: 1, d: 1, heel: .9, round: 1.5, top: NAVY, edge: "#7fb4ff" },
  mini: { id: "mini", w: .84, d: .76, round: 1.5, top: CARBON, band: "#aab2b6", mark: "#7fd0ff" },
  old: { id: "old", w: .78, d: .74, heel: .4, round: 3, top: WOOD, band: "#d8c39a", grain: true, mark: "#f3dfb8" },
  fairway: { id: "fairway", w: .82, d: .6, round: 1, top: BLACK },
  hybrid: { id: "hybrid", w: .74, d: .42, top: BLACK },
};
