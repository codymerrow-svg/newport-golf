import { arcade, arcadeId } from "./arcade";
import { awayRound } from "./away";
import type { BallState, HoleRec, Pt, ShotResult } from "./engine/engine";
type KV = Pick<Storage, "getItem" | "setItem" | "removeItem">;
import type { Diff, Setup } from "./game";
import { dailyLoop, dailyRoundId, EVENTS } from "./season";
import { weeklyById } from "./weekly";
import type { Conditions, WeatherMode } from "./weather";
import { duelId, readDuel, type Duel } from "./duel";

export const RESUME_KEY = "newport-resume-round-v1";
export interface RoundCheckpoint {
  v: 1; owner: string; id: string; seed: number; mode: "day" | "glow" | "frozen";
  backNine: boolean; tee: number; diff: Diff; gimme: boolean; ladies: boolean;
  weatherMode: WeatherMode; seasonId: string | null; dailyDate: string | null;
  preEvent: { tee: number; diff: Diff; gimme: boolean } | null;
  holeIdx: number; holes: HoleRec[]; pin: number; ball: BallState; setup: Setup; cond: Conditions;
  duel?: Duel; // friends in this round: pass and play, or head to head
  shot?: SavedShot; // a shot already struck when the page closed: it replays and counts, so a reload can't take it back
}
export interface SavedShot { r: ShotResult; s: Setup; note?: string; mate?: { r: ShotResult; s: Setup }; }
const diffs = ["Beginner", "Amateur", "Pro", "Tour"];
const lies = ["tee", "fairway", "rough", "sand", "water", "green", "fringe", "trees", "ob", "tall"];
const finite = (n: unknown): n is number => Number.isFinite(n);
const int = (n: unknown, lo: number, hi: number) => finite(n) && Number.isInteger(n) && n >= lo && n <= hi;
const pt = (p: unknown): p is Pt => Array.isArray(p) && p.length === 2 && p.every(finite);
export const checkpointEvent = (x: RoundCheckpoint) => x.dailyDate ? dailyLoop(x.dailyDate) : EVENTS.find(e => e.id === x.seasonId) ?? weeklyById(x.seasonId);
export const checkpointCompletedId = (x: RoundCheckpoint) => x.dailyDate ? dailyRoundId(x.dailyDate) : x.id;
/** A ball at rest, safe to draw and play from. */
export const okBall = (b: BallState): boolean => !!b && pt(b.pos) && lies.includes(b.lie) && b.holed === false && int(b.strokes, 0, 20) && int(b.putts, 0, 20)
  && Array.isArray(b.log) && b.log.every(l => l && typeof l.text === "string")
  && Array.isArray(b.trails) && b.trails.every(t => Array.isArray(t) && pt(t[0]) && pt(t[1]) && pt(t[2]) && (t[3] == null || finite(t[3])) && (t[4] == null || (pt(t[4].target) && finite(t[4].fraction))))
  && !!b.sg && ["ott","app","arg","putt","total"].every(k => finite(b.sg[k as keyof BallState["sg"]]));
const okSetup = (s: Setup) => !!s && pt(s.aim) && int(s.clubIdx, 0, 30) && finite(s.power) && finite(s.puttFt) && typeof s.manualClub === "boolean";
export const okResult = (r: ShotResult) => !!r && [r.from, r.land, r.end, r.final].every(pt) && lies.includes(r.lie) && int(r.penalty, 0, 2) && typeof r.holed === "boolean" && typeof r.putt === "boolean" && typeof r.note === "string"
  && [r.carry, r.total, r.apex, r.bulge].every(finite) && (r.path == null || (Array.isArray(r.path) && r.path.every(pt))) && (r.roll == null || (Array.isArray(r.roll) && r.roll.every(pt))) && (r.impact == null || (pt(r.impact.target) && finite(r.impact.fraction)));
