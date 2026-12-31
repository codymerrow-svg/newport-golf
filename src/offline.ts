// Airplane mode: saves the game, and whichever courses and games the player picks, so all of it opens with no signal.
// public/sw.js serves the saved files. The list of files comes with each build (offline.json, see vite.config.ts).
import { AWAY } from "./away";
import { MAJOR } from "./major";
import { COLLEGES } from "./road/colleges";
import { EVENTS } from "./road/rules";

type File = [path: string, bytes: number];
export interface Files { build: string; core: File[]; road: File[]; music: File[]; away: Record<string, File[]>; }
export type Game = "road" | "major" | "island" | "music";
export interface Picks { games: Game[]; courses: string[]; }
/** What is on this phone. `build` is the version of the game that was saved. */
export interface Pack extends Picks { build: string; }
const KEPT = "newport-offline-v1", KEY = "newport-offline";
export const canSave = (): boolean => typeof caches !== "undefined" && "serviceWorker" in navigator;
export const GAMES: { id: Game; name: string; say: string; icon: string }[] = [
  { id: "road", name: "Road to the Tour", say: "Every course on the road, from high school to the Pro Tour", icon: "road" },
  { id: "major", name: MAJOR.name, say: "Four rounds for the Golden Pinecone", icon: "major" },
  { id: "island", name: "Island Green", say: "Closest to the pin over water", icon: "island" },
  { id: "music", name: "Menu music", say: "Five tunes", icon: "music" },
];
const ROAD = [...new Set([...EVENTS.map((e) => e.course), ...COLLEGES.map((c) => c.course)])].filter((c) => c !== "newport" && c !== "home");
export const coursesOf = (g: Game): string[] => g === "road" ? ROAD : g === "major" ? [MAJOR.course] : g === "island" ? ["island"] : [];
/** Courses these picks need, the ones a game brings along included. */
export const needed = (p: Picks): string[] => [...new Set([...p.courses, ...p.games.flatMap(coursesOf)])];
const filesFor = (f: Files, p: Picks): File[] => [...f.core, ...(p.games.includes("road") ? f.road : []), ...(p.games.includes("music") ? f.music : []), ...needed(p).flatMap((c) => f.away[c] ?? [])];
const sum = (l: File[]) => l.reduce((t, x) => t + x[1], 0);
export const sizeOf = (f: Files, p: Picks): number => sum(filesFor(f, p));
export const courseSize = (f: Files, c: string): number => sum(f.away[c] ?? []);
export const gameSize = (f: Files, g: Game): number => sum(g === "road" ? f.road : g === "music" ? f.music : []) + coursesOf(g).reduce((t, c) => t + courseSize(f, c), 0);
export const mb = (n: number): string => n < 1e5 ? "0.1 MB" : n < 1e7 ? (n / 1e6).toFixed(1) + " MB" : Math.round(n / 1e6) + " MB";

const here = (p: string): string => new URL(p === "index.html" ? "./" : p, document.baseURI.split("#")[0].split("?")[0]).href;
export function pack(): Pack | null { try { const x = JSON.parse(localStorage.getItem(KEY) || "null") as Pack | null; return x && typeof x.build === "string" && Array.isArray(x.games) && Array.isArray(x.courses) ? { build: x.build, games: x.games.filter((g) => GAMES.some((y) => y.id === g)), courses: x.courses.filter((c) => AWAY.some((a) => a.id === c)) } : null; } catch { return null; } }
const note = (p: Pack | null) => { try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY); } catch { /* storage is optional */ } dispatchEvent(new Event("newport-offline")); };
export async function fileList(): Promise<Files> { const r = await fetch("./offline.json", { cache: "reload" }); if (!r.ok) throw new Error("list " + r.status); return await r.json() as Files; }
/** Phones may clear saved files when they run low on space, so readiness is always read from what is really there. */
export async function missing(p: Picks, f: Files): Promise<number> { const c = await caches.open(KEPT), had = new Set((await c.keys()).map((k) => k.url)); return filesFor(f, p).filter(([x]) => !had.has(here(x))).length; }
/** The same check with no signal, against the list that was saved with the game. */
export async function ready(): Promise<Pack | null> {
  const p = pack(); if (!p || !canSave()) return null; try { const c = await caches.open(KEPT), r = await c.match(here("offline.json")); if (!r) return null; return await missing(p, await r.json() as Files) ? null : p; } catch { return null; }
}
async function save(c: Cache, path: string): Promise<void> {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(here(path), { cache: "reload" }); if (!r.ok) throw new Error(path + " " + r.status);
      if (!/\.html$/.test(path) && /text\/html/.test(r.headers.get("content-type") ?? "")) throw new Error(path + " is a sign-in page");
      const body = await r.blob(); if (!body.size) throw new Error(path + " is empty"); if (path.endsWith(".json")) JSON.parse(await body.text());
      await c.put(here(path), new Response(body, { headers: { "content-type": r.headers.get("content-type") ?? body.type } })); return;
    } catch (e) { if (i >= 2) throw e; await new Promise((f) => setTimeout(f, 500 * (i + 1))); }
  }
}
/** Saves the picks and drops what is no longer wanted. The page itself goes last, so a download that stops halfway leaves the old version whole. */
export async function download(f: Files, p: Picks, step: (done: number, of: number) => void = () => {}, only?: "changed"): Promise<void> {
  const c = await caches.open(KEPT), reg = await navigator.serviceWorker.ready; void reg.update().catch(() => {}); void navigator.storage?.persist?.().catch(() => false);
  const had = new Set((await c.keys()).map((k) => k.url)), old = pack(), fresh = old?.build !== f.build, want = filesFor(f, p);
  // Built files keep their name until they change. The rest of the game is saved again when a new version is out; courses only when asked.
  const core = new Set(f.core.map((x) => x[0])), todo = want.map((x) => x[0]).filter((x) => x !== "index.html" && (!had.has(here(x)) || !x.startsWith("assets/") && (only === "changed" ? fresh && core.has(x) : fresh)));
  let done = 0, i = 0; const total = todo.length + 1; step(0, total);
  await Promise.all(Array.from({ length: 5 }, async () => { while (i < todo.length) { const x = todo[i++]; await save(c, x); step(++done, total); } }));
  await c.put(here("offline.json"), new Response(JSON.stringify(f), { headers: { "content-type": "application/json" } })); await save(c, "index.html"); step(total, total);
  if (await missing(p, f)) throw new Error("incomplete"); note({ build: f.build, games: p.games, courses: p.courses });
  const keep = new Set([...want.map((x) => here(x[0])), here("offline.json")]); for (const k of await c.keys()) if (!keep.has(k.url)) await c.delete(k);
}
export async function clearSaved(): Promise<void> { note(null); await caches.delete(KEPT); }
/** With signal and a new version out, brings the saved game up to date by itself. Courses stay as they are. */
export async function refresh(): Promise<void> { const p = pack(); if (!p || !canSave() || !navigator.onLine) return; try { const f = await fileList(); if (f.build !== p.build || await missing(p, f)) await download(f, p, undefined, "changed"); } catch { /* the version already saved still plays */ } }
/** Is this course on the phone? */
export const hasCourse = (id: string): boolean => { const p = pack(); return !!p && needed(p).includes(id); };
