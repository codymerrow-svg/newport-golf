// Career profiles in the cloud, by name + PIN (no accounts). Firestore project "newport-golf".
// The profile's document id is a slow hash (PBKDF2) of name + PIN, so only someone with both can find it;
// names are reserved once in /names so two players can't share one. Rules forbid listing either collection.
import type { RoundRec } from "./engine/engine";
import { levelOf, XP_PER_LEVEL, dayGeos } from "./engine/engine";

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
  return rounds.filter((r) => !r.id.startsWith("night-") && r.holes.length === geos.length && r.holes.every((h) => h.score !== null))
    .map((r) => ({ r, total: r.holes.reduce((t, h) => t + (h.score as number), 0), toPar: r.holes.reduce((t, h, i) => t + (h.score as number) - geos[i].hole.par, 0) }));
}
export function playerCard(xp: number, rounds: RoundRec[]): Card {
  const lv = levelOf(xp); const full = fullRounds(rounds);
  const recent = full.slice(-20).map((x) => x.toPar).sort((a, b) => a - b);
  const take = recent.length >= 20 ? 8 : Math.max(1, Math.floor(recent.length / 2));
  const handicap = recent.length >= 3 ? Math.round((recent.slice(0, take).reduce((t, v) => t + v, 0) / take) * 0.96 * 10) / 10 : null;
  let firN = 0, firY = 0, girY = 0, holes = 0, putts = 0, puttHoles = 0;
  for (const x of full) for (const h of x.r.holes) { holes++; if (h.fir !== null) { firN++; if (h.fir) firY++; } if (h.gir) girY++; if (h.putts !== null) { putts += h.putts; puttHoles++; } }
  return {
    level: lv, xpInto: xp - (lv - 1) * XP_PER_LEVEL, xpNeed: XP_PER_LEVEL, rounds: full.length,
    best: full.length ? Math.min(...full.map((x) => x.toPar)) : null,
    avgToPar: full.length ? Math.round((full.reduce((t, x) => t + x.toPar, 0) / full.length) * 10) / 10 : null,
    handicap, fir: firN ? Math.round((firY / firN) * 100) : null, gir: holes ? Math.round((girY / holes) * 18 * 10) / 10 : null,
    putts: puttHoles ? Math.round((putts / puttHoles) * 18 * 10) / 10 : null,
  };
}

// ---------- cosmetic unlocks by level ----------
export const BALLS: { level: number; name: string; color: string }[] = [
  { level: 1, name: "Classic white", color: "#ffffff" }, { level: 3, name: "Optic yellow", color: "#f4ff5e" },
  { level: 5, name: "Blaze orange", color: "#ff9a3c" }, { level: 8, name: "Hot pink", color: "#ff6fb5" },
  { level: 12, name: "Sky blue", color: "#6fd3ff" }, { level: 16, name: "Gold", color: "#ffd24a" },
];
export const TITLES: [number, string][] = [[1, "Rookie"], [3, "Weekend Hacker"], [5, "Club Regular"], [8, "Single Digit"], [12, "Club Champion"], [16, "Newport Legend"]];
export const titleFor = (lv: number) => TITLES.filter((t) => t[0] <= lv).pop()?.[1] ?? "Rookie";
