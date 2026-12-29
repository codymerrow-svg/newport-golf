// Versioned save data for the Newport Golf Club simulator (v10+).
// Replaces v9's four unversioned localStorage key families with one document,
// keys profiles by id (renaming a player no longer orphans their bag),
// migrates v9 data found on the same origin, and validates imports.
import { cleanRoad, further, type Road } from "../road/rules";
import { Club, Golfer, RoundRec, DEFAULT_CLUBS, GOLFER0, HoleRec } from "./engine";

export const SAVE_KEY = "newport-save";
export const SCHEMA = 1;

export interface Prefs { teeIdx?: number; swingMode?: string; diff?: string; autoFly?: boolean; gimme?: boolean; sfx?: boolean; haptics?: boolean; format?: string; name?: string; ball?: string; ladies?: boolean; }
/** Only the club fields a player can customize ("My Bag"). Everything else comes from DEFAULT_CLUBS. */
export interface BagEntry { id: string; carry: number; lr: number; sb: number; sp: number; }
export interface Profile { id: string; name: string; bag: BagEntry[]; golfer: Golfer; }
export interface SaveV1 { schema: 1; savedAt: string; profiles: Record<string, Profile>; rounds: RoundRec[]; prefs: Prefs; road?: Road; /** Matches with friends and the win-loss record, packed by duelnet. */ h2h?: string; }

type KV = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

/** localStorage if usable, else an in-memory stand-in (private mode, embedded viewers). */
export function storage(): KV {
  try { const s = window.localStorage; s.setItem("__t", "1"); s.removeItem("__t"); return s; } catch { /* fall through */ }
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => { m.set(k, String(v)); },
    removeItem: (k: string) => { m.delete(k); },
    key: (i: number) => Array.from(m.keys())[i] ?? null,
    get length() { return m.size; },
  } as KV;
}

export function emptySave(): SaveV1 { return { schema: 1, savedAt: new Date().toISOString(), profiles: {}, rounds: [], prefs: {} }; }
function newId(): string { return Math.random().toString(36).slice(2, 10); }

// ---------- validation (never trust stored or pasted JSON) ----------
const num = (x: unknown, lo: number, hi: number, d: number): number =>
  typeof x === "number" && isFinite(x) ? Math.max(lo, Math.min(hi, x)) : d;
const CLUB_IDS = new Set(DEFAULT_CLUBS.map((c: Club) => c.id));

