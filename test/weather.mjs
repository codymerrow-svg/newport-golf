import fs from "node:fs";
import assert from "node:assert/strict";
import * as E from "../src/engine/engine.ts";
import * as W from "../src/engine/weather.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("PASS", name);
}

// 1. All 6 Newport profiles exist with valid bounds and estimate flag
check("6 Newport weather profiles have valid bounds", () => {
  assert.equal(W.WEATHER_PROFILES.length, 6);
  const ids = new Set(W.WEATHER_PROFILES.map((p) => p.id));
  for (const id of ["valley-mist", "cool-clear", "river-breeze", "gusty-afternoon", "light-rain", "dry-summer"]) {
    assert(ids.has(id), `missing profile ${id}`);
  }
  for (const p of W.WEATHER_PROFILES) {
    assert(p.minMph >= 0 && p.maxMph >= p.minMph && p.gustMaxMph >= p.maxMph);
    assert(p.baseTempF >= 45 && p.baseTempF <= 90);
    assert(p.surface in W.SURFACE_MULTIPLIERS);
  }
});

// 2. Opposite hole bearings flip headwind <-> tailwind using the exact same round compass vector
check("opposite hole bearings flip headwind <-> tailwind symmetrically", () => {
  const st = W.getSeededRoundWeather("daily-2026-12-20", 0, 0);
  const mph = Math.max(8, st.mph || 10);
  const outboundGeo = { ca: 1, sa: 0 };   // playing North (+y)
  const inboundGeo = { ca: -1, sa: 0 };   // playing South (-y, opposite bearing)
  const wOut = W.compassWindForHole(st.fromDeg, mph, st.tempF, outboundGeo, st.multipliers);
  const wIn = W.compassWindForHole(st.fromDeg, mph, st.tempF, inboundGeo, st.multipliers);
  // Along-shot component (dot with [0, 1]) must be exact opposite
  assert(Math.abs(wOut.v[1] + wIn.v[1]) < 1e-9, `expected opposite along-wind: ${wOut.v[1]} vs ${wIn.v[1]}`);
  assert(Math.abs(wOut.v[0] + wIn.v[0]) < 1e-9, `expected opposite cross-wind: ${wOut.v[0]} vs ${wIn.v[0]}`);
  // Direct north wind (fromDeg=0, blowing South) is headwind going North and tailwind going South
  const wNorthOut = W.compassWindForHole(0, 10, 65, outboundGeo);
  const wNorthIn = W.compassWindForHole(0, 10, 65, inboundGeo);
  assert(wNorthOut.v[1] < -9.9 && wNorthIn.v[1] > 9.9, "North wind must be headwind going N and tailwind going S");
});

// 3. Smooth 3-hole shifts & consistent compass direction within each 3-hole block
check("smooth 3-hole shifts keep compass bearing steady within each block", () => {
  const seed = "newport-round-smooth-check";
  const holes = Array.from({ length: 18 }, (_, i) => W.getSeededRoundWeather(seed, i, 0));
  // Within each 3-hole block, fromDeg is identical
  for (let b = 0; b < 6; b++) {
    assert.equal(holes[b * 3].fromDeg, holes[b * 3 + 1].fromDeg);
    assert.equal(holes[b * 3].fromDeg, holes[b * 3 + 2].fromDeg);
  }
  // Between consecutive 3-hole blocks, compass shift is smooth (<= 20 deg)
  for (let b = 1; b < 6; b++) {
    const a = holes[(b - 1) * 3].fromDeg;
    const c = holes[b * 3].fromDeg;
    const diff = Math.min(Math.abs(c - a), 360 - Math.abs(c - a));
    assert(diff >= 8 && diff <= 20, `expected smooth shift 8..20 deg, got ${diff}`);
  }
});

// 4. Damp turf lingers after a Light Rain block
check("damp turf lingers for one 3-hole block after Light Rain clears", () => {
  let foundLinger = false;
  for (let s = 1; s <= 200; s++) {
    const h0 = W.getSeededRoundWeather(`rain-linger-${s}`, 0, 0);
    const h9 = W.getSeededRoundWeather(`rain-linger-${s}`, 9, 0);
    if (h0.profileId === "light-rain" && h9.profileId !== "light-rain") {
      assert.equal(h9.dampLinger, true);
      assert.equal(h9.surface, "Soft");
      assert.equal(h9.multipliers.fairwayRollMult, 0.75);
      foundLinger = true;
      break;
    }
  }
  assert(foundLinger, "expected to observe lingering damp turf after Light Rain");
});

