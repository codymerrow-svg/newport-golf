// Weather for a hole. Supports Simulated Newport profiles (consistent compass wind),
// saved NWS hourly forecast ("live"), Calm mode, and deterministic seeded Daily 3 / Season rounds.
import { COURSE, Geo, land, Wind } from "./engine/engine";
import {
  SURFACE_MULTIPLIERS,
  SurfaceCondition,
  WeatherMode,
  WeatherProfileId,
  compassWindForHole,
  getCalmWeather,
  getSeededRoundWeather,
} from "./engine/weather";

export type { WeatherMode, SurfaceCondition, WeatherProfileId };
export { caddieWeatherCacheKey, SURFACE_MULTIPLIERS, WEATHER_PROFILES, getSeededRoundWeather } from "./engine/weather";

export interface Conditions {
  wind: Wind;
  mph: number;
  gustMph: number;
  windRangeLabel: string;
  fromDeg: number | null;
  tempF: number;
  surface: SurfaceCondition;
  profileId: WeatherProfileId | "calm" | "saved";
  profileName: string;
  dampLinger: boolean;
  source: "saved" | "practice" | "simulated" | "calm";
  label: string;
  hudShort: string;
}

function savedNow(): { mph: number; dir: number; tempF: number; hourLabel: string } | null {
  const nowMin = Math.floor(Date.now() / 60000);
  for (const p of COURSE.FC || []) if (nowMin >= p[0] && nowMin < p[0] + 60) {
    const t = new Date(p[0] * 60000); const hh = t.getHours();
    return { mph: p[2], dir: p[3], tempF: p[1], hourLabel: (hh % 12 || 12) + (hh < 12 ? " AM" : " PM") };
  }
  return null;
}

/**
 * Compute hole conditions.
 * - fixed=true (Daily 3 / Season): always uses deterministic seeded Newport simulated weather.
 * - mode="calm": 0 mph, 68°F, Normal turf.
 * - mode="live" (default when omitted for backwards compatibility): uses saved NWS forecast if current hour is covered, else simulated Newport weather.
 * - mode="simulated": uses consistent compass-wind simulated Newport weather.
 */
