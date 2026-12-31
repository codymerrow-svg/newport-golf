// Counts rounds, not people: how many were started and finished, by mode, one shared page a week. Nothing about who played is ever sent:
// no name, no score, no device id. This phone only remembers, for itself, which rounds it already counted.
import { readDoc, writeDoc } from "./duelnet";
import { thisWeek } from "./weeklyOpen";
import { awayRound } from "./away";
import { arcadeId } from "./arcade";
import { invite } from "./invitational";
export interface Tally { /** Rounds started, by mode. */ s: Record<string, number>; /** Finished. */ f: Record<string, number>; /** Phones that played. */ p: number; /** Phones that played for the first time. */ n: number; }
const KEY = "newport-tally-v1", KEEP = 60, where = (w: string): string => "play-tally|" + w;
interface Mine { /** Rounds already counted. */ s: string[]; f: string[]; /** The last week this phone was counted in. */ w: string; /** Still to send, by week. */ out: Record<string, Tally>; }
const none = (): Tally => ({ s: {}, f: {}, p: 0, n: 0 }), whole = (n: unknown): number => typeof n === "number" && Number.isInteger(n) && n > 0 && n < 1e6 ? n : 0;
const counts = (x: unknown): Record<string, number> => Object.fromEntries(Object.entries(x && typeof x === "object" ? x : {}).filter(([k, v]) => /^[a-z0-9:]{2,32}$/.test(k) && whole(v)).slice(0, 120)) as Record<string, number>;
export function readTally(text: string | null | undefined): Tally { try { const x = JSON.parse(text || "null") as Partial<Tally> | null; return x ? { s: counts(x.s), f: counts(x.f), p: whole(x.p), n: whole(x.n) } : none(); } catch { return none(); } }
const plus = (a: Record<string, number>, b: Record<string, number>) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = (o[k] ?? 0) + v; return o; };
const add = (a: Tally, b: Tally): Tally => ({ s: plus(a.s, b.s), f: plus(a.f, b.f), p: a.p + b.p, n: a.n + b.n });
const load = (): Mine => { try { const x = JSON.parse(localStorage.getItem(KEY) || "null") as Mine | null; return x && Array.isArray(x.s) && Array.isArray(x.f) ? { s: x.s, f: x.f, w: x.w ?? "", out: x.out ?? {} } : { s: [], f: [], w: "", out: {} }; } catch { return { s: [], f: [], w: "", out: {} }; } };
const keep = (m: Mine): boolean => { try { localStorage.setItem(KEY, JSON.stringify({ ...m, s: m.s.slice(-KEEP), f: m.f.slice(-KEEP) })); return true; } catch { return false; } };

/** The mode a round belongs to, from the front of its id. */
export function modeOf(id: string, x: { week?: boolean; cup?: boolean } = {}): string {
  if (x.cup) return "cup"; if (x.week) return "weekly"; if (/(^|-)h2h/.test(id)) return "friend"; if (/(^|-)pass/.test(id)) return "pass";
  const a = awayRound(id); if (a) return a.game === "road" ? "road" : a.game === "major" ? "major" : a.game === "celeb" ? "celeb" : `away:${a.course.id}`;
  if (invite(id)) return "celeb"; if (arcadeId(id) >= 0) return "arcade"; const e = /^(?:ev-)?(weekly|club3)-/.exec(id); if (e) return e[1] === "weekly" ? "tourney" : "club3";
  const m = /^(tour|night|frozen|hz27|hz30|nwp28|sugar|match|rival|cup|nassau|skins|points|daily|ev)-/.exec(id); if (m) return m[1] === "cup" ? "teamcup" : m[1];
  return /^(front9|back9)-/.test(id) ? "newport9" : /^[a-z0-9]+$/.test(id) ? "newport18" : "other";
}
/** Off in test browsers and on a developer's own machine, so only real play is counted. */
const real = (): boolean => { try { return !navigator.webdriver && location.hostname.endsWith("github.io") || localStorage.getItem("newport-tally-test") === "1"; } catch { return false; } };
let busy = false;
async function send(): Promise<void> {
  if (busy || navigator.onLine === false) return; busy = true;
  try {
    for (const w of Object.keys(load().out)) for (let i = 0; i < 6; i++) {
      const mine = load().out[w]; if (!mine) break;
      const page = await readDoc(where(w)); if (await writeDoc(where(w), JSON.stringify({ v: 1, ...add(readTally(page?.data), mine) }), page ? page.ver : null) !== "moved") {
        const m = load(), left = m.out[w], rest: Tally = { s: {}, f: {}, p: left.p - mine.p, n: left.n - mine.n }; for (const k of ["s", "f"] as const) for (const [x, v] of Object.entries(left[k])) if (v > (mine[k][x] ?? 0)) rest[k][x] = v - (mine[k][x] ?? 0); // counted while this was on its way
        if (rest.p || rest.n || Object.keys(rest.s).length || Object.keys(rest.f).length) m.out[w] = rest; else delete m.out[w]; keep(m); break;
      }
      await new Promise((f) => setTimeout(f, 80 + Math.random() * 240 * (i + 1)));
    }
  } catch { /* it goes with the next round */ } finally { busy = false; }
}
/** Counts a round once when it starts (the first shot) and once when it's done. */
export function countRound(what: "s" | "f", id: string, mode: string, fresh: boolean): void {
  if (!real()) return; const m = load(); if (m[what].includes(id)) return; const w = thisWeek(), t: Tally = none(); t[what][mode] = 1; m[what].push(id);
  if (what === "f" && !m.s.includes(id)) { m.s.push(id); t.s[mode] = 1; }
  if (m.w !== w) { t.p = 1; if (!m.w && fresh) t.n = 1; m.w = w; }
  m.out[w] = add(m.out[w] ?? none(), t); if (keep(m)) void send(); // no storage, no count: it could be counted twice
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") { const go = () => { if (real() && Object.keys(load().out).length) void send(); }; window.addEventListener("online", go); setTimeout(go, 4000); } // anything left from last time
