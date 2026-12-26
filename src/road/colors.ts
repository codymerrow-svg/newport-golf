import { schools } from "../bonus28";
import { college } from "./colleges";
import type { Road } from "./rules";
/** School colors: a deep one to paint with, a bright one for trim. */
export function colorsOf(r: Road): { c1: string; c2: string } { const c = college(r.college); if (c) return { c1: c.c1, c2: c.c2 }; const [, a, b] = schools[r.school], lum = (h: string) => parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5, 7), 16) * .11; return lum(a) < lum(b) ? { c1: a, c2: b } : { c1: b, c2: a }; }
export const shade = (hex: string, k: number): string => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