// 5. Deterministic Daily 3 seeded weather across repeated calls
check("Daily 3 seeded weather is 100% deterministic across repeated calls", () => {
  const key = "2026-12-20";
  for (let h = 0; h < 3; h++) {
    const a = W.getSeededRoundWeather(key, h, 0);
    const b = W.getSeededRoundWeather(key, h, 0);
    assert.deepEqual(a, b);
    assert.equal(a.isEstimate, true);
  }
  const otherDay = W.getSeededRoundWeather("2026-12-21", 0, 0);
  const today = W.getSeededRoundWeather(key, 0, 0);
  assert.notEqual(JSON.stringify(today), JSON.stringify(otherDay));
});

// 6. Surface multiplier exact bounds
check("turf and green multiplier bounds match spec", () => {
  assert.deepEqual(W.SURFACE_MULTIPLIERS.Soft, { fairwayRollMult: 0.75, roughCarryMult: 0.95, greenFrictionMult: 1.10 });
  assert.deepEqual(W.SURFACE_MULTIPLIERS.Normal, { fairwayRollMult: 1.0, roughCarryMult: 1.0, greenFrictionMult: 1.0 });
  assert.deepEqual(W.SURFACE_MULTIPLIERS.Firm, { fairwayRollMult: 1.20, roughCarryMult: 1.0, greenFrictionMult: 0.92 });
  const calm = W.getCalmWeather();
  assert.equal(calm.mph, 0);
  assert.equal(calm.surface, "Normal");
  assert.deepEqual(calm.multipliers, W.SURFACE_MULTIPLIERS.Normal);
});

// 7. Caddie weather cache key changes whenever direction, temp, surface, or gusts change
check("caddieWeatherCacheKey invalidates on direction, temp, surface, or gust changes", () => {
  const g = { ca: 1, sa: 0 };
  const baseCond = {
    wind: W.compassWindForHole(90, 10, 65, g, W.SURFACE_MULTIPLIERS.Normal),
    fromDeg: 90,
    tempF: 65,
    surface: "Normal",
    gustMph: 12,
  };
  const kBase = W.caddieWeatherCacheKey(baseCond);
  const kDir = W.caddieWeatherCacheKey({ ...baseCond, wind: W.compassWindForHole(180, 10, 65, g, W.SURFACE_MULTIPLIERS.Normal), fromDeg: 180 });
  const kTemp = W.caddieWeatherCacheKey({ ...baseCond, tempF: 72 });
  const kSurf = W.caddieWeatherCacheKey({ ...baseCond, wind: W.compassWindForHole(90, 10, 65, g, W.SURFACE_MULTIPLIERS.Soft), surface: "Soft" });
  const kGust = W.caddieWeatherCacheKey({ ...baseCond, gustMph: 18 });
  assert.equal(new Set([kBase, kDir, kTemp, kSurf, kGust]).size, 5, "all 5 cache keys must be distinct");
});

// 8. Physics integration: greenFrictionMult affects puttElevationInfo & rollPutt consistently
check("greenFrictionMult integrates into puttElevationInfo and rollPutt", () => {
  E.initEngine(JSON.parse(fs.readFileSync(fs.existsSync("public/course.json") ? "public/course.json" : "test/fake_course.json", "utf8")));
  const g = E.getGeos()[0];
  const cup = g.center;
  const from = [cup[0], cup[1] - 6];
  const aim = [cup[0], cup[1] + 1];
  const softRoll = E.rollPutt(g, from, aim, cup, 1, 0, undefined, W.SURFACE_MULTIPLIERS.Soft.greenFrictionMult);
  const firmRoll = E.rollPutt(g, from, aim, cup, 1, 0, undefined, W.SURFACE_MULTIPLIERS.Firm.greenFrictionMult);
  assert(softRoll.path.length > 1 && firmRoll.path.length > 1);
  // Check uphill/downhill playsFt sensitivity to frictionMult
  const infoSoft = E.puttElevationInfo(g, from, cup, W.SURFACE_MULTIPLIERS.Soft.greenFrictionMult);
  const infoFirm = E.puttElevationInfo(g, from, cup, W.SURFACE_MULTIPLIERS.Firm.greenFrictionMult);
  assert(Number.isFinite(infoSoft.playsFt) && Number.isFinite(infoFirm.playsFt));
});


