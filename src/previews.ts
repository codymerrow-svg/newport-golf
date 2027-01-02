// Putt previews on Pro and Tour: three a round, kept with the round so a reload doesn't hand them back.
const KEY = "newport-previews", KEEP = 16;
export const PREVIEWS = 3;
const all = (): [string, number][] => { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as unknown; return Array.isArray(x) ? x.filter((r): r is [string, number] => Array.isArray(r) && typeof r[0] === "string" && Number.isInteger(r[1])) : []; } catch { return []; } };
let here: [string, number][] | null = null; // still counts where nothing can be stored
const read = () => here ??= all();
export const previewsLeft = (id: string, extra = 0): number => Math.max(0, PREVIEWS + extra - (read().find((r) => r[0] === id)?.[1] ?? 0));
export function spendPreview(id: string, extra = 0): boolean { const n = PREVIEWS + extra - previewsLeft(id, extra); if (n >= PREVIEWS + extra) return false; here = [...read().filter((r) => r[0] !== id), [id, n + 1] as [string, number]].slice(-KEEP); try { localStorage.setItem(KEY, JSON.stringify(here)); } catch { /* this visit only */ } return true; }
