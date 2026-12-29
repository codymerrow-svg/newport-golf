// Four quick questions after 5 rounds, asked once. Answers go to one shared page with no name on them, and get read with the weekly course ideas.
// What people did (swing style, level, misses, screen size) is filled in by the game, so nobody has to type it.
import { readDoc, writeDoc } from "./duelnet";
import { tidyIdea } from "./suggest";

export const SURVEY = "player-survey", MAX_ANSWERS = 170, AFTER = 5, STATE = "newport-survey";
/** What got in the way: each one points at something that can be fixed. The words after it ask for the detail that makes it fixable. */
export const SNAGS = [["swing", "Swing timing", "What feels off about it?"], ["aim", "Aiming or picking a club", "What were you trying to do?"], ["putt", "Putting or reading greens", "What makes it hard?"], ["find", "Finding things in menus", "What couldn't you find?"], ["see", "Hard to see or cut off", "Which screen?"], ["slow", "Slow or froze", "When did it happen?"], ["friends", "Playing with friends", "What went wrong?"], ["none", "Nothing", ""]] as const;
export const WANTS = [["courses", "More courses"], ["friends", "More ways to play friends"], ["career", "Deeper career mode"], ["looks", "Better looking"], ["short", "Shorter games"], ["learn", "More help getting better"]] as const;
export const MISS = [["very", "I'd really miss it"], ["bit", "I'd miss it a little"], ["no", "I wouldn't mind"]] as const;
export interface Answer { at: number; snag: string[]; what: string; want: string; miss: string; one: string; /** Filled in by the game. */ g: { up: number; r: number; m: string; d: number; w: number; h: number; e: number; l: number; n: number; in: 0 | 1 }; }
export function readAnswers(text: string | null | undefined): Answer[] { try { const x = JSON.parse(text || "null") as { rows?: Answer[] } | null; return x && Array.isArray(x.rows) ? x.rows.filter((r) => r && Number.isFinite(r.at) && Array.isArray(r.snag) && typeof r.what === "string" && r.what.length <= 140 && typeof r.one === "string" && r.one.length <= 140 && typeof r.want === "string" && typeof r.miss === "string" && !!r.g).slice(-MAX_ANSWERS) : []; } catch { return []; } }
export async function sendAnswer(a: Answer): Promise<void> {
  const row: Answer = { ...a, what: tidyIdea(a.what, 140), one: tidyIdea(a.one, 140) };
  for (let i = 0; i < 8; i++) {
    const p = await readDoc(SURVEY), rows = readAnswers(p?.data);
    if (await writeDoc(SURVEY, JSON.stringify({ v: 1, rows: [...rows, row].slice(-MAX_ANSWERS) }), p ? p.ver : null) !== "moved") return;
    await new Promise((f) => setTimeout(f, 80 + Math.random() * 240 * (i + 1)));
  }
  throw new Error("busy");
}
export const surveyDone = (): boolean => { try { return !!localStorage.getItem(STATE); } catch { return true; } };
export const markSurvey = (s: "sent" | "later"): void => { try { localStorage.setItem(STATE, s); } catch { /* asked again next visit */ } };
