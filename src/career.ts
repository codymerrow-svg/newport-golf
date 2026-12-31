import { PROS } from "./tour";
import { versus } from "./versus";
import { invite } from "./invitational";
import { weeklyById } from "./weekly";
import { arcade, arcadeId } from "./arcade";
import { bonus } from "./bonus28";
// Career profiles in the cloud, by name + PIN (no accounts). Firestore project "newport-golf".
// The profile's document id is a slow hash (PBKDF2) of name + PIN, so only someone with both can find it;
// names are reserved once in /names so two players can't share one. Rules forbid listing either collection.
import type { RoundRec, SGTotals } from "./engine/engine";
import { levelOf, XP_PER_LEVEL, dayGeos, nightGeos, frozenGeos } from "./engine/engine";

import { EVENTS, dailyLoop, roundPrefix } from "./season";
import { emptySG, scorecard, sgKeys, validScore, type ScorecardModel } from "./scorecard";

const BASE = "https://firestore.googleapis.com/v1/projects/newport-golf/databases/(default)/documents";
const ROOT = "projects/newport-golf/databases/(default)/documents";
export const CAREER_KEY = "newport-career";
export interface CareerLogin { name: string; id: string; }

export const nameKey = (n: string) => n.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 20);
export function validName(n: string): string | null { const k = nameKey(n); return k.length < 2 ? "Name needs at least 2 letters or numbers." : null; }
export function validPin(p: string): string | null { return /^\d{4,8}$/.test(p) ? null : "PIN must be 4 to 8 digits."; }

