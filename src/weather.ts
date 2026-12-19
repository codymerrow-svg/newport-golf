// Weather for a hole. v9 called its bundled forecast "Live"; here it's labeled honestly.
// Source 1 (optional, later): a fresh NWS fetch, only once verified to work from github.io.
// Source 2: the NWS hourly forecast saved into course.json at build time (COURSE.FC, COURSE.FCAT).
// Source 3: seeded practice weather when the saved forecast doesn't cover the current hour.
import { COURSE, Geo, Wind, mulberry } from "./engine/engine";

export interface Conditions { wind: Wind; mph: number; fromDeg: number | null; tempF: number; source: "saved" | "practice"; label: string; }

function savedNow(): { mph: number; dir: number; tempF: number; hourLabel: string } | null {
  const nowMin = Math.floor(Date.now() / 60000);
  for (const p of COURSE.FC || []) if (nowMin >= p[0] && nowMin < p[0] + 60) {
    const t = new Date(p[0] * 60000); const hh = t.getHours();
    return { mph: p[2], dir: p[3], tempF: p[1], hourLabel: (hh % 12 || 12) + (hh < 12 ? " AM" : " PM") };
  }
  return null;
}

/** Same math as v9: compass "from" direction -> wind vector, rotated into the hole's frame. */
export function conditionsFor(g: Geo, seed: number, holeIdx: number, fixed = false): Conditions {
  const s = fixed ? null : savedNow();
  if (s) {
    const th = s.dir * Math.PI / 180; const vx = -Math.sin(th) * s.mph, vy = -Math.cos(th) * s.mph;
    const captured = (COURSE.FCAT || "").slice(0, 16).replace("T", " ");
    return {
      wind: { mph: s.mph, v: [vx * g.ca - vy * g.sa, vx * g.sa + vy * g.ca], tempF: s.tempF },
      mph: s.mph, fromDeg: s.dir, tempF: s.tempF, source: "saved",
      label: `Saved NWS forecast for ${s.hourLabel}${captured ? ` (captured ${captured} UTC)` : ""}`,
    };
  }
  const r = mulberry(seed + holeIdx * 7919); const mph = Math.round(r() * 13); const a = r() * Math.PI * 2; const t = Math.round(55 + mulberry(seed)() * 30);
  return { wind: { mph, v: [Math.cos(a) * mph, Math.sin(a) * mph], tempF: t }, mph, fromDeg: null, tempF: t, source: "practice", label: fixed ? "Fixed Daily 3 weather" : "Practice weather (saved forecast doesn't cover now)" };
}

/** Wind relative to the shot line, for the HUD arrow: degrees, 0 = straight down the line (helping). */
export function windArrowDeg(w: Wind, dir: [number, number]): number {
  if (w.mph === 0) return 0;
  const along = w.v[0] * dir[0] + w.v[1] * dir[1]; const right = w.v[0] * dir[1] - w.v[1] * dir[0];
  return Math.atan2(right, along) * 180 / Math.PI;
}
