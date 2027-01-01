// Ready-made styles: one tap sets every look and control on the Options page. Tees, level, weather, call sign, coin, ball and clubs are never touched.
import type { ScreenLook, End } from "./knows";
import type { Pace } from "./tempo";

/** sound, when left out, stays however the player has it. */
export interface Kit { swing: "Tap" | "Meter"; circle: boolean; look: ScreenLook; tempo: Pace; needle: number; end: End; tracer: number; face: boolean; tv: boolean; slope: boolean; calls: boolean; quip: boolean; crowd: boolean; music: boolean; films: boolean; buzz: boolean; big: boolean; sound?: boolean }
/** How the game comes. Picking Classic is a full reset. */
export const FRESH: Kit = { swing: "Tap", circle: false, look: "auto", tempo: "level", needle: 0, end: "dot", tracer: 0, face: false, tv: true, slope: false, calls: true, quip: true, crowd: true, music: true, films: true, buzz: true, big: false, sound: true };
export type StyleId = "classic" | "tv" | "big" | "loud";
export const STYLES: { id: StyleId; name: string; say: string; kit: Kit }[] = [
  { id: "classic", name: "Classic", say: "How the game comes: green screen, one-tap swing", kit: FRESH },
  { id: "tv", name: "TV day", say: "Black and gold, circle meter, your clubface after each shot", kit: { ...FRESH, swing: "Meter", circle: true, look: "broadcast", end: "ball", face: true, sound: undefined } },
  { id: "big", name: "Big and easy", say: "Bigger words and buttons, one-tap swing, hills shown on putts", kit: { ...FRESH, look: "classic", slope: true, calls: false, crowd: false, big: true, sound: undefined } },
  { id: "loud", name: "Loud", say: "Hot pink tracer, bar meter, crowd noise and music", kit: { ...FRESH, swing: "Meter", look: "broadcast", needle: 2, tracer: 5 } },
];
/** Which style these settings are, or null for a mix of their own. */
export const styleOf = (k: Kit): StyleId | null => STYLES.find((s) => (Object.keys(s.kit) as (keyof Kit)[]).every((x) => s.kit[x] === undefined || s.kit[x] === k[x]))?.id ?? null;

const BIG = "newport-big";
export const bigOn = (): boolean => { try { return localStorage.getItem(BIG) === "on"; } catch { return false; } };
export const keepBig = (on: boolean): void => { try { localStorage.setItem(BIG, on ? "on" : "off"); } catch { /* lasts until the game closes */ } };
