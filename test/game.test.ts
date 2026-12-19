// Rules smoke test on a synthetic course: npm test (after python test/fake_course.py)
import { initEngine, mulberry, setRng, CourseRaw, DEFAULT_CLUBS, GOLFER0, Golfer, dist, PUTT_CAP, puttElevationInfo } from "../src/engine/engine";
import { holeCtx, freshBall, autoSetup, takeShot, reAim, Diff } from "../src/game";
declare const require: (m: string) => { readFileSync: (p: string, e: string) => string };
declare const console: { log: (s: string) => void };

initEngine(JSON.parse(require("fs").readFileSync("test/fake_course.json", "utf8")) as CourseRaw);
let fails = 0; const ok = (c: boolean, m: string) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const golfer: Golfer = { ...GOLFER0, a: { ...GOLFER0.a } };
const wind = { mph: 0, v: [0, 0] as [number, number], tempF: 70 };

function playHole(seed: number, diff: Diff, gimme: boolean) {
  setRng(mulberry(seed));
  const h = holeCtx(0, 1, 0); let ball = freshBall(h); let shots = 0; const log: string[] = [];
  while (!ball.holed && shots < 15) {
    const s = autoSetup(h, ball, DEFAULT_CLUBS, wind, diff);
    const out = takeShot({ h, ball, clubs: DEFAULT_CLUBS, s, shape: "Straight", boost: false, wind, diff, gimme, golfer });
    ball = out.ball; shots++; log.push(out.chip + " -> " + out.ball.lie);
    if (out.holed) return { out, shots, log };
  }
  return { out: null, shots, log };
}

const baseGeo = holeCtx(0, 1, 0).g;
const flat = { ...baseGeo, hole: { ...baseGeo.hole, gc: [0, 0] as [number, number], gk: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] } };
const slope = { ...flat, hole: { ...flat.hole, gk: [0, 1.25, 0, 0, 0, 0, 0, 0, 0, 0] } };
const uphill = puttElevationInfo(slope, [0, 0], [5, 0]);
const downhill = puttElevationInfo(slope, [5, 0], [0, 0]);
const level = puttElevationInfo(flat, [0, 0], [5, 0]);
ok(uphill.inches === 5 && uphill.playsFt > 15, "uphill elevation and estimated pace");
ok(downhill.inches === -5 && downhill.playsFt < 15, "downhill elevation and estimated pace");
ok(level.inches === 0 && level.playsFt === 15, "flat green pace matches cup distance");
const scores: number[] = [];
for (let sd = 1; sd <= 40; sd++) { const r = playHole(sd, "Amateur", true); if (r.out?.holeRec?.score) scores.push(r.out.holeRec.score); }
ok(scores.length === 40, `40/40 holes finished on Amateur (${scores.length})`);
const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
ok(avg > 3 && avg < 7.5, `average score on a 360-yd par 4 is sane: ${avg.toFixed(2)}`);
ok(scores.every((x) => x <= 11), "pick-up rule caps a hole at 10 strokes (+gimme)");
const same1 = playHole(7, "Pro", false), same2 = playHole(7, "Pro", false);
ok(same1.log.join("|") === same2.log.join("|"), "same seed replays the identical hole (deterministic)");
console.log("  sample: " + same1.log.join("  |  "));

// locked make radii: 4 / 3 / 2 / 1.25 ft
ok(PUTT_CAP.Beginner[0] * 3 === 4 && PUTT_CAP.Amateur[0] * 3 === 3 && PUTT_CAP.Pro[0] * 3 === 2 && Math.abs(PUTT_CAP.Tour[0] * 3 - 1.25) < 1e-9, "make radii are 4/3/2/1.25 ft");

// manual club survives re-aim
const h = holeCtx(0, 1, 0); const b = freshBall(h); const s0 = autoSetup(h, b, DEFAULT_CLUBS, wind, "Amateur");
const s1 = reAim(h, b, DEFAULT_CLUBS, wind, { ...s0, clubIdx: 6, manualClub: true }, [5, 120]);
ok(s1.clubIdx === 6 && s1.aim[1] === 120, "a hand-picked club is kept when re-aiming");
const s2 = reAim(h, b, DEFAULT_CLUBS, wind, s0, [0, 100]);
ok(!s2.manualClub && DEFAULT_CLUBS[s2.clubIdx].carry < 140, `auto club follows a short aim (${DEFAULT_CLUBS[s2.clubIdx].name})`);
ok(dist(b.pos, h.tee) < 0.01 && Math.abs(dist(h.tee, h.cup) - 360) < 1, "ball starts on the White tee, 360 yds out");

console.log(fails ? fails + " FAILED" : "ALL PASSED"); if (fails) throw new Error("game tests failed");
