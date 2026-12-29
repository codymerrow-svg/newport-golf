// Rules smoke test on a synthetic course: npm test (after python test/fake_course.py)
import { initEngine, addXp, COURSE, mulberry, setRng, CourseRaw, DEFAULT_CLUBS, GOLFER0, Golfer, dist, PUTT_CAP, puttElevationInfo } from "../src/engine/engine";
import { holeCtx, freshBall, autoSetup, takeShot, reAim, scramblePutt, Diff } from "../src/game";
import { conditionsFor } from "../src/weather";
import { dailyAward, dailyKey, dailyLoop, dailyResult, dailyResultText, dailyRoundId, dailyStreak, localDateKey, pinFor } from "../src/season";
import { emptySave, loadSave } from "../src/engine/save";
import { recordHole, scorecard, shareScorecard } from "../src/scorecard";
import { careerStrokesGained, completedRounds, fullRounds } from "../src/career";
import { getGeos, nightGeos, dayGeos, type RoundRec as SavedRound } from "../src/engine/engine";
declare const require: (m: string) => { readFileSync: (p: string, e: string) => string };
declare const console: { log: (s: string) => void };

initEngine(JSON.parse(require("fs").readFileSync("test/fake_course.json", "utf8")) as CourseRaw);
let fails = 0; const ok = (c: boolean, m: string) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const golfer: Golfer = { ...GOLFER0, a: { ...GOLFER0.a } };
const wind = { mph: 0, v: [0, 0] as [number, number], tempF: 70 };

