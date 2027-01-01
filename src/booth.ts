// The big booth: thousands of short calls, loaded only when the announcer is on. Lines are text only, written by ChatGPT/Codex for
// this game: an opening that states what happened plus an ending in one of five voices. announcer.ts still covers everything else.
import type { Call } from "./announcer";
import data from "./booth-bank.json";
import weekly from "./booth-weekly.json"; // whole lines, no opening needed: 1,000 from the Dec 28, 2026 drop
export const VOICES = ["pro", "celebrate", "excited", "dry", "mean"] as const;
const BANK = data.bank as unknown as Record<string, string[][]>, RARE = data.rare as string[][], WEEKLY = weekly as Record<string, string[][]>, ONCE = "ngc.booth.once.v1";

/** What kind of call this is, or null when the regular announcer should take it. */
/** A putt that still has 8 to 20 feet left. */
const MID = ["That leaves a fair bit still to do.", "Still a proper putt left.", "That one got away. Not a gimme from there.", "More left than anyone wanted.", "Another real putt to come.", "That needed to finish closer.", "Work left on this green.", "That leaves a putt you have to read again."];
export function eventFor(c: Call): string | null {
  if (c.holed) {
    if (c.picked) return "pickup";
    if (c.score === 1) return "ace";
    const d = c.score - c.par;
    if (c.gimme || d < -3) return null;
    if (d === -3) return "albatross";
    if (!c.putt) return "off";
    return d === -2 ? "eagle" : d === -1 ? "birdie" : d === 0 ? "par" : d === 1 ? "bogey" : "big";
  }
  if (c.penalty) return c.ob ? "ob" : "water";
  if (c.clipped) return "branch";
  if (c.lie === "green") return c.putt ? (c.toCupFt < 1.5 ? "lip" : c.toCupFt >= 20 ? "longputt" : c.toCupFt > 8 ? "midputt" : "tester") : c.toCupFt < 6 ? "tight" : c.toCupFt < 20 ? "look" : "lag";
  if (c.lie === "fairway") return c.tee ? (c.total >= 260 ? "bomb" : "drive") : "lay";
  if (c.lie === "rough" || c.lie === "tall") return c.tee ? "roughtee" : "rough";
  return c.lie === "trees" ? "woods" : c.lie === "sand" ? "sand" : c.lie === "fringe" ? "fringe" : null;
}

export function createBooth(random: () => number = Math.random, storage?: Pick<Storage, "getItem" | "setItem">) {
  const recent = new Map<string, number[]>(), said: string[] = [], used = new Set<string>();
  try { for (const s of JSON.parse(storage?.getItem(ONCE) || "[]")) used.add(s); } catch { /* optional */ }
  const pick = (n: number) => Math.min(n - 1, Math.floor(random() * n));
  // Never the same item until `gap` others have been used.
  const draw = (key: string, n: number, gap: number) => {
    const q = recent.get(key) ?? [], pool = Array.from({ length: n }, (_, i) => i).filter((i) => !q.includes(i)), x = pool[pick(pool.length)];
    q.push(x); if (q.length > gap) q.shift(); recent.set(key, q); return x;
  };
  const keep = (s: string) => { said.push(s); if (said.length > 40) said.shift(); return s; };
  return (c: Call): string => {
    const e = eventFor(c); if (!e) return ""; if (e === "midputt") return MID[draw("midputt", MID.length, 6)]; if (!BANK[e]) return "";
    const v = draw("voice", VOICES.length, 1), key = `${e}/${VOICES[v]}`, [heads, ...voices] = BANK[e], tails = voices[v];
    const rare = !c.at && !used.has(key) ? RARE.find((x) => x[0] === e && x[1] === VOICES[v]) : undefined; // Newport only, once each
    if (rare && random() < .12) { used.add(key); try { storage?.setItem(ONCE, JSON.stringify([...used])); } catch { /* optional */ } return keep(rare[2]); }
    const fresh = WEEKLY[e]?.[v]; if (fresh && random() < .25) { const x = fresh[draw("w/" + key, fresh.length, 5)]; if (!said.includes(x)) return keep(x); }
    let s = ""; for (let i = 0; i < 6 && (!s || said.includes(s)); i++) s = `${heads[draw(e, heads.length, 9)]} ${tails[draw(key, tails.length, 4)]}`;
    return keep(s);
  };
}