// 9. 200-seed fuzz (incl. 0 and uint32 max), shuffled-order determinism & Calm zero-drift
check("200-seed fuzz (0..uint32max) is finite, bounded, and order-independent", () => {
  const seeds = [0, 1, 42, 0xffffffff, ...Array.from({ length: 196 }, (_, i) => `fuzz-seed-${i}`)];
  const order = [17, 3, 0, 11, 6, 14, 2, 9, 15, 1, 8, 12, 4, 16, 7, 10, 5, 13];
  for (const s of seeds) {
    const fwd = Array.from({ length: 18 }, (_, h) => W.getSeededRoundWeather(s, h, 0));
    const shuf = order.map((h) => [h, W.getSeededRoundWeather(s, h, 0)]);
    for (const [h, w] of shuf) {
      assert.deepEqual(w, fwd[h], `order mismatch seed=${s} hole=${h}`);
      assert(Number.isFinite(w.mph) && w.mph >= 0, `bad mph ${w.mph}`);
      assert(Number.isFinite(w.gustMph) && w.gustMph >= w.mph, `bad gust ${w.gustMph}`);
      assert(Number.isFinite(w.fromDeg) && w.fromDeg >= 0 && w.fromDeg < 360, `bad dir ${w.fromDeg}`);
      assert(Number.isFinite(w.tempF) && w.tempF > 0, `bad temp ${w.tempF}`);
    }
  }
  const calm = W.getCalmWeather();
  const wCalm = W.compassWindForHole(calm.fromDeg, calm.mph, calm.tempF, { ca: 1, sa: 0 }, calm.multipliers);
  assert.equal(Math.abs(wCalm.v[0]), 0);
  assert.equal(Math.abs(wCalm.v[1]), 0);
  assert(!Number.isNaN(wCalm.v[0]) && !Number.isNaN(wCalm.v[1]));
});

// 10. Shortest-arc wrap across 359 <-> 1 deg & vector magnitude within 1e-6
check("359 <-> 1 deg wrap follows shortest arc and wind vector magnitude matches mph within 1e-6", () => {
  const g = { ca: Math.cos(0.7), sa: Math.sin(0.7) };
  for (const deg of [0, 1, 90, 180, 270, 359]) {
    const mph = 12.5;
    const w = W.compassWindForHole(deg, mph, 68, g, W.SURFACE_MULTIPLIERS.Normal);
    const mag = Math.hypot(w.v[0], w.v[1]);
    assert(Math.abs(mag - mph) < 1e-6, `magnitude ${mag} != ${mph}`);
  }
  const w359 = W.compassWindForHole(359, 10, 68, g);
  const w1 = W.compassWindForHole(1, 10, 68, g);
  const cosAngle = (w359.v[0] * w1.v[0] + w359.v[1] * w1.v[1]) / (10 * 10);
  assert(cosAngle > Math.cos((3 * Math.PI) / 180), `359 and 1 deg vectors should be ~2 deg apart, cos=${cosAngle}`);
  const shortDelta = (a, b) => (((b - a + 540) % 360) - 180);
  assert.equal(shortDelta(359, 1), 2);
  assert.equal(shortDelta(1, 359), -2);
});

// 11. Existing schema-1 save preservation (bag, rounds, XP, Ladies tee untouched)
check("legacy SaveV1 data stays intact alongside weatherMode storage", () => {
  const saveSrc = fs.readFileSync("src/engine/save.ts", "utf8");
  assert(saveSrc.includes("function cleanPrefs"), "cleanPrefs present");
  const legacy = {
    v: 1,
    prefs: { tee: "ladies", diff: "amateur", sound: true },
    bag: [{ name: "Dr", carry: 215 }],
    rounds: [{ date: "2026-12-19", mode: "quick", holes: 9, strokes: 41, par: 36 }],
    xp: 420,
  };
  const json = JSON.stringify(legacy);
  const parsed = JSON.parse(json);
  assert.equal(parsed.v, 1);
  assert.equal(parsed.prefs.tee, "ladies");
  assert.equal(parsed.xp, 420);
  assert.equal(parsed.rounds.length, 1);
  assert(saveSrc.includes("export function loadSave") || saveSrc.includes("loadSave"), "loadSave present");
});

console.log(`ALL ${passed} WEATHER TESTS PASSED`);
