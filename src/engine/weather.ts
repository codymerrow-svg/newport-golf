// Simulated Newport Golf Club weather & wind engine (experimental estimates).
// Provides 6 realistic New Hampshire course profiles, one consistent compass wind
// per round that shifts smoothly every 3 holes, lingering damp turf after rain,
// deterministic seeding for Daily 3 / Season rounds, and caddie cache keys.
import type { Wind } from "./engine";

function mulberry(a: number): () => number {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export type WeatherMode = "simulated" | "live" | "calm";
export type SurfaceCondition = "Soft" | "Normal" | "Firm";
export type WeatherProfileId =
  | "valley-mist"
  | "cool-clear"
  | "river-breeze"
  | "gusty-afternoon"
  | "light-rain"
  | "dry-summer";

export interface SurfaceMultipliers {
  /** Experimental estimate: fairway/tee rollout multiplier (Soft 0.75, Normal 1.0, Firm 1.20). */
  fairwayRollMult: number;
  /** Experimental estimate: rough carry multiplier (Soft 0.95, Normal 1.0, Firm 1.0). */
  roughCarryMult: number;
  /** Experimental estimate: green & collar friction multiplier (Soft 1.10, Normal 1.0, Firm 0.92). */
  greenFrictionMult: number;
}

export interface WeatherProfile {
  id: WeatherProfileId;
  name: string;
  minMph: number;
  maxMph: number;
  gustMaxMph: number;
  baseTempF: number;
  surface: SurfaceCondition;
  /** Optional alternate surface for profiles that span Normal/Firm. */
  altSurface?: SurfaceCondition;
  wet: boolean;
}

export const SURFACE_MULTIPLIERS: Record<SurfaceCondition, SurfaceMultipliers> = {
  Soft: { fairwayRollMult: 0.75, roughCarryMult: 0.95, greenFrictionMult: 1.10 },
  Normal: { fairwayRollMult: 1.0, roughCarryMult: 1.0, greenFrictionMult: 1.0 },
  Firm: { fairwayRollMult: 1.20, roughCarryMult: 1.0, greenFrictionMult: 0.92 },
};

export const WEATHER_PROFILES: readonly WeatherProfile[] = [
  { id: "valley-mist", name: "Valley Mist", minMph: 0, maxMph: 3, gustMaxMph: 4, baseTempF: 54, surface: "Soft", wet: false },
  { id: "cool-clear", name: "Cool Clear Morning", minMph: 3, maxMph: 6, gustMaxMph: 8, baseTempF: 58, surface: "Normal", wet: false },
  { id: "river-breeze", name: "River Breeze", minMph: 7, maxMph: 12, gustMaxMph: 15, baseTempF: 66, surface: "Normal", wet: false },
  { id: "gusty-afternoon", name: "Gusty Afternoon", minMph: 10, maxMph: 15, gustMaxMph: 20, baseTempF: 72, surface: "Normal", altSurface: "Firm", wet: false },
  { id: "light-rain", name: "Light Rain", minMph: 5, maxMph: 9, gustMaxMph: 12, baseTempF: 56, surface: "Soft", wet: true },
  { id: "dry-summer", name: "Dry Late Summer", minMph: 4, maxMph: 8, gustMaxMph: 10, baseTempF: 80, surface: "Firm", wet: false },
] as const;

export interface SimulatedWeatherState {
  profileId: WeatherProfileId | "calm";
  profileName: string;
  /** Sustained wind speed (mph) locked for this hole/shot. */
  mph: number;
  /** Peak gust (mph), >= mph. */
  gustMph: number;
  /** Compact range text for HUD, e.g. "8–12 mph" or "0 mph". */
  windRangeLabel: string;
  /** Compass "from" bearing in degrees [0, 360). */
  fromDeg: number;
  /** Air temperature in Fahrenheit (simulated estimate). */
  tempF: number;
  surface: SurfaceCondition;
  /** True when damp turf lingered from an earlier rain block. */
  dampLinger: boolean;
  multipliers: SurfaceMultipliers;
  /** Always true for simulated weather so UI/tests can surface estimate labeling. */
  isEstimate: true;
}

/** Deterministic 32-bit FNV-1a hash for string or numeric seed keys. */
export function hashSeed(seedKey: string | number): number {
  if (typeof seedKey === "number" && Number.isFinite(seedKey)) {
    return (Math.imul(seedKey | 0, 2654435761) >>> 0) || 1;
  }
  const s = String(seedKey);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function normDeg(deg: number): number {
  return ((Math.round(deg) % 360) + 360) % 360;
}

/** Convert compass "from" degrees + mph into a hole-frame Wind with turf multipliers. */
export function compassWindForHole(
  fromDeg: number,
  mph: number,
  tempF: number,
  g: { ca: number; sa: number },
  multipliers?: SurfaceMultipliers
): Wind {
  const th = (fromDeg * Math.PI) / 180;
  const vx = -Math.sin(th) * mph;
  const vy = -Math.cos(th) * mph;
  const w: Wind = {
    mph,
    v: [vx * g.ca - vy * g.sa, vx * g.sa + vy * g.ca],
    tempF,
  };
  if (multipliers) {
    w.fairwayRollMult = multipliers.fairwayRollMult;
    w.roughCarryMult = multipliers.roughCarryMult;
    w.greenFrictionMult = multipliers.greenFrictionMult;
  }
  return w;
}

/** Calm baseline weather (0 mph, 68°F, Normal turf). */
export function getCalmWeather(): SimulatedWeatherState {
  return {
    profileId: "calm",
    profileName: "Calm",
    mph: 0,
    gustMph: 0,
    windRangeLabel: "0 mph",
    fromDeg: 0,
    tempF: 68,
    surface: "Normal",
    dampLinger: false,
    multipliers: { ...SURFACE_MULTIPLIERS.Normal },
    isEstimate: true,
  };
}

/**
 * Deterministic seeded weather for a round, hole, and stroke.
 * - Rolls one Newport profile + one round compass wind direction at Hole 1.
 * - Shifts smoothly every 3 holes (direction ±12°, speed ±1–2 mph, temp ±1–2°F).
 * - Damp turf lingers for one 3-hole block after a Light Rain block.
 * - Optional strokeIndex locks a small gust micro-variation per shot without breaking hole consistency.
 */
export function getSeededRoundWeather(
  seedKey: string | number,
  holeIndex: number,
  strokeIndex = 0
): SimulatedWeatherState {
  const baseSeed = hashSeed(seedKey);
  const rRound = mulberry(baseSeed);

  const startProfileIdx = Math.floor(rRound() * WEATHER_PROFILES.length);
  const baseFromDeg = Math.floor(rRound() * 360);
  const driftSign = rRound() < 0.5 ? -1 : 1;
  const dirStepPerBlock = driftSign * (8 + Math.floor(rRound() * 9)); // ±8..16° per 3 holes
  const profileDriftDir = rRound() < 0.5 ? -1 : 1;
  const altFirmRoll = rRound() < 0.5;
  const baseMphFrac = rRound();

  const hIdx = Math.max(0, Math.floor(holeIndex));
  const block = Math.floor(hIdx / 3); // smooth shift every 3 holes

  // Optional gentle profile transition at hole 10 (block >= 3) for variety while staying coherent
  const profileForBlock = (b: number): WeatherProfile => {
    const idx = b >= 3
      ? (startProfileIdx + (b >= 3 ? profileDriftDir : 0) + WEATHER_PROFILES.length) % WEATHER_PROFILES.length
      : startProfileIdx;
    return WEATHER_PROFILES[idx];
  };

  const curProfile = profileForBlock(block);
  const prevProfile = block > 0 ? profileForBlock(block - 1) : null;
  const dampLinger = !curProfile.wet && prevProfile !== null && prevProfile.wet;

  // Smooth compass rotation every 3 holes
  const fromDeg = normDeg(baseFromDeg + block * dirStepPerBlock);

  // Smooth wind speed within the profile's band + gentle block progression
  const span = Math.max(1, curProfile.maxMph - curProfile.minMph);
  const blockNudge = Math.sin((block + 1) * 0.9 + baseMphFrac * Math.PI) * 0.25;
  const frac = Math.max(0, Math.min(1, baseMphFrac + blockNudge));
  const sustainedBase = Math.round(curProfile.minMph + frac * span);

  // Optional shot-locked gust micro-variation (0..+2 mph capped at gustMaxMph)
  const sIdx = Math.max(0, Math.floor(strokeIndex));
  const rShot = mulberry((baseSeed ^ Math.imul(hIdx + 1, 7919) ^ Math.imul(sIdx + 1, 104729)) >>> 0);
  const gustDelta = curProfile.gustMaxMph > sustainedBase
    ? Math.round(rShot() * Math.min(3, curProfile.gustMaxMph - sustainedBase))
    : 0;
  const mph = Math.max(0, Math.min(curProfile.gustMaxMph, sustainedBase + Math.floor(gustDelta / 2)));
  const gustMph = Math.max(mph, Math.min(curProfile.gustMaxMph, sustainedBase + gustDelta + (curProfile.gustMaxMph > curProfile.maxMph ? 2 : 0)));

  const tempF = Math.round(curProfile.baseTempF + block * (curProfile.id === "valley-mist" || curProfile.id === "cool-clear" ? 2 : 1) - (curProfile.wet ? 1 : 0));

  let surface: SurfaceCondition = curProfile.surface;
  if (curProfile.altSurface && altFirmRoll && !dampLinger) {
    surface = curProfile.altSurface;
  }
  if (dampLinger) {
    surface = "Soft";
  }

  const low = Math.max(0, Math.min(curProfile.minMph, mph));
  const high = Math.max(mph, Math.min(curProfile.gustMaxMph, Math.max(curProfile.maxMph, gustMph)));
  const windRangeLabel = high <= low ? `${mph} mph` : `${low}–${high} mph`;

  return {
    profileId: curProfile.id,
    profileName: curProfile.name,
    mph,
    gustMph,
    windRangeLabel,
    fromDeg,
    tempF,
    surface,
    dampLinger,
    multipliers: { ...SURFACE_MULTIPLIERS[surface] },
    isEstimate: true,
  };
}

/**
 * Cache key for caddie advice covering wind speed, hole-frame vector, compass
 * direction, temperature, surface condition, and gusts so advice never goes stale.
 */
export function caddieWeatherCacheKey(cond: {
  wind: Wind;
  fromDeg: number | null;
  tempF: number;
  surface?: SurfaceCondition;
  gustMph?: number;
}): string {
  const vx = cond.wind.v[0].toFixed(2);
  const vy = cond.wind.v[1].toFixed(2);
  const fr = (cond.wind.fairwayRollMult ?? 1).toFixed(2);
  const rc = (cond.wind.roughCarryMult ?? 1).toFixed(2);
  const gf = (cond.wind.greenFrictionMult ?? 1).toFixed(2);
  return [
    cond.wind.mph,
    vx,
    vy,
    cond.fromDeg ?? "none",
    cond.tempF,
    cond.surface ?? "Normal",
    cond.gustMph ?? cond.wind.mph,
    fr,
    rc,
    gf,
  ].join("|");
}