export async function profileId(name: string, pin: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode("newport-golf|" + nameKey(name)), iterations: 150000, hash: "SHA-256" }, key, 256);
  return Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getDoc(path: string): Promise<Record<string, { stringValue?: string }> | null> {
  const r = await fetch(`${BASE}/${path}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("load " + r.status);
  return ((await r.json()) as { fields: Record<string, { stringValue?: string }> }).fields;
}
async function commit(path: string, fields: Record<string, unknown>, tsField: string, mustNotExist: boolean): Promise<void> {
  const body = { writes: [{ update: { name: `${ROOT}/${path}`, fields }, updateTransforms: [{ fieldPath: tsField, setToServerValue: "REQUEST_TIME" }], ...(mustNotExist ? { currentDocument: { exists: false } } : {}) }] };
  const r = await fetch(BASE + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("save " + r.status);
}

/** New career: reserves the name, then stores the save. */
export async function createCareer(name: string, pin: string, saveJson: string): Promise<CareerLogin> {
  const k = nameKey(name);
  if (await getDoc(`names/${k}`)) throw new Error("That name is taken. Pick another, or sign in if it's yours.");
  const id = await profileId(name, pin);
  await commit(`names/${k}`, { name: { stringValue: name.trim().slice(0, 20) } }, "at", true);
  await commit(`profiles/${id}`, { name: { stringValue: name.trim().slice(0, 20) }, save: { stringValue: saveJson } }, "updatedAt", false);
  return { name: name.trim().slice(0, 20), id };
}
/** Sign in: returns the stored save JSON, or throws on a wrong name/PIN. */
export async function loadCareer(name: string, pin: string): Promise<{ login: CareerLogin; save: string }> {
  const id = await profileId(name, pin);
  const f = await getDoc(`profiles/${id}`);
  if (!f) throw new Error("Wrong name or PIN.");
  return { login: { name: f.name?.stringValue ?? name.trim(), id }, save: f.save?.stringValue ?? "" };
}
export async function pushCareer(login: CareerLogin, saveJson: string): Promise<void> {
  await commit(`profiles/${login.id}`, { name: { stringValue: login.name }, save: { stringValue: saveJson } }, "updatedAt", false);
}

// ---------- player card (all from saved rounds) ----------
export interface Card { level: number; xpInto: number; xpNeed: number; rounds: number; best: number | null; avgToPar: number | null; handicap: number | null; fir: number | null; gir: number | null; putts: number | null; }
export function fullRounds(rounds: RoundRec[]): { r: RoundRec; toPar: number; total: number }[] {
  const geos = dayGeos();
  return rounds.filter((r) => !bonus(r.id).title && !r.id.startsWith("night-") && !r.id.startsWith("frozen-") && !r.id.startsWith("trial27-") && !r.id.startsWith("tour-") && !r.id.startsWith("scr-") && !r.id.startsWith("daily-") && geos.length === 18 && r.holes.length === 18 && r.holes.every(h => validScore(h?.score)))
    .map((r) => ({ r, total: r.holes.reduce((t, h) => t + (h.score as number), 0), toPar: r.holes.reduce((t, h, i) => t + (h.score as number) - geos[i].hole.par, 0) }));
}
export interface CompletedRound { r: RoundRec; model: ScorecardModel; toPar: number; total: number; label: string }
export function completedRounds(rounds: readonly RoundRec[]): CompletedRound[] {
  const day = dayGeos().map(g => g.hole);
  const result: CompletedRound[] = [];
  for (const stored of rounds) {
    if (!stored || typeof stored.id !== "string" || !Array.isArray(stored.holes)) continue;
    // Older Twilight saves contain nine unused slots. Do not mutate the original backup.
    const short = EVENTS.find(e => e.holes === 9 && stored.id.startsWith(roundPrefix(e)));
    const r = short && stored.holes.length === 18 && stored.holes.slice(9).every(h => h?.score === null)
      ? { ...stored, holes: stored.holes.slice(0, 9) } : stored;
    if (!r.holes.every(h => validScore(h?.score))) continue;
    let layout = day, label = "18 holes", length = 18;
    const special = bonus(r.id);
    const challenge=arcade[arcadeId(r.id)];
    if (challenge) {
      label=challenge.name; layout=challenge.holes.map(n=>day[n-1]); length=layout.length;
    } else if (special.title) {
      label = special.title; length = special.school >= 0 ? 9 : 18; layout = special.route === 4 ? [...day.slice(9), ...day.slice(0, 9)] : day.slice(0,length);
    } else if (r.id.startsWith("trial27-")) {
      layout = [...day.slice(9, 18), ...day.slice(0, 9)]; label = "Horizon Golf 2027"; length = 18;
    } else if (r.id.startsWith("tour-")) {
      label = "Pro Tour · " + (PROS[Number(r.id[5])]?.name ?? "Pro"); length = 18;
    } else if (r.id.startsWith("frozen-")) {
      layout = frozenGeos().map(g => g.hole); label = "Frozen Open"; length = 9;
    } else if (r.id.startsWith("night-")) {
      layout = nightGeos().map(g => g.hole); label = "Glow Golf"; length = 9;
    } else if (r.id.startsWith("daily-")) {
      const key = r.id.slice(6, 16);
      if (r.id !== "daily-" + key) continue;
      try { const d = dailyLoop(key); layout = day.slice(d.startIdx, d.startIdx + 3); } catch { continue; }
      label = "Daily 3"; length = 3;
    } else {
      const inv = invite(r.id), vs = versus(r.id), ev = EVENTS.find(e => r.id.startsWith(roundPrefix(e))) ?? weeklyById(r.id);
      if (inv) { length = inv.holes; layout = day.slice(0, length); label = inv.title; }
      else if (vs) { length = vs.holes; layout = day.slice(0, length); label = vs.title; }
      else if (ev) { length = ev.holes; layout = day.slice(ev.start ?? 0, (ev.start ?? 0) + length); label = ev.id === "twilight" ? "Twilight 9" : ev.name; }
      else if (r.id.startsWith("front9-")) { length = 9; layout = day.slice(0, 9); label = "Front 9"; }
      else if (r.id.startsWith("back9-")) { length = 9; layout = day.slice(9, 18); label = "Back 9"; }
    }
    if (r.holes.length !== length || layout.length !== length) continue;
    const model = scorecard(r.holes, layout, label);
    if (model.complete) result.push({ r, model, toPar: model.toPar, total: model.total, label });
  }
  return result;
}
/** Like-for-like per-round average. Do not mix 9/3-hole or incomplete SG totals. */
export function careerStrokesGained(rounds: RoundRec[]): { avg: SGTotals; rounds: number } | null {
  const layout = dayGeos().map(g => g.hole), avg = emptySG();
  let count = 0;
  for (const { r } of fullRounds(rounds)) {
    const sg = scorecard(r.holes, layout).sg;
    if (!sg) continue;
    count++;
    for (const key of sgKeys) avg[key] += sg[key];
  }
  if (!count) return null;
  for (const key of sgKeys) avg[key] /= count;
  return { avg, rounds: count };
}
export function playerCard(xp: number, rounds: RoundRec[]): Card {
  const lv = levelOf(xp); const full = fullRounds(rounds);
  const recent = full.slice(-20).map((x) => x.toPar).sort((a, b) => a - b);
  const take = recent.length >= 20 ? 8 : Math.max(1, Math.floor(recent.length / 2));
  const handicap = recent.length >= 3 ? Math.round((recent.slice(0, take).reduce((t, v) => t + v, 0) / take) * 0.96 * 10) / 10 : null;
  let firN = 0, firY = 0, girY = 0, girN = 0, putts = 0, puttHoles = 0;
  for (const x of full) for (const h of x.r.holes) { if (typeof h.fir === "boolean") { firN++; if (h.fir) firY++; } if (typeof h.gir === "boolean") { girN++; if (h.gir) girY++; } if (typeof h.putts === "number" && Number.isFinite(h.putts)) { putts += h.putts; puttHoles++; } }
  return {
    level: lv, xpInto: xp - (lv - 1) * XP_PER_LEVEL, xpNeed: XP_PER_LEVEL, rounds: full.length,
    best: full.length ? Math.min(...full.map((x) => x.toPar)) : null,
    avgToPar: full.length ? Math.round((full.reduce((t, x) => t + x.toPar, 0) / full.length) * 10) / 10 : null,
    handicap, fir: firN ? Math.round((firY / firN) * 100) : null, gir: girN ? Math.round((girY / girN) * 18 * 10) / 10 : null,
    putts: puttHoles ? Math.round((putts / puttHoles) * 18 * 10) / 10 : null,
  };
}

// ---------- cosmetic unlocks by level ----------
/** Plain colors are "#rrggbb"; patterned balls are "#base/pattern/#second". */
export const BALLS: { level: number; name: string; color: string }[] = [
  { level: 1, name: "Classic white", color: "#ffffff" }, { level: 1, name: "Range red stripe", color: "#ffffff/stripe/#e23b3b" }, { level: 2, name: "Lime", color: "#b8ff3d" }, { level: 3, name: "Optic yellow", color: "#f4ff5e" },
  { level: 4, name: "Cardinal", color: "#ff4b4b" }, { level: 5, name: "Blaze orange", color: "#ff9a3c" }, { level: 6, name: "Two-tone navy", color: "#ffffff/split/#1f3f9c" }, { level: 8, name: "Hot pink", color: "#ff6fb5" },
  { level: 9, name: "Mint", color: "#8cf5c6" }, { level: 10, name: "Yellow and pink", color: "#f4ff5e/split/#ff6fb5" }, { level: 12, name: "Sky blue", color: "#6fd3ff" }, { level: 14, name: "Grape", color: "#a06bff" },
  { level: 16, name: "Gold", color: "#ffd24a" }, { level: 18, name: "Soccer dots", color: "#ffffff/dots/#1b1b1b" }, { level: 21, name: "Maple", color: "#d9812e/ring/#fff1cf" }, { level: 25, name: "Ladybug", color: "#ff3b3b/dots/#1b1b1b" },
  { level: 30, name: "Glacier", color: "#dff6ff/split/#4aa8ff" }, { level: 36, name: "Midnight", color: "#23264a/ring/#ffd24a" }, { level: 43, name: "Eight ball", color: "#161616/ring/#ffffff" }, { level: 50, name: "Newport Legend", color: "#ffd24a/stripe/#0b6b3a" },
];
export const TITLES: [number, string][] = [[1, "Rookie"], [3, "Weekend Hacker"], [5, "Club Regular"], [8, "Single Digit"], [12, "Club Champion"], [16, "Newport Legend"]];
export const titleFor = (lv: number) => TITLES.filter((t) => t[0] <= lv).pop()?.[1] ?? "Rookie";

/** A handicap the way golfers write it: better than scratch gets a plus, so nine under a round is +9. */
export const hcpText = (h: number | null | undefined): string => h == null ? "–" : h < 0 ? "+" + -h : String(h);
