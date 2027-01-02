// The six logos your company can have, and your gear in your color with your logo on it.
// The pictures are in public/road/gear: a plain one, and a "-c" one with only the parts that take your color.
import { useId } from "react";
import type { Co, Make } from "./firm";

export const LOGOS: [string, string][] = [
  ["Mountains", "M-54 38L-15-36L3-6L17-26L54 38zM-15-20L-24-3L-16-7L-10-1L-5-3z"], ["Pine", "M0-50L17-26H9L26-4H15L34 20H-34L-15-4H-26L-9-26H-17zM-13 26H13Q5 31 4 40L0 58L-4 40Q-5 31-13 26z"],
  ["Sunrise", "M0-46A46 46 0 1 1 0 46A46 46 0 1 1 0-46zM0-35A35 35 0 1 0 0 35A35 35 0 1 0 0-35zM-27 12A27 27 0 0 1 27 12zM-23 18H23L17 25H-17z"], ["Flag", "M-14-52H-6V34H-14zM-2-50L40-32L-2-14zM-46 40Q-10 24 46 40Q10 54-46 40z"],
  ["Shield", "M0-50L40-36V4Q36 34 0 52Q-36 34-40 4V-36zM0-22A20 20 0 1 0 0 18A20 20 0 1 0 0-22z"], ["Loon", "M-50 16Q-26-34-6 2Q2-10 2-26Q4-44 22-44Q36-43 38-32L54-27L37-23Q32-12 34 4Q38 30 4 32H-26Q-44 30-50 16zM22-36A4 4 0 1 0 22-28A4 4 0 1 0 22-36z"],
];
export const Mark = ({ n, color, size = 40, label }: { n: number; color: string; size?: number; label?: string }) => <svg className="co-mark" width={size} height={size} viewBox="-60 -60 120 120" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}><path d={LOGOS[n][1]} fill={color} fillRule="evenodd" /></svg>;

type Pic = "front" | "sole" | "ball" | "cover" | "putter" | "wedge";
type M6 = [number, number, number, number, number, number];
/** Each picture's size, and where the logo and the name sit on it. */
const PIC: Record<Pic, { w: number; h: number; tint?: 1; logo?: [M6, number]; name?: [M6, number, string] }> = {
  front: { w: 620, h: 590, tint: 1 },
  sole: { w: 640, h: 945, tint: 1, logo: [[3.756, -.747, .142, 3.488, 284.400, 806], .34], name: [[3.614, -.762, -.103, 2.828, 282.279, 903], 12, "#f2f4f5"] },
  ball: { w: 300, h: 300, logo: [[7.832, -.142, .329, 8.191, 171, 132], .125], name: [[7.593, -.329, -.493, 7.331, 165, 228], 4.2, "#1a1e23"] },
  cover: { w: 300, h: 524, tint: 1, logo: [[3.006, -.025, -.006, 3.091, 165.168, 138.140], .36] },
  putter: { w: 620, h: 674, tint: 1, logo: [[5.894, 1.207, -2.142, 3.131, 216.432, 480.434], .135] },
  wedge: { w: 620, h: 593, tint: 1, logo: [[4.980, .091, -.008, 4.965, 128, 372], .19], name: [[5.086, .250, -.015, 4.934, 196, 548], 8, "#1a1e23"] },
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const pale = (h: string) => { const [r, g, b] = rgb(h); return r * .3 + g * .59 + b * .11 > .6; };
/** A piece of your gear. Give it a name to print it on the ones that have room. */
export function Gear({ pic, c, color, name, className }: { pic: Pic; c: Pick<Co, "logo">; color: string; name?: string; className?: string }) {
  const id = useId().replace(/:/g, ""), p = PIC[pic], v = rgb(color), src = `./road/gear/${pic}`, ink = pic === "cover" ? pale(color) ? "#20252b" : "#f6efe2" : pic === "ball" && pale(color) && color[1] !== "e" ? "#5c656d" : color, at = (m: M6) => `matrix(${m.join(" ")})`;
  return <svg className={"co-gear is-" + pic + (className ? " " + className : "")} viewBox={`0 0 ${p.w} ${p.h}`} aria-hidden="true"><image href={src + ".webp"} width={p.w} height={p.h} />
    {p.tint && <><filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix values={`${v[0] * 1.22} 0 0 0 0 0 ${v[1] * 1.22} 0 0 0 0 0 ${v[2] * 1.22} 0 0 0 0 0 1 0`} /></filter><g filter={`url(#${id})`}><image href={src + "-c.webp"} width={p.w} height={p.h} /></g></>}
    {p.logo && <g transform={at(p.logo[0])}><path transform={`scale(${p.logo[1]})`} d={LOGOS[c.logo][1]} fill={ink} fillRule="evenodd" /></g>}
    {p.name && name && <g transform={at(p.name[0])}><text textAnchor="middle" fontSize={Math.min(p.name[1], p.name[1] * 10 / name.length)} fill={p.name[2]}>{name}</text></g>}</svg>;
}
/** The picture for something you make: on the shelf, or the big one for the ad. */
export const picOf = (k: Make, big = false): Pic => k === "driver" ? big ? "sole" : "front" : k === "wedges" ? "wedge" : k;
