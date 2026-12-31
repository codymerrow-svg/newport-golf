// The color of the part of the swing meter that moves. Looks only: the swing and its timing never change.
import { useSyncExternalStore } from "react";
/** Saved by number, so only add to the end. */
export const NEEDLES: [string, string][] = [["White", "#ffffff"], ["Red", "#ff2d3f"], ["Hot pink", "#ff4fb0"], ["Purple", "#a45cff"], ["Blue", "#2f7dff"], ["Sky", "#4fd8ff"], ["Teal", "#12d6b8"], ["Lime", "#a4f01e"], ["Orange", "#ff7a1a"], ["Black", "#0d1013"]];
const KEY = "newport-needle", on = new Set<() => void>(); let now: number | null = null;
export const needle = (): number => { if (now === null) { try { const n = Number(localStorage.getItem(KEY)); now = Number.isInteger(n) && n >= 0 && n < NEEDLES.length ? n : 0; } catch { now = 0; } } return now; };
export function setNeedle(n: number): void { now = n; try { localStorage.setItem(KEY, String(n)); } catch { /* this visit only */ } on.forEach((f) => f()); }
export const useNeedle = (): number => useSyncExternalStore((f) => { on.add(f); return () => { on.delete(f); }; }, needle);
/** The thin edge that keeps it readable on every part of the meter. */
export const needleEdge = (n: number): string => n === NEEDLES.length - 1 ? "#ffffff" : "#0c100e";