/** Patchwork Planet: every world makes its own weather, whatever the sky is doing at home. */
function worldWeather(g: Geo, seed: number | string, holeIdx: number): Conditions | null {
  const x = land(g.w)?.patch?.worlds[g.hole.n - 1]?.wx; if (!x) return null;
  let q = 7; for (const c of `${seed}|${holeIdx}`) q = (q * 31 + c.charCodeAt(0)) >>> 0; q ^= q >>> 13; q = Math.imul(q, 0x5bd1e995) >>> 0;
  const lo = x.mph[0], hi = x.mph[1], mph = Math.round(lo + (hi - lo) * .7 * ((q >>> 8) % 100) / 100), gustMph = Math.min(hi, mph + Math.ceil((hi - lo) * .3)), fromDeg = q % 360, range = `${mph}–${gustMph} mph`;
  return { wind: compassWindForHole(fromDeg, mph, x.t, g, SURFACE_MULTIPLIERS[x.s]), mph, gustMph, windRangeLabel: range, fromDeg, tempF: x.t, surface: x.s, profileId: "calm", profileName: x.n, dampLinger: false, source: "simulated", label: `${x.n}: ${x.t}°F, wind ${range}, ${x.s === "Soft" ? "soft" : x.s === "Firm" ? "firm" : "normal"} ground`, hudShort: `${range} · ${x.n}` };
}
export function conditionsFor(
  g: Geo,
  seed: number | string,
  holeIdx: number,
  fixed = false,
  mode: WeatherMode = "live",
  strokeIdx = 0
): Conditions {
  const there = worldWeather(g, seed, holeIdx); if (there) return there;
  if (!fixed && mode === "calm") {
    const st = getCalmWeather();
    return {
      wind: compassWindForHole(st.fromDeg, st.mph, st.tempF, g, st.multipliers),
      mph: 0,
      gustMph: 0,
      windRangeLabel: "0 mph",
      fromDeg: null,
      tempF: st.tempF,
      surface: st.surface,
      profileId: "calm",
      profileName: "Calm",
      dampLinger: false,
      source: "calm",
      label: "Calm conditions (0 mph · Normal turf · simulated est.)",
      hudShort: "0 mph",
    };
  }

  const s = !fixed && mode === "live" ? savedNow() : null;
  if (s) {
    const captured = (COURSE.FCAT || "").slice(0, 16).replace("T", " ");
    return {
      wind: compassWindForHole(s.dir, s.mph, s.tempF, g),
      mph: s.mph,
      gustMph: s.mph,
      windRangeLabel: `${s.mph} mph`,
      fromDeg: s.dir,
      tempF: s.tempF,
      surface: "Normal",
      profileId: "saved",
      profileName: "Saved NWS",
      dampLinger: false,
      source: "saved",
      label: `Saved NWS forecast for ${s.hourLabel}${captured ? ` (captured ${captured} UTC)` : ""}`,
      hudShort: `${s.mph} mph`,
    };
  }

  const st = getSeededRoundWeather(seed, holeIdx, strokeIdx);
  const wind = compassWindForHole(st.fromDeg, st.mph, st.tempF, g, st.multipliers);
  const turfSuffix = st.surface !== "Normal" ? ` · ${st.surface}` : "";
  return {
    wind,
    mph: st.mph,
    gustMph: st.gustMph,
    windRangeLabel: st.windRangeLabel,
    fromDeg: st.fromDeg,
    tempF: st.tempF,
    surface: st.surface,
    profileId: st.profileId,
    profileName: st.profileName,
    dampLinger: st.dampLinger,
    source: fixed ? "practice" : "simulated",
    label: fixed
      ? `Fixed event weather: ${st.profileName} · ${st.surface} turf (simulated est.)`
      : `Simulated Newport weather: ${st.profileName}${st.dampLinger ? " (damp turf lingering)" : ""} (est.)`,
    hudShort: `${st.windRangeLabel}${turfSuffix}`,
  };
}

/** Wind relative to the shot line, for the HUD arrow: degrees, 0 = straight down the line (helping). */
export function windArrowDeg(w: Wind, dir: [number, number]): number {
  if (w.mph === 0) return 0;
  const along = w.v[0] * dir[0] + w.v[1] * dir[1]; const right = w.v[0] * dir[1] - w.v[1] * dir[0];
  return Math.atan2(right, along) * 180 / Math.PI;
}

/** The Rosinwood Invitational: seeded spring weather, firm fairways and fast greens for every round. */
export function springConditions(g: Geo, seed: string, holeIdx: number): Conditions {
  const c = conditionsFor(g, seed, holeIdx, true), mph = Math.min(14, c.mph), multipliers = { fairwayRollMult: 1.15, roughCarryMult: .98, greenFrictionMult: .87 };
  return { ...c, wind: compassWindForHole(c.fromDeg ?? 200, mph, 72, g, multipliers), mph, tempF: 72, surface: "Firm", label: `Spring: ${c.windRangeLabel}, firm fairways, fast greens (simulated est.)`, hudShort: `${c.windRangeLabel} · Fast` };
}

/** Frozen Open: always cold and icy. Firm, fast fairways; slick ice greens. Fixed, not randomized. */
export function frozenConditions(g: Geo): Conditions {
  const multipliers = { fairwayRollMult: 1.45, roughCarryMult: 0.97, greenFrictionMult: 0.85 };
  return { wind: compassWindForHole(340, 6, 20, g, multipliers), mph: 6, gustMph: 9, windRangeLabel: "6–9 mph", fromDeg: 340, tempF: 20,
    surface: "Firm", profileId: "calm", profileName: "Frozen", dampLinger: false, source: "simulated",
    label: "Frozen Open: 20°F · NNW 6–9 mph · icy fairways, ice greens", hudShort: "20°F · Icy" } as Conditions;
}