function cleanBag(x: unknown): BagEntry[] {
  if (!Array.isArray(x)) return [];
  const out: BagEntry[] = [];
  for (const e of x as Record<string, unknown>[]) {
    if (!e || typeof e.id !== "string" || !CLUB_IDS.has(e.id) || e.id === "P") continue;
    const def = DEFAULT_CLUBS.find((c: Club) => c.id === e.id) as Club;
    // same carry clamp v9's importer used (30..340 yds)
    out.push({ id: e.id, carry: Math.round(num(e.carry, 30, 340, def.carry)), lr: num(e.lr, -40, 40, 0), sb: num(e.sb, -60, 60, 0), sp: num(e.sp, 0.3, 3, 1) });
  }
  return out;
}
function cleanGolfer(x: unknown): Golfer {
  const g = (x && typeof x === "object" ? x : {}) as Partial<Golfer>;
  const a = (g.a && typeof g.a === "object" ? g.a : {}) as Partial<Golfer["a"]>;
  return {
    xp: num(g.xp, 0, 1e9, 0), pts: num(g.pts, 0, 1e9, 0),
    a: { pow: num(a.pow, 0, 100, GOLFER0.a.pow), acc: num(a.acc, 0, 100, GOLFER0.a.acc), sg: num(a.sg, 0, 100, GOLFER0.a.sg), putt: num(a.putt, 0, 100, GOLFER0.a.putt) },
    done: Array.isArray(g.done) ? g.done.filter((s: unknown) => typeof s === "string") : [],
  };
}
function cleanHole(h: unknown): HoleRec {
  const x = (h && typeof h === "object" ? h : {}) as Record<string, unknown>;
  const n = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);
  const b = (v: unknown) => (typeof v === "boolean" ? v : null);
  const order = n(x.playedOrder);
  return { ...(order !== null && Number.isSafeInteger(order) && order > 0 ? { playedOrder: order } : {}), score: n(x.score), putts: n(x.putts), fir: b(x.fir), gir: b(x.gir), ...(x.sg && typeof x.sg === "object" ? { sg: x.sg as HoleRec["sg"] } : {}) };
}
function cleanRounds(x: unknown): RoundRec[] {
  if (!Array.isArray(x)) return [];
  return (x as Record<string, unknown>[]).filter((r) => r && typeof r.id === "string" && Array.isArray(r.holes)).map((r) => ({
    id: r.id as string, date: typeof r.date === "string" ? r.date : "", player: typeof r.player === "string" ? r.player : "Player 1",
    tee: num(r.tee, 0, 2, 1), holes: (r.holes as unknown[]).slice(0, 18).map(cleanHole),
  }));
}
function cleanPrefs(x: unknown): Prefs {
  const p = (x && typeof x === "object" ? x : {}) as Record<string, unknown>; const o: Prefs = {};
  if (typeof p.teeIdx === "number") o.teeIdx = num(p.teeIdx, 0, 2, 1);
  for (const k of ["swingMode", "diff", "format"] as const) if (typeof p[k] === "string") o[k] = p[k] as string;
  if (typeof p.name === "string") o.name = p.name.slice(0, 20);
  if (typeof p.ball === "string" && /^#[0-9a-f]{6}(\/(split|stripe|dots|ring)\/#[0-9a-f]{6})?$/i.test(p.ball)) o.ball = p.ball;
  for (const k of ["autoFly", "gimme", "sfx", "haptics", "ladies"] as const) if (typeof p[k] === "boolean") o[k] = p[k] as boolean;
  return o;
}
function cleanSave(x: Record<string, unknown>): SaveV1 {
  const s = emptySave();
  const profs = (x.profiles && typeof x.profiles === "object" ? x.profiles : {}) as Record<string, Record<string, unknown>>;
  for (const [id, p] of Object.entries(profs)) {
    if (!p || typeof p.name !== "string") continue;
    s.profiles[id] = { id, name: p.name.slice(0, 40), bag: cleanBag(p.bag), golfer: cleanGolfer(p.golfer) };
  }
  s.rounds = cleanRounds(x.rounds); s.prefs = cleanPrefs(x.prefs); const road = cleanRoad(x.road); if (road) s.road = road; if (typeof x.h2h === "string" && x.h2h.length <= 60000) s.h2h = x.h2h;
  return s;
}

// ---------- v9 migration (same origin only; a new host starts empty, so use export/import) ----------
export function migrateFromV9(st: KV): SaveV1 | null {
  const s = emptySave(); let found = false;
  const byName: Record<string, Profile> = {};
  const prof = (name: string): Profile => byName[name] || (byName[name] = { id: newId(), name, bag: [], golfer: cleanGolfer(null) });
  for (let i = 0; i < st.length; i++) {
    const k = st.key(i); if (!k) continue;
    try {
      if (k.startsWith("newport-bag-")) { prof(k.slice(12)).bag = cleanBag(JSON.parse(st.getItem(k) || "[]")); found = true; }
      else if (k.startsWith("newport-golfer-")) { prof(k.slice(15)).golfer = cleanGolfer(JSON.parse(st.getItem(k) || "{}")); found = true; }
      else if (k === "newport-rounds") { s.rounds = cleanRounds(JSON.parse(st.getItem(k) || "[]")); found = true; }
      else if (k === "newport-prefs-v9") { s.prefs = cleanPrefs(JSON.parse(st.getItem(k) || "{}")); found = true; }
    } catch { /* one bad key doesn't stop the rest */ }
  }
  for (const p of Object.values(byName)) s.profiles[p.id] = p;
  return found ? s : null;
}

/** Load the save, migrating v9 data the first time. v9 keys are left in place (harmless, and v9 still works). */
export function loadSave(st: KV = storage()): SaveV1 {
  const raw = st.getItem(SAVE_KEY);
  if (raw) { try { const x = JSON.parse(raw); if (x && x.schema === 1) return cleanSave(x); } catch { /* corrupt: fall back */ } }
  const mig = migrateFromV9(st) || emptySave();
  writeSave(mig, st);
  return mig;
}
export function writeSave(s: SaveV1, st: KV = storage()): void {
  s.savedAt = new Date().toISOString();
  try { st.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* quota or blocked: in-memory only */ }
}

// ---------- helpers the app uses ----------
export function bagToClubs(bag: BagEntry[]): Club[] {
  return DEFAULT_CLUBS.map((c: Club) => { const x = bag.find((b) => b.id === c.id); return x ? { ...c, carry: x.carry, lr: x.lr, sb: x.sb, sp: x.sp } : c; });
}
export function clubsToBag(clubs: Club[]): BagEntry[] {
  return clubs.filter((c: Club) => c.id !== "P").map((c: Club) => ({ id: c.id, carry: c.carry, lr: c.lr, sb: c.sb, sp: c.sp }));
}
export function profileByName(s: SaveV1, name: string): Profile {
  const hit = Object.values(s.profiles).find((p) => p.name === name);
  if (hit) return hit;
  const p: Profile = { id: newId(), name, bag: [], golfer: cleanGolfer(null) };
  s.profiles[p.id] = p; return p;
}
/** Rename keeps the same id, so bag and career progress follow the player. */
export function renameProfile(s: SaveV1, id: string, name: string): void { if (s.profiles[id]) s.profiles[id].name = name.slice(0, 40); }
export function addRound(s: SaveV1, r: RoundRec): void { if (!s.rounds.some((x) => x.id === r.id)) s.rounds.push(r); }

// ---------- backup / restore ----------
export function exportSave(s: SaveV1): string { return JSON.stringify(s); }

/** Accepts a v10 backup, or a v9 "Export JSON" backup ({bag:[{id,carry}], rounds}).
 *  Merges: rounds de-duplicated by id; bags/profiles added or replaced by name. */
export function importSave(current: SaveV1, text: string, v9BagFor = "Player 1"): { save: SaveV1; message: string } {
  let x: unknown;
  try { x = JSON.parse(text); } catch { return { save: current, message: "That isn't a valid backup (not JSON)." }; }
  if (!x || typeof x !== "object") return { save: current, message: "That isn't a valid backup." };
  const o = x as Record<string, unknown>;
  const next: SaveV1 = JSON.parse(JSON.stringify(current));
  let n = 0;
  if (o.schema === 1) {
    const inc = cleanSave(o);
    for (const p of Object.values(inc.profiles)) { const t = profileByName(next, p.name); t.bag = p.bag; t.golfer = p.golfer; n++; }
    const before = next.rounds.length; inc.rounds.forEach((r) => addRound(next, r));
    next.prefs = { ...next.prefs, ...inc.prefs }; const road = further(next.road, inc.road); if (road) next.road = road; if (inc.h2h) next.h2h = inc.h2h;
    return { save: next, message: `Imported ${n} player(s) and ${next.rounds.length - before} new round(s).` };
  }
  if (Array.isArray(o.bag) || Array.isArray(o.rounds)) {
    // v9 export only carried club carries, not lateral/spin tweaks or career progress.
    const bag = cleanBag(o.bag);
    if (bag.length) { const t = profileByName(next, v9BagFor); t.bag = bag.map((b) => ({ ...(t.bag.find((q) => q.id === b.id) || b), carry: b.carry })); }
    const before = next.rounds.length; cleanRounds(o.rounds).forEach((r) => addRound(next, r));
    return { save: next, message: `Imported a v9 backup: ${bag.length} club carries, ${next.rounds.length - before} new round(s).` };
  }
  return { save: current, message: "Didn't recognize that backup format." };
}