export function readCheckpoint(st: KV, owner: string, completed: readonly { id: string }[]): RoundCheckpoint | null {
  try {
    const raw = st.getItem(RESUME_KEY);
    if (!raw || raw.length > 100_000) return null;
    const x = JSON.parse(raw) as RoundCheckpoint;
    if (!x || x.v !== 1 || x.owner !== owner || !/^[a-zA-Z0-9-]{1,80}$/.test(x.id) || !finite(x.seed)
        || !["day", "glow", "frozen"].includes(x.mode) || !int(x.tee, 0, 2) || !diffs.includes(x.diff)
        || !["live", "calm", "simulated"].includes(x.weatherMode) || !int(x.pin, 0, 100)
        || ![x.ladies, x.gimme, x.backNine].every(y => typeof y === "boolean")
        || completed.some(r => r.id === checkpointCompletedId(x))) return null;
    const ev = checkpointEvent(x);
    if ((x.seasonId || x.dailyDate) && (!ev || !x.preEvent || !int(x.preEvent.tee, 0, 2) || !diffs.includes(x.preEvent.diff) || typeof x.preEvent.gimme !== "boolean" || x.mode !== "day" || x.backNine)) return null;
    // A missing tour profile would crash the bag and HUD on startup.
    if (x.id.startsWith("tour-") && !/^tour-[0-3]-.+$/.test(x.id)) return null;
    if (x.id.startsWith("away-")) { const a = awayRound(x.id); if (!a || ev || x.backNine || x.mode !== "day" || x.holes?.length !== a.order.length) return null; }
    if (duelId(x.id) || x.duel) { const d = readDuel(x.duel); if (!d || d.id !== x.id || d.done || ev || x.mode !== "day" || d.hole !== x.holeIdx || d.players[d.turn].holes.length !== x.holes?.length) return null; x.duel = d; }
    const challenge=arcade[arcadeId(x.id)];
    if (challenge && (ev || x.backNine || x.mode!=="day")) return null;
    if (!Array.isArray(x.holes) || (challenge ? x.holes.length!==challenge.holes.length : ![3, 9, 18].includes(x.holes.length) && !(x.holes.length === 27 && awayRound(x.id)?.layout === "m3"))
        || !x.holes.every(h => h && (h.score === null || int(h.score, 1, 20)))
        || (x.backNine && (x.mode !== "day" || x.holes.length !== 9))) return null;
    const n = ev ? ev.holes : x.mode !== "day" ? 9 : x.holes.length;
    if ((n === 3 && !x.dailyDate && !x.duel && awayRound(x.id)?.game !== "road") || x.holes.length < n || !int(x.holeIdx, 0, n - 1)
        || x.holes[x.holeIdx].score !== null) return null;
    const b = x.ball, s = x.setup, c = x.cond, w = c?.wind;
    if (!okBall(b)
        || !s || !pt(s.aim) || !int(s.clubIdx, 0, 30) || !finite(s.power) || !finite(s.puttFt) || typeof s.manualClub !== "boolean"
        || !w || !pt(w.v) || !finite(w.mph) || !finite(w.tempF)
        || !finite(c.mph) || !finite(c.tempF) || typeof c.label !== "string" || typeof c.hudShort !== "string") return null;
    const k = x.shot; if (k && !(okResult(k.r) && okSetup(k.s) && (k.note == null || typeof k.note === "string") && (!k.mate || (okResult(k.mate.r) && okSetup(k.mate.s))))) delete x.shot;
    return x;
  } catch { return null; }
}
export function writeCheckpoint(st: KV, x: RoundCheckpoint | null): void {
  try { if (x) st.setItem(RESUME_KEY, JSON.stringify(x, (k, v) => k === "shot" && v ? JSON.parse(JSON.stringify(v, (_, n) => typeof n === "number" ? Math.round(n * 1e4) / 1e4 : n)) : v)); else st.removeItem(RESUME_KEY); } catch { /* storage is optional */ }
}
const PARK = "newport-parked-round-v1", GO = "newport-go";
/** A round of your own steps aside while you play a match, and waits on the menu. */
export function parkRound(st: KV): void { try { const raw = st.getItem(RESUME_KEY); if (raw && !(JSON.parse(raw) as RoundCheckpoint).duel?.code) st.setItem(PARK, raw); } catch { /* nothing to keep */ } }
export function parkedRound(st: KV, owner: string, completed: readonly { id: string }[]): boolean { try { const raw = st.getItem(PARK); return !!raw && !!readCheckpoint({ getItem: () => raw, setItem: () => {}, removeItem: () => {} }, owner, completed); } catch { return false; } }
export function unparkRound(st: KV): void { try { const raw = st.getItem(PARK); if (!raw) return; st.setItem(RESUME_KEY, raw); st.removeItem(PARK); sessionStorage.setItem(GO, "1"); } catch { /* stays parked */ } }
/** True once, right after a parked round was picked up: skip the menu. */
export function goStraight(): boolean { try { const y = sessionStorage.getItem(GO) === "1"; sessionStorage.removeItem(GO); return y; } catch { return false; } }
/** Creating a career or signing out mid-round changes who owns the save; the round in progress goes with it. */
export function moveCheckpoint(st: KV, from: string, to: string): void {
  try { const x = JSON.parse(st.getItem(RESUME_KEY) || "null") as RoundCheckpoint | null; if (x && x.owner === from) writeCheckpoint(st, { ...x, owner: to }); } catch { /* nothing to move */ }
}
