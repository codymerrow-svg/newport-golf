// "Suggest a course": ideas from players wait on one shared page until the weekly look on Wednesday morning. Nobody sees anyone else's words in
// the game, only what became of their own.
import { readDoc, writeDoc } from "./duelnet";

export interface Idea { id: string; /** Course. */ c: string; /** Town and state. */ w: string; note: string; /** Who asked. */ by: string; at: number; /** People who asked for it. */ v: number; /** Set by the weekly look. */ s?: "soon" | "added" | "no"; /** Its name in the game, or why not. */ r?: string; }
export const IDEAS = "course-ideas", MAX_IDEAS = 200, MINE = "newport-course-ideas", PER_PHONE = 3;
const str = (x: unknown, n: number): x is string => typeof x === "string" && x.length <= n;
export const tidyIdea = (s: string, n: number): string => s.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
export function readIdeas(text: string | null | undefined): Idea[] {
  try { const x = JSON.parse(text || "null") as { rows?: Idea[] } | null; return x && Array.isArray(x.rows) ? x.rows.filter((r) => r && /^[a-z0-9]{8}$/.test(r.id) && str(r.c, 60) && r.c.length > 2 && str(r.w, 60) && str(r.note, 140) && str(r.by, 20) && Number.isFinite(r.at) && Number.isInteger(r.v) && r.v > 0 && (r.s === undefined || ["soon", "added", "no"].includes(r.s)) && (r.r === undefined || str(r.r, 140))).slice(0, MAX_IDEAS) : []; } catch { return []; }
}
const plain = (s: string) => s.toLowerCase().replace(/\b(the|golf|country|club|course|links|resort|gc|cc|g|&|and|at)\b/g, " ").replace(/[^a-z0-9]+/g, "");
export const sameIdea = (a: Pick<Idea, "c" | "w">, b: Pick<Idea, "c" | "w">): boolean => plain(a.c) === plain(b.c) && !!plain(a.c) && (plain(a.w) === plain(b.w) || a.w.split(",")[0].trim().toLowerCase() === b.w.split(",")[0].trim().toLowerCase());
export const myIdeas = (): string[] => { try { const x = JSON.parse(localStorage.getItem(MINE) || "[]") as unknown[]; return Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : []; } catch { return []; } };
export const loadIdeas = async (): Promise<Idea[]> => readIdeas((await readDoc(IDEAS))?.data);
/** Adds an idea, or a vote to one that's already waiting. */
export async function sendIdea(x: Pick<Idea, "c" | "w" | "note" | "by">): Promise<{ idea: Idea; rows: Idea[]; again: boolean } | "full"> {
  for (let i = 0; i < 8; i++) {
    const p = await readDoc(IDEAS), rows = readIdeas(p?.data), had = rows.find((r) => sameIdea(r, x)), mine = myIdeas();
    if (had && mine.includes(had.id)) return { idea: had, rows, again: true };
    if (!had && rows.length >= MAX_IDEAS) return "full";
    const idea: Idea = had ? { ...had, v: had.v + 1 } : { id: Array.from(crypto.getRandomValues(new Uint8Array(8))).map((b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join(""), ...x, at: Date.now(), v: 1 }, next = had ? rows.map((r) => r.id === had.id ? idea : r) : [...rows, idea];
    if (await writeDoc(IDEAS, JSON.stringify({ v: 1, rows: next }), p ? p.ver : null) !== "moved") { try { localStorage.setItem(MINE, JSON.stringify([...mine, idea.id].slice(-20))); } catch { /* it still counts */ } return { idea, rows: next, again: false }; }
    await new Promise((f) => setTimeout(f, 80 + Math.random() * 240 * (i + 1)));
  }
  throw new Error("busy");
}