function playHole(seed: number, diff: Diff, gimme: boolean, awardHoleXp = true) {
  setRng(mulberry(seed));
  const h = holeCtx(0, 1, 0); let ball = freshBall(h); let shots = 0; const log: string[] = [];
  while (!ball.holed && shots < 15) {
    const s = autoSetup(h, ball, DEFAULT_CLUBS, wind, diff);
    const out = takeShot({ h, ball, clubs: DEFAULT_CLUBS, s, shape: "Straight", boost: false, wind, diff, gimme, golfer, awardHoleXp });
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
ok(PUTT_CAP.Beginner[0] > PUTT_CAP.Amateur[0] && PUTT_CAP.Amateur[0] > PUTT_CAP.Pro[0] && PUTT_CAP.Pro[0] > PUTT_CAP.Tour[0] && PUTT_CAP.Beginner[0] * 36 < 11 && PUTT_CAP.Tour[0] * 36 > 2.1, "the hole counts out to 10, 8, 6 and 4 inches, never feet");

// manual club survives re-aim
const h = holeCtx(0, 1, 0); const b = freshBall(h); const s0 = autoSetup(h, b, DEFAULT_CLUBS, wind, "Amateur");
const s1 = reAim(h, b, DEFAULT_CLUBS, wind, { ...s0, clubIdx: 6, manualClub: true }, [5, 120]);
ok(s1.clubIdx === 6 && s1.aim[1] === 120, "a hand-picked club is kept when re-aiming");
const s2 = reAim(h, b, DEFAULT_CLUBS, wind, s0, [0, 100]);
ok(!s2.manualClub && DEFAULT_CLUBS[s2.clubIdx].carry < 140, `auto club follows a short aim (${DEFAULT_CLUBS[s2.clubIdx].name})`);
ok(dist(b.pos, h.tee) < 0.01 && Math.abs(dist(h.tee, h.cup) - 360) < 1, "ball starts on the White tee, 360 yds out");

const dailyDate = "2026-03-08"; // spring DST transition in parts of North America
const dailyEvent = dailyLoop(dailyDate);
ok(localDateKey(new Date(2026, 2, 8, 23, 59)) === dailyDate, "Daily 3 uses local civil date");
ok(JSON.stringify(dailyEvent) === JSON.stringify(dailyLoop(dailyDate)) &&
  dailyEvent.seed !== dailyLoop("2026-03-09").seed &&
  dailyEvent.startIdx >= 0 && dailyEvent.startIdx <= 15 &&
  dailyEvent.holes === 3 && dailyEvent.tee === 1 && dailyEvent.diff === "Amateur" &&
  pinFor(dailyEvent, dailyEvent.startIdx, 3) >= 0 &&
  pinFor(dailyEvent, dailyEvent.startIdx, 3) < 3, "Daily 3 settings and pins are deterministic");
const done = ["ev_twilight", dailyKey("2026-02-30"), dailyKey("2026-03-09"),
  dailyKey("2026-03-07"), dailyKey("2026-03-06"), dailyKey("2026-03-07")];
ok(dailyStreak(done, dailyDate).current === 2 && dailyStreak(done, dailyDate).best === 2 &&
  dailyStreak(done, "2026-03-10").current === 1 &&
  dailyStreak(done, "2026-03-11").current === 0, "Daily streak ignores duplicates/invalid dates; yesterday protects current streak");
ok(dailyStreak([...done, dailyKey(dailyDate)], dailyDate).current === 3,
  "Daily streak crosses DST and increments on completion");
ok(dailyAward(dailyEvent, 0) === 150 && dailyAward(dailyEvent, -1) === 150 &&
  dailyAward(dailyEvent, 1) === 100, "Daily 3 awards cosmetic XP and par-or-better bonus");
const dailyPars = Array.from({ length: 18 }, (_, i) => 3 + i % 3);
const roundHoles = dailyPars.slice(dailyEvent.startIdx, dailyEvent.startIdx + 3)
  .map(score => ({ score, fir: null, gir: null, putts: 2 }));
const dailyRecord = { id: dailyRoundId(dailyDate), date: dailyDate, player: "Player", tee: 1, holes: roundHoles };
const recap = dailyResult(dailyDate, [dailyRecord], dailyPars);
ok(recap?.toPar === 0 && recap?.total === 12 && dailyResultText(dailyEvent, recap, 3).endsWith(" · E (12) · Streak 3d"),
  "Daily result recovers the score against the three actual course pars");
ok(dailyResult(dailyDate, [{ ...dailyRecord, holes: roundHoles.slice(0, 2) }], dailyPars) === null,
  "Daily result ignores incomplete rounds");

const dailyHole = playHole(7, "Amateur", true, false).out;
ok(!!dailyHole?.holeRec && dailyHole.golfer.xp === golfer.xp && dailyHole.xp === 0,
  "Daily holes record scores without paying XP before round completion");
const awardedOnce = addXp(golfer, dailyAward(dailyEvent, 0), dailyKey(dailyDate));
ok(awardedOnce.xp === golfer.xp + 150 && addXp(awardedOnce, 150, dailyKey(dailyDate)) === awardedOnce,
  "Daily completion pays only once");
const forecast = COURSE.FC;
const fixedBefore = conditionsFor(baseGeo, dailyEvent.seed, dailyEvent.startIdx, true);
COURSE.FC = [[Math.floor(Date.now() / 60000), 50, 99, 0]];
ok(conditionsFor(baseGeo, dailyEvent.seed, dailyEvent.startIdx).mph === 99 &&
  JSON.stringify(conditionsFor(baseGeo, dailyEvent.seed, dailyEvent.startIdx, true)) === JSON.stringify(fixedBefore),
  "Daily conditions stay fixed even while a saved live-hour forecast applies");
COURSE.FC = forecast;

const fakeDay = JSON.parse(require("fs").readFileSync("test/fake_course.json", "utf8")) as CourseRaw;
fakeDay.H = Array.from({ length: 18 }, (_, i) => ({ ...fakeDay.H[0], n: i + 1, par: i % 2 ? 3 : 4 }));
initEngine(fakeDay);
const layout = dayGeos().map(g => g.hole);
const cardRecord = (par: number) => ({ score: par, fir: true, gir: true, putts: 2,
  sg: { ott: 0.1, app: -0.2, arg: 0.3, putt: 0, total: 0.2 } });
const modelShots = layout.map(h => cardRecord(h.par));
modelShots[9].score--;
const finishedCard = scorecard(modelShots, layout);
ok(finishedCard.complete && finishedCard.out.played === 9 && finishedCard.in?.played === 9 &&
  finishedCard.toPar === -1 && finishedCard.highlight?.includes("10") === true && finishedCard.fir.known === 9,
  "scorecard summarizes OUT/IN with actual pars and excludes par-3 FIR");
ok(shareScorecard(finishedCard, 0).includes("Blue") && shareScorecard(finishedCard, 0).includes("🟢"),
  "scorecard share includes tee and birdie mark");
const partial = scorecard([{ score: 4, fir: null, gir: null, putts: null }, { score: NaN, fir: false, gir: false, putts: 0 }], layout);
ok(partial.played === 1 && !partial.complete && partial.putts === null && partial.sg === null && partial.gir.known === 0,
  "legacy missing stats and malformed scores are never zero-filled");
const rr = (id: string, holes: SavedRound["holes"]): SavedRound => ({ id, date: "2026-03-08", player: "Player", tee: 1, holes });
const nlayout = nightGeos().map(g => g.hole);
const history = [rr("day-a", modelShots), rr("ev-twilight-a", modelShots.slice(0, 9)),
  rr("night-a", nlayout.map(h => cardRecord(h.par))), rr("daily-2026-03-08", modelShots.slice(0, 3)),
  rr("bad", modelShots.slice(0, 9)), rr("day-b", modelShots.map(h => ({ ...h, sg: undefined })))];
const complete = completedRounds(history);
ok(complete.length === 5 && complete[2]?.model.toPar === 0 && complete[2]?.label === "Glow Golf" && getGeos() === dayGeos() &&
  complete[3]?.model.holes[0]?.n === dailyLoop("2026-03-08").startIdx + 1,
  "completed history includes Twilight, actual Night pars without switching the active course, and Daily offsets");
const f9 = completedRounds([rr("front9-a", modelShots.slice(0, 9))]);
ok(f9.length === 1 && f9[0].label === "Front 9" && f9[0].model.holes.length === 9, "a finished Front 9 shows in history labeled Front 9");
const sgCareer = careerStrokesGained(history);
ok(fullRounds(history).length === 2 && sgCareer?.rounds === 1 && Math.abs(sgCareer.avg.total - 3.6) < 1e-9,
  "handicap remains day 18H; career SG averages only complete comparable totals");

const oldNine = rr("ev-twilight-old", [...modelShots.slice(0,9), ...modelShots.slice(9).map(h=>({...h,score:null}))]);
ok(completedRounds([oldNine])[0]?.model.played===9 && oldNine.holes.length===18,
  "read padded Twilight save without changing original");
oldNine.holes[0] = { ...oldNine.holes[0], score: null };
ok(!completedRounds([oldNine]).length,"unplayed Twilight hole stays incomplete");
let chronological: SavedRound["holes"] = modelShots.map(h=>({...h,score:null}));
for(const i of [17,0,8,2,0]) chronological=recordHole(chronological,i,modelShots[i]);
const backup = emptySave();
backup.rounds.push(rr("jump", chronological));

const recovered=loadSave({getItem:()=>JSON.stringify(backup),setItem:()=>{},removeItem:()=>{},key:()=>null,length:0});
const played=scorecard(recovered.rounds[0].holes, layout).holes;
ok(played[0].n===1 && played[0].playedOrder===5 && played[17].playedOrder===1 && played[2].playedOrder===4,
  "jumping and revisiting holes keeps completion order through save/load");


console.log(fails ? fails + " FAILED" : "ALL PASSED"); if (fails) throw new Error("game tests failed");

// Isolate the aim hint: no actual shot dispersion, pace or cup thresholds change.
for (const [yards, offset] of [[1, 0.2], [2, 0.24], [2.5, 0.35], [3, 0.5], [10, 1.2]]) {
  const random = [0.25, 0.5, 0.25, 0.5];
  const p = scramblePutt([0, 0], { aim: [yards, 0], ft: 12 }, () => random.shift()!);
  if (Math.abs(p.aim[1] - offset) > 1e-9 || Math.abs(p.ft - 9.48) > 1e-9) throw new Error("Unexpected putt aim/pace at " + yards + " yd");
}
console.log("PASS short putt aim floor tapers, original 9+ ft challenge and pace preserved");
