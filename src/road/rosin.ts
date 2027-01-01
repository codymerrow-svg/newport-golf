// The way into Rosinwood for an amateur, like the real spring major: finish in the top two at the national amateur championship, or win
// the individual title at college Nationals, and you're invited the next spring. You have to still be an amateur when it's played.
import { byId, fixedOf, portalOpen, crossroads, spotOf, yearDone, type Road, type RoadEvent } from "./rules";
import { college } from "./colleges";
import { natNow } from "./nationals";

export interface Open { ev: string; /** how many main events you had played */ at: number; toPar: number; place: number; of: number; date: string; /** Rosinwood: nobody else without a paycheck beat you */ low?: 1; }
type Who = Pick<Road, "results" | "opens">;
/** Each spring: the event it's played right before, the summer championship and the Nationals that lead to it, and what to call the time of year. */
const SPRING: { id: string; before: string; am: string; nat: string; when: string }[] = [
  { id: "r2", before: "c6", am: "u1", nat: "n1", when: "in the spring of sophomore year" }, { id: "r3", before: "c10", am: "u2", nat: "n2", when: "in the spring of junior year" },
  { id: "r4", before: "c13", am: "u3", nat: "n3", when: "in the spring of senior year" }, { id: "r5", before: "f3", am: "", nat: "c14", when: "in the spring of your fifth year" }, { id: "r6", before: "", am: "a3", nat: "", when: "before you turn pro" }];
const done = (r: Who, id: string): boolean => !!r.opens?.some((x) => x.ev === id);
const placeAt = (r: Who, id: string): number => (r.opens?.find((x) => x.ev === id) ?? r.results.find((x) => x.ev === id))?.place ?? 99;
/** How you got in, or "" when you didn't. */
export function invited(r: Who & Pick<Road, "path">, id: string): string {
  const s = SPRING.find((x) => x.id === id); if (!s) return ""; const nat = id === "r6" ? r.path === "fifth" ? "n5" : "c14" : s.nat, p = s.am ? placeAt(r, s.am) : 99;
  return placeAt(r, nat) === 1 ? "You won the individual title at Nationals, and that comes with an invitation." : p <= 2 ? `You finished ${p === 1 ? "first" : "second"} in the All-America Amateur, and the top two are invited.` : "";
}
const springNow = (r: Road) => { const at = spotOf(r), next = at.next, last = (!at.season || at.setup) && !r.past && !!r.path && r.results.length === fixedOf(r.results, r.path); return SPRING.find((s) => s.before ? s.before === next : last); };
/** An amateur event you can play right now, before your next main one. */
export function openNow(r: Road): RoadEvent | null {
  if (!r.results.length || !college(r.college) || natNow(r) || portalOpen(r) || crossroads(r)) return null; const y = yearDone(r); if (y && !done(r, `u${y}`)) return byId(`u${y}`);
  const s = springNow(r); return s && !done(r, s.id) && invited(r, s.id) ? byId(s.id) : null;
}
/** An invitation you're holding and when it's for, or null. */
export function holding(r: Road): { id: string; when: string } | null {
  if (!college(r.college) || r.past || spotOf(r).season > 0) return null; const n = r.results.length, had = (id: string) => r.results.some((x) => x.ev === id);
  const s = SPRING.find((x) => !done(r, x.id) && !!invited(r, x.id) && (x.before ? !had(x.before) && (x.id !== "r5" || r.path === "fifth") : !r.path || n <= fixedOf(r.results, r.path))); return s ? { id: s.id, when: s.when } : null;
}
/** Skill points for one of these. A start at Rosinwood is worth it on its own. */
export const openPoints = (x: Open): number => x.ev[0] === "u" ? x.place <= 2 ? 2 : 1 : 1 + (x.low ? 1 : 0) + (x.place === 1 ? 3 : 0);
/** Never trust stored data: each one has to fit where it was played, and Rosinwood needs the invitation. */
export function cleanOpens(out: Road, raw: unknown): Open[] {
  const int = (n: unknown, lo: number, hi: number): n is number => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi, ok: Open[] = [], xs = out.results; if (!Array.isArray(raw) || !out.college) return ok;
  for (const x of raw.slice(0, 12) as Open[]) { if (!x || typeof x.ev !== "string" || !/^(u[123]|r[2-6])$/.test(x.ev) || ok.some((y) => y.ev === x.ev) || !int(x.at, 1, xs.length) || !int(x.toPar, -40, 200) || !int(x.place, 1, 40)) continue;
    const then: Road = { ...out, results: xs.slice(0, x.at), opens: ok }, y = byId(xs[x.at - 1].ev).year ?? 0, nx = xs[x.at] ? byId(xs[x.at].ev) : null, s = SPRING.find((z) => z.id === x.ev);
    const fits = x.ev[0] === "u" ? y === +x.ev[1] && (nx ? nx.year === y + 1 : yearDone({ ...then, past: undefined }) === y) : !!s && !!invited(then, x.ev) && (s.before ? (nx ? nx.id : spotOf({ ...then, past: undefined }).next) === s.before : x.at === fixedOf(xs, out.path));
    if (fits) ok.push({ ev: x.ev, at: x.at, toPar: x.toPar, place: x.place, of: 40, date: String(x.date ?? "").slice(0, 10), ...(x.low === 1 && x.ev[0] === "r" ? { low: 1 as const } : {}) }); }
  return ok;
}
