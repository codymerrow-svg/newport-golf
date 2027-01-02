import { lazy, Suspense} from "react";
const SmashRange=lazy(()=>import("./SmashRange"));
const IslandGreen=lazy(()=>import("./IslandGreen"));
import {arcade, arcadeId, progress, challengeBag} from "./arcade";
import {bonus, routes, schools, schoolBag, standings} from "./bonus28";
import {PROS, proBag, tourPro} from "./tour";
import { tourBoard, tourEvent, tourLine, type TourBoard } from "./tourfield";
import { TourStrip, TourTable } from "./TourBoard";
import Film, { type FilmSpec } from "./road/Film";
import { bagOf as roadBag } from "./road/money";
import { keepScenes, scenesOn } from "./road/lived";
import { cutAt, filmsOn, lastPage as filmFinish, isMajor, keepFilms, liveBoard, opening as filmOpening, roarAt, walkLine } from "./road/sunday";
import { backLine, HoleBoard, Tower, wordFor, type Between } from "./road/Boards";
import { worldName, worldSky } from "./patch-draw";
import { ShotFace, ShotPick } from "./ShotPick";
import { Gear, Award, Crest, EV_ART, ModeMark } from "./Emblems";
import { sheetExit } from "./sheetExit";
import { CourseArt } from "./CourseArt";
import { MODES, modeById } from "./modes";
import { EndPick, PlayerLookup, Ramp, Sec, SwingPick, TeePick, TempoPick } from "./Pickers";
import { FIELD_SIZE, medalKey, METALS, nth, placeOf, standing, type Place, type Standing } from "./field";
import {SchoolMark} from "./SchoolMark";
import { Boards, MainBoard, VersusCard, WaitingNote } from "./Compete";
import { BadgeWall, EventCard, TourList, TrophyCase, useCareer } from "./CareerTours";
import { biteOf, loadAway, awayCourse, AWAY, awayId, awayRound, hasBoard, layoutName, nameAway, postAway, saveAway, teeOffAway, type AwayCourse, type AwayGame, type AwayLayout, awayCap, awayTown, awayTip, markSent, resendAway, wasSent } from "./away";
import { CourseMap, MapIcon } from "./CourseMap";
import { AwayBoard, AwayPage } from "./AwayPage";
import { GUESTS, celebRounds, saveCeleb, venueName, currentSeason, guestScore, invite, inviteId, inviteSeed, inviteState, seasonState, shortNames, teamScore, type Invite, type InviteKind } from "./invitational";
import { InviteCard, InvitePicker, InviteStrip, SeasonCard } from "./InvitePicker";
import { mateBag, mateShot, worth } from "./scramble";
import { versus, versusState, type VersusKind, proFoe, RIVAL, RIVAL_CHAPTERS, rivalKey, rivalNext } from "./versus";
import { weekKey, weeklyEvent, clubEvent, weeklyBag, weeklyKind } from "./weekly";
import { BADGES, badgeKey, earned, playStreak } from "./badges";
import { CADDIES, caddieLine, moment, type CaddieId } from "./caddie";
import { claim, sync, LD_HOLES } from "./feats";
import { countRound, modeOf } from "./tally";
import { PlayerCard } from "./PlayerCard";
import StylePage from "./StylePage";
import { bigOn, keepBig, styleOf, STYLES, type Kit } from "./styles";
import SlopeView, { keepSlopeView, slopeViewOn } from "./SlopeView";
import { TileLink, LevelTable, LookPick, NeedlePick, SkyPick, Tile } from "./OptionPics";
import { useCallOff, useHit } from "./swingGuard";
import { menuMusic, musicPref, setMusicPref } from "./music";
import { keepSound, playTest, soundRunning, playLine, unlockSound, playStrike, playLand, playCup, playReaction, vibrate } from "./audio";
import { Crowd, CrowdLine } from "./CrowdPulse";
import { inviteStakes, majorStakes, moment as crowdMoment, reaction, tourStakes, type Moment, type Reaction } from "./crowd";
import type { Lie } from "./engine/engine";
import { checkpointEvent, moveCheckpoint, readCheckpoint, writeCheckpoint, type SavedShot, goStraight, parkedRound, parkRound, unparkRound } from "./resume";
import {Heritage,SkipAsk} from './Heritage'
import { useLayoutEffect, Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import {
  Club, addXp, setCourseMode, ROUTE_2027, teeLabel, AUTO_CARRY, AUTO_LEVELS, autoTee, NIGHT_ROUTE, FROZEN_NAMES, frozenGeos, dayGeos, Pt, HoleRec, Golfer, Advice, TEES, SHAPES, getGeos, emptyHoles, playsLikeBreakdown, caddieAdvice, shapeFx,
  dist, norm, fmtDist, puttElevationInfo, treeAt, lieAt, add,
} from "./engine/engine";
import { SaveV1, loadSave, writeSave, profileByName, bagToClubs, exportSave, importSave, addRound } from "./engine/save";
import { newsSeen, Walkthrough, walkSeen, wantsNews, wantsWalk } from "./Walkthrough";
import { HeadsRow, HeadsSheet } from "./heads";
import { SurveyPage } from "./SurveyPage";
import { AFTER, markSurvey, surveyDone } from "./survey";
import { previewsLeft, spendPreview } from "./previews";
import { facePref, habitTip, knowsMeter, lesson, meterHole, missMix, noteTap, roundsDone, setFacePref, setTvPref, tvPref, tempoPref, setTempoPref, meterEnd, setMeterEnd, setMeterLook, lookPref, setLookPref, meterLook, useMeterLook, wantsCoach } from "./knows";
import MapCanvas, { Flight, nextZoom, PuttReadMode } from "./MapCanvas";
import SwingMeter, { MeterResult, type Read } from "./SwingMeter";
import { setBite, MAX_POWER, meterOutcome, METER_TOL, LIE_LABEL, styledAim, teeReason, type AimStyle } from "./engine/engine";
import { ScorecardView, SGStrip } from "./ScorecardView";
import { scorecard, recordHole, teesText } from "./scorecard";
import { clearPendingScore, flushPendingScores, pendingScores, postScore, queuePendingScore, WAITING_EVENT } from "./leaderboard";
import { Celebrate, cheerFor, type Cheer } from "./Cheer";
import { SHOW_MS } from "./Show";
import { ShareButton, scoreText } from "./Share";
import { whyCard, whyShot } from "./why";
import TimingPage from "./TimingPage";
import { tapLag } from "./timing";
import ShotWhy, { canExplain, type LastShot } from "./ShotWhy";
import { callHole, callShot, warmBooth } from "./announcer";
import { HudSay, lineRoom, widthOf } from "./HudSay";
import { adjust, groupOf, GROUPS, habit, habitText, noteMiss, readBook } from "./misses";
import { holeStats, worstHoles } from "./holestats";
import { hcpText, nameKey, CareerLogin, CAREER_KEY, createCareer, loadCareer, pushCareer, playerCard, completedRounds, careerStrokesGained, BALLS, titleFor, validName, validPin } from "./career";
import { emptySave, storage } from "./engine/save";
import { EVENTS, Event, unlocked, wonKey, roundPrefix, pinFor, DailyEvent, dailyLoop, localDateKey, dailyKey, dailyRoundId, dailyResult, dailyStreak, dailyAward, dailyResultText , fmtDate } from "./season";
import { bagFromDriver, tidyBag, DRIVER_MIN, DRIVER_MAX } from "./bag";
import { BagEntry } from "./engine/save";
import { matchMoment } from "./road/nationals";
import { shotNeed, overall, asTour, finish as finishRoad, roadCoins, totals as roadTotals, golfer as roadGolfer, canPlay as canRoad, roadBoard, roadDiff, named as roadNamed, roadId, roadRound, type Board as RoadBoard, type Road, type RoadEvent } from "./road/rules";
import { colorsOf as roadColors, shade } from "./road/colors";
import { finishMajorRound, keepMajor, loadMajor, majorBoard, majorId, majorPin, majorRound, newTag, setupOf, MAJOR } from "./major";
import { boardLine, MajorPage, MajorResult, MajorStrip, MajorTable } from "./MajorPage";
import { WindDial } from "./WindDial";
import { lineOf, muted } from "./say";
import { myBand } from "./bands";
import { CardWin, countHole, countShot, freshCards, CardsWon, countOld, countRoad, sawAll, mySign, sawCard, sentSign, setMySign, SignRow, SignSheet, MatchIntro, met, meet, signsOn } from "./sign";
import "./cards.css";
import { CupSetup } from "./CupPage";
import { GroupPage, groupTitle, inviteLine, LeagueSetup, type Peek } from "./LeaguePage";
import { inGroup, leagueOf } from "./league";
import { days as beltDays, daysText, holding, myBelts, watchBelts } from "./belt";
import { cupRow, isCup, loadCup, MAX_CUP, myCups, over, openCup, patchCup, postCup, type CupBoard, type CupRow, type Entry } from "./cup";
import { HZ30 } from "./CoursePick";
import { Welcome } from "./Welcome";
import { Expired, InviteGate, keptInvite, onPhone, skipGate, skipped, usedInvite, useUpInvite } from "./InviteGate";
import { CupNudge } from "./CupCards";
import { OfflineNote, OfflinePage } from "./OfflinePage";
import { hasCourse, pack, refresh } from "./offline";
import { ReportPage } from "./ReportPage";
import { SuggestPage } from "./SuggestPage";
import { MatchCenter } from "./MatchCenter";
import { TracerRow, TracerSheet, pickedTracer, setTracer, tracerHex } from "./tracer";
import { needle, setNeedle } from "./needle";
import { CoinRow, CoinSheet, keepCoins } from "./coin";
import { started, withSay, differs, afterShot, DUEL_COLORS, duelPin, imIn, lapsed, mergeOwn, othersOf, newDuel, newPlayer, shareLine, tally, type Duel, type DuelShot } from "./duel";
import { WeekCover, WeekPage, WeekStrip } from "./WeekPage";
import { openWeek, postRow, loadWeek, rowOf, thisWeek, withRow, type WeekRow } from "./weeklyOpen";
import { giveUp, quitAsk, idFor, AddFriends, DuelCard, DuelCover, DuelIn, DuelLobby, duelPlace, DuelResult, DuelSay, DuelStrip, SayPad, DuelWait, H2HSetup, matchStates, PassSetup, seated, type MatchState } from "./DuelPage";
import { fateOf, inviteNow, type Dead, serverNow, settleLate, cleanCode, flushOut, guestName, matches, records, mergeStore, packStore, noteMatch, okCode, patchMatch, pollGap, pull, push, rematch, stash, unstash, type Seen } from "./duelnet";
import { GreenDial } from "./GreenDial";
import { rollLine, rollTime } from "./roll";
import { conditionsFor, springConditions, frozenConditions, windArrowDeg, caddieWeatherCacheKey, WeatherMode } from "./weather";
import { dropBall, DROP_LIES,
  Diff, DIFFS, Setup, holeCtx, autoSetup, ownPace, reAim, takeShot, finishShot, freshBall, lieForShot, fmtToPar, puttTarget,
} from "./game";

const PLAYER = "Player 1";
/** One line's worth of the reason a shot went where it did: the first sentence, plus the next ones while they fit. */
const brief = (t: string): string => (t.match(/[^.!?]+[.!?]+/g) ?? [t]).map((x) => x.trim()).reduce((a, x) => (!a || (a + x).length < 46 ? (a ? a + " " : "") + x : a), "");
/** The swatch for a ball in the picker. */
const ballLook = (color: string): CSSProperties => { const [a, p, b] = color.split("/"); return { background: p === "split" ? `linear-gradient(${a} 50%, ${b} 50%)` : p === "stripe" ? `linear-gradient(${a} 36%, ${b} 36% 64%, ${a} 64%)` : p === "dots" ? `radial-gradient(circle at 50% 50%, ${b} 14%, transparent 15%), radial-gradient(circle at 18% 24%, ${b} 13%, transparent 14%), radial-gradient(circle at 82% 24%, ${b} 13%, transparent 14%), radial-gradient(circle at 18% 78%, ${b} 13%, transparent 14%), radial-gradient(circle at 82% 78%, ${b} 13%, transparent 14%), ${a}` : p === "ring" ? `radial-gradient(circle, ${a} 30%, ${b} 31% 52%, ${a} 53%)` : a }; };
const CREDITS = "Map data © OpenStreetMap contributors (ODbL) · Elevation: USGS 3DEP lidar · Weather: National Weather Service";
/** The update number, for reports and the survey. */
const UP = 130;
/** Opened from the Home Screen icon. */
const isApp = () => typeof window !== "undefined" && (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
type Sheet = null | "offline" | "report" | "heads" | "survey" | "club" | "shot" | "menu" | "caddie" | "bag" | "career" | "scorecard" | "info" | "install" | "boards" | "invite" | "leaders" | "awards" | "ranks" | "away" | "map" | "major" | "friends" | "pass" | "h2h" | "duel" | "join" | "talk" | "band" | "week" | "coin" | "tracer" | "cup" | "cupnew" | "leaguenew" | "beltnew" | "suggest" | "style" | "why" | "timing";
const Info = lazy(() => import("./Info"));
const FriendsPage = lazy(() => import("./FriendsPage"));
const BeltSetup = lazy(() => import("./BeltPage").then((m) => ({ default: m.BeltSetup }))), BeltIntro = lazy(() => import("./BeltPage").then((m) => ({ default: m.BeltIntro })));
const RoadPage = lazy(() => import("./road/Career"));
const Tycoon = lazy(() => import("./tycoon/Tycoon"));
// Which tee and difficulty combinations a round has been played on. More than one means it can't rank fairly.
const SETUP_KEY = "newport-round-setups";
function roundSetups(id: string): string[] { try { const x = JSON.parse(localStorage.getItem(SETUP_KEY) || "null"); return x?.id === id && Array.isArray(x.s) ? x.s : []; } catch { return []; } }
function noteSetup(id: string, tee: number, diff: number): void { const s = roundSetups(id), k = `${tee}-${diff}`; if (s.includes(k)) return; try { localStorage.setItem(SETUP_KEY, JSON.stringify({ id, s: [...s, k] })); } catch { /* optional */ } }
function SheetHeader({ title, onClose }: { title: string; onClose?: () => void }) {
  const at = useRef<HTMLDivElement>(null); useLayoutEffect(() => sheetExit(at.current), []);
  return <div className="sheet-header" ref={at}>
    <h3>{title}</h3>
    <span className="sheet-grabber" aria-hidden="true" />
    {onClose ? <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">×</button> : <span />}
  </div>;
}

type InfoTab = "modes" | "holes" | "greens" | "2028" | "2030";
/** What the round earned, shown after the scorecard. */
interface Recap { title: string; line: string; xp: number; ev: Event | null; place: number; toPar: number; stand: Standing | null; opened: string; tour?: TourBoard | null; }

export default function App() {
  const save0 = useRef<SaveV1>(loadSave()).current;
  const [resume] = useState(() => {
    let owner = "";
    try { owner = JSON.parse(storage().getItem(CAREER_KEY) || "null")?.id || ""; } catch {}
    const x = readCheckpoint(storage(), owner, save0.rounds);
    const restored = bonus(x?.id);
    setCourseMode(x?.duel?.map ? 3 : restored.route >= 0 ? restored.route : x?.id?.startsWith("tour-") ? "tiger" : x?.mode === "frozen" ? "frozen" : x?.mode === "glow");
    if (!x) return null;
    const aw = awayRound(x.id);
    if (aw && (x.holes.length !== aw.order.length || !teeOffAway(aw))) { setCourseMode(false); return null; }
    const ev = checkpointEvent(x);
    const i = /^(trial27|hz27)-/.test(x.id) ? (x.holeIdx + 9) % 18 : (arcade[arcadeId(x.id)]?.holes[x.holeIdx] ?? x.holeIdx+1) - 1 + (ev && "dateKey" in ev ? ev.startIdx : ev?.start ?? (x.backNine ? 9 : 0));
    const pins = getGeos()[i]?.hole.pins.length ?? 0; // an update can change a hole's pins mid-round: keep the round, use a pin that exists
    if (pins) return x.pin < pins ? x : { ...x, pin: x.pin % pins };
    setCourseMode(false);
    return null;
  });
  const [save, setSave] = useState<SaveV1>(save0);
  const prof = profileByName(save, PLAYER);
  const roundId = useRef(resume?.id ?? Math.random().toString(36).slice(2));
  const special = bonus(roundId.current);
  const gameId = arcadeId(roundId.current);
  const challenge = arcade[gameId];
  const tiger = special.route >= 0;
  const team = special.school;
  const pro = tourPro(roundId.current);
  const away = awayRound(roundId.current); // another course: nothing here may reach Newport's records
  const maj = majorRound(roundId.current), majLoan = !!maj && setupOf(maj.tag).tee === 0; // the spring major
  const [road, setRoad] = useState<Road | undefined>(save0.road), [roadOpen, setRoadOpen] = useState(false), [roadLast, setRoadLast] = useState<RoadBoard | null>(null), [roadBusy, setRoadBusy] = useState(""), [roadWon, setRoadWon] = useState<string[]>([]);
  const roadEv = roadNamed(road, roadRound(roundId.current)); // Road to the Tour: its own golfer, clubs, tees and swing
  setBite(away && !roadEv && !maj ? biteOf(away.course.id) : 0); // Road and the majors have their own balance
  useEffect(() => { if (!road) return; countRoad(roadTotals(road), road.past?.no1 ?? 0); const add = keepCoins(roadCoins(road)); if (add.length) setRoadWon((x) => [...x, ...add]); }, [road]);
  const roadMe = useMemo(() => roadEv && road ? roadGolfer(road) : null, [roadEv?.id, road]);
  const [between, setBetween] = useState<Between | null>(null), betweenGo = useRef<(() => void) | null>(null), [towerLeft, setTowerLeft] = useState(false), [towerSlim, setTowerSlim] = useState(false), pickedUp = useRef(false); // Road to the Tour: the board between holes, and which side the small one sits on
  const roadHue = roadEv && road ? roadColors(road) : null;
  const vs = versus(roundId.current);
  // Rounds with friends. `dp` is whoever's shot it is; on a head-to-head round that may be the other phone.
  const [duelSt, setDuel] = useState<Duel | null>(resume?.duel ?? null), duel = duelSt?.id === roundId.current ? duelSt : null, dp = duel?.players[duel.turn] ?? null;
  const theirs = !!duel && !duel.done && duel.seat !== undefined && duel.turn !== duel.seat;
  const [cover, setCover] = useState<{ prev: number | null; lobby?: boolean } | null>(resume?.duel && resume.duel.seat === undefined ? { prev: null } : null);
  const [states, setStates] = useState<MatchState[]>([]), waiting = states.filter((x) => x.wants && matches().some((m) => m.code === x.code)), [opening, setOpening] = useState(false), [asked, setAsked] = useState(false);
  const [cupCode, setCupCode] = useState(() => { const m = /[#&]cup=([A-Za-z0-9]{6})/.exec(location.hash), c = (m?.[1] ?? (isApp() && !location.hash ? keptInvite("cup") : "")).toUpperCase(); return isCup(c) && !(isApp() && usedInvite(c)) ? c : ""; });
  const [dead, setDead] = useState<Dead | null>(null), [palTo, setPalTo] = useState(""); // an invite link that ran out, and who a new match is for
  const [duelMsg, setDuelMsg] = useState(""), [joinTab, setJoinTab] = useState(false), [playCode, setPlayCode] = useState(() => { const m = /[#&]play=([^&]+)/.exec(location.hash), c = m ? cleanCode(m[1]) : isApp() && !location.hash ? keptInvite("play") : ""; return okCode(c) && !(isApp() && usedInvite(c)) ? c : ""; });
  const inv = invite(roundId.current);
  const scr = inv?.kind === "scramble";
  const [inviteMsg, setInviteMsg] = useState("");
  const [seasonKey, setSeasonKey] = useState<string | null>(() => { try { return localStorage.getItem("newport-invite-season"); } catch { return null; } });
  const keepSeason = (k: string) => { setSeasonKey(k); try { localStorage.setItem("newport-invite-season", k); } catch { /* the saved rounds still hold it */ } };
  const weekGame = weeklyKind(roundId.current);
  const clubsFor = (bag: BagEntry[]): Club[] => roadMe ? roadMe.clubs : dp?.carry ? bagToClubs(bagFromDriver(dp.carry)) : pro >= 0 ? proBag(pro) : majLoan ? proBag(1) : weeklyBag(challengeBag(schoolBag(bagToClubs(bag),team),gameId), roundId.current);
  const clubs: Club[] = useMemo(() => clubsFor(prof.bag), [prof.bag,team,gameId,pro,majLoan,roadMe,weekGame?.kind,weekGame?.week,dp?.carry]);
  const [caddie, setCaddie] = useState<CaddieId>(() => { try { const v = localStorage.getItem("newport-caddie"); return CADDIES.find((c) => c.id === v)?.id ?? "walt"; } catch { return "walt"; } });
  const pickCaddie = (id: CaddieId) => { setCaddie(id); try { localStorage.setItem("newport-caddie", id); } catch { /* optional */ } };
  const [calls, setCalls] = useState<boolean>(() => { try { return localStorage.getItem("newport-announcer") !== "off"; } catch { return true; } });
  useEffect(() => { if (calls) warmBooth(); }, [calls]);
  const [film, setFilm] = useState<(FilmSpec & { then: () => void }) | null>(null), [films, setFilms] = useState(filmsOn), [tellScenes, setTellScenes] = useState(scenesOn), cutSeen = useRef<{ k: number; who: string } | null>(null), walked = useRef(""), hushed = useRef(false);
  const [crowdOn, setCrowdOn] = useState<boolean>(() => { try { return localStorage.getItem("newport-crowd") !== "off"; } catch { return true; } });
  const pickCrowd = (on: boolean) => { setCrowdOn(on); try { localStorage.setItem("newport-crowd", on ? "on" : "off"); } catch { /* optional */ } };
  const roared = useRef(0);
  const [foul, setFoul] = useState<{ n: number; why: string; next: string; key: number } | null>(null); // the big PENALTY flash
  useEffect(() => { if (!foul) return; const t = setTimeout(() => setFoul(null), 2400); return () => clearTimeout(t); }, [foul]);
  const nextShot = (n: number) => `You're now hitting shot ${n}`;
  const [burst, setBurst] = useState<{ kind: Reaction; big: number; key: number } | null>(null);
  const [quip, setQuip] = useState<boolean>(() => { try { return localStorage.getItem("newport-caddie-talk") !== "off"; } catch { return true; } }); // with the commentary off, the caddie can talk instead
  const pickQuip = (on: boolean) => { setQuip(on); try { localStorage.setItem("newport-caddie-talk", on ? "on" : "off"); } catch { /* optional */ } };
  const [slopeView, setSlopeView] = useState(slopeViewOn);
  const pickCalls = (on: boolean) => { setCalls(on); try { localStorage.setItem("newport-announcer", on ? "on" : "off"); } catch { /* optional */ } };
  const [book, setBook] = useState(readBook), swung = useRef<{ planned: number; hit: number } | null>(null); // the caddie's notes on this player's misses
  const [useHabit, setUseHabit] = useState<boolean>(() => { try { return localStorage.getItem("newport-caddie-habit") !== "off"; } catch { return true; } });
  const pickHabit = (on: boolean) => { setUseHabit(on); try { localStorage.setItem("newport-caddie-habit", on ? "on" : "off"); } catch { /* optional */ } };
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [boardTab, setBoardTab] = useState<"week" | "skill" | "aces" | "records">("week");
  const [golfer, setGolfer] = useState<Golfer>(prof.golfer);

  const [teePref, setTeeIdx] = useState<number>((roadRound(resume?.id) || resume?.duel ? undefined : resume?.tee) ?? save.prefs.teeIdx ?? 1), teeIdx = roadEv ? roadEv.tee : dp ? dp.tee : teePref; // a career event brings its own setup and leaves yours alone
  const [ladiesPref, setLadies] = useState<boolean>((roadRound(resume?.id) || resume?.duel ? undefined : resume?.ladies) ?? save.prefs.ladies ?? false), ladies = !roadEv && !duel && ladiesPref;
  const [acWho, setAcWho] = useState<string | null>(null); const [acOpen, setAcOpen] = useState(false); const [acNote, setAcNote] = useState("");
  const [diffPref, setDiff] = useState<Diff>((roadRound(resume?.id) || resume?.duel ? undefined : resume?.diff) ?? ((DIFFS as string[]).includes(save.prefs.diff || "") ? (save.prefs.diff as Diff) : "Amateur"));
  const diff: Diff = roadEv ? roadDiff(roadEv) : dp ? DIFFS[dp.diff] : diffPref;
  const [swingPref, setSwingMode] = useState<"Tap" | "Meter">(save.prefs.swingMode === "Meter" ? "Meter" : "Tap"), swingMode = roadEv ? "Meter" : swingPref;
  const [taps, setTaps] = useState(0);
  const [meterActive, setMeterActive] = useState(false);
  const tapAt = useRef(0); // when the finger landed on HIT: a click only fires once it lifts, far too late for a swing
  const [redo, setRedo] = useState(0), callOff = () => { if (firing.current) return; setMeterActive(false); setRedo((n) => n + 1); }; // the swing goes back to the start, and no shot is played
  useCallOff(meterActive, callOff);
  const [aimStyle, setAimStyle] = useState<AimStyle>("normal");
  const [meterMiss, setMeterMiss] = useState<boolean | null>(null), [meterRead, setMeterRead] = useState<Read | null>(null), [lastShot, setLastShot] = useState<(LastShot & { h: number }) | null>(null);
  const [sfx, setSfx] = useState(save.prefs.sfx ?? true);
  const [haptics, setHaptics] = useState(save.prefs.haptics ?? true);
  // ---- career (cloud profile by name + PIN) ----
  const [login, setLogin] = useState<CareerLogin | null>(() => { try { const x = JSON.parse(storage().getItem(CAREER_KEY) || "null"); return x && typeof x.id === "string" && x.id.length === 64 ? x : null; } catch { return null; } });
  const pushT = useRef(0);
  const persist = (sv: SaveV1) => {
    writeSave(sv);
    if (!login) return;
    window.clearTimeout(pushT.current);
    pushT.current = window.setTimeout(() => { pushCareer(login, exportSave({ ...sv, h2h: packStore() })).catch(() => {}); }, 1500);
  };
  const [cName, setCName] = useState(""); const [cPin, setCPin] = useState(""); const [cMsg, setCMsg] = useState(""); const [cBusy, setCBusy] = useState(false);
  const [dailyShare, setDailyShare] = useState<{ text: string; copied: boolean } | null>(null);
  const [openRound, setOpenRound] = useState<string | null>(null);
  const [puttZoom, setPuttZoom] = useState(3); // putting zoom: see PUTT_ZOOMS
  const [dropArm, setDropArm] = useState<{ hole: ReturnType<typeof holeCtx>; ball: ReturnType<typeof freshBall>; expiresAt: number } | null>(null);
  const [ballColor, setBallColor] = useState<string>(save.prefs.ball ?? "#ffffff");
  const doCareer = async (mode: "create" | "signin", as = cName, code = cPin): Promise<boolean> => {
    let ok = false; const e = validName(as) || validPin(code); if (e) { setCMsg(e); return false; }
    setCBusy(true); setCMsg(mode === "create" ? "Creating…" : "Signing in…");
    try {
      if (mode === "create") {
        const lg = await createCareer(as, code, exportSave({ ...save, h2h: packStore() }));
        storage().setItem(CAREER_KEY, JSON.stringify(lg)); moveCheckpoint(storage(), login?.id ?? "", lg.id); setLogin(lg); setMyName(lg.name); setCMsg("Profile created. Your progress now saves to the cloud."); ok = true;
      } else {
        const r = await loadCareer(cName, cPin);
        const merged = importSave(emptySave(), r.save, PLAYER).save; merged.prefs = { ...merged.prefs, name: r.login.name }; if (!merged.road && save.road) merged.road = save.road; mergeStore(merged.h2h);
        writeSave(merged); storage().setItem(CAREER_KEY, JSON.stringify(r.login));
        window.location.reload(); return true;
      }
    } catch (err) { setCMsg(err instanceof Error ? err.message : "Couldn't reach the server."); }
    setCBusy(false); setCPin(""); return ok;
  };
  // ---- friends: my card is shared only with people I accept ----
  const [friendAsks, setFriendAsks] = useState(0);
  const myCard = () => { const c = playerCard(golfer.xp, save.rounds), r = completedRounds(save.rounds).slice(-1)[0]; return { name: login?.name ?? "", level: c.level, title: titleFor(c.level), hcp: c.handicap, best: c.best, avg: c.avgToPar, rounds: c.rounds, fir: c.fir, gir: c.gir, last: r ? { label: r.label, toPar: r.toPar, date: fmtDate(r.r.date) } : null, sg: sentSign(), bd: myBand()?.[0] ?? 0 }; };
  const [plays, setPlays] = useState<{ code: string; name: string }[]>([]), [foe, setFoe] = useState<{ key: string; name: string } | null>(null), pinged = useRef(0);
  const [friendKeys, setFriendKeys] = useState<string[]>([]);
  const friendsPing = () => { try { if (!login || localStorage.getItem("newport-friends-on") !== "1") return; } catch { return; } void import("./friends").then(({ Friends }) => Friends.start(login, myCard())).then((f) => { pinged.current = Date.now(); setFriendAsks(f.asks.length); setFriendKeys(f.friends.map((x) => x.key)); const had = new Set(matches().map((m) => m.code)); setPlays(f.plays.filter((x) => !had.has(x.code))); }).catch(() => { /* offline: next time */ }); };
  /** Playing someone while signed in makes this player findable, so either of them can add the other afterwards. */
  const findable = () => { if (!login) return; try { localStorage.setItem("newport-friends-on", "1"); } catch { return; } friendsPing(); };
  const askFriend = async (name: string) => { const { Friends } = await import("./friends"), f = await Friends.start(login!, myCard()), said = await f.ask(name); setFriendAsks(f.asks.length); setFriendKeys(f.friends.map((x) => x.key)); return said; };
  /** An invite was played or turned down. */
  const answered = (code: string) => { setPlays((l) => l.filter((x) => x.code !== code)); if (login) void import("./friends").then(({ Friends }) => Friends.start(login, myCard())).then((f) => f.answered(code)).catch(() => { /* it is already hidden here once the match is on this phone */ }); };
  useEffect(friendsPing, [login?.id, save.rounds.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const signOut = () => { storage().removeItem(CAREER_KEY); moveCheckpoint(storage(), login?.id ?? "", ""); setLogin(null); setCMsg("Signed out. Progress on this phone stays here."); };
  const [myName, setMyName] = useState<string>(save.prefs.name ?? "");
  const [gimmePref, setGimme] = useState<boolean>((roadRound(resume?.id) || resume?.duel ? undefined : resume?.gimme) ?? save.prefs.gimme ?? true), gimme = !!roadEv || (dp ? dp.diff < 2 : gimmePref);
  const [holeIdx, setHoleIdx] = useState(resume?.holeIdx ?? 0);
  const [holes, setHoles] = useState<HoleRec[]>(() => resume?.holes ?? emptyHoles());
  const firstHole = calls && holes.every((x) => x.score === null); // the commentary can be switched off right on its own bar, but only during the first hole of a round
  const [seed, setSeed] = useState(() => resume?.seed ?? Math.floor(Math.random() * 1e9));
  const [weatherMode, setWeatherMode] = useState<WeatherMode>(() => { if (resume) return resume.weatherMode; try { const v = localStorage.getItem("newport-weather-mode"); return v === "live" || v === "calm" || v === "simulated" ? v : "simulated"; } catch { return "simulated"; } });
  useEffect(() => { try { localStorage.setItem("newport-weather-mode", weatherMode); } catch {} }, [weatherMode]);
  // ---- season event in progress (fixed tees, difficulty, pins, conditions) ----
  const [event, setEvent] = useState<Event | DailyEvent | null>(() => resume ? checkpointEvent(resume) : null);
  const preEvent = useRef<{ tee: number; diff: Diff; gimme: boolean } | null>(resume?.preEvent ?? null);
  const [night, setNight] = useState(!!resume && resume.mode !== "day");
  const [frozen, setFrozen] = useState(resume?.mode === "frozen");
  const [backNine, setBackNine] = useState(resume?.backNine ?? false);
  const [trial, setTrial] = useState(/^(trial27|hz27)-/.test(resume?.id ?? "")); // 2027 Trial: back nine first, then the front // Quick round: holes 10-18
  const [rangeOpen,setRangeOpen]=useState(false);
  const [tycoon,setTycoon]=useState(false);
  const [teeSheet,setTeeSheet]=useState(false); // course managers' pricing simulator, its own page behind a code
  useEffect(()=>{if(!teeSheet)return;const on=(e:MessageEvent)=>{if(e.origin===location.origin&&e.data==='teesheet-close')setTeeSheet(false)};window.addEventListener('message',on);return()=>window.removeEventListener('message',on)},[teeSheet]);
  const [islandOpen, setIslandOpen] = useState(false);
  const [homeMenu, setHomeMenu] = useState<string>("main"); // Frozen Open rides on the Night Nine flow (9 fixed holes)
  const daily = event && "dateKey" in event ? event : null;
  const roundStart = daily?.startIdx ?? event?.start ?? (backNine && !night ? 9 : 0);
  const cIdx = (i: number): number => challenge ? challenge.holes[i]-1 : trial && !night && !event ? (i + 9) % 18 : roundStart + i;
  const holesInRound = event ? event.holes : night ? getGeos().length : Math.min(holes.length, getGeos().length);
  const courseHoleIdx = cIdx(Math.min(holeIdx, holesInRound - 1));
  const toRoundPar = (records: HoleRec[]) => records.reduce((sum, hole, i) =>
    hole.score === null ? sum : sum + hole.score - (getGeos()[cIdx(i)]?.hole.par ?? 0), 0);

  const resumeHole = useRef(resume);
  const h = useMemo(() => {
    const snap = resumeHole.current;
    const g = getGeos()[courseHoleIdx];
    const pin = snap && snap.tee === teeIdx && snap.id === roundId.current && snap.holeIdx === holeIdx
      ? snap.pin : event ? pinFor(event, courseHoleIdx, g.hole.pins.length) : maj ? majorPin(maj.round, courseHoleIdx, g.hole.pins.length) : duel ? duelPin(duel, courseHoleIdx, g.hole.pins.length) : undefined;
    return holeCtx(courseHoleIdx, teeIdx, pin);
  }, [courseHoleIdx, teeIdx, event, night, frozen, roundId.current, duel?.pass]); // eslint-disable-line react-hooks/exhaustive-deps
  const getConditions = (hole: typeof h, i: number) => frozen ? frozenConditions(hole.g) : maj ? springConditions(hole.g, maj.tag + maj.round, i)
    : conditionsFor(hole.g, daily ? daily.dateKey : event ? event.id : seed, i, !!event, duel ? "simulated" : weatherMode); // friends share one wind, so it can't come from this phone's forecast
  const cond = useMemo(() => {
    const snap = resumeHole.current;
    return snap && snap.tee === teeIdx && snap.id === roundId.current && snap.holeIdx === holeIdx && snap.weatherMode === weatherMode
      ? snap.cond : getConditions(h, courseHoleIdx);
  }, [h, seed, courseHoleIdx, daily, event, weatherMode, frozen]);
  const wind = cond.wind;
  const [ball, setBall] = useState(() => resume?.ball ?? freshBall(h));
  const dropArmed = !!dropArm && dropArm.hole === h && dropArm.ball === ball && performance.now() < dropArm.expiresAt;
  useEffect(() => {
    if (!dropArm) return;
    if (dropArm.hole !== h || dropArm.ball !== ball) { setDropArm(null); return; }
    const t = window.setTimeout(() => setDropArm((cur) => cur === dropArm ? null : cur), Math.max(0, dropArm.expiresAt - performance.now()));
    return () => window.clearTimeout(t);
  }, [dropArm, h, ball]);
  const [s, setS] = useState<Setup>(() => resume && clubs[resume.setup.clubIdx] ? resume.setup : autoSetup(h, resume?.ball ?? freshBall(h), clubs, wind, diff));
  const [shape, setShape] = useState("Straight");
  const [boost, setBoost] = useState(false);
  useEffect(() => { setPuttZoom((z) => Math.min(5, z)); }, [ball.pos[0], ball.pos[1], h.holeIdx]); // a close-up lasts for one putt, so the next one starts with the ball in view
  const [flight, setFlight] = useState<Flight | null>(null);
  const pending = useRef<ReturnType<typeof takeShot> | null>(null);
  const mateNext = useRef<ReturnType<typeof takeShot> | null>(null); // scramble: the partner's ball, when the team plays it
  const [sayKind, setSayKind] = useState<"what" | "why" | "call" | null>(null), [footTop, setFootTop] = useState(0);
  const [chip, setChip] = useState<{ text: string; key: number; shotHole?: typeof h; why?: string; call?: string } | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null); const menuHole = useRef(-1);
  const signing = sheet === "band" || sheet === "coin", wasSigning = useRef(false); useEffect(() => { if (wasSigning.current && !signing) friendsPing(); wasSigning.current = signing; }, [signing]); // eslint-disable-line react-hooks/exhaustive-deps -- a new call sign or coin reaches friends right away
  const [finishedScore, setFinishedScore] = useState<{ id: string; date: string; tee: number; diff: Diff; mixed: boolean; eligible: boolean; again: string; ev: Event | null; model: ReturnType<typeof scorecard> } | null>(null);
  const [scoreName, setScoreName] = useState("");
  const [posting, setPosting] = useState<"idle" | "busy" | "done" | "error">("idle");
  const postingRound = useRef<string | null>(null);
  const [infoAt, setInfoAt] = useState<{ tab: InfoTab; n: number }>({ tab: "modes", n: 1 });
  const [fly, setFly] = useState<number | null>(null);
  const [recap, setRecap] = useState<Recap | null>(null);
  const [bravo, setBravo] = useState<Cheer | null>(null);
  const [puttReadMode, setPuttReadMode] = useState<PuttReadMode>("flow");
  const [hudOpen, setHudOpen] = useState(false);
  const [advice, setAdvice] = useState<{ key: string; a: Advice | null } | null>(null);
  const firing = useRef(false);

  const initialRestoredHole = useRef(resume ? h : null);
  const clearResume = () => { resumeHole.current = null; writeCheckpoint(storage(), null); };
  const checkpoint = (idx: number, records: HoleRec[], settled: typeof ball, setup: Setup, hole: typeof h, conditions: typeof cond, shot?: SavedShot) => {
    if (duel && (duel.done || imIn(duel))) return;
    const pin = hole.g.hole.pins.findIndex((p) => p[1] === hole.cup[0] && p[2] === hole.cup[1]);
    if (pin < 0 || settled.holed || records[idx]?.score !== null) return;
    writeCheckpoint(storage(), {
      v: 1, owner: login?.id ?? "", id: roundId.current, seed, mode: frozen ? "frozen" : night ? "glow" : "day",
      backNine, tee: teeIdx, diff, gimme, ladies, weatherMode, seasonId: daily ? null : event?.id ?? null,
      dailyDate: daily?.dateKey ?? null, preEvent: preEvent.current, holeIdx: idx, holes: records, pin, ball: settled, setup, cond: conditions, shot,
      duel: duel ? { ...duel, players: duel.players.map((p, i) => i === duel.turn && settled.strokes ? { ...p, ball: settled } : p) } : undefined,
    });
  };
  /** The caddie says why it isn't driver. */
  const clubTip = (hole: typeof h, b: typeof ball, setup: Setup): string => {
    if (caddie === "off" || hole.par < 4 || b.strokes || frozen) return ""; const c = clubs[setup.clubIdx], why = teeReason(hole.g, b.pos, setup.aim, clubs, setup.clubIdx);
    return why ? `${CADDIES.find((x) => x.id === caddie)!.name}: ${c.name} here, ${why}.` : "";
  };
  // new hole (or tee change): reset the ball and set up the first shot
  useEffect(() => {
    if (initialRestoredHole.current === h) return;
    initialRestoredHole.current = null;
    resumeHole.current = null;
    const b = dp?.ball ?? freshBall(h); setBall(b); setS(autoSetup(h, b, clubs, wind, diff, b.strokes > 0)); setShape("Straight"); setBoost(false);
    setFlight(null); setMeterActive(false); setMeterMiss(null); setAimStyle("normal"); pending.current = null; mateNext.current = null; firing.current = false; setAdvice(null); const sameHole = menuHole.current === courseHoleIdx; menuHole.current = courseHoleIdx; setSheet((prev) => prev === "cup" || prev === "cupnew" || prev === "leaguenew" || prev === "beltnew" || prev === "h2h" || prev === "scorecard" || prev === "duel" || prev === "join" || prev === "install" || prev === "awards" || prev === "away" || (prev === "menu" && sameHole) ? prev : null); // changing tees leaves the menu open
    const why = theirs ? "" : clubTip(h, b, autoSetup(h, b, clubs, wind, diff));
    const live = holes.slice(0, holesInRound), up = live.filter((x) => x.score !== null).length;
    const call = calls && !home && !duel && !roadEv?.nat ? callHole(h.g.hole.n, h.par, Math.round(night || pro >= 0 || tiger ? dist(h.tee, h.cup) : h.g.hole.yd[teeIdx]), up, toRoundPar(holes), holesInRound - up) : "";
    setChip((prev) => prev && !(prev.shotHole && prev.shotHole !== h) ? prev : why || call ? { text: why || call, call: why ? call : "", key: Date.now(), shotHole: h } : null);
  }, [h]);
  // keep prefs saved
  useEffect(() => {
    // Tournament settings apply only to the active event, not future rounds or cloud prefs.
    const n = { ...save, prefs: { ...save.prefs, ...(event ? {} : { teeIdx: teePref, diff: diffPref, gimme: gimmePref, ladies: ladiesPref }), swingMode: swingPref, sfx, haptics, name: myName.trim() || undefined, ball: ballColor } };
    setSave(n); persist(n);
  }, [event, teePref, diffPref, gimmePref, ladiesPref, swingPref, sfx, haptics, myName, ballColor]);

  const club = clubs[s.clubIdx]; const putt = club.id === "P";
  const target: Pt = putt ? puttTarget(ball, s, h.cup) : s.aim;
  const sh = shapeFx(shape, club);
  const shotApex = Math.max(6, club.apex * (0.55 + 0.45 * s.power / 100) * sh.apex);
  const pl = playsLikeBreakdown(h.g, ball.pos, target, wind, putt ? 28 : shotApex, putt ? 1 : sh.wind);
  const toPin = dist(ball.pos, h.cup); const onGreen = ball.lie === "green";
  const scoreTP = toRoundPar(holes);
  const dayPars = useMemo(() => dayGeos().map((g) => g.hole.par), []), career = useCareer(golfer.done, save.rounds, dayPars);

  const [dragPace, setDragPace] = useState<number | null>(null);
  const onAim = (p: Pt, ft?: number) => setS((cur) => {
    if (clubs[cur.clubIdx]?.id !== "P") { const u = norm(ball.pos, h.cup), v = norm(ball.pos, p); if (ball.lie !== "trees" && u[0] * v[0] + u[1] * v[1] < -0.2) return cur; return reAim(h, ball, clubs, wind, cur, p); } // no aiming backwards
    // A map gesture owns both aim and pace; the pace slider continues to change only pace.
    return { ...cur, aim: p, puttFt: ft ?? cur.puttFt };
  });

  // Auto punch out: when trees block the way, find the best open spot (fairway first) within 60 yds and hit it, no meter.
  const punchSpot = (): Pt | null => {
    if (putt || ball.holed || ball.lie === "green") return null;
    const g = h.g, to = norm(ball.pos, h.cup); const clear = (a: Pt, b: Pt) => { const d = dist(a, b), u = norm(a, b); for (let k = ball.lie === "trees" ? 10 : 2; k < d; k += 2) if (treeAt(g, add(a, u, k))) return false; return true; };
    if (ball.lie !== "trees" && clear(ball.pos, add(ball.pos, to, Math.min(30, dist(ball.pos, h.cup))))) return null;
    let best: { p: Pt; sc: number } | null = null; const base = Math.atan2(to[1], to[0]);
    for (let deg = -100; deg <= 100; deg += 10) for (let d = 12; d <= 60; d += 6) {
      const a = base + deg * Math.PI / 180; const p: Pt = [ball.pos[0] + Math.cos(a) * d, ball.pos[1] + Math.sin(a) * d];
      const l = lieAt(g, p); if (l !== "fairway" && l !== "rough" && l !== "fringe") continue;
      if (!clear(ball.pos, p)) continue;
      const sc = dist(p, h.cup) + (l === "fairway" ? 0 : l === "fringe" ? 4 : 12);
      if (!best || sc < best.sc) best = { p, sc };
    }
    return best?.p ?? null;
  };
  // The putting pace bar starts right under the top bar (and the match strip), however tall they are.
  const topStack = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = topStack.current; if (!el || typeof ResizeObserver === "undefined") return;
    const fit = () => { let b = 0; el.querySelectorAll(".hud,.invite-strip").forEach((x) => { b = Math.max(b, x.getBoundingClientRect().bottom); }); el.parentElement!.style.setProperty("--hud-b", Math.round(b) + "px"); };
    const ro = new ResizeObserver(fit), watch = () => { ro.disconnect(); el.querySelectorAll(".hud,.invite-strip").forEach((x) => ro.observe(x)); fit(); };
    const mo = new MutationObserver(watch); mo.observe(el, { childList: true }); watch();
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);
  const punch = theirs || flight || ball.holed ? null : punchSpot();
  const autoPunch = () => {
    if (locked || turning.current || !punch || flight || ball.holed || firing.current) return;
    const ns = reAim(h, ball, clubs, wind, { ...s, manualClub: false }, punch); setS(ns); setShape("Straight"); setMeterActive(false); setMeterMiss(null);
    hit(undefined, true, ns);
  };
  const locked = !!duel && (theirs || !!cover || duel.done || imIn(duel)); // not this phone's shot
  const hitTap = () => {
    if (locked || turning.current || flight || ball.holed || firing.current) return;
    if (!meterActive) { setDropArm(null); setMeterMiss(null); if (sfx) unlockSound(); }
    if (swingMode === "Meter") { setSheet(null); setMeterActive(true); setTaps((t) => t + 1); return; }
    hit();
  };
  const hitBtn = useHit({ meter: swingMode === "Meter", off: !!flight || ball.holed, swinging: meterActive, undo: callOff, tap: (at) => { tapAt.current = at; hitTap(); } });
  const circle = useMeterLook() === "circle";
  const [screenLook, setScreenLook] = useState(lookPref), green = !roadEv && (screenLook === "classic" || (screenLook === "auto" && !(swingMode === "Meter" && circle))); // Road to the Tour is always the broadcast look
  useLayoutEffect(() => { document.documentElement.classList.toggle("classic", green); }, [green]);
  const [big, setBig] = useState(bigOn), pickBig = (on: boolean) => { setBig(on); keepBig(on); }; useLayoutEffect(() => { document.documentElement.classList.toggle("big", big); }, [big]);
  const [tv, setTv] = useState(tvPref), pickTv = (on: boolean) => { setTv(on); setTvPref(on); };
  const [face, setFace] = useState(facePref), [faceAsk, setFaceAsk] = useState(false), pickFace = (on: boolean) => { setFace(on); setFacePref(on); setFaceAsk(false); };
  const onMeter = (pPos: number, acc: number, tempo: string, aimed: number, dial: Read["dial"]) => {
    acc *= roadMe?.calm ?? 1; // a shirt in Road to the Tour makes the meter more forgiving
    const off = acc / (METER_TOL[diff] ?? 0.03); if (coach) lesson(); else if (facePref() === null && Math.abs(off) > 2) setFaceAsk(true);
    noteTap(duel ? `${duel.id}-${duel.turn}` : roundId.current, holes.filter((x) => x.score !== null).length, off);
    setMeterRead({ power: pPos / Math.max(.05, aimed), off: acc / (METER_TOL[diff] ?? 0.03), tempo, putt, dial, club: putt ? "P" : clubs[s.clubIdx].id });
    const miss = !putt && pPos > Math.max(1, aimed) + .03 || Math.abs(acc) > (METER_TOL[diff] ?? 0.03);
    setMeterActive(false); setMeterMiss(miss); hit(meterOutcome(pPos, acc, diff, putt), !miss);
  };
  const hit = (meter?: ReturnType<typeof meterOutcome>, good = true, over?: Setup) => {
    pureHit.current = meter ? good : null;
    if (locked || turning.current || flight || ball.holed || firing.current) return; // guards double taps and taps mid-flight
    setDropArm(null);
    if (!duel) noteSetup(roundId.current, teeIdx, DIFFS.indexOf(diff));
    firing.current = true; setSheet(null);
    if (finishedScore) setFinishedScore(null);
    const out = takeShot({ h, ball, clubs, s: over ?? s, shape, boost, wind, diff, gimme, golfer, meter, awardHoleXp: !daily && !away && !duel, puttSkill: roadMe?.putt });
    const mate = scr ? mateShot(inv!.ids[0], h, ball, wind) : null, useMate = !!mate && worth(mate.r, h.cup) < worth(out.r, h.cup);
    // Saved with the result, before the ball moves: closing the page can't take a shot back.
    checkpoint(holeIdx, holes, ball, s, h, cond, { r: out.r, s: over ?? s, note: meter?.note, mate: useMate ? mate! : undefined });
    swung.current = meter && !putt ? { planned: (over ?? s).power, hit: meter.power } : null;
    launch(out, useMate ? mate : null, good);
    if (mate && !useMate) out.note += ` ${shortNames(inv!.ids)[0]}'s wasn't better.`;
  };
  const shotInput = (setup: Setup, bag = clubs) => ({ h, ball, clubs: bag, s: setup, shape, boost: false, wind, diff, gimme, golfer, awardHoleXp: !daily && !away && !duel, puttSkill: roadMe?.putt });
  const flightOf = (r: ReturnType<typeof takeShot>["r"]) => { const d1 = r.putt ? 0 : 0.9 + r.carry / 170; const rollYd = r.roll ? r.roll.reduce((a, q, i, arr) => a + (i ? dist(arr[i - 1], q) : 0), 0) : dist(r.land, r.end); return { r, t0: performance.now(), d1, d2: r.putt ? rollTime(rollLine(r.path ?? [], r.holed)) * (hushed.current ? 1.5 : 1) : 0.65 + rollYd / 35 }; };
  useEffect(() => { countOld(completedRounds(save.rounds).map((c) => ({ holes: c.r.holes, pars: c.model.holes.map((x) => x.par), nos: c.model.holes.map((x) => x.n) }))); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, for rounds from before call signs
  /** What was on screen, for a bug report. */
  const reportWhere = () => ({ up: UP, home: home ? homeMenu : "", round: roundId.current, seed: String(seed), hole: h.g.hole.n, at: holeIdx, tee: teeIdx, diff, swing: swingMode, meter: meterLook(), strokes: ball.strokes, lie: ball.lie, pos: ball.pos.map((x) => Math.round(x * 10) / 10), aim: s.aim.map((x) => Math.round(x * 10) / 10), club: club.id, power: s.power, feet: Math.round(s.puttFt), wind: Math.round(wind.mph), card: holes.slice(0, 18).map((x) => x.score) });
  const [, setSigns] = useState(0), pureHit = useRef<boolean | null>(null); // the last swing on a meter: caught pure or not
  const launch = (out: ReturnType<typeof takeShot>, mate: { r: typeof out.r; s: Setup } | null, good: boolean) => {
    firing.current = true;
    mateNext.current = mate && inv ? finishShot(shotInput(mate.s, mateBag(inv.ids[0])), mate.r) : null;
    if (sfx) playStrike(club.id, good);
    if (haptics) vibrate(12);
    pending.current = out; setBoost(false); setAdvice(null);
    setFlight(flightOf(out.r));
  };

  // ---- rounds with friends: turns, passing the phone, and the other phone ----
  const turning = useRef(false), theirShots = useRef<{ q: DuelShot[]; d: Duel } | null>(null); // a turn is changing hands; shots still to show from the other phone
  const net = useRef({ ver: "", unsent: false, busy: false, moved: 0 }), duelNow = useRef<Duel | null>(null); // the newest state, which can be a beat ahead of the screen
  if (!duel || duelNow.current?.id !== duel.id || duel.n >= duelNow.current.n) duelNow.current = duel;
  const bagFor = (p: Duel["players"][number]) => p.carry ? bagToClubs(bagFromDriver(p.carry)) : bagToClubs(prof.bag);
  const duelHole = (d: Duel, i = d.hole, who = d.turn) => { const ci = d.course ? i : (d.back ? 9 : 0) + i, g = getGeos()[ci]; return holeCtx(ci, d.players[who].tee, duelPin(d, ci, g.hole.pins.length)); };
  const saveDuel = (d: Duel) => {
    if (d.done || imIn(d)) { clearResume(); return; } const p = d.players[d.turn], nh = duelHole(d), b = p.ball ?? freshBall(nh), c = conditionsFor(nh.g, d.seed, nh.holeIdx, false, "simulated"), bag = bagFor(p);
    writeCheckpoint(storage(), { v: 1, owner: login?.id ?? "", id: d.id, seed: d.seed, mode: "day", backNine: d.back, tee: p.tee, diff: DIFFS[p.diff], gimme: p.diff < 2, ladies: false, weatherMode, seasonId: null, dailyDate: null, preEvent: null, holeIdx: d.hole, holes: p.holes, pin: duelPin(d, nh.holeIdx, nh.g.hole.pins.length), ball: b, setup: autoSetup(nh, b, bag, c.wind, DIFFS[p.diff], b.strokes > 0), cond: c, duel: d });
  };
  /** The round moves to its next state. After a finished hole both phones see the result first. */
  const settleDuel = (d: Duel, was: Duel, wait: number) => {
    saveDuel(d); const over = d.done || d.hole !== was.hole; if (d.code && !d.week) noteMatch({ code: d.code, seat: d.seat ?? 0, vs: othersOf(d), at: Date.now(), done: d.done, seen: d.done && !home });
    if (!over && d.pass === was.pass) { setDuel(d); const b = d.players[d.turn].ball; if (d.seat !== undefined && d.seat !== d.turn && b) { setBall(b); setS(autoSetup(h, b, clubs, wind, diff, true)); } return; }
    turning.current = true;
    setTimeout(() => {
      turning.current = false; if (roundId.current !== d.id) return; const newest = duelNow.current; if (newest?.id === d.id && newest.n === d.n) d = newest; setDuel(d);
      if (d.done || imIn(d)) { setCover(null); setBravo(null); setSheet("duel"); return; }
      setHoles(d.players[d.turn].holes); setHoleIdx(d.hole);
      if (d.by === "own") { if (over && (d.week || !d.hide && d.players.some((p, i) => i !== d.turn && p.name))) setCover({ prev: was.hole }); return; }
      if (over || d.seat === undefined) setCover({ prev: over ? was.hole : null });
      if (d.seat === d.turn) { if (haptics) vibrate([40, 60, 40]); if (!over) setChip({ text: "Your turn.", key: Date.now() }); }
    }, wait);
  };
  /** Own pace: puts friends' progress in the saved round without touching the shot being played. */
  const saveOthers = (d: Duel) => { const x = readCheckpoint(storage(), login?.id ?? "", []); if (x?.duel?.id === d.id && x.holeIdx === d.hole) writeCheckpoint(storage(), { ...x, duel: { ...d, players: d.players.map((p, i) => i === d.turn ? x.duel!.players[i] : p) } }); };
  const showTheirs = (x: { q: DuelShot[]; d: Duel }) => {
    theirShots.current = x; const r = x.q[0].r; firing.current = true; setSheet(null); setChip(null); if (sfx) playStrike(r.putt ? "P" : "7i", true); setFlight(flightOf(r));
  };
  /** News from the other phone. */
  /** This player also played on another screen. The server's copy wins, and this one moves to it as soon as nothing is in the air. */
  const catchUp = (d: Duel, ver: string) => {
    if (home || flight || firing.current || turning.current) { net.current.ver = ""; return; }
    void openDuel(d, ver).then(() => { if (!d.done) setChip({ text: "Caught up with your other screen.", key: Date.now() }); });
  };
  const [heard, setHeard] = useState<{ from: number; key: number } | null>(null);
  /** Quick lines travel with the round. Both copies end up with everyone's newest one. */
  const takeIn = (s: Seen) => {
    const was = duelNow.current; if (!was || was.id !== s.d.id) return; const me = was.seat ?? 0, mine = (was.players[me]?.say?.t ?? 0) > (s.d.players[me]?.say?.t ?? 0), now = withSay(was, s.d);
    if (now !== was) { duelNow.current = now; setDuel((d) => d?.id === now.id ? withSay(d, now) : d); const from = now.players.findIndex((p, i) => i !== me && (p.say?.t ?? 0) > (was.players[i].say?.t ?? 0)); if (from >= 0 && !muted()) { setHeard({ from, key: Date.now() }); if (haptics) vibrate(30); } if (now.code) patchMatch(now.code, { heard: heardOf(now) }); }
    takeRound({ ...s, d: withSay(s.d, now) }); if (mine) net.current.unsent = true;
  };
  const heardOf = (d: Duel) => d.players.reduce((t, p, i) => t + (i === d.seat ? 0 : p.say?.t ?? 0), 0);
  const sayIt = (i: number) => { const d = duelNow.current; if (!d?.code || d.seat === undefined) return; const x: Duel = { ...d, players: d.players.map((p, k) => k === d.seat ? { ...p, say: { i, t: (p.say?.t ?? 0) + 1 } } : p) }; duelNow.current = x; setDuel((y) => y?.id === x.id ? withSay(y, x) : y); net.current.unsent = true; void syncNow.current(); };
  const takeRound = (s: Seen) => {
    const d0 = duelNow.current; if (!d0 || s.d.id !== d0.id) return; net.current.ver = s.ver; const d: Duel = { ...s.d, seat: d0.seat };
    if (d0.by === "own") { // nobody waits: take everyone else's progress and keep this phone's own round
      const { d: m, ahead } = mergeOwn(d0, d, d0.seat!); net.current.unsent = ahead; if (!ahead && differs(d0.players[d0.seat!], m.players[d0.seat!])) { catchUp(m, s.ver); return; } const mark = (x: Duel) => x.players.map((p) => p.name + (p.out ?? "") + p.holes.filter((y) => y.score !== null).length + (p.ball ? p.ball.strokes + p.ball.lie : "")).join(), was = mark(d0), now = mark(m); if (was === now && !(m.done && !d0.done)) return;
      net.current.moved = Date.now(); duelNow.current = m; if (!m.week) noteMatch({ code: m.code!, seat: m.seat!, vs: othersOf(m), at: Date.now(), done: m.done, seen: m.done && !home }); saveOthers(m); if (turning.current) return; setDuel(m);
      const joined = m.players.find((p, i) => p.name && !d0.players[i]?.name); if (joined && !home) setChip({ text: `${joined.name} joined.`, key: Date.now() });
      else if (!home && !m.done && !m.hide && !m.week && !(m.players[m.seat!].ball?.strokes)) { const made = m.players.flatMap((p, i) => { if (i === m.seat || !p.name || !d0.players[i]?.name) return []; const k = p.holes.findIndex((x, h) => x.score !== null && d0.players[i].holes[h]?.score === null); return k < 0 ? [] : [{ name: p.name, k, score: p.holes[k].score! }]; })[0], at = made && roundLayout()[made.k]; if (made && at) setChip({ text: `${made.name}: ${wordFor(made.score, at.par).toLowerCase()} on ${at.n}.`, key: Date.now() }); }
      if (m.done) { clearResume(); if (!home) setSheet("duel"); } return;
    }
    if (d.done && !d0.done && d.players.some((p) => p.out)) { net.current.unsent = false; unstash(d.code!, d0.n); const x = { ...d, n: Math.max(d.n, d0.n) }; duelNow.current = x; settleDuel(x, d0, 0); return; } // someone quit or ran out of time
    if (d.n < d0.n) { // this phone is ahead: keep its shots, and pick up a friend who joined meanwhile
      const m = { ...d0, players: d0.players.map((p, i) => !p.name && d.players[i].name ? { ...d.players[i], holes: p.holes, ball: p.ball } : p) }; if (m.players.some((p, i) => p.name !== d0.players[i].name)) { duelNow.current = m; saveDuel(m); if (!turning.current) setDuel(m); } net.current.unsent = true; return;
    }
    if (d.n === d0.n) { net.current.unsent = false; if (d.turn !== d0.turn || d.hole !== d0.hole || d.players.some((p, i) => p.name === d0.players[i].name && differs(p, d0.players[i]))) { catchUp(d, s.ver); return; } if (d.players.some((p, i) => p.name !== d0.players[i].name)) { setDuel(d); saveDuel(d); setChip({ text: `${d.players[1].name} joined.`, key: Date.now() }); } return; }
    net.current.moved = Date.now(); const q = d.shots.filter((x) => x.n > d0.n && x.by !== d0.seat && x.hole === d0.hole);
    if (home || document.hidden || !q.length || flight || firing.current || turning.current) { settleDuel(d, d0, 0); return; } showTheirs({ q, d });
  };
  /** Something was hit or said while a look was on its way: go again straight after. */
  const again = useRef(false);
  const syncDuel = async () => {
    const d = duelNow.current, n = net.current; if (!d?.code || theirShots.current) return; if (n.busy) { again.current = true; return; } n.busy = true; let sent = true;
    try {
      if (!n.ver && !turning.current) { const s = await pull(d.code); if (s) takeIn(s); }
      const x = duelNow.current; if (!x) return;
      if (n.unsent && n.ver) { const r = await push(x, n.ver); if (r === "moved") { n.ver = ""; } else { n.ver = r.ver; if (duelNow.current?.n === x.n) { n.unsent = false; unstash(x.code!, x.n); } } }
      else if (!x.done && !x.week && n.ver && !turning.current && (x.by === "own" || x.turn !== x.seat || !x.players[1].name || !flight && !firing.current) /* on your own turn too, so a friend's words or a quit show up right away */) { const s0 = await pull(x.code!), s = s0 && await settleLate(s0); if (s && s.ver !== n.ver) takeIn(s); }
      setDuelMsg("");
    } catch { sent = false; setDuelMsg(n.unsent ? "No signal. Your shot is saved and will send itself." : "No signal. Looking again soon."); } finally { n.busy = false; if (again.current) { again.current = false; if (sent) void syncNow.current(); } }
  };
  const syncNow = useRef(syncDuel); syncNow.current = syncDuel;
  useEffect(() => {
    if (!duel?.code) return; let live = true, t = 0; net.current.moved = Date.now();
    const loop = () => { if (!live) return; void (document.hidden ? Promise.resolve() : syncNow.current()).then(() => { if (live) t = window.setTimeout(loop, Math.max(duelNow.current?.by === "own" || duelNow.current?.turn === duelNow.current?.seat ? 6000 : 0, pollGap(Date.now() - net.current.moved))); }); };
    const wake = () => { if (!document.hidden) { net.current.moved = Date.now(); window.clearTimeout(t); loop(); } };
    loop(); document.addEventListener("visibilitychange", wake); window.addEventListener("online", wake); return () => { live = false; window.clearTimeout(t); document.removeEventListener("visibilitychange", wake); window.removeEventListener("online", wake); };
  }, [duel?.code]);
  const openDuel = async (d: Duel, ver = "", lobby = false) => {
    if (d.code) parkRound(storage());
    setDuelMsg(""); const at = d.course ? awayRound(d.id) : null, fail = () => setDuelMsg("That course didn't load. Check your signal and try again.");
    if (d.course) { if (!at) { fail(); return; } try { await loadAway(d.course); } catch { fail(); return; } }
    const n = d.players[0].holes.length; startQuick(n === 18 ? 18 : 9, d.back); if (at && !teeOffAway(at)) { fail(); return; } if (d.map) setCourseMode(3);
    net.current = { ver, unsent: false, busy: false, moved: Date.now() }; turning.current = false; theirShots.current = null;
    roundId.current = d.id; setIntro(false); setSeed(d.seed); setDuel(d); setHoles(d.players[d.turn].holes); setHoleIdx(d.hole); setBall(d.players[d.turn].ball ?? freshBall(duelHole(d)));
    setCover(d.done || imIn(d) ? null : lobby ? { prev: null, lobby: true } : d.seat === undefined ? { prev: null } : null); saveDuel(d); setPlayCode(""); if (/play=|cup=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
    setHome(false); setSheet(d.done || imIn(d) ? "duel" : null); setChip(null); persist(save);
    if (d.code) { const n = heardOf(d), had = matches().find((m) => m.code === d.code)?.heard ?? 0, from = d.players.findIndex((p, i) => i !== d.seat && p.say); setHeard(n > had && from >= 0 && !muted() ? { from, key: Date.now() } : null); patchMatch(d.code, { heard: n }); if (plays.some((x) => x.code === d.code)) answered(d.code); }
  };
  /** Opens one of this phone's matches from the menu. */
  const openMatch = async (code: string) => {
    if (duel?.code === code && !duel.done && !lapsed(duel, serverNow(), 0)) { setHome(false); return; } const m = matches().find((x) => x.code === code); if (!m || opening) return; setOpening(true);
    try { const p0 = await pull(code), inv = p0 && await inviteNow(p0), s0 = inv && inv.s;
      if (inv?.gone) { const to = m.to || m.vs || othersOf(seated(inv.s.d, m.seat)); patchMatch(code, { done: true, seen: true, line: m.vs ? "The rematch expired. It doesn't count." : "Nobody joined in 24 hours, so it doesn't count. Tap to send a new one." }); if (duel?.code === code) { clearResume(); startQuick(18, false); } setOpening(false); setFoe(null); setPlayCode(""); setJoinTab(false); setPalTo(to); setDuelMsg("That invite expired after 24 hours and doesn't count. Here's a new one."); setSheet("h2h"); return; }
      const s = s0 && await settleLate(s0); if (s) { const d = seated(s.d, m.seat); if (d.done) patchMatch(code, { seen: true }); await openDuel(d, s.ver); } } catch { setHomeTip("No signal. Try again in a moment."); } setOpening(false);
  };
  /** Out for good. The friend's phone hears about it on its next look. */
  const quitDuel = async () => {
    const d = duelNow.current; if (!d?.code || d.seat === undefined || opening || !window.confirm(quitAsk(d))) return; setOpening(true); setDuelMsg("");
    try { await giveUp(d.code, d.seat); clearResume(); startQuick(18, false); setChip(null); setSheet(null); setHome(true); setHomeTip("You quit the match."); } catch { window.alert("No signal, so you're still in the match. Try again in a moment."); } setOpening(false);
  };
  const playRematch = async () => {
    const d = duel; if (!d?.code || opening) return; setOpening(true); setDuelMsg("");
    try { await flushOut(); const s = await rematch(d.code), x = seated(s.d, d.seat ?? 0); patchMatch(d.code, { next: x.code }); noteMatch({ code: x.code!, seat: d.seat ?? 0, vs: othersOf(x), at: Date.now(), done: false }); await openDuel(x, s.ver); } catch { setDuelMsg("Couldn't set up the rematch. Check your signal and try again."); } setOpening(false);
  };
  /** Leaving a result: guests are asked to keep their record, then everyone is shown how to add the game. Once a day at most. */
  const leaveDuel = () => {
    startQuick(18, false); setHome(true); const day = localDateKey(); let asked1 = false; try { asked1 = localStorage.getItem("newport-join-ask") === day; localStorage.setItem("newport-join-ask", day); } catch { /* ask */ }
    if (asked1) return; if (!login) { setCName((n) => n || (myName || guestName()).slice(0, 20)); setCMsg(""); setSheet("join"); } else if (!standalone) setSheet("install");
  };
  const [beltSeen, setBeltSeen] = useState("");
  const duelAgain = () => { const d = duel; if (!d) return; if (d.code) { void playRematch(); return; } const t = Math.random().toString(36).slice(2, 10); void openDuel(newDuel({ ...d, id: d.id.replace(/pass-?[a-z0-9]+$/, (x) => (x.startsWith("pass-") ? "pass-" : "pass") + t), seed: Math.floor(Math.random() * 1e9), players: d.players.map((p) => newPlayer(p.name, p.tee, p.diff, p.carry, p.holes.length)) })); };

  const holeLive = !!flight || (ball.strokes > 0 && !ball.holed); // mid-hole: no restarting it from the tee
  const cycleAim = () => {
    const next: AimStyle = aimStyle === "normal" ? "safe" : aimStyle === "safe" ? "bold" : "normal", base = styledAim(h.g, ball.pos, clubs, h.cup, "normal"), a = styledAim(h.g, ball.pos, clubs, h.cup, next) ?? base;
    setAimStyle(next); if (!a || !base) return;
    const ns = reAim(h, ball, clubs, wind, { ...s, manualClub: false }, a); setS(ns);
    const same = next !== "normal" && dist(a, base) < 7, c = clubs[ns.clubIdx], why = teeReason(h.g, ball.pos, a, clubs, ns.clubIdx);
    setChip({ text: same ? `No ${next === "safe" ? "safer" : "bolder"} line here. ${c.name}, ${Math.round(dist(ball.pos, a))} yards.` : `${next === "safe" ? "Safe" : next === "bold" ? "Bold" : "Normal"} line: ${c.name}, ${Math.round(dist(ball.pos, a))} yards${why ? `. ${why[0].toUpperCase() + why.slice(1)}` : ""}.`, key: Date.now(), shotHole: h });
  };

  const onImpact = (stage: "land" | "cup", lie: Lie) => {
    const shot = pending.current;
    if (!shot && theirShots.current && sfx) { if (stage === "cup") playCup(0); else playLand(lie); }
    if (!shot) return;
    if (stage === "cup") {
      if (sfx) playCup((shot.holeRec?.score ?? h.par) - h.par);
      if (haptics) vibrate([10, 30, 18]);
      cheer(shot);
    } else {
      if (sfx) playLand(lie);
      if (haptics && (lie === "water" || lie === "trees" || lie === "ob" || lie === "sand")) vibrate(25);
    }
  };

  const roundLayout = () => Array.from({ length: holesInRound }, (_, i) => getGeos()[cIdx(i)]).map(({ hole }) => ({ n: hole.n, par: hole.par }));
  // ---- Newport Weekly: this player's round is a one-seat match, and the shared board is posted after every hole ----
  const [weekRows, setWeekRows] = useState<WeekRow[] | null>(null), [weekMsg, setWeekMsg] = useState(""), weekSent = useRef("");
  const playWeek = async () => {
    if (!login || opening) return; const w = thisWeek(); if (duel?.week === w && !imIn(duel)) { setHome(false); setSheet(null); return; } setOpening(true); setWeekMsg("");
    try { await flushOut(); const s = await openWeek(login, w, myBand() ?? null, (c, t) => idFor({ course: c, layout: "all" }, "h2h", t)); weekSent.current = ""; setWeekRows(null); await openDuel(s.d, s.ver); } catch { setWeekMsg("Couldn't open your round. Check your signal and try again."); } setOpening(false);
  };
  const cupIn = isCup(duel?.week) ? myCups().find((x) => x.code === duel!.week) : undefined, meKey = cupIn?.k ?? (login ? nameKey(login.name) : "");
  const playGroup = async (e: Entry, b: CupBoard) => {
    if (opening) return; if (duel?.week === e.code && !imIn(duel)) { setHome(false); setSheet(null); return; } setOpening(true); setWeekMsg("");
    try { await flushOut(); const s = await openCup(e, b, (c, t) => idFor({ course: c.map ? HZ30 : c.course, layout: c.layout as AwayLayout }, "h2h", t), pickedTracer()); weekSent.current = ""; setWeekRows(b.rows); await openDuel(s.d, s.ver); } catch { setWeekMsg("Couldn't open your round. Check your signal and try again."); } setOpening(false);
  };
  const weekRow: WeekRow | null = duel && cupIn ? cupRow(duel, cupIn.k, roundLayout().map((l) => l.par)) : duel?.week && !isCup(duel.week) && login ? rowOf(duel, login.name, roundLayout().map((l) => l.par)) : null, weekKeyNow = weekRow ? duel!.week + JSON.stringify(weekRow) : "";
  useEffect(() => {
    if (!weekRow || !duel?.week) return; const w = duel.week; let live = true;
    if (cupIn && over(cupIn)) { loadCup(w).then((b) => { if (live && b) setWeekRows(b.rows); }).catch(() => { /* nothing to update */ }); return () => { live = false; }; }
    setWeekRows((l) => withRow(l ?? [], weekRow));
    const go = () => {
      if (!live || document.hidden) return; if (isCup(w)) { (weekSent.current === weekKeyNow ? loadCup(w) : postCup(w, weekRow as CupRow)).then((b) => { if (!b) return; weekSent.current = weekKeyNow; if (live) setWeekRows(withRow(b.rows, weekRow)); if ((weekRow as CupRow).f) patchCup(w, { done: true }); }).catch(() => { /* no signal: the next look sends it */ }); return; }
      if (w !== thisWeek()) { setWeekMsg("That week has closed, so new holes don't count on its board."); return; }
      (weekSent.current === weekKeyNow ? loadWeek(w) : postRow(w, weekRow)).then((b) => { weekSent.current = weekKeyNow; if (live) setWeekRows(withRow(b.rows, weekRow)); }).catch(() => { /* no signal: the next look sends it */ });
    };
    go(); const t = window.setInterval(go, isCup(w) ? 30_000 : 60_000); window.addEventListener("online", go); document.addEventListener("visibilitychange", go); return () => { live = false; window.clearInterval(t); window.removeEventListener("online", go); document.removeEventListener("visibilitychange", go); };
  }, [weekKeyNow]); // eslint-disable-line react-hooks/exhaustive-deps
  const teamTable = team < 0 ? [] : standings(seed, team, holes, dayGeos().map(g=>g.hole.par));
  const goal = challenge ? progress(gameId,holes,roundLayout().map(g=>g.par)) : "";
  const vsState = vs ? versusState(vs, seed, holes, roundLayout()) : null;
  const coursePar = (venue = inv?.venue ?? "") => venue ? awayCourse(venue)!.par : dayGeos().reduce((t, g) => t + g.hole.par, 0);
  const tourNow = useMemo(() => roadEv && road && !finishedScore ? liveBoard(road, roadEv, holes, getGeos().map((g) => g.hole.par), ball.holed ? 9 : ball.strokes, cutSeen.current?.k === holeIdx ? cutSeen.current.who : "") : pro >= 0 && !finishedScore ? tourBoard(roundId.current, pro, DIFFS.indexOf(diff), holes, getGeos().map((g) => g.hole.par)) : null, [holes, finishedScore, diff, pro, road, roundId.current, ball.strokes, ball.holed, film]); // eslint-disable-line react-hooks/exhaustive-deps
  const majNow = useMemo(() => { const st = maj ? loadMajor() : null; return maj && st?.tag === maj.tag ? majorBoard(st, finishedScore ? undefined : { round: maj.round, holes }) : null; }, [holes, finishedScore, roundId.current]); // eslint-disable-line react-hooks/exhaustive-deps
  const invState = inv ? inviteState(inv, seed, holes, roundLayout(), coursePar()) : null;
  // The stadium pulse: only in PGA Tour rounds, the Rosinwood Invitational and the Celebrity Invitational.
  const stakes = useMemo(() => {
    if (ball.holed || finishedScore) return null; const par = holes.map((x, i) => i === holeIdx ? { ...x, score: h.par } : x);
    if (roadEv) return tourNow && road && roadEv.big && !roadEv.nat ? tourStakes(tourNow, asTour(roadBoard(road, roadEv, par, getGeos().map((g) => g.hole.par))), holesInRound) : null;
    if (tourNow) return tourStakes(tourNow, tourBoard(roundId.current, pro, DIFFS.indexOf(diff), par, getGeos().map((g) => g.hole.par)));
    if (invState && inv) return inviteStakes(invState, inviteState(inv, seed, par, roundLayout(), coursePar()), inv.holes);
    const st = majNow && maj ? loadMajor() : null; return majNow && st ? majorStakes(majNow, majorBoard(st, { round: maj!.round, holes: par })) : null;
  }, [tourNow, majNow, holes, roundId.current, holeIdx, ball.holed, finishedScore]); // eslint-disable-line react-hooks/exhaustive-deps
  const roundLabel = (duel ? duel.week ? `${cupIn?.name ?? "Newport Weekly"} · ${duelPlace(duel)}` : `${duel.code ? "Head to head" : "Pass and play"} · ${duelPlace(duel)}` : "") || (roadEv ? `Road to the Tour · ${roadEv.name}` : "") || inv?.title || vs?.title || challenge?.name || special.title || (pro >= 0 ? "Pro Tour · " + PROS[pro].name : "") || (maj ? `${MAJOR.name} · Round ${maj.round + 1}` : "") || (away ? `${away.course.name} · ${layoutName(away.course, away.layout)}` : "") || (night ? (frozen ? "Frozen Open" : "Glow Golf") : event?.name ?? (trial ? "Horizon Golf 2027" : holesInRound === 9 ? (backNine ? "Back 9" : "Front 9") : "18 holes"));
  const turfNote = cond.hudShort.replace(cond.windRangeLabel, "").replace(/^\s*·\s*/, "").replace(/^\d+ mph$/, ""); // Firm, Soft, Fast; the wind has its own dial
  const openScorecard = () => { setHudOpen(false); setSheet("scorecard"); };
  const submitFinished = async () => {
    const entry = finishedScore, aw = awayRound(entry?.id);
    const name = (scoreName.trim() || myName.trim()).slice(0, 20);
    if (!entry?.eligible || !name || posting === "done" || postingRound.current === entry.id) return;
    postingRound.current = entry.id; setPosting("busy");
    try {
      if (aw) nameAway(entry.id, name);
      if (aw) await postAway(aw, entry.id, { name, value: entry.model.toPar, note: "", date: entry.date }, entry.tee, DIFFS.indexOf(entry.diff)), markSent(entry.id);
      else { await postScore(entry.id, { name, toPar: entry.model.toPar, total: entry.model.total, tee: entry.tee, date: entry.date }, DIFFS.indexOf(entry.diff)); clearPendingScore(entry.id); }
      if (postingRound.current === entry.id) { setMyName(name); setPosting("done"); }
    } catch (e) {
      const there = / 409/.test(String(e)); // an earlier try did get through
      if (aw) { if (there) markSent(entry.id); } else if (there) clearPendingScore(entry.id);
      else queuePendingScore(entry.id, { name, toPar: entry.model.toPar, total: entry.model.total, tee: entry.tee, date: entry.date }, DIFFS.indexOf(entry.diff));
      if (postingRound.current === entry.id) setPosting(there ? "done" : "error");
    } finally {
      if (postingRound.current === entry.id) postingRound.current = null;
    }
  };

  // Scores the boards missed earlier go up when the game opens and after each round. Not on every name change: the box fires per letter.
  const nameNow = useRef(myName); nameNow.current = myName;
  const sendWaiting = async () => { const nm = nameNow.current; await flushPendingScores(); await resendAway(postingRound.current ?? ""); if (nm.trim()) await sync(nm); };
  useEffect(() => { void flushPendingScores(); void resendAway(finishedScore?.id); if (myName.trim()) void sync(myName); }, [finishedScore?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Signal came back, or the player came back to the game.
  useEffect(() => { const go = () => { if (document.visibilityState !== "hidden" && navigator.onLine !== false) void sendWaiting(); }; window.addEventListener("online", go); document.addEventListener("visibilitychange", go); return () => { window.removeEventListener("online", go); document.removeEventListener("visibilitychange", go); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const id = finishedScore?.id; if (posting !== "error" || !id) return; const look = () => { if (awayRound(id) ? wasSent(id) : !pendingScores().some((x) => x.id === id)) setPosting("done"); }; window.addEventListener(WAITING_EVENT, look); look(); return () => window.removeEventListener(WAITING_EVENT, look); }, [posting, finishedScore?.id]);

  // Auto-post: a finished, eligible round goes straight to the leaderboard when the player has a name.
  useEffect(() => { if (finishedScore?.eligible && myName.trim()) submitFinished(); }, [finishedScore?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFlightDone = () => {
    const far = theirShots.current;
    if (far) { // a shot from the other phone just landed
      const [x, ...rest] = far.q, who = far.d.players[x.by].name || "Your friend"; setFlight(null); firing.current = false;
      setBall((b) => ({ ...b, pos: x.r.final, lie: x.r.lie, strokes: x.strokes, holed: x.r.holed || (!rest.length && far.d.hole !== x.hole) })); setChip({ text: `${who}: ${x.text}`, key: Date.now(), shotHole: h });
      if (rest.length) { setTimeout(() => { if (theirShots.current === far && roundId.current === far.d.id) showTheirs({ q: rest, d: far.d }); }, 1100); return; }
      theirShots.current = null; if (duel) settleDuel(far.d, duel, far.d.hole !== x.hole || far.d.done ? 1900 : 1300); return;
    }
    if (mateNext.current && pending.current) { // scramble: now show the ball the team is playing
      const m = mateNext.current; mateNext.current = null; const own = pending.current;
      m.note = `${shortNames(inv!.ids)[0]}'s ball. ${m.note}`; pending.current = m; setMeterMiss(null);
      setChip({ text: `Yours: ${own.chip} · ${LIE_LABEL[own.r.lie]}. ${shortNames(inv!.ids)[0]}'s is better.`, key: Date.now(), shotHole: h });
      setFlight(flightOf(m.r)); return;
    }
    const out = pending.current; pending.current = null; setFlight(null); firing.current = false; if (!out) return;
    if (!out.r.holed) cheer(out); // holed shots got their roar as the ball dropped
    if (away || duel) out.golfer = golfer; // no Newport experience, milestones or career from another course
    setBall(out.ball); setGolfer(out.golfer);
    if (out.r.penalty) { setFoul({ n: out.r.penalty, why: /out of bounds/i.test(out.r.note) ? "Out of bounds" : "In the water", next: out.holed ? "Hole over" : nextShot(out.ball.strokes + 1), key: Date.now() }); if (haptics) vibrate([60, 50, 60]); }
    const said = caddieLine(caddie, moment({ holed: out.holed, score: out.ball.strokes, par: h.par, lie: out.r.penalty && out.r.lie !== "water" && out.r.lie !== "ob" ? (/out of bounds|\bOB\b/i.test(out.r.note) ? "ob" : "water") : out.r.lie, toCupYd: dist(out.r.final, h.cup), putt: !!out.r.putt, penalty: out.r.penalty }));
    const said2 = out.holeRec && vs ? versusState(vs, seed, recordHole(holes, holeIdx, out.holeRec), roundLayout()).note[holeIdx] : null;
    const foeSaid = said2 ? " " + said2 : out.holeRec && scr ? ` ${shortNames(inv!.ids).slice(1).join(" & ")} made ${teamScore(inv!.ids[1], inv!.ids[2], seed, holeIdx, h.par, inv!.tee, coursePar(), inv!.venue)}.` : out.holeRec && inv ? " " + inv.ids.map((k) => `${GUESTS[k].name} ${guestScore(k, seed, holeIdx, h.par, inv.tee, coursePar(), inv.venue)}`).join(", ") + "." : "";
    const usedClub = clubs.find((c) => out.chip.startsWith(c.short + " ")) ?? club, aimed: Pt = s.aim;
    if (out.r.fx && swung.current) out.r.fx.power = out.r.fx.carry * (1 - swung.current.planned / Math.max(1, swung.current.hit));
    const mine = !/'s ball\. /.test(out.note); // a scramble partner's ball says nothing about this player
    if (mine && !out.r.putt && !roadEv && !duel) setBook((b) => noteMiss(b, swingMode, usedClub, out.r, aimed, h.cup));
    if (out.holeRec && swingMode === "Meter") meterHole();
    if (mine && (!duel || duel.seat !== undefined)) { // calling cards: every round counts, wherever it's played
      const isOb = !!out.r.penalty && /out of bounds|\bOB\b/i.test(out.r.note), tee = ball.strokes === 0, near = dist(out.r.final, h.cup) * 3;
      countShot({ tee, putt: !!out.r.putt, tree: !!out.r.impact, water: !!out.r.penalty && !isOb, ob: isOb, sand: !out.r.putt && ball.lie === "sand", ace: out.r.holed && tee, pure: pureHit.current, holed: out.r.holed, from: dist(ball.pos, h.cup), drive: tee && h.par > 3 && !out.r.penalty ? out.r.total : 0, close: tee && h.par === 3 && out.r.lie === "green" ? near : null });
      if (out.holeRec && !scr) { const lay = roundLayout(); countHole(recordHole(holes, holeIdx, out.holeRec), lay.map((l) => l.par), holeIdx, { n: holesInRound, nos: lay.map((l) => l.n), mph: wind.mph, night, frozen: roundId.current.startsWith("frozen-"), away: away?.course.id ?? "", world: worldName(h.g) }); }
    }
    if (out.holeRec) pickedUp.current = out.holed && !out.r.holed && !out.gimmed;
    const after = out.holeRec ? recordHole(holes, holeIdx, out.holeRec) : holes, why = mine ? whyShot(out.r, h.cup, aimed) : ""; setLastShot(mine && !out.holed ? { r: out.r, cup: h.cup, aim: aimed, off: swingMode === "Meter" ? meterRead?.off ?? 0 : 0, club: usedClub.short, h: holeIdx } : null);
    const callOf = () => callShot({ tee: ball.strokes === 0 && h.par > 3, putt: !!out.r.putt, holed: out.holed, gimme: out.gimmed, picked: out.holed && !out.r.holed && !out.gimmed, score: out.ball.strokes, par: h.par, lie: out.r.lie, penalty: out.r.penalty, ob: /out of bounds|\bOB\b/i.test(out.r.note),
      toCupFt: dist(out.r.final, h.cup) * 3, total: out.r.total, clipped: !!out.r.fx?.clipped, last: after.slice(0, holesInRound).every((x) => x.score !== null), roundToPar: toRoundPar(after), at: away?.course.name });
    let call = calls ? callOf() : ""; const room = lineRoom(firstHole) - 14; // one line in the top card: take the first call that fits, or the shortest of eight
    for (let k = 0; k < 8 && call && widthOf(call, "call") > room; k++) { const c2 = callOf(); if (c2 && c2.length < call.length) call = c2; }
    setChip({ text: out.chip + " · " + out.note + foeSaid + (said && !calls && quip ? ` ${CADDIES.find((c) => c.id === caddie)!.name}: “${said}”` : ""), why, call, key: Date.now(), shotHole: h });
    if (duel) { // friends: nothing here reaches the records, the boards or this phone's career
      const pars = roundLayout().map((l) => l.par), sunk = out.r.putt && out.r.holed ? Math.round(dist(ball.pos, h.cup) * 3) : 0, drove = ball.strokes === 0 && h.par > 3 && !out.r.penalty ? Math.round(out.r.total) : 0, rec = out.holeRec ? { ...after[holeIdx], ...(sunk ? { pf: sunk } : {}) } : null, { d } = afterShot({ ...duel, players: duel.players.map((p, i) => i === duel.turn ? { ...p, ...(duel.code ? { at: serverNow() } : {}), ...(drove > (p.dr ?? 0) ? { dr: drove } : {}) } : p) }, { r: out.r, text: `${out.chip} · ${out.note}`.slice(0, 200), ball: out.ball, rec }, h.cup, pars);
      const j = rec ? cheerFor(rec.score, h.par, h.g.hole.n, dist(h.tee, h.cup)) : null; if (j) setBravo(j);
      if (d.code) { net.current.unsent = true; net.current.moved = Date.now(); stash(d); }
      if (d.pass === duel.pass && !d.done) setS(autoSetup(h, out.ball, clubs, wind, diff, true));
      duelNow.current = d; settleDuel(d, duel, j ? SHOW_MS[j.kind] : rec ? 2000 : 1300); if (d.code) void syncNow.current(); return;
    }
    // Shared boards: only the regular course with the player's own bag.
    if (pro < 0 && !tiger && team < 0 && !night && !challenge && !scr && !away && !roadEv) {
      const n = h.g.hole.n, day = localDateKey(), month = day.slice(0, 7), by = { name: myName.trim(), date: day }, note = "";
      if (ball.strokes === 0 && !out.r.penalty) {
        if (h.par === 3 && (out.r.holed || out.r.lie === "green")) claim(`ctp-${n}-${teeIdx}-${DIFFS.indexOf(diff)}-${month}`, { ...by, value: out.r.holed ? 0 : Math.max(1, Math.round(dist(out.r.final, h.cup) * 36)), note });
        if (LD_HOLES.includes(n) && out.r.lie === "fairway") claim(`ld-${n}-${teeIdx}-${DIFFS.indexOf(diff)}-${month}`, { ...by, value: Math.round(out.r.total), note });
        if (out.r.holed) claim("ace-" + roundId.current + "-" + n, { ...by, value: n, note: `${Math.round(dist(h.tee, h.cup))} yd, ${teeLabel(teeIdx, ladies)}, ${diff}` });
      }
      if (out.holeRec?.score && out.holeRec.score < 10 && weekGame?.kind !== "club3") claim(`rec-${n}-${teeIdx}-${DIFFS.indexOf(diff)}`, { ...by, value: out.holeRec.score, note: diff });
    }
    const p2 = profileByName(save, PLAYER); p2.golfer = out.golfer;
    let completedRound = false;
    if (out.holeRec) {
      const j = cheerFor(out.holeRec.score, h.par, h.g.hole.n, dist(h.tee, h.cup)), show = j ? SHOW_MS[j.kind] : 0; setBravo(j);
      const nh = recordHole(holes, holeIdx, out.holeRec); setHoles(nh);
      const done = nh.slice(0, holesInRound).every((x) => x.score !== null) || !!(roadEv?.nat && road && roadBoard(road, roadEv, nh, getGeos().map((g) => g.hole.par)).over); // a match ends as soon as it's decided
      if (done) {
        completedRound = true;
        const date = daily?.dateKey ?? localDateKey();
        if (!away) addRound(save, { id: daily ? dailyRoundId(date) : roundId.current, date, player: PLAYER, tee: teeIdx, holes: nh.slice(0, holesInRound) });
        const mixed = roundSetups(roundId.current).length > 1;
        const full18 = !away && !roadEv && pro < 0 && !scr && !challenge && !special.title && !daily && !night && nh.length === 18 && nh.every((x) => x.score !== null);
        const awayPost = !!away && away.game === "stroke" && hasBoard(away.layout);
        setFinishedScore({ id: roundId.current, date, tee: teeIdx, diff, mixed: (full18 || awayPost) && mixed, eligible: (full18 || awayPost) && !mixed, again: roundId.current, ev: event && !daily ? event as Event : null, model: scorecard(nh, roundLayout(), roundLabel) });
        postingRound.current = null;
        setScoreName(myName.trim()); setPosting("idle");
        if (roadEv) { const id = roundId.current, wait = roared.current > Date.now() - 2500 ? 2300 : 1300, pars = getGeos().map((g) => g.hole.par), last = films && isMajor(roadEv) && road ? { kind: "end" as const, g: h.g, cup: h.cup, course: roadEv.course, event: roadEv.name, x: filmFinish(road, roadEv, nh, pars), then: roadHome } : null; setTimeout(() => { if (roundId.current === id) { if (last) setFilm(last); else roadHome(); } }, wait); }
        else if (roared.current > Date.now() - 2500) { const id = roundId.current; setTimeout(() => { if (roundId.current === id) setSheet((c) => c ?? "scorecard"); }, 1900); } // let the crowd have its moment
        else setSheet("scorecard");
        const tp = toRoundPar(nh); let place = 0, stand: Standing | null = null, said = "", openedNow = "";
        const roadPars = getGeos().map((g) => g.hole.par), roadEnd = roadEv && road ? roadBoard(road, roadEv, nh, roadPars) : null;
        const tourEnd = roadEnd ? asTour(roadEnd) : pro >= 0 ? tourBoard(roundId.current, pro, DIFFS.indexOf(diff), nh, getGeos().map((g) => g.hole.par)) : null;
        const tell = (text: string) => { said = text; }; // shown on the Awards page
        if (daily) {
          const milestone = dailyKey(date);
          const xp = out.golfer.done.includes(milestone) ? 0 : dailyAward(daily, tp);
          const g2 = addXp(out.golfer, xp, milestone);
          setGolfer(g2); p2.golfer = g2;
          endEvent(); setHoleIdx(0); setHoles(emptyHoles()); visited.current.add(0);
          roundId.current = Math.random().toString(36).slice(2);
          said = `Daily 3 complete: ${fmtToPar(tp)}.`; setChip({ text: `Daily 3 complete: ${fmtToPar(tp)}${xp ? ` · +${xp} XP` : ""}. Find your result in Local Legend.`, key: Date.now() });
        } else if (event && weekGame) {
          const fin = "fin_" + event.id, first = !out.golfer.done.includes(fin);
          const best = claim((weekGame.kind === "weekly" ? "wk-" : "c3-") + weekGame.week, { name: myName.trim(), date, value: tp, note: "" });
          if (first) { const g2 = addXp(out.golfer, event.xp, fin); setGolfer(g2); p2.golfer = g2; }
          const msg = `${event.name}: ${fmtToPar(tp)}${best ? ", your best this week" : ""}.${first ? ` +${event.xp} XP.` : ""} See Bonus modes → Compete → Boards.`;
          endEvent(); setHoleIdx(0); setHoles(emptyHoles()); visited.current.add(0);
          roundId.current = Math.random().toString(36).slice(2);
          tell(msg);
        } else if (roadEv) {
          if (road && roadEnd) { const r2 = finishRoad(road, roadEv, nh, roadPars, date); save.road = r2; setRoad(r2); setRoadLast(roadEnd); }
          tell(tourLine(tourEnd!));
        } else if (maj) {
          const res = finishMajorRound(maj.tag, maj.round, nh.map((x) => x.score ?? 0), date);
          tell(`${roundLabel}: ${fmtToPar(tp)}. ${res ? boardLine(res.b) : ""}`);
        } else if (away && !inv) {
          const st = vs ? versusState(vs, seed, nh, roundLayout()) : null;
          if (!mixed) saveAway({ id: roundId.current, tee: teeIdx, diff: DIFFS.indexOf(diff), date, toPar: tp, total: nh.reduce((t, x) => t + (x.score ?? 0), 0), won: !!st?.won, name: myName.trim() });
          tell(vs && st ? `${vs.title}: ${st.line}.` : `${roundLabel}: ${fmtToPar(tp)}.`);
        } else if (inv) {
          if (inv.venue) saveCeleb({ id: roundId.current, date, player: PLAYER, tee: teeIdx, holes: nh.slice(0, holesInRound), pars: roundLayout().map((l) => l.par) });
          const st = inviteState(inv, seed, nh, roundLayout(), coursePar()); let msg = `${inv.title}: ${st.line}.`;
          const award = (key: string, xp: number) => { if (inv.venue || p2.golfer.done.includes(key)) return; const g2 = addXp(p2.golfer, xp, key); setGolfer(g2); p2.golfer = g2; msg += ` +${xp} XP.`; };
          if (st.you.place === 1) award(scr ? "won_scramble" : "won_invite", 200);
          if (inv.season) { const sn = seasonOf(inv); msg += sn.champion ? ` ${sn.champion.you ? "You're the season champion!" : `${sn.champion.name} wins the season.`}` : ` Season: ${sn.rows.findIndex((r) => r.you) + 1} of 4 after ${sn.played}.`; if (sn.champion?.you) award("won_invite_season", 500); }
          tell(msg);
        } else if (vs) {
          const st = versusState(vs, seed, nh, roundLayout()); let msg = `${vs.title}: ${st.line}.`;
          if (st.won) {
            const key = vs.kind === "rival" ? rivalKey(vs.i) : "won_" + vs.kind, xp = vs.kind === "rival" ? RIVAL_CHAPTERS[vs.i].xp : vs.kind === "cup" ? 250 : 150;
            if (!out.golfer.done.includes(key)) { const g2 = addXp(out.golfer, xp, key); setGolfer(g2); p2.golfer = g2; msg += ` +${xp} XP.${vs.kind === "rival" && RIVAL_CHAPTERS[vs.i + 1] ? ` Next chapter: ${RIVAL_CHAPTERS[vs.i + 1].title}.` : ""}`; }
          }
          tell(msg);
        } else if (event && !("dateKey" in event)) {
          const ev = event; const won = tp <= ev.target;
          place = placeOf(ev, tp); stand = standing(ev, nh.map((x) => x.score), dayGeos().map((g) => g.hole.par));
          let g2 = out.golfer;
          const firstWin = won && !g2.done.includes(wonKey(ev));
          if (firstWin) { g2 = addXp(g2, ev.xp, wonKey(ev)); setGolfer(g2); p2.golfer = g2; }
          if (place <= 3 && !g2.done.includes(medalKey(ev, place as Place))) { g2 = addXp(g2, 0, medalKey(ev, place as Place)); setGolfer(g2); p2.golfer = g2; }
          const allWon = EVENTS.every((e) => g2.done.includes(wonKey(e))); const opened = EVENTS.filter((_, i) => unlocked(i, g2.done) && !unlocked(i, out.golfer.done)).map(e => e.name).join(", ");
          openedNow = opened;
          const msg = won ? `${ev.name}: ${nth(place)} of ${FIELD_SIZE} at ${fmtToPar(tp)}. ${METALS[place - 1]} ${EV_ART[ev.id]?.award ?? "medal"}!${firstWin ? ` +${ev.xp} XP.` : ""}${opened ? ` ${opened} unlocked.` : firstWin && allWon ? " Every Local Legend event won!" : ""}` : `${ev.name}: ${nth(place)} of ${FIELD_SIZE} at ${fmtToPar(tp)}. Top three needed ${fmtToPar(ev.target)}.`;
          endEvent(); setHoleIdx(0); setHoles(emptyHoles()); visited.current.add(0);
          roundId.current = Math.random().toString(36).slice(2);
          tell(msg);
        } else if (night) {
          const best = save.rounds.filter((r) => r.id.startsWith(frozen ? "frozen-" : "night-") && r.id !== roundId.current && r.holes.length === 9 && r.holes.every((x) => x.score !== null))
            .map((r) => r.holes.reduce((t, x, i) => t + (x.score as number) - getGeos()[i].hole.par, 0)).sort((a, b) => a - b)[0];
          const msg = `${frozen ? "Frozen Open" : "Glow Golf"} done: ${fmtToPar(tp)}${best === undefined ? "" : tp < best ? ". New best!" : `. Your best is ${fmtToPar(best)}`}${best !== undefined && tp < best ? "" : "."}`;
          tell(msg);
        } else {
          tell(tourEnd ? tourLine(tourEnd) : `Round saved: ${roundLabel}.`);
        }
        const fresh = away ? [] : earned(save.rounds, p2.golfer.done, localDateKey(), p2.golfer.xp).filter((id) => !p2.golfer.done.includes(badgeKey(id)));
        if (fresh.length) { let g3 = p2.golfer; for (const id of fresh) g3 = addXp(g3, 50, badgeKey(id)); p2.golfer = g3; setGolfer(g3); }
        setNewBadges(fresh);
        setRecap({ title: roundLabel, line: said, xp: p2.golfer.xp - golfer.xp, ev: place ? event as Event : null, place, toPar: tp, stand, opened: openedNow, tour: tourEnd });
        if (!away) void sync(myName);
      } else {
        // auto-advance to the next hole still to play
        const n = holesInRound; let next = (holeIdx + 1) % n; while (nh[next].score !== null && next !== holeIdx) next = (next + 1) % n;
        const nextCourse = cIdx(next);
        const nextGeo = getGeos()[nextCourse];
        const nextHole = holeCtx(nextCourse, teeIdx, event ? pinFor(event, nextCourse, nextGeo.hole.pins.length) : undefined);
        const nextBall = freshBall(nextHole), nextCond = getConditions(nextHole, nextCourse);
        checkpoint(next, nh, nextBall, autoSetup(nextHole, nextBall, clubs, nextCond.wind, diff), nextHole, nextCond);
        const advancingRound = roundId.current;
        const advance = () => { if (roundId.current === advancingRound) setHoleIdx((cur) => cur === holeIdx ? next : cur); };
        if (roadEv && road) { // Road to the Tour shows the whole board first, then moves on
          const pars = getGeos().map((g) => g.hole.par), score = out.holeRec.score ?? 0, x: Between = { prev: asTour(roadBoard(road, roadEv, holes, pars)), now: asTour(roadBoard(road, roadEv, nh, pars)), word: pickedUp.current ? "Picked up" : wordFor(score, h.par), course: roadEv.course, next: nextGeo.hole.n, left: nh.filter((q) => q.score === null).length };
          betweenGo.current = advance; setTimeout(() => { if (roundId.current === advancingRound && betweenGo.current === advance) setBetween(x); }, show || (roared.current > Date.now() - 2500 ? 2000 : 950));
        } else setTimeout(advance, Math.max(2600, show)); // unless the player already picked another hole
      }
    } else {
      const nextSetup = autoSetup(h, out.ball, clubs, wind, diff, true);
      setS(nextSetup); checkpoint(holeIdx, holes, out.ball, nextSetup, h, cond);
    }
    persist(save);
    if (completedRound) clearResume();
  };

  /** Starting something new from the menu while a round of your own is half done: that round waits on the menu instead of vanishing. */
  const keepMine = () => { if (home && !finishedScore && (!!resumeHole.current || holes.some((x) => x.score !== null) || ball.strokes > 0) && !event && !duel && !roadEv && !maj && !inv) parkRound(storage()); };
  const startNight = () => { keepMine();
    clearResume();
    if (event) endEvent();
    setFinishedScore(null); setFrozen(false); setBackNine(false); setTrial(false); setCourseMode(true); setNight(true); setSeed(Math.floor(Math.random() * 1e9)); setHoles(emptyHoles());
    roundId.current = "night-" + Math.random().toString(36).slice(2, 8); setHoleIdx(0); setSheet(null);
    setChip({ text: `Glow Golf: 9 crossover holes under the lights, par ${getGeos().reduce((t, g) => t + g.hole.par, 0)}. Holes 2–4 are dark tonight.`, key: Date.now() });
  };
  const leaveNight = () => { if (!night && !tiger && !duel?.map) return; setCourseMode(false); setNight(false); setFrozen(false); setChip(null); };
  const startQuick = (n: 9 | 18, back: boolean) => { keepMine();
    clearResume();
    betweenGo.current = null; setBetween(null);
    if (event) endEvent(); leaveNight(); setChip(null); setFinishedScore(null); setCourseMode(false); setBackNine(back); setTrial(false); setHomeMenu("main");
    setHoles(n === 9 ? emptyHoles().slice(0, 9) : emptyHoles()); roundId.current = (n === 9 ? (back ? "back9-" : "front9-") : "") + Math.random().toString(36).slice(2);
    setHoleIdx(0); setBall(freshBall(holeCtx(back ? 9 : 0, teeIdx))); setSheet(null);
  };
  const startArcade = (id:number) => { keepMine();
    const mode=arcade[id];
    startQuick(9,false);
    roundId.current="arcade-"+id+"-"+Math.random().toString(36).slice(2);
    setSeed(Math.floor(Math.random()*1e9));
    setHoles(emptyHoles().slice(0,mode.holes.length));
    const first=holeCtx(mode.holes[0]-1,teeIdx);
    const b=freshBall(first);
    setBall(b); setS(autoSetup(first,b,challengeBag(bagToClubs(prof.bag),id),wind,diff));
    setChip({text:mode.detail,key:Date.now()});
  };
  const startSpecial = (kind: "nwp28"|"sugar"|"hz30", index: number) => { keepMine();
    startQuick(kind==="sugar"?9:18,false);
    if(kind!=="sugar") setCourseMode(kind==="hz30" ? 3 : index);
    roundId.current = kind+"-"+index+"-"+Math.random().toString(36).slice(2);
    setSeed(Math.floor(Math.random()*1e9));
    setBall(freshBall(holeCtx(0,teeIdx)));
    setChip({text:kind==="sugar"?schools[index][3]:kind==="hz30"?"The $1 million makeover. Watch for tall golden grass: it costs you distance.":routes[index].detail,key:Date.now()});
  };
  const startVersus = (kind: VersusKind, i: number) => { keepMine();
    const v = versus(`${kind}-${i}-x`)!; startQuick(v.holes, false);
    roundId.current = `${kind}-${i}-${Math.random().toString(36).slice(2)}`;
    setSeed(Math.floor(Math.random() * 1e9)); setBall(freshBall(holeCtx(0, teeIdx)));
    setChip({ text: kind === "skins" ? "Skins against Brock, Scotty and Wes. Low score alone wins the hole. Ties carry over." : kind === "points" ? `Stableford. Bogey 1, par 2, birdie 3, eagle 4. Beat ${v.holes * 2}.` : kind === "nassau" ? `Nassau vs ${v.foe.name}. Front, back and all 18, a point each.` : kind === "cup" ? "Twin State Cup: four-ball on 1–4, singles on 5–9. New Hampshire needs more points than Vermont." : `${v.title}. ${v.foe.line}`, key: Date.now() });
  };
  const [awayAt, setAwayAt] = useState<AwayCourse>(AWAY[0]), awayBack = useRef<"quick" | "bonus">("bonus"), fromMap = useRef(false), [mapBar, setMapBar] = useState(false); // the menu Play Away was opened from
  useEffect(() => setMapBar(false), [homeMenu]);
  const startAway = (c: AwayCourse, game: AwayGame, foe: number, layout: AwayLayout) => { keepMine();
    const id = awayId(c.id, game, foe, layout), r = awayRound(id); if (!r) return;
    startQuick(18, false); if (!teeOffAway(r)) { setChip({ text: "That course didn't load. Try again.", key: Date.now() }); return; }
    setIntro(false); setHoles(emptyHoles()); setLadies(false);
    roundId.current = id + Math.random().toString(36).slice(2); setSeed(Math.floor(Math.random() * 1e9)); setBall(freshBall(holeCtx(0, teeIdx)));
    setChip({ text: `${c.name}. ${versus(roundId.current)?.title.split(" · ")[0] ?? layoutName(c, layout)}, ${TEES[teeIdx]} tees.`, key: Date.now() });
  };
  const startMajor = (tag: string, round: number) => {
    const set = setupOf(tag), id = majorId(tag, round), r = awayRound(id); if (!r) return;
    startQuick(18, false); if (!teeOffAway(r)) { setChip({ text: "That course didn't load. Try again.", key: Date.now() }); return; }
    setIntro(false); setHoles(emptyHoles()); setLadies(false); setTeeIdx(set.tee); setDiff(DIFFS[set.diff]); setGimme(set.diff < 2);
    roundId.current = id + Math.random().toString(36).slice(2, 9); setSeed(set.seed); setBall(freshBall(holeCtx(0, set.tee, majorPin(round, 0, getGeos()[0].hole.pins.length))));
    setChip({ text: `Round ${round + 1} of 4. ${round === 1 ? "The cut comes after this one." : round === 3 ? "Final round." : `${TEES[set.tee]} tees, ${DIFFS[set.diff]}.`}`, key: Date.now() });
  };
  const roadHome = () => { setSheet(null); setHomeMenu("main"); setHome(true); setRoadOpen(true); };
  const keepRoad = (r: Road | undefined) => { const gone = !r || r.fresh; if (gone && roadEv && !finishedScore) { clearResume(); setHoles(emptyHoles()); roundId.current = Math.random().toString(36).slice(2); setHoleIdx(0); setCourseMode(false); } if (gone) setRoadLast(null); save.road = r; setRoad(r); persist(save); };
  const startRoad = async (ev: RoadEvent) => {
    if (!road || roadBusy || !canRoad(road, ev)) return; const id = roadId(ev), r = awayRound(id); if (!r) return;
    if (ev.course !== "newport") { setRoadBusy("Getting the course ready"); try { await loadAway(ev.course); } catch { setRoadBusy(""); setChip({ text: "That course didn't load. Check your signal and try again.", key: Date.now() }); return; } setRoadBusy(""); }
    startQuick(18, false); if (!teeOffAway(r)) return; setRoadOpen(false); setRoadLast(null); setHome(false);
    setIntro(false); setHoles(emptyHoles().slice(0, r.order.length)); roundId.current = id + Math.random().toString(36).slice(2); setSeed(Math.floor(Math.random() * 1e9)); setBall(freshBall(holeCtx(0, ev.tee)));
    cutSeen.current = null; walked.current = ""; const tell = () => setChip({ text: ev.nat ? `${ev.name}. Take fewer strokes than ${roadBoard(road, ev, [], []).mate.name} to win a hole.` : `${ev.name}. ${ev.field} players, ${TEES[ev.tee]} tees. Every shot uses the swing meter.`, key: Date.now() });
    if (ev.big && !ev.nat && films) { const gs = getGeos(), k = cIdx(ev.id === "t21" ? 16 : r.order.length - 1), q = holeCtx(k, ev.tee); /* Gator Basin opens on its island green */ setFilm({ kind: "open", g: gs[k], cup: q.cup, course: ev.course, x: filmOpening(road, ev, ev.course === "newport" ? "Newport Golf Club" : awayCourse(ev.course)?.name ?? ev.name), then: tell }); } else tell();
  };
  const nextMajor = () => { const st = loadMajor(), b = st && majorBoard(st); if (st && b && b.next !== null) { setHome(false); setHomeMenu("main"); startMajor(st.tag, b.next); } else { setHome(true); setSheet("major"); } };
  const seasonOf = (v: Invite) => { const far = v.venue ? celebRounds() : [], card = far.find((r) => invite(r.id)?.season?.tag === v.season?.tag); return seasonState(v, v.venue ? far : save.rounds, v.venue ? (card?.pars ?? []).map((par, k) => ({ n: k + 1, par })) : dayGeos().map((g) => ({ n: g.hole.n, par: g.hole.par })), coursePar(v.venue)); };
  const startInvite = async (ids: number[], n: 9 | 18, kind: InviteKind = "stroke", tag = "", round = 1, tee = teePref, venue = "") => {
    const code = inviteId(ids, n, tee, kind, tag, round, venue), v = invite(code)!, at = awayRound(code + "x");
    if (at) { try { await loadAway(venue); } catch { setHome(true); setSheet("invite"); setInviteMsg("That course didn't load. Check your signal and try again."); return; } }
    setInviteMsg(""); startQuick(at ? 18 : n, false); if (at) { if (!teeOffAway(at)) return; setIntro(false); setHoles(emptyHoles().slice(0, at.order.length)); setLadies(false); }
    if (kind === "season") { keepSeason(code); if (tee !== teeIdx) { setTeeIdx(tee); setLadies(false); } } // a season keeps the tees it started on
    roundId.current = code + Math.random().toString(36).slice(2);
    setSeed(inviteSeed(v) ?? Math.floor(Math.random() * 1e9)); setBall(freshBall(holeCtx(0, tee)));
    const nm = shortNames(ids);
    setChip({ text: kind === "scramble" ? `Two-man scramble: you and ${GUESTS[ids[0]].name} against ${nm[1]} & ${nm[2]}. You both hit, the team plays the better ball.` : kind === "season" ? `Round ${round} of 4. 10 points for a win.` : `${venueName(venue)}, ${n} holes. Lowest score wins. Tap the scores for the leaderboard.`, key: Date.now() });
  };
  const newSeason = (ids: number[], n: 9 | 18, venue = "") => startInvite(ids, n, "season", Date.now().toString(36).slice(-8), 1, teePref, venue);
  /** Same mode, same settings, new round. */
  const playAgain = () => {
    const f = finishedScore; if (!f) return; const id = f.again, v = invite(id), m = /^(match|rival|cup|skins|nassau|points|nwp28|hz30|sugar|arcade|tour)-(\d+)-/.exec(id), i = m ? +m[2] : 0;
    if (v?.season) { const st = seasonOf(v); if (st.next === null) { setHome(true); setSheet("invite"); return; } setHome(false); startInvite(v.ids, v.holes, "season", v.season.tag, st.next, v.tee, v.venue); return; }
    setHome(false);
    if (majorRound(id)) { nextMajor(); return; }
    if (v) { void startInvite(v.ids, v.holes, v.kind, "", 1, teePref, v.venue); return; }
    const aw = awayRound(id);
    if (aw) startAway(aw.course, aw.game, aw.foe, aw.layout);
    else if (f.ev) startEvent(f.ev);
    else if (m) { if (m[1] === "nwp28" || m[1] === "hz30" || m[1] === "sugar") startSpecial(m[1], i); else if (m[1] === "arcade") startArcade(i); else if (m[1] === "tour") startTour(i); else startVersus(m[1] as VersusKind, i); }
    else if (id.startsWith("frozen-")) startFrozen(); else if (id.startsWith("night-")) startNight(); else if (/^(trial27|hz27)-/.test(id)) startTrial();
    else if (id.startsWith("front9-")) startQuick(9, false); else if (id.startsWith("back9-")) startQuick(9, true); else startQuick(18, false);
  };
  const againLabel = () => { if (finishedScore && majorRound(finishedScore.again)) { const st = loadMajor(), n = st ? majorBoard(st).next : null; return n === null ? "See the final board" : `Play round ${n + 1}`; } const v = finishedScore ? invite(finishedScore.again) : null; if (!v?.season) return "Play again"; const n = seasonOf(v).next; return n === null ? "See the season" : `Play round ${n}`; };
  const startTour = (i: number) => { keepMine();
    startQuick(18, false); setCourseMode("tiger");
    roundId.current = "tour-" + i + "-" + Math.random().toString(36).slice(2);
    setSeed(Math.floor(Math.random() * 1e9)); setBall(freshBall(holeCtx(0, teeIdx)));
    setChip({ text: `${tourEvent(roundId.current)}. 40 players, Black tees.`, key: Date.now() });
  };
  const startTrial = () => { keepMine();
    startQuick(18, false); setTrial(true); setCourseMode(ROUTE_2027); roundId.current = "hz27-0-" + Math.random().toString(36).slice(2);
    setBall(freshBall(holeCtx(9, teeIdx)));
    setChip({ text: "Horizon Golf 2027: shorter forward tees and better sand. The back nine plays first.", key: Date.now() });
  };
  const startFrozen = () => { keepMine();
    startNight(); setFrozen(true); setCourseMode("frozen");
    roundId.current = "frozen-" + Math.random().toString(36).slice(2, 8);
    setChip({ text: `Frozen Open · 2027 Newport Winter Carnival: 9 holes on snow, par ${frozenGeos().reduce((t, g) => t + g.hole.par, 0)}. Greens are covered for winter, so you putt on ice.`, key: Date.now() });
  };
  const startEvent = (ev: Event | DailyEvent) => { keepMine();
    if ("dateKey" in ev && golfer.done.includes(dailyKey(ev.dateKey))) return;
    clearResume();
    setFinishedScore(null); leaveNight(); setCourseMode(false); // a PGA Tour round leaves the black-tee course loaded
    if (!preEvent.current) preEvent.current = { tee: teeIdx, diff, gimme };
    setBackNine(false); setTrial(false); setEvent(ev); setTeeIdx(ev.tee); setDiff(ev.diff); setGimme(ev.diff === "Beginner" || ev.diff === "Amateur");
    setSeed(ev.seed); setHoles(emptyHoles().slice(0, ev.holes));
    roundId.current = ("dateKey" in ev ? dailyRoundId(ev.dateKey) + "-" : roundPrefix(ev)) + Math.random().toString(36).slice(2, 8);
    if (weeklyKind(ev.id)?.kind === "club3") setS((cur) => ({ ...cur, clubIdx: 0, manualClub: false })); // the bag shrinks to three clubs
    setHoleIdx(0); setHome(false); setSheet(null);
    setChip({ text: `${ev.name}: ${ev.holes} holes, ${TEES[ev.tee]} tees, ${ev.diff}. ${EVENTS.some((e) => e.id === ev.id) ? "Top three needs" : "Target"} ${fmtToPar(ev.target)}.`, key: Date.now() });
  };
  function endEvent() {
    const pe = preEvent.current; preEvent.current = null; setEvent(null);
    if (pe) { setTeeIdx(pe.tee); setDiff(pe.diff); setGimme(pe.gimme); }
    setSeed(Math.floor(Math.random() * 1e9));
  }
  const quitEvent = () => { clearResume(); endEvent(); setHoles(emptyHoles()); roundId.current = Math.random().toString(36).slice(2); setHoleIdx(0); setSheet(null); };

  const nudge = (d: number) => setS((cur) => putt ? { ...cur, puttFt: Math.max(1, Math.min(120, cur.puttFt + d)) } : { ...cur, power: Math.max(20, Math.min(MAX_POWER, cur.power + d * 5)) });
  const pickClubManual = (i: number | null) => {
    if (i === null) setS(autoSetup(h, ball, clubs, wind, diff, true));
    else setS((cur) => ({ ...cur, clubIdx: i, manualClub: true, power: 100, puttFt: clubs[i].id === "P" ? Math.max(1, Math.round(dist(ball.pos, ownPace(diff) ? h.cup : cur.aim) * 3)) : cur.puttFt }));
    setSheet(null);
  };

  // ---- putting pace bar (option B): drag to set roll distance in feet; tick = cup distance ----
  const cupFt = Math.max(1, Math.round(toPin * 3));
  const elevation = putt && onGreen && diff !== "Tour" && toPin < 45 && puttReadMode !== "off"
    ? puttElevationInfo(h.g, ball.pos, h.cup, wind.greenFrictionMult ?? 1) : null;
  const slopeLabel = elevation && (elevation.inches ? `${Math.abs(elevation.inches)} in ${elevation.inches > 0 ? "uphill" : "downhill"}` : "Level");
  const guideFt = elevation && (diff === "Beginner" || diff === "Amateur") ? Math.round(elevation.playsFt) : null;
  const shownPace = dragPace ?? s.puttFt;
  const shownFeet = Math.round(shownPace);
  const [barDragMax, setBarDragMax] = useState<number | null>(null);
  const barMax = barDragMax ?? Math.min(120, Math.max(20, Math.ceil(Math.max(cupFt * 1.6, guideFt ?? 0, shownPace) / 10) * 10));
  const paceFromY = (el: HTMLElement, y: number) => {
    const r = el.getBoundingClientRect(); const f = 1 - (y - r.top) / r.height;
    const ft = Math.max(1, Math.min(barMax, Math.round(f * barMax)));
    setS((cur) => ({ ...cur, puttFt: Math.min(120, ft) }));
  };
  const barDown = (e: ReactPointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); setBarDragMax(barMax); paceFromY(e.currentTarget, e.clientY); };
  const barMove = (e: ReactPointerEvent<HTMLDivElement>) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) paceFromY(e.currentTarget, e.clientY); };

  const caddieKey = `${holeIdx}|${ball.pos[0].toFixed(1)},${ball.pos[1].toFixed(1)}|${ball.strokes}|${shape}|${caddieWeatherCacheKey(cond)}`;
  const openCaddie = () => {
    setSheet("caddie");
    if (advice?.key === caddieKey) return; // cached for this spot
    setAdvice({ key: caddieKey, a: null });
    setTimeout(() => setAdvice({ key: caddieKey, a: caddieAdvice(h.g, ball, lieForShot(ball), clubs, wind, h.cup, shape) }), 30); // let the sheet paint first
  };
  const applyAdvice = (a: Advice) => { setS((cur) => ({ ...cur, aim: a.aim, clubIdx: a.idx, power: a.power, manualClub: true })); setSheet(null); };

  // ---- My Bag: first-run setup + editing ----
  const [intro,setIntro]=useState(false)
  const [flyAsk,setFlyAsk]=useState(false) // "skip the rest?" after a skipped flyover
  const flyOff=useRef<string|null>((()=>{try{return localStorage.getItem('newport-fly-off')}catch{return null}})()) // the round whose flyovers are off
  const [autoIntro,setAutoIntro]=useState(()=>{try{return localStorage.getItem('newport-heritage-auto')!=='off'}catch{return true}})
  const visited=useRef(new Set<number>(resume ? [courseHoleIdx] : []))
  const [setupOpen, setSetupOpen] = useState<boolean>(false); // bag setup waits until the player leaves the main menu
  const [home, setHome] = useState(() => !(goStraight() && resume)); // main menu on launch
  const menuNow = useRef(homeMenu); menuNow.current = homeMenu;
  // The menu shows what's waiting. Looked up when it opens, then once in a while.
  useEffect(() => {
    if (!home && !theirs || sheet) return; let live = true; const look = () => { if (document.hidden || !matches().length && !myBelts().length) return; void watchBelts().catch(() => { /* next look */ }).then(() => matchStates(duelNow.current?.code)).then((l) => { if (!live) return; setStates(l); const c = duelNow.current?.code; if (home && c && l.some((x) => x.code === c && x.gone)) { const at = menuNow.current; clearResume(); startQuick(18, false); setHomeMenu(at); } }); }; // an invite that ran out is put away
    look(); const t = window.setInterval(look, 45_000); document.addEventListener("visibilitychange", look); return () => { live = false; window.clearInterval(t); document.removeEventListener("visibilitychange", look); };
  }, [home, theirs, !!sheet]);
  // On the result, listen a while for a friend asking to go again.
  useEffect(() => {
    setAsked(!!duel?.next); if (!duel?.done || !duel.code || home) return; const code = duel.code, end = Date.now() + 600_000; let live = true;
    const t = window.setInterval(() => { if (document.hidden || Date.now() > end) return; void pull(code).then((s) => { if (!live || !s) return; if (s.d.next) setAsked(true); takeIn(s); if (net.current.unsent) void syncNow.current(); }).catch(() => { /* next time */ }); }, 4000); return () => { live = false; window.clearInterval(t); };
  }, [duel?.code, duel?.done, home]); // eslint-disable-line react-hooks/exhaustive-deps
  // Keep the screen lit during a match on two phones, where nobody may touch it for a minute.
  const lit = !!duel?.code && !duel.done && !home;
  useEffect(() => {
    const w = (navigator as { wakeLock?: { request(k: "screen"): Promise<{ release(): Promise<void> }> } }).wakeLock; if (!lit || !w) return; let lock: { release(): Promise<void> } | null = null, live = true;
    const hold = () => { if (!document.hidden) void w.request("screen").then((l) => { if (live) lock = l; else void l.release(); }).catch(() => { /* low battery, or not allowed */ }); };
    hold(); document.addEventListener("visibilitychange", hold); return () => { live = false; document.removeEventListener("visibilitychange", hold); void lock?.release().catch(() => {}); };
  }, [lit]);
  // A shot was in the air when the page closed: it flies again and counts.
  const replayed = useRef(false);
  useEffect(() => {
    const k = resume?.shot; if (!k || home || replayed.current || resumeHole.current !== resume) return; replayed.current = true;
    const out = finishShot(shotInput(clubs[k.s.clubIdx] ? k.s : s), k.r); if (k.note) out.chip += " · " + k.note;
    launch(out, k.mate ?? null, true);
  }, [home]); // eslint-disable-line react-hooks/exhaustive-deps
  // Add to Home Screen: Chrome/Android offer a real install prompt; iPhone Safari needs Share > Add to Home Screen.
  const [installEvt, setInstallEvt] = useState<{ prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> } | null>(null);
  const standalone = isApp(), packed = !!pack();
  useEffect(() => {
    const onPrompt = (e: globalThis.Event) => { e.preventDefault(); setInstallEvt(e as unknown as { prompt: () => Promise<void> }); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
    const fresh = setTimeout(() => void refresh(), 15000);
    return () => { clearTimeout(fresh); window.removeEventListener("beforeinstallprompt", onPrompt); };
  }, []);
  useEffect(() => { if (!home && prof.bag.length === 0 && !roadRound(roundId.current)) setSetupOpen(true); }, [home, prof.bag.length]);
  useEffect(() => { void flushOut(resume?.duel?.code).catch(() => { /* next time */ }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const again = () => { if (!document.hidden && Date.now() - pinged.current > 60_000) friendsPing(); }; document.addEventListener("visibilitychange", again); if (home) again(); return () => document.removeEventListener("visibilitychange", again); }, [home, login?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [checking, setChecking] = useState(() => !!playCode && !cupCode && !matches().some((x) => x.code === playCode)); // is this invite still good?
  useEffect(() => { if (!checking) return; const t = window.setTimeout(() => setChecking(false), 5000); void fateOf(playCode).then((f) => { if (f) { setDead(f); setSheet(null); } }).catch(() => { /* no signal: the invite page says so */ }).then(() => { clearTimeout(t); setChecking(false); }); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (cupCode) setSheet("cup"); else if (playCode) setSheet("h2h"); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- opened from a friend's invite
  useEffect(() => { const on = () => { if (/[#&](cup|play)=/.test(location.hash)) location.reload(); }; window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []); // a new invite tapped while the game was already open
  useEffect(() => { if (login && sheet === "join") setSheet(standalone ? null : "install"); }, [login?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [homeTip, setHomeTip] = useState("Play Newport Golf Club, hole by hole.");
  const [drv, setDrv] = useState<number>(prof.bag.find((b) => b.id === "D")?.carry ?? 230);
  const [draft, setDraft] = useState<BagEntry[]>(() => (prof.bag.length ? prof.bag : bagFromDriver(230)));
  const [showAll, setShowAll] = useState(false);
  const saveBag = (bag: BagEntry[]) => {
    const clean = tidyBag(bag);
    const p = profileByName(save, PLAYER); p.bag = clean;
    const n = { ...save }; setSave(n); persist(n);
    setS(autoSetup(h, ball, clubsFor(clean), wind, diff));
    setDraft(clean); if (setupOpen) setHome(false); setSetupOpen(false); setSheet(null);
  };
  // The 1, 2, 3 on the swing meter goes away after 3 rounds.
  const knows = useMemo(() => knowsMeter(save.rounds), [save.rounds, save.rounds.length, holeIdx, home, islandOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  const [coachOff, setCoachOff] = useState(false), coach = useMemo(() => !coachOff && swingMode === "Meter" && wantsCoach(save.rounds, golfer.xp), [coachOff, swingMode, save.rounds, golfer.xp, ball.strokes, holeIdx, home]); // eslint-disable-line react-hooks/exhaustive-deps
  // At the turn of an 18-hole round: one tip from the front nine's swings.
  const turnTold = useRef(""), nineIn = holes.length === 18 && holes.filter((x) => x.score !== null).length === 9;
  useEffect(() => { const id = duel ? `${duel.id}-${duel.turn}` : roundId.current; if (!nineIn || home || locked || ball.strokes > 0 || turnTold.current === id) return; turnTold.current = id; const tip = habitTip(id, 0); if (tip) setChip({ text: `At the turn. ${tip}`, key: Date.now() }); }, [nineIn, holeIdx, home, locked]); // eslint-disable-line react-hooks/exhaustive-deps
  const habitLine = () => { const tip = habitTip(finishedScore && !duel ? finishedScore.id : duel ? `${duel.id}-${duel.seat ?? 0}` : "", holes.length > 9 ? 1 : 0); return tip ? <p className="habit-tip"><b>Your swing meter</b>{tip}</p> : null; };
  // First time out: how to play, once the first tee is showing. A guest gets it once a visit, at the start of a round.
  const [walk, setWalk] = useState<"" | "first" | "again">(""), [news, setNews] = useState(() => true);
  useEffect(() => { if (home || setupOpen || intro || flyAsk || flight || sheet || locked || walk || ball.strokes > 0 || holes.some((x) => x.score !== null) || !wantsWalk(!!login, golfer.xp > 0 || roundsDone(save.rounds) > 0)) return; const t = setTimeout(() => setWalk("first"), 350); return () => clearTimeout(t); }, [home, setupOpen, intro, flyAsk, flight, sheet, locked]); // eslint-disable-line react-hooks/exhaustive-deps
  const endWalk = () => { walkSeen(); setWalk(""); };
  // After 5 rounds, back on the main menu: one short survey, asked once.
  useEffect(() => { if (home && !sheet && !setupOpen && homeMenu === "main" && !walk && !surveyDone() && roundsDone(save.rounds) >= AFTER && (!navigator.webdriver || localStorage.getItem("newport-walk-test") === "1")) { const t = setTimeout(() => setSheet((c) => c ?? "survey"), 900); return () => clearTimeout(t); } }, [home, sheet, setupOpen, homeMenu, walk]); // eslint-disable-line react-hooks/exhaustive-deps
  const surveyGame = () => { const [e, l, n] = missMix(); return { up: UP, r: roundsDone(save.rounds), m: swingMode, d: DIFFS.indexOf(diff), w: innerWidth, h: innerHeight, e, l, n, in: login ? 1 as const : 0 as const }; };
  // What the invite is for, so the first page can say it, and nobody sets up a golfer for a tournament that's gone or full.
  const [peek, setPeek] = useState("");
  const [cupPeek, setCupPeek] = useState<{ code: string; b: Peek | null } | null>(null);
  const invited = cupPeek?.code === cupCode ? cupPeek.b : null, detour = useRef<Sheet>(null);
  /** Opened an invite with no golfer yet: that comes first. */
  const cupOpen = sheet === "cup" && cupPeek?.code === cupCode && !(!cupPeek.b || over(cupPeek.b.cup) || cupPeek.b.rows.length >= MAX_CUP) && !inGroup(cupCode), playOpen = sheet === "h2h" && (!!playCode && !matches().some((x) => x.code === playCode) || (joinTab || !!palTo) && !cupCode);
  /** Someone invited who isn't signed in: suggest the Home Screen and a login. Both can be skipped. */
  const needLogin = home && !setupOpen && !login && (cupOpen || playOpen), [browserOk, setBrowserOk] = useState(() => skipped(cupCode || playCode)), gate = needLogin && !joinTab && !palTo && !checking && (!!cupCode || !!playCode) && !standalone && !browserOk && onPhone();
  useEffect(() => { if (standalone && (cupCode && inGroup(cupCode) || playCode && matches().some((x) => x.code === playCode))) useUpInvite(cupCode || playCode); }, [duel?.code, sheet, home]); // eslint-disable-line react-hooks/exhaustive-deps -- once they're in, the icon's own address stops opening it
  const [seenEnd, setSeenEnd] = useState(false), deadCup = !!cupCode && !playCode; // a group link for something that has ended, opened by someone who wasn't in it
  useEffect(() => { if (sheet !== "cup" || seenEnd || !home || !/[#&]cup=/.test(location.hash) || cupPeek?.code !== cupCode || inGroup(cupCode)) return; if (!cupPeek.b) setDead({ why: "gone", host: "", on: false }); else if (over(cupPeek.b.cup)) setDead({ why: "over", host: cupPeek.b.cup.by, on: true }); else return; setSheet(null); }, [cupPeek, sheet]); // eslint-disable-line react-hooks/exhaustive-deps
  const noInvite = () => { if (standalone && (cupCode || playCode)) useUpInvite(cupCode || playCode); setSheet(null); setPlayCode(""); setCupCode(""); setJoinTab(false); if (location.hash) history.replaceState(null, "", location.pathname + location.search); };
  const needGolfer = home && !setupOpen && !checking && prof.bag.length === 0 && (cupOpen || playOpen || sheet === "cupnew" || sheet === "leaguenew" || sheet === "beltnew" || sheet === "h2h" && !playCode);
  const [cardMsg, setCardMsg] = useState(false), [cardName, setCardName] = useState<string | null>(null), saveAs = (cardName ?? myName).trim();
  const saveCard = login ? (cardMsg ? <p className="save-card ok" role="status"><b>Saved, {login.name}</b>Your golfer, bag, colors and matches are on your account now. Sign in on any phone to pick up where you left off.</p> : null) : <section className="save-card"><h4>Save your golfer</h4><p>Make a free account so your golfer, bag, colors and results aren't lost. All it takes is a name and a PIN.</p>
    <label>Name<input value={cardName ?? myName} maxLength={20} autoComplete="username" onChange={(e) => setCardName(e.target.value)} /></label><label>PIN, 4 to 8 digits<input value={cPin} inputMode="numeric" type="password" maxLength={8} autoComplete="new-password" onChange={(e) => setCPin(e.target.value.replace(/\D/g, ""))} /></label>
    {cMsg && <p role="alert">{cMsg}</p>}<button type="button" className="primary" disabled={cBusy || cPin.length < 4 || !saveAs} onClick={() => { setCName(saveAs); setCardMsg(true); void doCareer("create", saveAs); }}>{cBusy ? "One moment…" : "Create my account"}</button></section>;
  const setDriver = (v: number) => { setDrv(v); setDraft(bagFromDriver(v)); };
  const editClub = (id: string, v: string) => setDraft((d) => d.map((b) => (b.id === id ? { ...b, carry: Math.max(30, Math.min(340, Number(v) || 0)) } : b)));
  const clubName = (id: string) => clubs.find((c) => c.id === id)?.name ?? id;
  const bagEditor = (
    <div className="bag-list">
      {draft.map((b) => (
        <Fragment key={b.id}><span>{clubName(b.id)}</span>
          <input type="number" inputMode="numeric" value={b.carry} onChange={(e) => editClub(b.id, e.target.value)} aria-label={clubName(b.id) + " carry yards"} /></Fragment>
      ))}
    </div>
  );

  const [ioText, setIoText] = useState(""); const [ioMsg, setIoMsg] = useState("");
  const showRead = diff === "Beginner" || diff === "Amateur";
  // Pro and Tour: no line, but three previews a round. One shows this aim and pace, and goes when either changes.
  const peekId = duel ? `${duel.id}-${duel.turn}` : roundId.current, peekNow = [peekId, holeIdx, ball.strokes, s.aim.join(), s.puttFt].join("|"), peeking = !showRead && putt && !flight && !ball.holed && peek === peekNow, vet = roadEv && road && roadBag(road) === "vet" ? 1 : 0, left = showRead ? 0 : previewsLeft(peekId, vet);

  useEffect(()=>{
    if(setupOpen || !prof.bag.length || home || sheet || flight || ball.strokes || night || away || duel || visited.current.has(courseHoleIdx))return
    visited.current.add(courseHoleIdx)
    if(autoIntro && flyOff.current!==roundId.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)setIntro(true)
  },[courseHoleIdx,setupOpen,autoIntro,flight,ball.strokes,night,home,sheet])
  const look = { putt, tee: ball.strokes === 0, feet: dist(ball.pos, h.cup) * 3, strokes: ball.strokes, par: h.par };
  const mapsFirst = (!!night || !!away) && !home; // in those rounds this is how you move between holes, so it stays on top
  // Music plays in the menus and while setting up a bag, never on a hole, in a side game or in the tee sheet.
  const [soundSay, setSoundSay] = useState(""), [tunes, setTunes] = useState(musicPref), inMenus = (home || setupOpen) && !flight && !islandOpen && !rangeOpen && !teeSheet && !tycoon;
  useEffect(() => { keepSound(sfx); }, [sfx]);
  const kit = (): Kit => ({ swing: swingPref, circle, look: screenLook, tempo: tempoPref(), needle: needle(), end: meterEnd(), tracer: pickedTracer() ?? 0, face: !!face, tv, slope: slopeView, calls, quip, crowd: crowdOn, music: tunes, films, buzz: haptics, big, sound: sfx });
  const useKit = (k: Kit) => { setSwingMode(k.swing); setMeterLook(k.circle ? "circle" : "bar"); setScreenLook(k.look); setLookPref(k.look); setTempoPref(k.tempo); setNeedle(k.needle); setMeterEnd(k.end); setTracer(k.tracer); pickFace(k.face); pickTv(k.tv); setSlopeView(k.slope); keepSlopeView(k.slope); pickCalls(k.calls); pickQuip(k.quip); pickCrowd(k.crowd); if (k.sound !== undefined) { if (k.sound) unlockSound(); setSfx(k.sound); } setTunes(k.music); setMusicPref(k.music); setFilms(k.films); keepFilms(k.films); setHaptics(k.buzz); pickBig(k.big); setPuttReadMode("flow"); };
  useEffect(() => { menuMusic(inMenus && sfx && tunes); }, [inMenus, sfx, tunes]); useEffect(() => () => menuMusic(false), []);
  // While the player reads the Quick round menu, work out the 10th tee's best line, so Back 9 opens without a wait.
  useEffect(() => { if (!home || homeMenu !== "quick" || away || !getGeos()[9]) return; const t = setTimeout(() => { const x = holeCtx(9, teeIdx); autoSetup(x, freshBall(x), clubs, wind, diff); }, 350); return () => clearTimeout(t); }, [home, homeMenu]); // eslint-disable-line react-hooks/exhaustive-deps
  // Counts rounds started and finished, without saying whose. See tally.ts.
  const begun = !home && !setupOpen && !theirs && (ball.strokes > 0 || holes.some((x) => x.score !== null)), allDone = duel ? duel.done || imIn(duel) : !!finishedScore;
  useEffect(() => { const id = duel?.id ?? roundId.current, mode = modeOf(id, { week: !!duel?.week && !cupIn, cup: !!cupIn }); if (allDone && !home) countRound("f", id, mode, false); else if (begun) countRound("s", id, mode, golfer.xp === 0 && roundsDone(save.rounds) === 0); }, [begun, allDone, home]); // eslint-disable-line react-hooks/exhaustive-deps
  const quiet: Moment = { level: 0, why: "" }, nat = roadEv?.nat && tourNow?.m && !ball.holed && !finishedScore ? tourNow.m : null, crowd = nat && crowdOn && !setupOpen && !home ? matchMoment(nat, holeIdx, look.putt, look.feet, look.strokes) : stakes && crowdOn && !setupOpen && !home && !intro ? crowdMoment(stakes, look) : quiet, crowdUp = sheet || hudOpen ? quiet : crowd;
  // The majors on television: a putt to win goes quiet and rolls in slow motion, roars come from the hole ahead, and there's a walk up the last.
  const bigDay = films && isMajor(roadEv) && !home && !setupOpen && !finishedScore && !!road, hush = bigDay && crowd.level === 3 && look.putt; hushed.current = hush;
  useEffect(() => { if (!bigDay || film || flight || ball.holed || holeIdx !== holesInRound - 1 || ball.lie !== "green" || walked.current === roundId.current) return; walked.current = roundId.current; const t = setTimeout(() => setFilm({ kind: "walk", g: h.g, cup: h.cup, course: roadEv!.course, line: walkLine(roadBoard(road!, roadEv!, holes, getGeos().map((g) => g.hole.par))), then: () => {} }), 500); return () => clearTimeout(t); }, [bigDay, ball, flight, holeIdx]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!bigDay || film || !crowdOn || ball.strokes || cutSeen.current?.k === holeIdx) return; const n = roarAt(road!, roadEv!, holes, getGeos().map((g) => g.hole.par)); if (!n) return; const t = setTimeout(() => { if (sfx) playReaction(n, 2); setChip({ text: n === "roar" ? "A roar from the hole ahead. Somebody did something big." : "Cheers from the hole ahead.", key: Date.now() }); }, 2600); return () => clearTimeout(t); }, [bigDay, holeIdx, !!film]); // eslint-disable-line react-hooks/exhaustive-deps
  const cheer = (out: ReturnType<typeof takeShot>) => {
    if (!(stakes || nat) || !crowdOn) return; const toPar = out.ball.strokes - h.par, end = !!stakes && stakes.left === 1 && stakes.last;
    const x = reaction(crowd.level, { holed: out.holed, toPar, score: out.ball.strokes, putt: !!out.r.putt, lie: out.r.lie, feet: dist(out.r.final, h.cup) * 3, penalty: out.r.penalty, won: nat ? out.holed && crowd.why === "Putt to win the match" : end && stakes!.even + toPar <= 0 });
    if (!x.kind) return; setBurst({ ...x, key: Date.now() }); if (x.kind === "roar" && x.big > 1) roared.current = Date.now(); if (sfx) playReaction(x.kind, x.big); if (haptics && x.kind === "roar") vibrate(x.big > 2 ? [40, 50, 40, 50, 90] : [30, 50, 40]);
  };
  // Messages about a shot or a new hole play inside the top card (HudSay clears them). The rest float for a moment. None block play.
  const inCard = !!chip && chip.shotHole === h && !setupOpen && !home;
  const sayEl = inCard && chip ? <HudSay key={chip.key} msg={{ text: chip.text, why: chip.why ? brief(chip.why) : "", call: chip.call }} hide={firstHole} onFrame={setSayKind} done={() => setChip((c) => c === chip ? null : c)} /> : null, footCls = inCard && sayKind ? "hud-foot saying" : "hud-foot";
  const whyOpen = lastShot && lastShot.h === holeIdx && !flight && !meterActive && canExplain(lastShot) ? () => { setChip(null); setSheet("why"); } : undefined;
  useLayoutEffect(() => { if (sayKind === "call") { const f = topStack.current?.querySelector<HTMLElement>(".hud-foot"), a = topStack.current?.getBoundingClientRect(), b = f?.getBoundingClientRect(); if (a && b) setFootTop(b.top - a.top + b.height / 2); } }, [sayKind, chip]);
  useEffect(() => { if (!chip || inCard) return; const t = setTimeout(() => setChip(null), chip.why || chip.call ? 6500 : 4500); return () => clearTimeout(t); }, [chip, inCard]);
  if (islandOpen) return <Suspense fallback={<div className="app" role="status" />}><IslandGreen clubs={bagToClubs(prof.bag)} tee={teeIdx} diff={diff} swingMode={swingMode} sfx={sfx} haptics={haptics} golfer={golfer} name={myName} ballColor={ballColor} steps={!knows} close={() => setIslandOpen(false)} /></Suspense>;
  return (
    <div className={(home && !setupOpen ? "app is-home" : "app") + (towerSlim ? " tower-slim" : "") + (duel && !home && sheet === "duel" ? " is-done" : "") + (away && !home ? " away-on" : "") + (roadEv && !home && !setupOpen ? " road-on" : "") + (hudOpen ? " hud-open" : "") + (meterActive ? " map-lock" : "") + (swingMode === "Meter" && !circle ? " bar-on" : "") + (circle && swingMode === "Meter" ? " circle-on" : "") + (crowdUp.level ? ` crowd-${crowdUp.level}` : "") + (hush && !sheet ? " hush" : "") + (burst && burst.kind === "roar" && !home ? ` roar-${burst.key % 2}` : "") + (finishedScore && (sheet === "scorecard" || sheet === "awards") ? " is-done" : "")} style={away && !home ? { "--c1": roadHue?.c1 ?? away.course.c1, "--c2": roadHue ? shade(roadHue.c1, 1.45) : away.course.c2, "--ink": roadHue ? "#ffffff" : away.course.ink, "--hi": away.course.hi, "--bf": away.course.font } as CSSProperties : undefined}>
      {tycoon && <Suspense fallback={<div className="road" role="status" />}><Tycoon sound={sfx} close={() => setTycoon(false)} /></Suspense>}
      {teeSheet && <iframe className="tee-sheet" src="./teesheet.html" title="Newport Tee Sheet Simulator"/>}
      {rangeOpen && <Suspense fallback={<div role="status">Loading range…</div>}><SmashRange close={()=>setRangeOpen(false)}/></Suspense>}
      {intro && !flight && !night && !away && <Heritage hole={courseHoleIdx} tee={teeIdx} cup={h.cup} onDone={(ended)=>{setIntro(false);if(!ended && holeIdx<holesInRound-1)setFlyAsk(true)}}/>}
      {foul && !home && !setupOpen && !sheet && <div key={foul.key} className="foul" role="alert"><small>{foul.why}</small><b>Penalty</b><strong>+{foul.n} {foul.n === 1 ? "stroke" : "strokes"}</strong><span>{foul.next}</span></div>}
      {faceAsk && !home && !flight && !meterActive && !sheet && !locked && !ball.holed && <div className="fly-ask" role="dialog" aria-modal="true" aria-label="Clubface picture"><div><b>See your clubface after each shot?</b><p>It shows why the ball went left or right. You can switch it in Options.</p><button type="button" className="yes" onClick={() => pickFace(true)}>Yes, show me</button><button type="button" onClick={() => pickFace(false)}>No thanks</button></div></div>}
      {walk && (walk === "again" || !home && !setupOpen) && <Walkthrough replay={walk === "again"} guest={!login} done={endWalk} account={() => { endWalk(); setCMsg(""); setSheet("career"); }} s={{ swing: roadEv ? "Meter" : swingMode, setSwing: setSwingMode, lockSwing: !!roadEv, face: { on: !!face, set: pickFace }, advice: { on: useHabit, set: pickHabit }, weather: weatherMode, setWeather: setWeatherMode, lockWeather: !!event || !!duel, read: puttReadMode, setRead: setPuttReadMode, gimme: { on: gimme, set: setGimme, off: !!event || !!roadEv || !!duel || diff === "Tour" }, tv: { on: tv, set: pickTv }, diff, fly: { on: autoIntro, set: (on) => { setAutoIntro(on); try { localStorage.setItem("newport-heritage-auto", on ? "on" : "off"); } catch { /* this visit only */ } } }, calls: { on: calls, set: pickCalls }, sound: { on: sfx, set: setSfx }, crowd: { on: crowdOn, set: pickCrowd }, buzz: { on: haptics, set: setHaptics, off: typeof navigator.vibrate !== "function" } }} />}
      {flyAsk && !home && !flight && <SkipAsk yes={()=>{flyOff.current=roundId.current;try{localStorage.setItem('newport-fly-off',roundId.current)}catch{/* this visit only */}setFlyAsk(false)}} no={()=>setFlyAsk(false)}/>}
      {fly !== null && !flight && <Heritage hole={fly} tee={teeIdx} cup={dayGeos()[fly].center} geos={dayGeos()} onDone={() => setFly(null)} />}
      <MapCanvas tv={tv} h={h} ball={ball} clubs={clubs} s={s} wind={wind} diff={diff} shape={shape} boost={boost}
        flight={flight} onImpact={onImpact} onFlightDone={onFlightDone} onAim={onAim} onPuttPreview={setDragPace} onLine={() => { if (haptics && typeof navigator.vibrate === "function") vibrate(14); else if (sfx) playLine(); }} showRead={showRead} peek={peeking} puttReadMode={puttReadMode} ballColor={duel ? DUEL_COLORS[duel.turn] : ballColor} tracer={tracerHex(duel && duel.seat !== undefined && duel.turn !== duel.seat ? duel.players[duel.turn].tr : pickedTracer())} still={locked} others={duel?.players.flatMap((p, i) => duel.by !== "own" && i !== duel.turn && p.ball && !(p.holes[duel.hole].score !== null) ? [{ pos: p.ball.pos, color: DUEL_COLORS[i], name: p.name }] : [])} onSide={roadEv || duel ? (l, slim) => { setTowerLeft(l); setTowerSlim(slim); } : undefined} night={night} frozen={frozen} zoom={!putt ? 1 : flight || ball.holed ? Math.min(5, puttZoom) : puttZoom} meter={(swingMode === "Meter") && (circle ? "circle" : true)} scenery={!home && !setupOpen} rain={cond.profileId === "light-rain"} gust={cond.gustMph} />
      {bravo && !home && <Celebrate c={bravo} sound={sfx} done={() => setBravo(null)} />}

      {crowdOn && !home && (pro >= 0 || maj || inv || roadEv?.big) && <Crowd m={crowdUp} burst={burst} sound={sfx} />}
      {/* Stack the result below the actual HUD height, even when expanded. */}
      <div className="top-stack" ref={topStack}>
      {!setupOpen && <button className={tiger?"hud tiger-hud":"hud"} onClick={() => setHudOpen(!hudOpen)} aria-expanded={hudOpen}>
        {duel?.map && <div className="away-tag hz-tag"><ModeMark id="maple" size={20} /><b>Horizon Golf 2030</b></div>}
        {duel?.week && !away && !duel.map && <div className="away-tag"><ModeMark id="weekly" size={20} /><b>{cupIn?.name ?? "Newport Weekly"}</b></div>}
        {away && <div className="away-tag"><ModeMark id={away.course.id} size={20} /><b>{crowd.level ? <CrowdLine m={crowd} /> : roadEv ? roadEv.name : maj ? `${MAJOR.name} · R${maj.round + 1}` : worldName(h.g) || away.course.name}</b></div>}
        <div className="hud-row">
          <span className="hud-hole"><b><i>{night ? (frozen ? "Frozen " : "Night ") : "Hole "}</i>{h.g.hole.n}</b><small>Par {h.par}</small></span>
          <span className={elevation ? "hud-dist has-putt-read" : "hud-dist"}><b>{fmtDist(toPin, onGreen)}</b><small>{putt ? (slopeLabel ? `${slopeLabel}${guideFt !== null ? ` · ~${guideFt} ft (est.)` : diff === "Pro" && elevation && Math.abs(elevation.inches) >= 2 ? elevation.inches > 0 ? " · hit it harder" : " · hit it softer" : ""}` : "to the cup") : `Aim ${Math.round(pl.raw)} · plays ${Math.round(pl.pl)}`}</small></span>
          <span className="hud-right"><b className="hud-score">{roadEv && tourNow ? backLine(tourNow) : fmtToPar(scoreTP)}</b>{turfNote && <small>{turfNote}</small>}</span>
        </div>
        {slopeView && putt && onGreen && diff !== "Tour" && toPin < 45 && !ball.holed && <SlopeView g={h.g} ball={ball.pos} cup={h.cup} words={diff !== "Pro"} />}
        <div className="hud-bar" aria-hidden="true"><i style={{ width: `${Math.max(2, Math.min(100, 100 * (1 - dist(ball.pos, h.cup) / Math.max(1, dist(h.tee, h.cup)))))}%` }} /></div>
        {!event && <div className={footCls + (whyOpen ? " asks" : "")} onClick={whyOpen}>{sayEl}<span>{inv && crowd.level ? <CrowdLine m={crowd} /> : night ? (frozen ? FROZEN_NAMES[h.g.hole.n - 1] : NIGHT_ROUTE[h.g.hole.n - 1]?.name) ?? "" : `${h.g.hole.yd[teeIdx]} yd · ${pro >= 0 ? "Black" : teeLabel(teeIdx, ladies)} tees`}</span><span>{ball.strokes ? `Shot ${ball.strokes + 1}` : "On the tee"}{whyOpen && <button type="button" className="hud-why" onClick={(e) => { e.stopPropagation(); whyOpen(); }}>Why?</button>}</span></div>}
        {challenge && <div className="arc-goal">{challenge.name} · {goal}</div>}
        {vs && vsState && <div className="arc-goal">{vs.kind === "match" || vs.kind === "rival" ? `${vs.foe.name} · ` : vs.kind === "skins" ? "Skins · " : vs.kind === "points" ? "Stableford · " : ""}{vsState.line}</div>}
        {pro >= 0 && <div className="arc-goal" style={{ background: PROS[pro].color, color: PROS[pro].accent }}>{crowd.level ? <CrowdLine m={crowd} /> : <>{PROS[pro].name} · {PROS[pro].nick}</>}</div>}
        {tiger && <div className="route-tag">{special.title}</div>}
        {team>=0 && <div className="school-tag" style={{background:schools[team][2],color:schools[team][1]}}>
          <SchoolMark i={team}/>{schools[team][0]} · {fmtToPar(teamTable.find(row=>row.i===team)!.total)} · Team
        </div>}
        {event && (() => {
          const delta = scoreTP - event.target, ladder = EVENTS.find((e) => e.id === event.id), st = ladder && holes.some((x) => x.score !== null) ? standing(ladder, holes.slice(0, event.holes).map((x) => x.score), dayGeos().map((g) => g.hole.par)) : null;
          const pace = st ? `${st.tied ? "T" : ""}${nth(st.place)} of ${FIELD_SIZE}` : ladder ? `Top 3: ${fmtToPar(event.target)}` : delta === 0 ? "On target" : delta < 0 ? `${-delta} under target` : `${delta} over target`;
          return <div className={footCls}>{sayEl}
            <span title={event.name}>{event.name} · {holeIdx + 1}/{event.holes}</span>
            <span className={`hud-ev-pace${(st ? st.place > 3 : delta > 0) ? " over" : ""}`}>{pace}</span>
          </div>;
        })()}
        {hudOpen && (
          <div className="hud-more">
            <div>{cond.profileName} · Wind {cond.windRangeLabel}{cond.gustMph > cond.mph ? ` (gusts ${cond.gustMph})` : ""}{cond.fromDeg !== null ? ` from ${cond.fromDeg}°` : ""} · {cond.tempF}°F · {cond.surface} turf</div>
            <div>Elevation {pl.dzFt >= 0 ? "+" : ""}{Math.round(pl.dzFt)} ft · wind {pl.windYd >= 0 ? "+" : ""}{Math.round(pl.windYd)}y · temp {pl.tempYd >= 0 ? "+" : ""}{Math.round(pl.tempYd)}y (Est.)</div>
            <div className="muted">{away ? cond.label.replace("Newport ", "") : cond.label}</div>
          </div>
        )}
      </button>}
      {!setupOpen && !home && majNow && !finishedScore && <MajorStrip b={majNow} open={() => { setHudOpen(false); setSheet("leaders"); }} />}
      {!setupOpen && !home && tourNow && roadEv && <Tower b={tourNow} left={towerLeft} away={meterActive || !!flight || ball.holed} open={() => { setHudOpen(false); setSheet("leaders"); }} />}
      {!setupOpen && !home && tourNow && !roadEv && <TourStrip b={tourNow} open={() => { setHudOpen(false); setSheet("leaders"); }} />}
      {!setupOpen && !home && duel?.week && weekRows && meKey && <WeekStrip title={cupIn?.name} rows={weekRows} me={meKey} left={towerLeft} away={meterActive || !!flight || ball.holed} open={() => { if (cupIn) { setCupCode(cupIn.code); setSheet("cup"); } else setSheet("week"); }} />}
      {!setupOpen && !home && duel && !duel.week && <DuelStrip idle={!ball.strokes} d={duel} pars={roundLayout().map((l) => l.par)} left={towerLeft} away={meterActive || !!flight || ball.holed} open={openScorecard} />}
      {!setupOpen && !home && duel && heard && !cover && !meterActive && <DuelSay key={heard.key} d={duel} from={heard.from} left={towerLeft} done={() => setHeard(null)} />}
      {!setupOpen && invState && inv && <InviteStrip v={inv} st={invState} open={() => { setHudOpen(false); setSheet("leaders"); }} />}
      {!setupOpen && hudOpen && <button type="button" className="hud-scorecard" onClick={openScorecard}>Scorecard</button>}

      {chip && !setupOpen && (!chip.shotHole || chip.shotHole === h) && <div className={inCard ? "chip told" : "chip"} key={chip.key} role="status">{chip.text}{chip.why && <em>{chip.why}</em>}{chip.call && <q>{chip.call}</q>}</div>}
      {inCard && sayKind === "call" && firstHole && <button type="button" className="say-hide" style={{ top: footTop }} aria-label="Hide commentary" onClick={() => { pickCalls(false); pickQuip(false); setChip({ text: "Commentary is off. You can turn it back on in Options.", key: Date.now(), shotHole: h }); }}>Hide</button>}
      </div>

      {!setupOpen && !putt && !ball.holed && !(theirs && !dp?.name) && <WindDial deg={windArrowDeg(wind, norm(ball.pos, target))} range={cond.windRangeLabel} from={cond.fromDeg} meter={swingMode === "Meter"} />}
      {!setupOpen && putt && !ball.holed && <GreenDial g={h.g} ball={ball.pos} cup={h.cup} meter={swingMode === "Meter"}>
        {!showRead && !flight && !locked && <button type="button" className={"peek-btn" + (peeking ? " peeking" : "")} disabled={peeking || meterActive || !left} onClick={() => { if (spendPreview(peekId, vet)) { setPeek(peekNow); if (haptics) vibrate(12); } }}><b>Putt preview</b><small>{left} left</small></button>}
      </GreenDial>}

      {/* side buttons */}
      {!setupOpen && <div className={"side" + (meterActive ? " side-locked" : "") + (theirs && !dp?.name ? " side-up" : "")} aria-hidden={meterActive || undefined}>
        <button className="round" onClick={() => { setSheet(sheet === "menu" ? null : "menu"); }} aria-label="Menu"><Gear /></button>
        <button className="round" onClick={openCaddie} aria-label="Caddie" disabled={!!flight || ball.holed || theirs}>🧢</button>
        {ball.strokes === 0 && h.par >= 4 && !flight && !frozen && !locked && <button className={"round aim-btn " + aimStyle} onClick={cycleAim} aria-label={`Tee line: ${aimStyle}. Tap to change`}><small>AIM</small>{aimStyle === "normal" ? "Norm" : aimStyle === "safe" ? "Safe" : "Bold"}</button>}
        {punch && ball.strokes > 0 && <button className="round punch-btn" onClick={autoPunch} aria-label="Auto punch out: hits the safest gap back into play, no meter">PUNCH</button>}
        {!locked && DROP_LIES.includes(ball.lie) && !ball.holed && !flight && !night && !event && <button className={"round drop-btn" + (dropArmed ? " armed" : "")} aria-label={dropArmed ? "Confirm penalty drop: plus 1 stroke" : "Take a penalty drop in the fairway"}
          onClick={() => {
            if (!dropArmed || performance.now() >= dropArm.expiresAt) {
              setDropArm({ hole: h, ball, expiresAt: performance.now() + 4000 });
              setChip({ text: "Drop in the fairway, no nearer the hole, for 1 penalty stroke? Tap Drop again to confirm.", key: Date.now() });
              return;
            }
            setDropArm(null); const nb = dropBall(h, ball);
            if (!nb) { setChip({ text: "No fairway spot no nearer the hole within reach. Play it as it lies.", key: Date.now() }); return; }
            const ns = autoSetup(h, nb, clubs, wind, diff, true);
            setBall(nb); setS(ns); checkpoint(holeIdx, holes, nb, ns, h, cond); setChip({ text: nb.log[0].text, key: Date.now() }); setFoul({ n: 1, why: "Penalty drop", next: nextShot(nb.strokes + 1), key: Date.now() });
            if (duel) { const d: Duel = { ...duel, n: duel.n + 1, players: duel.players.map((p, i) => i === duel.turn ? { ...p, ball: nb } : p) }; setDuel(d); duelNow.current = d; if (d.code) { net.current.unsent = true; stash(d); void syncNow.current(); } } // the drop counts even if they switch matches now
          }}>{dropArmed ? "+1?" : "Drop"}</button>}
        {putt && <button className="round zoom-btn" onClick={() => setPuttZoom((z) => nextZoom(z, dist(ball.pos, h.cup) * 3, window.innerWidth, window.innerHeight))} aria-label={`Zoom: ${puttZoom === 99 ? "as close as it goes" : puttZoom + "x"}. Tap to change`}>{puttZoom === 99 ? "Max" : puttZoom + "×"}</button>}
      </div>}

      {flight && swingMode === "Meter" && meterMiss !== null && meterRead && !home && <MeterResult r={meterRead} face={!!face} />}
      {!setupOpen && !locked && swingMode === "Meter" && !flight && !ball.holed && (
        <SwingMeter key={holeIdx + "-" + ball.strokes + "-" + redo} taps={taps} tapAt={tapAt} diff={diff} target={s.power / 100} shot={putt ? "putt" : toPin < 40 ? "short" : "full"} feet={s.puttFt} sound={sfx} steps={!knows} coach={coach} onSkip={() => { lesson(true); setCoachOff(true); }} onDone={onMeter} />
      )}

      {!setupOpen && !theirs && putt && !flight && !ball.holed && (
        <div className={"pacebar" + (meterActive ? " swinging" : "")} aria-label="Putt distance">
          <small>{barMax} ft</small>
          <div className="pb-track" role="slider" tabIndex={0} aria-label="Putt distance in feet" aria-valuemin={1} aria-valuemax={barMax} aria-valuenow={shownFeet}
            onKeyDown={(e) => { const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if (d) { e.preventDefault(); setS((cur) => ({ ...cur, puttFt: Math.max(1, Math.min(barMax, Math.min(barMax, cur.puttFt) + d)) })); } }}
            onPointerDown={barDown} onPointerMove={barMove} onLostPointerCapture={() => setBarDragMax(null)}>
            <div className="pb-fill" style={{ height: `${Math.min(100, (shownPace / barMax) * 100)}%` }} />
            <div className="pb-tick" style={{ bottom: `${Math.min(100, (cupFt / barMax) * 100)}%` }} />
            {guideFt !== null && guideFt >= 1 && guideFt <= barMax && Math.abs(guideFt - cupFt) >= 2 && (
            <div className="pb-tick-plays" title="Estimated flat-green pace" style={{ bottom: `${Math.min(100, (guideFt / barMax) * 100)}%` }} />
          )}
          <div className="pb-knob" style={{ bottom: `calc(${Math.min(100, (shownPace / barMax) * 100)}% - 14px)` }}><b>{shownFeet}</b></div>
          </div>
          <small>0</small>
        </div>
      )}

      {/* bottom dock: Club · HIT · Shot */}
      {!setupOpen && !theirs && <div className={"dock" + (meterActive ? " swinging" : "")}>
        <button className="dock-side" onClick={() => setSheet(sheet === "club" ? null : "club")}>
          <b>{club.short}</b><small>{putt ? "putter" : `${Math.round(club.carry + club.sb)}y${s.manualClub ? " · set" : ""}`}</small>
        </button>
        <div className="dock-hit">
          <button className="nudge" onClick={() => nudge(-1)} aria-label={putt ? "Shorter putt" : "Less power"}>−</button>
          <button className="hit" {...hitBtn} disabled={!!flight || ball.holed}>
            <span>{putt ? "PUTT" : "HIT"}</span><small className={putt || s.power <= 100 ? undefined : s.power < 110 ? "over" : "over red"}>{putt ? `${shownFeet} ft` : s.power <= 100 ? `${s.power}%` : `${s.power}% ${s.power < 110 ? "risky" : "wild"}`}</small>
          </button>
          <button className="nudge" onClick={() => nudge(1)} aria-label={putt ? "Longer putt" : "More power"}>+</button>
        </div>
        <button className={putt ? "dock-side" : "dock-side shot-btn"} onClick={() => putt
          ? setPuttReadMode((mode) => mode === "flow" ? "contours" : mode === "contours" ? "off" : "flow")
          : setSheet(sheet === "shot" ? null : "shot")} disabled={putt && diff === "Tour"} aria-expanded={putt ? undefined : sheet === "shot"}
          aria-label={putt ? `Green read: ${diff === "Tour" ? "unavailable on Tour" : puttReadMode}` : `Shot type: ${shape}${boost ? " with power" : ""}. Change it`}>
          {putt ? <><b>Read</b><small>{diff === "Tour" ? "Tour off" : puttReadMode}</small></> : <ShotFace shape={shape} boost={boost} />}
        </button>
      </div>}

      {duel && theirs && !setupOpen && !cover && !flight && <DuelWait d={duel} note={duelMsg} next={waiting.find((x) => x.wants === "turn" && x.code !== duel.code)} play={(c) => void openMatch(c)} talk={() => setSheet("talk")} />}
      {duel && !theirs && duelMsg && !setupOpen && <p className="duel-note" role="status">{duelMsg}</p>}
      {duel?.code && !duel.week && !duel.done && duel.seat !== undefined && !home && !setupOpen && !cover && !sheet && !flight && !meterActive && (theirs || ball.strokes === 0) && duel.players.filter((p) => p.name).length > 1 && signsOn() && !met(duel.code) && <MatchIntro d={duel} wins={(n) => { const r = records().find((x) => x.name.toLowerCase() === n.toLowerCase()); return [r?.w ?? 0, r?.l ?? 0]; }} go={() => { meet(duel.code!); setSigns((n) => n + 1); }} />}
      {!home && !setupOpen && !sheet && !cover && !flight && !meterActive && ball.strokes === 0 && worldSky(h.g) && <div key={roundId.current + h.holeIdx} className="world-card" role="status"><b>{worldName(h.g)}</b><span>{worldSky(h.g)!.name}</span><small>{worldSky(h.g)!.line}</small></div>}
      {home && !sheet && !roadOpen && signsOn() && freshCards().length > 1 && <CardsWon ids={freshCards()} see={() => { sawAll(); setSheet("band"); }} close={() => { sawAll(); setSigns((n) => n + 1); }} />}
      {home && !sheet && !roadOpen && signsOn() && freshCards().length === 1 && <CardWin key={freshCards()[0]} n={freshCards()[0]} use={() => { setMySign({ ...mySign(), c: freshCards()[0] }); sawCard(); setSigns((n) => n + 1); }} close={() => { sawCard(); setSigns((n) => n + 1); }} />}
      {duel && cover && !home && !setupOpen && (duel.week && meKey ? <WeekCover picked={pickedUp.current} cup={cupIn && { name: cupIn.name, course: duel.course, shut: over(cupIn) }} rows={weekRows ?? []} me={meKey} week={duel.week} hole={roundLayout()[cover.prev ?? 0]} made={duel.players[0].holes[cover.prev ?? 0].score ?? 0} next={roundLayout()[duel.hole].n} ready={() => { setCover(null); setChip(null); }} /> : cover.lobby ? <DuelLobby d={duel} ready={() => setCover(null)} /> : <DuelCover picked={pickedUp.current} d={duel} layout={roundLayout()} prev={cover.prev} dist={fmtDist(toPin, onGreen)} ready={() => { setCover(null); setChip(null); }} />)}
      {film && <Film s={film} sound={sfx} done={() => { const f = film; setFilm(null); f.then(); }} />}
      {between && !home && <HoleBoard x={between} done={() => { setBetween(null); const go = betweenGo.current; betweenGo.current = null; const c = films && road && roadEv ? cutAt(road, roadEv, holes, getGeos().map((g) => g.hole.par)) : null; if (c) { cutSeen.current = { k: c.k, who: c.who }; const k = cIdx(c.k), q = holeCtx(k, roadEv!.tee); setFilm({ kind: "cut", g: getGeos()[k], cup: q.cup, course: roadEv!.course, x: c, n: getGeos()[k].hole.n, then: () => go?.() }); } else go?.(); }} />}

      {/* one sheet at a time */}
      {sheet && <div className="scrim" onClick={() => { if (sheet !== "duel") setSheet(null); }} />}
      {sheet === "install" && (
        <div className="sheet">
          <SheetHeader title="Add to Home Screen" onClose={() => setSheet(null)} />
          <div className="install-hero"><img src="apple-touch-icon.png" alt="Newport Golf app icon" width={84} height={84} /><div><b>Newport Golf</b><small>Opens full screen, like an app.</small></div></div>
          <p className="small"><b>iPhone / iPad (Safari):</b></p>
          <ol className="install-steps"><li>Tap the <b>Share</b> button (the square with the arrow) at the bottom of Safari.</li><li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. The NGC icon appears on your home screen.</li></ol>
          <p className="small">{login && <><b>Then open it and sign in</b> as {login.name} with your PIN, so your matches and record come along.<br /></>}<b>Android (Chrome):</b> tap the <b>⋮</b> menu, then <b>Install app</b> or <b>Add to Home screen</b>.</p>
        </div>
      )}
      {sheet === "info" && (
        <div className="sheet tall">
          <SheetHeader title="Course guide" onClose={() => setSheet(home ? null : "menu")} />
          <Suspense fallback={<p className="small">Loading…</p>}><Info key={infoAt.tab + infoAt.n} tab={infoAt.tab} hole={infoAt.n} onFly={flight ? undefined : (n) => setFly(n - 1)} play={home || night || away || duel ? undefined : (n) => { const i = Array.from({ length: holesInRound }, (_, k) => k).find((k) => getGeos()[cIdx(k)].hole.n === n); return i === undefined || i === holeIdx || (!finishedScore && (holeLive || holes[i].score !== null)) ? null : () => { setHoleIdx(i); setSheet(null); }; }} /></Suspense>
        </div>
      )}
      {sheet === "scorecard" && (
        <div className="sheet tall">
          <SheetHeader title={finishedScore ? "Round summary" : "Scorecard"} onClose={finishedScore ? undefined : () => setSheet(null)} />
          {challenge && <div className="arc-goal"><b>{goal}</b><p>{challenge.detail}</p></div>}
          {(finishedScore || duel?.done) && habitLine()}
          {inv?.season && finishedScore && <SeasonCard st={seasonOf(inv)} />}
          {duel && <><DuelCard bare={!!duel.week} d={duel.week ? { ...duel, players: duel.players.slice(0, 1), order: [0], turn: 0 } : duel} layout={roundLayout()} />{duel.code && !finishedScore && duel.players.some((p, i) => p.name && i !== duel.seat) && <button type="button" className="duel-more" onClick={() => setSheet("talk")}>Say something</button>}</>}
          {(tourNow ?? (finishedScore && recap?.tour)) && <TourTable b={(tourNow ?? recap!.tour)!} />}
          {majNow && <><p className="major-line"><b>{boardLine(majNow)}</b></p><MajorTable b={majNow} /></>}
          {invState && <InviteCard title={inv!.title} st={invState} holes={roundLayout().filter((_, i) => holes[i]?.score != null).map((l) => l.n)} />}
          {vs && vsState && <VersusCard v={vs} st={vsState} />}
          {team>=0 && <section className="school-board">
            <b>Sugar River Championship · {teamTable[0].cards.length}/9</b>
            <p>Best two of three per hole. Teammates and rivals are simulated. Ties share rank.</p>
            {teamTable.map(row=><div key={row.i} className={team===row.i?"mine":""}>
              {1+teamTable.filter(x=>x.total<row.total).length} <SchoolMark i={row.i}/>{row.name}<strong>{fmtToPar(row.total)}</strong>
            </div>)}
            {teamTable[0].cards.length>0 && <p>Your team’s last scored hole (you / teammates) · {teamTable.find(x=>x.i===team)!.cards.slice(-1)[0].join(" / ")}</p>}
          </section>}
          {!duel && <ScorecardView model={finishedScore?.model ?? scorecard(holes, roundLayout(), roundLabel)} tee={finishedScore?.tee ?? teeIdx} />}
          {finishedScore?.mixed && <p className="small" role="status">Not posted to a leaderboard: the tees or difficulty changed during this round.</p>}
          {finishedScore && away && away.game === "stroke" && hasBoard(away.layout) && <Sec title={`${away.course.name} board`} color="#4aa8ff"><AwayBoard course={away.course} layout={away.layout} tee={finishedScore.tee} diff={DIFFS.indexOf(finishedScore.diff)} refresh={posting} /></Sec>}
          {finishedScore?.eligible && (
            <div className="scorecard-submit">
              {posting === "done" ? <p role="status">On the {TEES[finishedScore.tee]} · {finishedScore.diff} {away ? away.course.name + " board" : "leaderboard"} as {(scoreName.trim() || myName.trim())}.</p> : posting === "busy" ? <p role="status">Posting to the leaderboard…</p> : posting === "error" ? <WaitingNote id={finishedScore.id} away={!!away} send={sendWaiting} /> : <>
                <label className="small">Leaderboard name <input value={scoreName} maxLength={20} onChange={(e) => setScoreName(e.target.value)} /></label>
                <button type="button" className="primary" onClick={submitFinished} disabled={!(scoreName.trim() || myName.trim())}>Post to leaderboard</button>
              </>}
            </div>
          )}
          {finishedScore && <div className="next-bar"><button type="button" className="primary next-btn" onClick={() => { if (roadRound(finishedScore.again)) roadHome(); else setSheet("awards"); }}>Next ›</button></div>}
        </div>
      )}
      {sheet === "awards" && finishedScore && (() => {
        const c = playerCard(golfer.xp, save.rounds), r = recap, art = r?.ev ? EV_ART[r.ev.id] : null, won = !!r?.ev && r.place <= 3, leave = () => { setSheet(null); setHudOpen(false); setHomeMenu("main"); setHome(true); };
        return <div className="sheet tall awards">
          <SheetHeader title="Awards" />
          {r?.ev && art && <section className="podium" style={{ "--c1": art.c1, "--c2": art.c2 } as CSSProperties}>
            <Crest id={r.ev.id} size={56} /><b>{r.ev.name}</b>
            <Award id={r.ev.id} place={won ? r.place as Place : 0} size={won ? 170 : 96} />
            <strong>{won ? `${METALS[r.place - 1]} ${art.award}` : `${nth(r.place)} of ${FIELD_SIZE}`}</strong>
            <small>{won ? `${nth(r.place)} of ${FIELD_SIZE} at ${fmtToPar(r.toPar)}` : `You shot ${fmtToPar(r.toPar)}. Top three needed ${fmtToPar(r.ev.target)}.`}</small>
            {r.opened && <small className="opened">Unlocked: {r.opened}</small>}
          </section>}
          {r?.stand && <><h3>Final standings</h3><ol className="field">{r.stand.rows.map((x, i) => ({ x, at: 1 + r.stand!.rows.filter((y) => y.score < x.score).length, i })).filter(({ x, i }) => i < 5 || x.you).map(({ x, at, i }) => <li key={i} className={x.you ? "you" : ""}><i>{at}</i><span>{x.name}</span><b>{fmtToPar(x.score)}</b></li>)}</ol><p className="muted small">Other players are simulated.</p></>}
          {majorRound(finishedScore.again) && loadMajor() && <MajorResult b={majorBoard(loadMajor()!)} />}
          {!r?.ev && !majorRound(finishedScore.again) && <section className="podium plain"><ModeMark id={/PGA|Pro Tour/.test(finishedScore.model.label) ? "tour" : /Frozen/.test(finishedScore.model.label) ? "frozen" : /Night|Glow/.test(finishedScore.model.label) ? "glow" : /^Horizon/.test(finishedScore.model.label) ? "horizon" : awayRound(finishedScore.again) ? awayRound(finishedScore.again)!.course.id : "weekly"} size={64} /><strong>{fmtToPar(finishedScore.model.toPar)}</strong><small>{r?.line || finishedScore.model.label}</small></section>}
          {majorRound(finishedScore.again) ? <p className="muted small">Your Newport rounds, handicap and Local Legend progress are unchanged.</p> : invite(finishedScore.again)?.venue ? <p className="muted small">Saved in the Celebrity Invitational. Your Newport rounds, handicap and Local Legend progress are unchanged.</p> : awayRound(finishedScore.again) ? <p className="muted small">Saved in Play Away. Your Newport rounds, handicap and Local Legend progress are unchanged.</p> : <section className="xp-box"><div className="card-top"><b>{titleFor(c.level)} · Level {c.level}</b><span>{r && r.xp > 0 ? `+${r.xp} XP` : ""}</span></div>
            <div className="xpbar"><i style={{ width: `${(c.xpInto / c.xpNeed) * 100}%` }} /></div><small className="muted">{c.xpInto}/{c.xpNeed} XP to level {c.level + 1}</small></section>}
          {newBadges.length > 0 && <><h3>New badge{newBadges.length > 1 ? "s" : ""}</h3><div className="badges">{newBadges.slice(0, 8).map((id) => { const b = BADGES.find((x) => x.id === id)!; return <div key={id} className="badge got"><b>{b.name}</b><small>{b.how}</small></div>; })}</div>{newBadges.length > 8 && <p className="small">And {newBadges.length - 8} more. They are all in Local Legend, under Badges.</p>}</>}
          <ShareButton label="Send my score to friends" text={scoreText(finishedScore.model.total, finishedScore.model.toPar, finishedScore.model.label, !!awayRound(finishedScore.again))} />
          <div className="next-bar row">{!finishedScore.again.startsWith("daily-") && <button type="button" className="again-btn" onClick={playAgain}>{againLabel()}</button>}<button type="button" className="primary next-btn" onClick={leave}>Main menu ›</button></div>
        </div>;
      })()}
      {sheet === "club" && (
        <div className="sheet">
          <SheetHeader title="Club" onClose={() => setSheet(null)} />
          <div className="grid">
            <button className={!s.manualClub ? "on" : ""} onClick={() => pickClubManual(null)}>Auto</button>
            {clubs.map((c, i) => (
              <button key={c.id} className={s.manualClub && i === s.clubIdx ? "on" : ""} onClick={() => pickClubManual(i)}>
                <b>{c.short}</b><small>{c.id === "P" ? "putt" : Math.round(c.carry + c.sb) + "y"}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {sheet === "timing" && <div className="sheet"><SheetHeader title="Tap timing check" onClose={() => setSheet("menu")} /><TimingPage done={() => setSheet("menu")} /></div>}
      {sheet === "why" && lastShot && <div className="sheet"><SheetHeader title={whyCard(lastShot.r, lastShot.cup, lastShot.aim, lastShot.off)?.title ?? ""} onClose={() => setSheet(null)} /><ShotWhy x={lastShot} /></div>}
      {sheet === "shot" && <ShotPick shapes={SHAPES} shape={shape} boost={boost} need={(k) => roadEv ? shotNeed(road, k as Parameters<typeof shotNeed>[1]) : 0} overall={roadEv && road ? overall(road) : undefined} pick={(k) => { setShape(k as typeof shape); setSheet(null); }} power={setBoost} />}
      {sheet === "caddie" && (
        <div className="sheet">
          <SheetHeader title="Caddie" onClose={() => setSheet(null)} />
          {!advice?.a ? <p className="muted">Reading the shot…</p> : (
            (() => { const g = groupOf(clubs[advice.a.idx].id), fix = g && useHabit ? adjust(advice.a, habit(book, swingMode, g), clubs, ball.pos, h.cup, lieForShot(ball)) : null;
              return <><p>{advice.a.text}</p>{fix && <p className="habit-say">{fix.say}</p>}<button className="primary" onClick={() => applyAdvice(fix?.a ?? advice.a as Advice)}>Use this</button></>; })()
          )}
          <p className="muted small">Caddie suggestions are estimates.</p>
          <details className="habits"><summary>What I've learned about your misses</summary>
            <ul>{GROUPS.map(([g, name]) => <li key={g}><b>{name}</b><span>{habitText(habit(book, swingMode, g))}</span></li>)}</ul>
            <label className="toggle"><input type="checkbox" checked={useHabit} onChange={(e) => pickHabit(e.target.checked)} /> Adjust advice for my usual miss</label>
            <p className="muted small">From your last 30 shots with each kind of club using {swingMode === "Tap" ? "One tap" : "the swing meter"}, on this phone.</p></details>
          <h3>Who's on the bag</h3>
          <div className="seg info-tabs">{CADDIES.map((c) => <button key={c.id} className={caddie === c.id ? "on" : ""} onClick={() => pickCaddie(c.id)}>{c.name}</button>)}</div>
          <p className="muted small">{CADDIES.find((c) => c.id === caddie)!.about}</p>
        </div>
      )}
      {sheet === "invite" && (
        <div className="sheet tall">
          <SheetHeader title="Celebrity Invitational" onClose={() => setSheet(null)} />{inviteMsg && <p role="alert">{inviteMsg}</p>}
          <InvitePicker tee={teeIdx} diff={diff} season={(() => { const v = currentSeason(seasonKey, [...save.rounds, ...celebRounds()]); return v ? seasonOf(v) : null; })()}
            start={(ids, n, kind, venue) => { setHome(false); setHomeMenu("main"); if (kind === "season") void newSeason(ids, n, venue); else void startInvite(ids, n, kind, "", 1, teePref, venue); }}
            next={(st) => { setHome(false); setHomeMenu("main"); void startInvite(st.v.ids, st.v.holes, "season", st.tag, st.next!, st.v.tee, st.v.venue); }} end={() => keepSeason("-")} />
        </div>
      )}
      {sheet === "map" && <div className="sheet tall course-map"><SheetHeader title="Course map" onClose={() => setSheet(null)} /><CourseMap onPlay={(c) => { fromMap.current = true; setAwayAt(c); setSheet("away"); }} /></div>}
      {sheet === "away" && (
        <div className="sheet tall">
          <SheetHeader title="Play Away" onClose={() => setSheet(fromMap.current ? "map" : null)} />
          <AwayPage key={awayAt.id} course={awayAt} tee={teeIdx} diff={DIFFS.indexOf(diff)} setTee={(t) => { setTeeIdx(t); setLadies(false); }} start={(g, f, l) => { setHome(false); setHomeMenu("main"); startAway(awayAt, g, f, l); }} />
        </div>
      )}
      {sheet === "leaders" && tourNow && <div className="sheet tall"><SheetHeader title={tourNow.event} onClose={() => setSheet(null)} /><TourTable b={tourNow} /></div>}
      {sheet === "leaders" && majNow && (
        <div className="sheet tall">
          <SheetHeader title="Leaderboard" onClose={() => setSheet(null)} />
          <div className="away major"><h4>{boardLine(majNow)}</h4><p className="muted small">Everyone's score is through the same holes you've played.</p><MajorTable b={majNow} /></div>
        </div>
      )}
      {sheet === "major" && (
        <div className="sheet tall">
          <SheetHeader title="Rosinwood Invitational" onClose={() => setSheet(null)} />
          <MajorPage diff={DIFFS.indexOf(diff)} playing={maj && !finishedScore ? maj.tag : null} next={nextMajor} end={() => { keepMajor(null); if (maj && !finishedScore) { clearResume(); setHoles(emptyHoles()); roundId.current = Math.random().toString(36).slice(2); setHoleIdx(0); setCourseMode(false); } }}
            resume={() => { setHome(false); setHomeMenu("main"); setSheet(null); }} begin={(t, d) => { const tag = newTag(t, d); keepMajor({ tag, cards: [] }); setHome(false); setHomeMenu("main"); startMajor(tag, 0); }} />
        </div>
      )}
      {sheet === "leaders" && invState && inv && (
        <div className="sheet tall">
          <SheetHeader title="Leaderboard" onClose={() => setSheet(null)} />
          <InviteCard title={inv.title} st={invState} holes={roundLayout().filter((_, i) => holes[i]?.score != null).map((l) => l.n)} />
          {inv.season && <SeasonCard st={seasonOf(inv)} />}
        </div>
      )}
      {sheet === "boards" && (
        <div className="sheet tall"><SheetHeader title="Boards" onClose={() => setSheet(null)} /><Boards key={boardTab} name={myName} start={boardTab} tee={teeIdx} diff={DIFFS.indexOf(diff)} /></div>
      )}
      {sheet === "ranks" && (
        <div className="sheet tall ranks">
          <SheetHeader title="Leaderboard" onClose={() => setSheet(null)} />
          <div className="tiles">{([["week", "This week", "weekly", "#b3243a"], ["skill", "Closest & longest", "pinhunt", "#1c7fb8"], ["aces", "Holes in one", "sunday", "#b07a00"], ["records", "Hole records", "boards", "#6b45c9"]] as const).map(([k, l, m, c]) => <button key={k} type="button" style={{ "--tile": c } as CSSProperties} onClick={() => { setBoardTab(k); setSheet("boards"); }}><ModeMark id={m} size={26} /><span>{l}</span></button>)}</div>
          <Sec title="Best 18-hole rounds" color="#ffd23f"><MainBoard tee={finishedScore?.tee ?? teeIdx} diff={DIFFS.indexOf(finishedScore?.diff ?? diff)} refresh={posting} send={sendWaiting} />
            {(() => {
              const pars = dayGeos().map((g) => g.hole.par);
              const best = save.rounds.filter((r) => !bonus(r.id).title && tourPro(r.id) < 0 && arcadeId(r.id) < 0 && !/^(night|frozen)-/.test(r.id) && r.holes.length === 18 && r.holes.every((x) => x.score !== null)).map((r) => r.holes.reduce((t, x, k) => t + (x.score as number) - pars[k], 0)).sort((a, b) => a - b)[0];
              return best !== undefined ? <p className="muted small">Your best, any tees or difficulty: {fmtToPar(best)}</p> : null;
            })()}</Sec>
          <Sec title="Look up a player" color="#5ad1c8"><PlayerLookup /></Sec>
          <Sec title="Your leaderboard name" color="#ff7eb6"><input aria-label="Leaderboard name" value={myName} maxLength={20} onChange={(e) => setMyName(e.target.value)} placeholder="Your name" /></Sec>
        </div>
      )}
      {sheet === "menu" && (() => {
        const lockTees = !!event || !!maj || !!roadEv || !!duel || night || holeLive, why = duel ? "Everyone keeps the tees and level they picked at the start." : roadEv ? "Road to the Tour sets its own tees and difficulty." : maj ? "The Invitational keeps the same tees and difficulty for all four rounds." : event ? `${event.name} has its own tees, difficulty and weather.` : night ? `Fixed tees on ${frozen ? "the Frozen Open" : "Glow Golf"}.` : holeLive ? "Finish this hole to change holes or tees." : undefined;
        const openInfo = (tab: InfoTab, n = home ? 1 : h.g.hole.n) => { setInfoAt({ tab, n: Math.min(18, n) }); setSheet("info"); };
  const holeMaps = sheet === "menu" && <Sec title={mapsFirst ? "Holes in this round" : "Newport hole maps and flyovers"} color={mapsFirst ? "#4aa8ff" : "#f2c14e"} cls={mapsFirst ? undefined : "navy-gold"} note={mapsFirst ? undefined : "Newport Golf Club only. Tap a hole for its map, tee yardages, 3D green and flyover."}>
            <div className="grid holes">{(mapsFirst ? Array.from({ length: holesInRound }, (_, k) => getGeos()[cIdx(k)]) : dayGeos()).map((g, i) => {
              const k = mapsFirst ? i : home ? -1 : Array.from({ length: holesInRound }, (_, q) => q).find((q) => getGeos()[cIdx(q)].hole.n === g.hole.n) ?? -1;
              return <button key={i} className={k === holeIdx && !home ? "on" : ""} disabled={(!!duel || !!roadEv?.nat) && !!away && !home || (night || !!away) && !home && !finishedScore && i !== holeIdx && (holeLive || holes[i].score !== null)} onClick={() => mapsFirst ? setHoleIdx(i) : openInfo("holes", g.hole.n)}>{g.hole.n}<small>{k >= 0 && !home ? holes[k]?.score ?? "" : ""}</small></button>; })}</div>
            {(home || !away) && <label className="toggle"><input type="checkbox" checked={autoIntro} onChange={e=>{setAutoIntro(e.target.checked);try{localStorage.setItem('newport-heritage-auto',e.target.checked?'on':'off')}catch{}}}/> Play each hole's flyover automatically</label>}
          </Sec>;
        return <div className="sheet tall">
          <SheetHeader title={home ? "Options" : "Menu"} onClose={() => setSheet(null)} />
          {!home && <Sec title="This round" color="#2fbf71">
            {event && <p className="small">Playing <b>{event.name}</b>, {EVENTS.some((e) => e.id === event.id) ? `top three needs ${fmtToPar(event.target)}` : `target ${fmtToPar(event.target)}`}.</p>}
            <div className="row menu-top">
              <button onClick={() => { setSheet(null); setChip(null); setHome(true); }}>‹ Main menu</button>
              <button type="button" onClick={openScorecard}>Scorecard</button>
              <button type="button" onClick={() => setSheet("ranks")}>Leaderboard</button>
            </div>
            <div className="row">
              {event && !finishedScore ? <button type="button" className="quit-btn" onClick={() => { if (window.confirm("Quit this event? Your progress on it won't be saved.")) quitEvent(); }}>Quit event</button> : (!!duel || holes.some((x) => x.score !== null) || ball.strokes > 0) && !finishedScore && <button type="button" className="quit-btn" onClick={() => { if (duel?.code && !duel.week && !imIn(duel) && duel.players.some((p, i) => i !== duel.seat && p.name)) { void quitDuel(); return; } if (!window.confirm(duel?.week ? `Leave your ${cupIn?.league ? "league" : cupIn ? "tournament" : "weekly"} round? You can finish it any time before it ends.` : duel?.code ? "Leave this match? You can open it again from Multiplayer." : "Quit this round? Your progress on it won't be saved.")) return; clearResume(); startQuick(18, false); setChip(null); setHome(true); }}>{duel?.week ? "Leave round" : duel?.code ? "Quit match" : "Quit round"}</button>}
              <button type="button" onClick={() => { if ((holes.some((x) => x.score !== null) || ball.strokes > 0) && !finishedScore && !window.confirm("Start over with a new 18-hole round? Your progress on this one won't be saved.")) return; startQuick(18, false); setHome(false); setSheet(null); }}>New round</button>
            </div>
          </Sec>}
          {mapsFirst && holeMaps}
          <Sec title="Your style" color="#2fbf71" note={(() => { const id = styleOf(kit()); return `${id ? `You have ${STYLES.find((x) => x.id === id)!.name}` : "You have your own mix"}. Classic puts everything back to how the game came.`; })()}><button type="button" className="walk-btn style-btn" onClick={() => setSheet("style")}>Pick a ready-made style</button></Sec>
          <button type="button" className="report-btn" onClick={() => setSheet("report")}><b>Something's wrong</b><small>Send a quick report</small></button>
          <Sec title="How to play" color="#ffe63c" note="Swings, aiming, wind, putting and zooming, with the switches for each."><button type="button" className="walk-btn" onClick={() => { setSheet(null); setWalk("again"); }}>Play the walkthrough</button><button type="button" className="walk-btn lite" onClick={() => setSheet("survey")}>Tell us what to fix</button></Sec>
          <Sec title="Info" color="#ff9d2e"><div className="tiles info-tiles">{([["modes", "What each mode is", "compete", "#a3391f"], ["holes", "Tee maps", "pinhunt", "#1c7fb8"], ["greens", "3D greens", "river", "#26884d"], ["2028", "Horizon 2028 changes", "horizon", "#7a4bb0"], ["2030", "Horizon 2030 changes", "maple", "#a3521a"]] as const).map(([k, l, m, c]) => <button key={k} type="button" className="info-btn" style={{ "--tile": c } as CSSProperties} onClick={() => openInfo(k)}><ModeMark id={m} size={26} /><span>{l}</span></button>)}</div></Sec>
          <Sec title="Airplane mode" color="#4aa8ff" note="Saves the game on this phone so it opens and plays with no signal."><button type="button" className="walk-btn" onClick={() => setSheet("offline")}>{packed ? "Change what's saved" : "Set it up"}</button></Sec>
          <Sec title="Share" color="#ffd372" note="Sends a link to the game by text, email or any app on your phone."><ShareButton /></Sec>
          <Sec title="Tees" color="#e9b91e"><TeePick value={teeIdx} ladies={ladies} disabled={lockTees} set={(i, l) => { setTeeIdx(i); setLadies(l); }} />{why && <p className="muted small">{why}</p>}</Sec>
          <Sec title="Difficulty" color="#ff9d2e"><Ramp value={DIFFS.indexOf(diff)} disabled={!!event || !!maj || !!roadEv || !!duel} set={(i) => setDiff(DIFFS[i])} /><LevelTable value={DIFFS.indexOf(diff)} off={!!event || !!maj || !!roadEv || !!duel} set={(i) => setDiff(DIFFS[i])} />
            <label className="toggle"><input type="checkbox" checked={gimme} disabled={!!event || !!roadEv || !!duel || diff === "Tour"} onChange={(e) => setGimme(e.target.checked)} /> Gimmes inside 3 ft{diff === "Tour" ? " (not on Tour)" : ""}</label></Sec>
          <Sec title="Call sign, coin and tracer" color="#ffc531"><SignRow open={() => setSheet("band")} /><CoinRow open={() => setSheet("coin")} /><TracerRow open={() => setSheet("tracer")} /><HeadsRow open={() => setSheet("heads")} /></Sec>
          <Sec title="Swing" color="#b98bff">{roadEv && <p className="small">Road to the Tour always uses the swing meter.</p>}<SwingPick value={swingMode} set={setSwingMode} only={!!roadEv} /><label className="toggle"><input type="checkbox" checked={!!face} disabled={!roadEv && swingMode !== "Meter"} onChange={(e) => pickFace(e.target.checked)} /> Show the clubface after each swing</label>{(roadEv || swingMode === "Meter") && <>{circle && <EndPick />}<NeedlePick /><TempoPick /><TileLink icon="timing" name="Tap timing check" say={tapLag() ? "On. The meter is allowing for this phone" : "If good taps keep counting as late, run this once"} open={() => setSheet("timing")} /></>}</Sec>
          <Sec title="Screen colors" color="#ffc531">{roadEv && <p className="small">Road to the Tour always uses the TV look.</p>}<LookPick value={screenLook} now={swingMode === "Meter" && circle ? "TV" : "Green"} set={(k) => { setScreenLook(k); setLookPref(k); }} /><div className="tile-gap"><Tile icon="big" name="Bigger words and buttons" say="On the playing screen and the main menu" on={big} set={pickBig} /></div></Sec>
          <Sec title="Camera" color="#5ad1c0"><Tile icon="tv" name="TV camera" say="On longer shots, the picture moves in where the ball comes down" on={tv} set={pickTv} /></Sec>
          <Sec title="Weather" color="#6fd3ff"><SkyPick value={weatherMode} set={setWeatherMode} off={!!event || !!duel} /></Sec>
          <Sec title="Putting" color="#7fd66b" note={diff === "Tour" ? "Tour gives no help on the greens, so this stays off there." : undefined}><Tile icon="slope" name="Putt side view" say="See the hill from the side, uphill or downhill, above the green" on={slopeView} set={(x) => { setSlopeView(x); keepSlopeView(x); }} /></Sec>
          <Sec title="Commentary" color="#ff7a5c" note={calls || quip ? undefined : "You still see where the ball went and why."}><Tile icon="mic" name="Commentary" say="A line from the booth after each shot" on={calls} set={pickCalls} />{!calls && <Tile icon="cap" name="Caddie comments" say="Your caddie talks instead" on={quip} set={pickQuip} />}</Sec>
          <Sec title="Sound and vibration" color="#ff7eb6">
            <Tile icon="sound" name="Sound" say="Swings, landings and the cup" on={sfx} set={(x) => { if (x) unlockSound(); setSfx(x); }} />
            <Tile icon="music" name="Menu music" say="Plays in the menus, never on a hole" on={tunes && sfx} off={!sfx} set={(x) => { unlockSound(); setTunes(x); setMusicPref(x); }} />
            <Tile icon="film" name="Cutscenes" say="The opening before big Road to the Tour events, and live coverage of the majors" on={films} set={(x) => { setFilms(x); keepFilms(x); }} />
            <Tile icon="people" name="Career scenes" say="Moments with Dad, Benny, Cole and the rest in Road to the Tour" on={tellScenes} set={(x) => { setTellScenes(x); keepScenes(x); }} />
            <Tile icon="crowd" name="Stadium crowd" say="Noise builds on big shots in Pro Tour rounds and the invitationals" on={crowdOn} set={pickCrowd} />
            {typeof navigator.vibrate === "function" ? <Tile icon="buzz" name="Vibration" say="A buzz on impact" on={haptics} set={setHaptics} /> : <Tile icon="buzz" name="Vibration" say="iPhones don't allow it on websites" on={false} off set={() => {}} />}
            {sfx && <><button type="button" className="sound-test" onClick={() => { unlockSound(); playTest(); setTimeout(() => setSoundSay(soundRunning() ? "Playing now. If you hear nothing, turn off silent mode and turn the volume up." : "Your phone is holding the sound back. Close the game fully and open it again."), 500); }}>Play a test sound</button>{soundSay && <p className="muted small" role="status">{soundSay}</p>}</>}</Sec>
          {!mapsFirst && holeMaps}
          <Sec title="Backup" color="#a9b5ae">
            <div className="row">
              <button onClick={() => { setIoText(exportSave(save)); setIoMsg("Copy this text somewhere safe."); }}>Export</button>
              <button onClick={() => { const r = importSave(save, ioText, PLAYER); setSave(r.save); setGolfer(profileByName(r.save, PLAYER).golfer); persist(r.save); setIoMsg(r.message); }} disabled={!ioText}>Import</button>
            </div>
            <textarea value={ioText} onChange={(e) => setIoText(e.target.value)} rows={3} placeholder="Paste a backup here (v9 or v10)" aria-label="Backup text" />
            {ioMsg && <p className="muted small">{ioMsg}</p>}</Sec>
          <p className="muted small">Ball flights, plays-like yardages, dispersion and strokes gained are simulated estimates, not measurements. {CREDITS}.</p>
          <p className="muted small">The game counts how many rounds are started and finished in each mode. No names, scores or anything about your phone go with the count.</p>
          <p className="muted small">Menu music written for this game. Instrument sounds: Salamander Grand Piano by Alexander Holm and tonejs-instruments (CC BY 3.0, edited), VSCO 2 Community Edition (CC0). <a href="./licenses/music.txt" target="_blank" rel="noreferrer">Details</a></p>
        </div>;
      })()}
      {sheet === "pass" && <div className="sheet tall"><SheetHeader title="Pass and play" onClose={() => setSheet(null)} /><PassSetup me={login?.name || myName || guestName()} tee={teePref} diff={DIFFS.indexOf(diffPref)} msg={duelMsg} start={(d) => { void openDuel(d); }} /></div>}
      {sheet === "h2h" && !needGolfer && !checking && <div className="sheet tall"><SheetHeader title="Head to head" onClose={() => { setSheet(null); setPlayCode(""); setFoe(null); setPalTo(""); setDuelMsg(""); }} /><H2HSetup to={palTo === "a friend" ? "" : palTo} cup={(c) => { setPlayCode(""); setCupCode(c); setSheet("cup"); }} account={login?.name} key={playCode + joinTab + palTo + (foe?.key ?? "")} foe={foe?.name} code={playCode} join={joinTab} guest={!login && !myName} me={login?.name || myName || guestName()} tee={teePref} diff={DIFFS.indexOf(diffPref)} msg={duelMsg} open={(x, fresh) => { const to = foe; setPalTo(""); findable(); setFoe(null); void openDuel(x.d, x.ver, fresh).then(() => { if (!to || !fresh || !login) return; void import("./friends").then(({ Friends }) => Friends.start(login, myCard())).then((f) => f.challenge(to.key, x.d.code!)).then(() => setChip({ text: `${to.name} has your invite.`, key: Date.now() })).catch(() => setChip({ text: `The invite to ${to.name} didn't go through. Send them the link instead.`, key: Date.now() })); }); }} /></div>}
      {sheet === "survey" && <div className="sheet tall"><SheetHeader title="How is it going?" onClose={() => { if (!surveyDone()) markSurvey("later"); setSheet(null); }} /><SurveyPage game={surveyGame} close={() => setSheet(null)} /></div>}
      {sheet === "heads" && <div className="sheet tall"><SheetHeader title="Driver and putter looks" onClose={() => setSheet(null)} /><HeadsSheet face={!!face} show={() => pickFace(true)} /></div>}
      {sheet === "style" && <div className="sheet tall"><SheetHeader title="Pick a style" onClose={() => setSheet(null)} /><StylePage now={kit()} use={useKit} road={!!roadEv} done={() => setSheet(null)} more={() => { setSheet("menu"); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(".sheet .swing-pick")?.closest(".sec")?.scrollIntoView({ block: "start" }))); }} /></div>}
      {sheet === "report" && <div className="sheet"><SheetHeader title="Something's wrong" onClose={() => setSheet(null)} /><ReportPage done={() => setSheet(null)} where={reportWhere} /></div>}
      {sheet === "offline" && <div className="sheet tall"><SheetHeader title="Airplane mode" onClose={() => setSheet(null)} /><OfflinePage iconFirst={/iP(hone|ad|od)/.test(navigator.userAgent) && !isApp()} /></div>}
      {sheet === "suggest" && <div className="sheet tall"><SheetHeader title="Suggest a course" onClose={() => setSheet(null)} /><SuggestPage name={login?.name || myName} /></div>}
      {sheet === "tracer" && <div className="sheet tall"><SheetHeader title="Shot tracer" onClose={() => setSheet(null)} /><TracerSheet /></div>}
      {sheet === "coin" && <div className="sheet tall"><SheetHeader title="Your ball marker" onClose={() => setSheet(null)} /><CoinSheet /></div>}
      {sheet === "band" && <div className="sheet tall"><SheetHeader title="Your call sign" onClose={() => setSheet(null)} /><SignSheet name={(login?.name || myName || guestName()).slice(0, 14)} /><h4>Your coin and tracer</h4><TracerRow open={() => setSheet("tracer")} /><CoinRow open={() => setSheet("coin")} /></div>}
      {sheet === "talk" && duel && <div className="sheet"><SheetHeader title="Say something" onClose={() => setSheet(null)} /><SayPad d={duel} send={sayIt} /></div>}
      {sheet === "week" && <div className="sheet tall"><SheetHeader title="Newport Weekly" onClose={() => setSheet(null)} /><WeekPage me={login ? nameKey(login.name) : ""} rows={duel?.week === thisWeek() ? weekRows : null} busy={opening} play={() => void playWeek()} signIn={() => { setCMsg(""); setSheet("career"); }} msg={weekMsg} playing={duel?.week === thisWeek()} /></div>}
      {sheet === "duel" && duel?.week && !cupIn && <div className="sheet tall"><SheetHeader title="Newport Weekly" /><WeekPage me={login ? nameKey(login.name) : ""} rows={duel?.week === thisWeek() ? weekRows : null} busy={opening} play={() => void playWeek()} signIn={() => { setCMsg(""); setSheet("career"); }} msg={weekMsg} playing={duel?.week === thisWeek()} /><DuelCard bare d={{ ...duel, players: duel.players.slice(0, 1), order: [0], turn: 0 }} layout={roundLayout()} />{habitLine()}<div className="next-bar"><button type="button" className="primary next-btn" onClick={leaveDuel}>Main menu ›</button></div></div>}
      {sheet === "cupnew" && !needGolfer && <div className="sheet tall"><SheetHeader title="Group tournament" onClose={() => setSheet(null)} /><CupSetup login={login?.id} me={{ name: login?.name || myName, tee: teePref, diff: DIFFS.indexOf(diffPref) }} made={(c) => { setCupCode(c); setWeekMsg(""); setSheet("cup"); }} /></div>}
      {sheet === "beltnew" && !needGolfer && <div className="sheet tall"><SheetHeader title="The belt" onClose={() => setSheet(null)} /><Suspense fallback={null}><BeltSetup login={login?.id} me={{ name: login?.name || myName, tee: teePref, diff: DIFFS.indexOf(diffPref) }} made={(c) => { setCupCode(c); setWeekMsg(""); setSheet("cup"); }} /></Suspense></div>}
      {sheet === "leaguenew" && !needGolfer && <div className="sheet tall"><SheetHeader title="Friends league" onClose={() => setSheet(null)} /><LeagueSetup login={login?.id} me={{ name: login?.name || myName, tee: teePref, diff: DIFFS.indexOf(diffPref) }} made={(c) => { setCupCode(c); setWeekMsg(""); setSheet("cup"); }} /></div>}
      {(sheet === "cup" && cupCode || sheet === "duel" && cupIn) && !needGolfer && <div className="sheet tall"><SheetHeader title={groupTitle(sheet === "cup" ? cupCode : cupIn!.code, invited)} onClose={sheet === "cup" ? () => { setSheet(null); if (home) { setCupCode(""); if (/cup=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); } } : undefined} />
        <GroupPage match={(m) => { if (typeof m === "string") void openMatch(m); else void openDuel({ ...m.d, seat: 0 }, m.ver); }} key={sheet === "cup" ? cupCode : cupIn!.code} code={sheet === "cup" ? cupCode : cupIn!.code} me={{ name: login?.name || myName, tee: teePref, diff: DIFFS.indexOf(diffPref) }} login={login?.id} rows={cupIn && (sheet !== "cup" || cupIn.code === cupCode || cupIn.league === cupCode) ? weekRows as CupRow[] | null : null} playing={duel?.week && !imIn(duel) ? duel.week : ""} busy={opening} msg={weekMsg} play={(e, b) => void playGroup(e, b)} saveCard={saveCard} seen={prof.bag.length && login ? undefined : (b) => setCupPeek({ code: cupCode, b })} />
        {sheet === "duel" && <><DuelCard bare d={{ ...duel!, players: duel!.players.slice(0, 1), order: [0], turn: 0 }} layout={roundLayout()} />{habitLine()}<div className="next-bar"><button type="button" className="primary next-btn" onClick={leaveDuel}>Main menu ›</button></div></>}</div>}
      {dead && home && !setupOpen && !sheet && !walk && <Expired dead={dead} invite={deadCup ? { k: "cup", code: cupCode } : { k: "play", code: playCode }} group={deadCup ? invited?.cup.name : undefined} signedIn={!!login} install={installEvt ? async () => { const e = installEvt; setInstallEvt(null); await e.prompt(); return (await e.userChoice)?.outcome === "accepted"; } : null}
        go={() => { const d = dead, cup = deadCup; noInvite(); setDead(null); if (cup) setSheet("cupnew"); else { setPalTo(d.host || "a friend"); setSheet("h2h"); } }} close={() => { noInvite(); setDead(null); }} signIn={() => { detour.current = null; setCMsg(""); setSheet("career"); }}
        peek={deadCup ? invited ? () => { setDead(null); setSeenEnd(true); setSheet("cup"); } : undefined : dead.on ? () => { setDead(null); setSheet("h2h"); } : undefined} />}
      {gate && <InviteGate title={cupCode ? invited?.cup.name ?? "You're invited to a tournament" : "You've been challenged"} line={cupCode ? invited ? inviteLine(invited) : "Play your round and see who in the group chat wins." : "Play your friend, each on your own phone."} invite={cupCode ? { k: "cup", code: cupCode } : { k: "play", code: playCode }} pin={cupCode ? invited?.cup.pin : undefined} install={installEvt ? async () => { const e = installEvt; setInstallEvt(null); await e.prompt(); return (await e.userChoice)?.outcome === "accepted"; } : null} skip={() => { skipGate(cupCode || playCode); setBrowserOk(true); }} signIn={() => { detour.current = sheet; setCMsg(""); setSheet("career"); }} close={noInvite} />}
      {needGolfer && !gate && <Welcome start={login?.name || myName} account={needLogin ? { busy: cBusy, msg: cMsg, make: (n, p) => doCareer("create", n, p) } : undefined} title={sheet === "cupnew" || sheet === "leaguenew" || sheet === "beltnew" || !cupCode && !playCode ? "Set up your golfer" : cupCode ? invited?.cup.name ?? "You're invited to a tournament" : "You've been challenged"} line={palTo ? `Then challenge ${palTo} and send the link.` : sheet === "leaguenew" ? "Then set up your league and send the link." : sheet === "cupnew" ? "Then set up your tournament and send the link." : cupCode ? invited ? inviteLine(invited) : "Play your round and see who in the group chat wins." : "Play your friend, each on your own phone."} signIn={() => { detour.current = sheet; setCMsg(""); setSheet("career"); }} close={noInvite}
        done={(g) => { const p = profileByName(save, PLAYER); p.bag = tidyBag(bagFromDriver(g.carry)); setDrv(g.carry); setDraft(p.bag); setMyName(g.name); setTeeIdx(g.tee); setLadies(g.ladies); setDiff(DIFFS[g.diff]); setSwingMode(g.swing); const n = { ...save, prefs: { ...save.prefs, name: g.name, teeIdx: g.tee, ladies: g.ladies, diff: DIFFS[g.diff] } }; setSave(n); persist(n); }} />}
      {duel?.belt && !home && !sheet && !setupOpen && beltSeen !== duel.code && !duel.done && duel.seat !== undefined && !started(duel.players[duel.seat]) && ball.strokes === 0 && !flight && <Suspense fallback={null}><BeltIntro d={duel} go={() => setBeltSeen(duel.code!)} /></Suspense>}
      {sheet === "duel" && duel && !duel.week && <div className="sheet tall"><SheetHeader title={duel.done ? "Final result" : "You're done"} />{duel.done ? <><DuelResult key={duel.code ?? duel.id} d={duel} layout={roundLayout()} asked={asked} />{duel.code && saveCard}<AddFriends d={duel} account={login?.name} friends={friendKeys} ask={askFriend} />{heard && duel.players[heard.from]?.say && <p className="duel-asked" role="status">{duel.players[heard.from].name}: {lineOf(duel.players[heard.from].say!.i)}</p>}<SayPad d={duel} send={sayIt} />{duelMsg && <p role="alert">{duelMsg}</p>}</> : <DuelIn d={duel} layout={roundLayout()} note={duelMsg} />}{duel.seat !== undefined && habitLine()}{!duel.done && <AddFriends d={duel} account={login?.name} friends={friendKeys} ask={askFriend} />}
        {duel.done && <ShareButton label="Send the result" text={shareLine(duel, tally(duel, roundLayout().map((l) => l.par)), roundLayout().map((l) => l.par), duelPlace(duel))} />}
        <div className="next-bar row">{duel.done && <button type="button" className="again-btn" disabled={opening} onClick={duel.belt ? () => { const c = duel.belt!; startQuick(18, false); setHome(true); setWeekMsg(""); setCupCode(c); setSheet("cup"); } : duelAgain}>{opening ? "Setting up…" : duel.belt ? "See the belt" : duel.code ? "Rematch" : "Play again"}</button>}<button type="button" className="primary next-btn" onClick={leaveDuel}>Main menu ›</button></div></div>}
      {sheet === "join" && <div className="sheet join-ask"><SheetHeader title="Keep your record" onClose={() => setSheet(standalone ? null : "install")} />
        <p>Make a free profile so your matches, wins and stats stay with you. You only need a name and a PIN.</p>
        <label className="small">Name <input value={cName} maxLength={20} onChange={(e) => setCName(e.target.value)} autoComplete="username" /></label><label className="small">PIN (4–8 digits) <input value={cPin} inputMode="numeric" type="password" maxLength={8} onChange={(e) => setCPin(e.target.value.replace(/\D/g, ""))} autoComplete="new-password" /></label>
        {cMsg && <p role="alert">{cMsg}</p>}<button className="primary" disabled={cBusy} onClick={() => doCareer("create")}>{cBusy ? "One moment…" : "Create my profile"}</button><div className="row"><button disabled={cBusy} onClick={() => doCareer("signin")}>I have one, sign in</button><button onClick={() => setSheet(standalone ? null : "install")}>Not now</button></div></div>}
      {sheet === "friends" && <div className="sheet tall"><SheetHeader title="Friends" onClose={() => setSheet(null)} /><Suspense fallback={<p>Loading…</p>}><FriendsPage login={login} me={myCard()} signIn={() => { setCMsg(""); setSheet("career"); }} asks={setFriendAsks} challenge={(f) => { setFoe(f); setPlayCode(""); setJoinTab(false); setSheet("h2h"); }} /></Suspense></div>}
      {sheet === "career" && (() => {
        const c = playerCard(golfer.xp, save.rounds); const day = dayGeos();
        const today = localDateKey();
        const loop = dailyLoop(today);
        const completedDaily = golfer.done.includes(dailyKey(today));
        const streak = dailyStreak(golfer.done, today);
        const result = completedDaily ? dailyResult(today, save.rounds, day.map((g) => g.hole.par)) : null;
        const resultText = result ? dailyResultText(loop, result, streak.current) : "";
        const copyResult = async () => {
          if (!resultText) return;
          try { await navigator.clipboard.writeText(resultText); setDailyShare({ text: resultText, copied: true }); }
          catch { setDailyShare({ text: resultText, copied: false }); }
        };
        const hist = completedRounds(save.rounds).slice().reverse().slice(0, 12);
        const sg = careerStrokesGained(save.rounds);
        const fmt = (v: number | null, suf = "") => (v === null ? "–" : v + suf);
        return (
          <div className="sheet tall">
            <SheetHeader title="Local Legend" onClose={() => { const to = detour.current; detour.current = null; setSheet(login ? null : to); }} />
            {!login ? (
              <>
                <p className="muted small">Make a name and PIN to save your profile (bag, level, rounds) online and play it from any phone. Anyone with your name and PIN can open it, so keep the PIN to yourself.</p>
                <label className="small">Name <input value={cName} maxLength={20} onChange={(e) => setCName(e.target.value)} autoComplete="username" /></label>
                <label className="small">PIN (4–8 digits) <input value={cPin} inputMode="numeric" type="password" maxLength={8} onChange={(e) => setCPin(e.target.value.replace(/\D/g, ""))} autoComplete="current-password" /></label>
                <div className="row"><button className="primary" disabled={cBusy} onClick={() => doCareer("create")}>Create profile</button><button disabled={cBusy} onClick={() => doCareer("signin")}>Sign in</button></div>
              </>
            ) : (
              <p className="muted small">Signed in as <b>{login.name}</b>. Progress saves automatically. <button className="linkish" onClick={signOut}>Sign out</button></p>
            )}
            {cMsg && <p className="small">{cMsg}</p>}
            <div className="card">
              <div className="card-top"><b>{login?.name || myName || "Player"}</b><span>{titleFor(c.level)} · Level {c.level}</span></div>
              <div className="xpbar" aria-label={`${c.xpInto} of ${c.xpNeed} XP to next level`}><i style={{ width: `${(c.xpInto / c.xpNeed) * 100}%` }} /></div>
              <small className="muted">{c.xpInto}/{c.xpNeed} XP to level {c.level + 1}</small>
              <div className="stats">
                <div><b>{hcpText(c.handicap)}</b><small>LL Handicap (est.)</small>{c.handicap !== null && c.handicap < 0 && <small>+ means better than scratch</small>}{c.rounds < 3 && <small>Need {3 - c.rounds} more 18H</small>}</div>
                <div><b>{c.best === null ? "–" : fmtToPar(c.best)}</b><small>Best round</small></div>
                <div><b>{c.avgToPar === null ? "–" : fmtToPar(Math.round(c.avgToPar))}</b><small>Avg to par</small></div>
                <div><b>{c.rounds}</b><small>Rounds</small></div>
                <div><b>{fmt(c.fir, "%")}</b><small>Fairways</small></div>
                <div><b>{fmt(c.gir)}</b><small>Greens / rd</small></div>
                <div><b>{fmt(c.putts)}</b><small>Putts / rd</small></div>
              </div>
            </div>
            {sg && <SGStrip sg={sg.avg} average={sg.rounds} />}
            {(() => { const st = holeStats(save.rounds), worst = worstHoles(st), sign = (v: number) => Math.abs(v) < .05 ? "E" : (v > 0 ? "+" : "−") + Math.abs(v).toFixed(1); const open = (n: number) => { setInfoAt({ tab: "holes", n }); setSheet("info"); };
              return <Sec title="Your worst holes" color="#ff6b6b" note={st.length ? "Average to par on each hole, from finished rounds. Tap a hole for its map." : undefined}>
                {worst.length ? worst.map((x) => <button key={x.n} type="button" className="worst" onClick={() => open(x.n)}><b>{x.n}</b><span>{sign(x.avg)} on a par {x.par}<small>{x.why} · {x.plays} rounds</small></span></button>)
                  : <p className="small">{st.length ? st.some((x) => x.plays >= 2) ? "Nothing over par so far. Show-off." : "Play a hole in two rounds and your trouble spots show up here." : "Finish a round to start tracking this."}</p>}
                {st.length > 0 && <div className="hole-heat">{dayGeos().map((g) => { const x = st.find((y) => y.n === g.hole.n); return <button key={g.hole.n} type="button" aria-label={`Hole ${g.hole.n}${x ? `, ${sign(x.avg)} average` : ", not played"}`} className={!x ? "none" : x.avg <= -.25 ? "good" : x.avg < .5 ? "ok" : x.avg < 1 ? "bad" : "awful"} onClick={() => open(g.hole.n)}>{g.hole.n}<small>{x ? sign(x.avg) : "–"}</small></button>; })}</div>}
              </Sec>; })()}
            <Sec title="Season · Daily 3" color="#ff9d2e">
            <div className="ev daily-card">
              <div className="ev-top"><b>Today's 3-Hole Loop</b><span>Streak: {streak.current}d · Best: {streak.best}d</span></div>
              <small className="muted">{fmtDate(today)} · Holes {loop.startIdx + 1}–{loop.startIdx + 3} · White tees · Amateur · Target E</small>
              <small className="muted">Fixed pins and weather · {loop.xp} XP to finish · {loop.bonusXp} XP for par or better</small>
              {completedDaily ? <>
                <small>Completed{result ? ` · ${fmtToPar(result.toPar)} (${result.total})` : ""}</small>
                {result && <button type="button" onClick={copyResult}>Copy result</button>}
                {result && dailyShare?.text === resultText &&
                  (dailyShare.copied ? <small role="status">Result copied.</small> :
                    <textarea aria-label="Daily result to copy" readOnly value={dailyShare.text} rows={2} onFocus={(e) => e.target.select()} />)}
              </> : <button type="button" onClick={() => startEvent(dailyLoop(localDateKey()))} disabled={!!daily}>{daily ? "Playing now" : "Play Daily 3"}</button>}
            </div></Sec>
            {([["Main tour", (e: Event) => !e.requires && e.tour === undefined, "#ffd23f"], ["Side events", (e: Event) => !!e.requires, "#5ad1c8"]] as const).map(([title, pick, color]) => <Sec key={title} title={title} color={color}>
              <div className="season">{EVENTS.filter(pick).map((ev) => <EventCard key={ev.id} ev={ev} v={career} rounds={save.rounds} pars={dayPars} playing={event?.id} start={startEvent} />)}</div></Sec>)}
            <Sec title="Tours" color="#7dc4ff" note="Fourteen tours, ten events each. Two events in a tour are open to start, and each trophy opens the next."><TourList v={career} rounds={save.rounds} pars={dayPars} playing={event?.id} start={startEvent} /></Sec>
            <p className="muted small">Every event has the same 23 simulated players. Finish first, second or third to win its gold, silver or bronze.</p>
            <Sec title={`Trophy case · ${career.count} of ${EVENTS.length}`} color="#ffd23f"><TrophyCase v={career} /></Sec>
            <Sec title={`Rival: ${RIVAL}`} color="#ff6b5e">
            <div className="season">{RIVAL_CHAPTERS.map((r, i) => { const won = golfer.done.includes(rivalKey(i)), open = won || i === rivalNext(golfer.done); return (
              <div key={r.title} className={"ev" + (won ? " won" : "") + (open ? "" : " locked")}>
                <div className="ev-top"><b>{i + 1}. {r.title}</b><span>{won ? "Won" : open ? "Next" : "Locked"}</span></div>
                {open && <small className="muted">{r.line} Nine holes, match play · +{r.xp} XP</small>}
                {open && <button onClick={() => { startVersus("rival", i); setHome(false); }}>{won ? "Play again" : "Play"}</button>}
              </div>); })}</div>
            </Sec>
            {(() => { const ps = playStreak(save.rounds, today); return <p className="small">Days played in a row: <b>{ps.current}</b> · Best: <b>{ps.best}</b></p>; })()}
            <Sec title="Badges" color="#c29bff"><BadgeWall got={earned(save.rounds, golfer.done, today, golfer.xp)} /></Sec>
            <Sec title="Ball" color="#4aa8ff">
            <div className="balls">{BALLS.map((b) => {
              const ok = c.level >= b.level;
              return <button key={b.color} className={ballColor === b.color ? "on" : ""} disabled={!ok} onClick={() => setBallColor(b.color)} aria-label={ok ? b.name : `${b.name}, unlocks at level ${b.level}`}>
                <i style={ballLook(b.color)} /><small>{ok ? b.name : `Lv ${b.level}`}</small></button>;
            })}</div>
            </Sec>
            <Sec title="Call sign, coin and tracer" color="#ffc531"><SignRow open={() => setSheet("band")} /><CoinRow open={() => setSheet("coin")} /><TracerRow open={() => setSheet("tracer")} /></Sec>
            <Sec title="Round history" color="#a9b5ae">
            {hist.length ? hist.map(({ r, toPar, total, label, model }) => (
              <div key={r.id} className="hist">
                <button onClick={() => setOpenRound(openRound === r.id ? null : r.id)} aria-expanded={openRound === r.id}><b>{fmtToPar(toPar)}</b> ({total}) · {teesText(label, r.tee)} · {fmtDate(r.date)} · {label}</button>
                {openRound === r.id && (
                  <ScorecardView model={model} tee={r.tee} />
                )}
              </div>
            )) : <p className="muted small">Finish a round to start your history.</p>}</Sec>
            <p className="muted small">XP and levels unlock looks only. Everyone plays with the same skills, so the leaderboard stays fair.</p>
          </div>
        );
      })()}
      {sheet === "bag" && (
        <div className="sheet tall">
          <SheetHeader title="My Bag" onClose={() => setSheet(null)} />
          <p className="muted small">Carry distances in yards. Change the driver to recalculate everything, or edit any club.</p>
          <label>Driver carry: <b>{drv}y</b></label>
          <input type="range" min={DRIVER_MIN} max={DRIVER_MAX} step={5} value={drv} onChange={(e) => setDriver(Number(e.target.value))} style={{ width: "100%" }} />
          <CoinRow open={() => setSheet("coin")} /><TracerRow open={() => setSheet("tracer")} />
          {bagEditor}
          <button className="primary" onClick={() => saveBag(draft)}>Save bag</button>
        </div>
      )}
      {home && !setupOpen && (() => {
        const c = playerCard(golfer.xp, save.rounds);
        const inProgress = !finishedScore && !duel?.done && (!!duel || !!resumeHole.current || holes.some((x) => x.score !== null) || ball.strokes > 0);
        const go = (fn: () => void) => () => { setHome(false); setHomeMenu("main"); fn(); };
        const single = ["glow", "frozen", "smash", "invite", "daily", "major"].includes(homeMenu), dailyDone = golfer.done.includes(dailyKey(localDateKey()));
        const subGame = ({ match: ["Match Play", "Nine holes against a tour pro. Pick your opponent."], nassau: ["Nassau", "Front, back and total, a point each. Pick your opponent."], skins: ["Skins", "Win a hole outright to take the skin. Ties carry over."], points: ["Stableford", "Bogey 1, par 2, birdie 3, eagle 4."] } as Record<string, [string, string]>)[homeMenu];
        const brandId = single || homeMenu === "arcade" || homeMenu === "compete" || homeMenu === "tour" || homeMenu === "away" ? homeMenu : subGame ? "compete" : homeMenu === "schools" ? "sugar" : homeMenu === "routes" || homeMenu === "horizon" ? "horizon" : "", brand = brandId ? modeById(brandId) : null;
        const items: { label: string; tip: string; act: () => void; mark?: string; mode?: string }[] = [
          ...(inProgress ? [{ label: duel?.week ? `Finish my ${cupIn?.league ? "league" : cupIn ? "tournament" : "weekly"} round` : duel?.code ? "Continue match" : resumeHole.current ? "Resume round" : "Continue", tip: night ? `Back to ${roundLabel}.` : event ? `Back to ${event.name}.` : `Back to ${duel ? (duel.code ? 'your match' : 'your round with friends') : challenge?.name ?? (special.title || away?.course.name || "your round")} on hole ${courseHoleIdx + 1}.`, act: go(() => setSheet(null)) }] : []),
          ...(homeMenu === "main" && (!inProgress || !!duel?.code) && parkedRound(storage(), login?.id ?? "", save.rounds) ? [{ label: "My own round", tip: "Pick up the round you left.", act: () => { unparkRound(storage()); location.reload(); } }] : []),
          ...(homeMenu==="arcade" ? [
            ...arcade.map((a,i)=>({label:a.name,tip:a.detail,mark:["shuffle","pinhunt","birdie","upstream"][i],act:go(()=>startArcade(i))})),
            {label:"‹ Back",tip:"Bonus",act:()=>setHomeMenu("bonus")},
          ] : single ? [
            { label: homeMenu === "invite" ? "Pick your group" : homeMenu === "major" ? (loadMajor() ? "See the leaderboard" : "Enter the field") : homeMenu === "daily" && dailyDone ? "See today's result" : homeMenu === "smash" ? "Hit the range" : "Tee off", tip: modeById(homeMenu).tag, act: homeMenu === "glow" ? go(startNight) : homeMenu === "frozen" ? go(startFrozen) : homeMenu === "smash" ? () => setRangeOpen(true) : homeMenu === "invite" ? () => setSheet("invite") : homeMenu === "major" ? () => setSheet("major") : dailyDone ? () => setSheet("career") : go(() => startEvent(dailyLoop(localDateKey()))) },
            {label:"‹ Back",tip:"Bonus",act:()=>setHomeMenu("bonus")},
          ] : homeMenu==="away" ? [
            ...AWAY.map((c)=>({label:c.name,tip:!navigator.onLine&&packed&&!hasCourse(c.id)?"Not on this phone":awayTip(c),mark:c.id,act:()=>{fromMap.current=false;setAwayAt(c);setSheet("away");}})),
            {label:"Island Green Challenge",tip:!navigator.onLine&&packed&&!hasCourse("island")?"Not on this phone":"Ten balls, one green in the water, more wind every shot",mark:"island",act:()=>{ if (!prof.bag.length) { setHome(false); return; } setIslandOpen(true); }},
            {label:"‹ Back",tip:awayBack.current==="quick"?"Quick round":"Bonus modes",act:()=>setHomeMenu(awayBack.current)},
          ] : homeMenu==="compete" ? [
            {label:"Weekly Tournament",mark:"weekly",tip:"18 holes, White tees, Pro. Same pins and weather for everyone until Sunday night.",act:go(()=>startEvent(weeklyEvent(weekKey())))},
            {label:"Three-Club Week",mark:"club3",tip:clubEvent(weekKey()).blurb,act:go(()=>startEvent(clubEvent(weekKey())))},
            {label:"Match Play",mark:"match",tip:"Nine holes against a tour pro, hole by hole. Your bag, your tees.",act:()=>setHomeMenu("match")},
            {label:"Skins",mark:"skins",tip:"You against three. Win a hole outright to take the skin. Ties carry over.",act:()=>setHomeMenu("skins")},
            {label:"Nassau",mark:"nassau",tip:"18 holes, three matches in one: front, back and total.",act:()=>setHomeMenu("nassau")},
            {label:"Stableford",mark:"points",tip:"Score points instead of strokes. Blow-ups can't hurt you.",act:()=>setHomeMenu("points")},
            {label:"Twin State Cup",mark:"cup",tip:"New Hampshire vs Vermont. Four-ball, then singles.",act:go(()=>startVersus("cup",0))},
            {label:"Boards",mark:"boards",tip:"Weekly standings, closest to the pin, long drive, aces and hole records.",act:()=>{setBoardTab("week");setSheet("boards");}},
            {label:"‹ Back",tip:"Bonus",act:()=>setHomeMenu("bonus")},
          ] : homeMenu==="match" ? [
            ...PROS.map((p,i)=>({label:p.name,tip:proFoe(i).line,act:go(()=>startVersus("match",i))})),
            {label:"‹ Back",tip:"Compete",act:()=>setHomeMenu("compete")},
          ] : homeMenu==="nassau" ? [
            ...PROS.map((p,i)=>({label:p.name,tip:proFoe(i).line,act:go(()=>startVersus("nassau",i))})),
            {label:"‹ Back",tip:"Compete",act:()=>setHomeMenu("compete")},
          ] : homeMenu==="skins" || homeMenu==="points" ? [
            {label:"9 holes",mark:"quickF",tip:homeMenu==="skins"?"Nine skins to win.":"Beat 18 points.",act:go(()=>startVersus(homeMenu as VersusKind,0))},
            {label:"18 holes",mark:"quick18",tip:homeMenu==="skins"?"Eighteen skins to win.":"Beat 36 points.",act:go(()=>startVersus(homeMenu as VersusKind,1))},
            {label:"‹ Back",tip:"Compete",act:()=>setHomeMenu("compete")},
          ] : homeMenu==="tour" ? [
            ...PROS.map((p,i)=>({label:p.name,tip:p.bio,act:go(()=>startTour(i))})),
            {label:"‹ Back",tip:"Bonus",act:()=>setHomeMenu("bonus")},
          ] : homeMenu==="horizon" ? [
            {label:"2027",tip:"Small fixes a club could do in a year. Back nine first.",mark:"trial",act:go(startTrial)},
            {label:"2028",tip:"The redesigned course. Three setups to pick from.",mark:"horizon",act:()=>setHomeMenu("routes")},
            {label:"2030",tip:"A $1 million makeover in October. New greens, golden grass and a covered bridge.",mark:"maple",act:go(()=>startSpecial("hz30",0))},
            {label:"Newport Tycoon",tip:"Run the club. Build it into a golf resort.",mark:"quick18",act:()=>setTycoon(true)},
            {label:"Tee sheet simulator",tip:"Prices, tee times and carts. For course managers, code needed.",mark:"boards",act:()=>setTeeSheet(true)},
            {label:"‹ Back",tip:"Bonus",act:()=>setHomeMenu("bonus")},
          ] : homeMenu==="schools" || homeMenu==="routes" ? [
            ...(homeMenu==="schools" ? schools.map((s,i)=>({label:s[0],tip:s[3],act:go(()=>startSpecial("sugar",i))}))
              : routes.map((s,i)=>({label:s.name,tip:s.detail,mark:["river","horizon","sunday"][i],act:go(()=>startSpecial("nwp28",i))}))),
            {label:"‹ Back",tip:"Bonus",act:()=>setHomeMenu(homeMenu==="routes"?"horizon":"bonus")},
          ] : homeMenu === "quick" ? [
            { label: "18 holes", mark: "quick18", tip: "All eighteen holes at Newport, your tees, your difficulty.", act: go(() => startQuick(18, false)) },
            { label: "Front 9", mark: "quickF", tip: "Holes 1–9.", act: go(() => startQuick(9, false)) },
            { label: "Back 9", mark: "quickB", tip: "Holes 10–18.", act: go(() => startQuick(9, true)) },
            { label: "Play Away", mark: "away", tip: `Pick from ${AWAY.length} other courses.`, act: () => { awayBack.current = "quick"; setHomeMenu("away"); } },
            { label: "‹ Back", tip: "Main menu.", act: () => setHomeMenu("main") },
          ] : homeMenu === "bonus" ? [
            ...MODES.map((m) => ({ label: m.name, tip: m.tag, mode: m.id, act: () => { awayBack.current = "bonus"; setHomeMenu(m.id === "sugar" ? "schools" : m.id); } })),
            { label: "‹ Back", tip: "Main menu.", act: () => setHomeMenu("main") },
          ] : [
            { label: "Quick round", tip: "Newport, or any other course.", act: () => setHomeMenu("quick") },
            { label: "Multiplayer", tip: "Challenge friends on their phones, or pass one around.", act: () => setHomeMenu("multi") },
            { label: "Road to the Tour", tip: "Start in high school, pick a college and play your way to the Pro Tour.", act: () => setRoadOpen(true) },
            { label: "Local Legend", tip: "Take your golfer from Rookie to Newport Legend: season events, profile and unlocks.", act: () => { setCMsg(""); setSheet("career"); } },
            { label: "Bonus modes", tip: "Twelve other ways to play, from Glow Golf to the Pro Tour.", act: () => setHomeMenu("bonus") },
          { label: "Leaderboard", tip: "A separate board for every tee and difficulty. Look up anyone.", act: () => setSheet("ranks") },
            { label: "My bag", tip: "Set your driver carry and fine-tune every club.", act: () => { setDraft(prof.bag.length ? prof.bag : bagFromDriver(drv)); setSheet("bag"); } },
            { label: "Options", tip: "Hole maps, info, tees, difficulty, swing style, sound and backup.", act: () => { setSheet("menu"); } },
          ]),
        ];
        if (homeMenu === "multi") return <MatchCenter back={() => setHomeMenu("main")} asks={friendAsks} states={states} plays={plays} busy={opening} rows={duel?.week === thisWeek() ? weekRows : null} me={login ? nameKey(login.name) : ""}
          gone={(c) => { setStates((l) => l.filter((x) => x.code !== c)); if (duelNow.current?.code === c) { clearResume(); startQuick(18, false); setHome(true); setHomeMenu("multi"); } }} play={(c) => { setFoe(null); setPlayCode(c); setSheet("h2h"); }} pass={answered} open={(c) => void openMatch(c)} cup={(c) => { setWeekMsg(""); setCupCode(c); setSheet("cup"); }} live={cupIn ? { code: cupIn.code, rows: weekRows as CupRow[] | null } : null}
          go={(to) => { setDuelMsg(""); setWeekMsg(""); if (to === "cup") setSheet("cupnew"); else if (to === "league") setSheet("leaguenew"); else if (to === "belt") setSheet("beltnew"); else if (to === "new" || to === "join") { setFoe(null); setPlayCode(""); setJoinTab(to === "join"); setSheet("h2h"); } else setSheet(to); }} />;
        return (
          <div key={homeMenu} className={"home" + (brand ? " branded" : homeMenu === "bonus" ? " bonus-list" : "")} style={brand ? { "--c1": brand.c1, "--c2": brand.c2, "--ink": brand.ink, "--bf": brand.font } as CSSProperties : undefined} role="dialog" aria-label="Main menu" onScroll={homeMenu === "away" ? (e) => setMapBar(e.currentTarget.scrollTop > 84) : undefined}>
            {homeMenu === "away" && <button type="button" className="map-flag" aria-label="Course map" onClick={() => setSheet("map")}><MapIcon size={32} /><span>Map</span></button>}
            {homeMenu === "away" && mapBar && <div className="map-bar"><span>Play Away</span><button type="button" onClick={() => setSheet("map")}><MapIcon size={24} />Map</button></div>}
            {homeMenu === "main" && !standalone && <button type="button" className="home-flag" onClick={() => { if (installEvt) { installEvt.prompt().catch(() => {}); setInstallEvt(null); } else setSheet("install"); }}>
              <img src="apple-touch-icon.png" alt="" width={34} height={34} /><span><b>Hey!</b> Add to your Home Screen</span></button>}
            {brand ? <div className={"special-title brand-head b-" + brand.id}>
                {brand.id === "horizon" ? <img className="horizon-logo" src="horizon-golf.png" alt="Horizon Golf" width={200} /> : <div className="brand-top"><ModeMark id={subGame ? homeMenu : brand.id} size={58} /><strong>{subGame ? subGame[0] : brand.name}</strong></div>}
                {homeMenu === "away" ? <button type="button" className="suggest-link" onClick={() => setSheet("suggest")}>Suggest a course</button> : <small>{subGame ? subGame[1] : homeMenu === "routes" ? "2028: pick a setup" : brand.tag}</small>}
                {!subGame && homeMenu !== "away" && <ul>{(homeMenu === "routes" ? ["The same 18 holes, redesigned: new bunkers inspired by classic architects, and faster greens.", "Each setup moves the tees and the pins."] : brand.how).map((x) => <li key={x}>{x}</li>)}</ul>}
              </div>
              : homeMenu === "bonus"
              ? <div className="home-brand bonus-brand"><img src="ngc-wordmark.png" alt="Newport Golf Club" width={86} height={72} /><small>BONUS MODES</small></div>
              : <div className="home-brand"><small>NEWPORT, NEW HAMPSHIRE</small><h1>Newport<br />Golf Club</h1></div>}
            {homeMenu === "main" && <OfflineNote open={() => setSheet("offline")} />}
            {homeMenu === "main" && <CupNudge skip={inProgress ? cupIn?.league ?? cupIn?.code ?? "" : ""} open={(c) => { setWeekMsg(""); setCupCode(c); setSheet("cup"); }} />}
            {homeMenu === "main" && news && !plays[0] && !waiting[0] && wantsNews(roundsDone(save.rounds) > 0) && <div className="home-news"><button type="button" onClick={() => { newsSeen(); setNews(false); setWalk("again"); }}><b>New: swing tempos, TV camera, shot tracer</b><small>See what you can change</small></button><button type="button" aria-label="Not now" onClick={() => { newsSeen(); setNews(false); }}>×</button></div>}
            <nav className="home-nav">
              {items.map((it, i) => {
                const m = it.mode ? modeById(it.mode) : null, pr = (homeMenu === "tour" || homeMenu === "match" || homeMenu === "nassau") ? PROS.findIndex((x) => x.name === it.label) : -1, sc = homeMenu === "schools" ? schools.findIndex((x) => x[0] === it.label) : -1, aw = homeMenu === "away" ? AWAY.find((x) => x.name === it.label) ?? (it.mark === "island" ? { c1: "#0a5a4a", c2: "#1690c4", ink: "#f2fff0" } : undefined) : undefined, art = aw && it.mark !== "island", back = it.label === "‹ Back", more = !!(it.mark || m || pr >= 0 || sc >= 0);
                return <button key={it.label} className={"home-btn" + (m ? ` mode-btn b-${m.id}` : "") + (pr >= 0 ? " pro" : "") + (aw ? " away-item" : "") + (art ? " art" : "") + (more ? " special-item" : "") + (i === 0 && !m ? " first" : "") + (back ? " back-btn" : "") + (homeMenu === "main" && /^(My bag|Options)$/.test(it.label) ? " half" : "")}
                  style={{ marginLeft: `${Math.min(45, Math.abs(i - 2.5) * 10)}px`, ...(pr >= 0 ? { "--pro": PROS[pr].color, "--pro2": PROS[pr].accent } : aw ? { "--c1": aw.c1, "--c2": aw.c2, "--ink": aw.ink } : m ? { "--c1": m.c1, "--c2": m.c2, "--ink": m.ink, "--bf": m.font } : {}) } as CSSProperties}
                  onClick={it.act} onFocus={() => setHomeTip(it.tip)} onMouseEnter={() => setHomeTip(it.tip)} onTouchStart={() => setHomeTip(it.tip)}>
                  {art ? <CourseArt id={it.mark!} name={it.label} /> : (m || it.mark) && <ModeMark id={m ? m.id : it.mark!} size={m ? 42 : 34} />}
                  {pr >= 0 && <img className="pro-pic" src={PROS[pr].img} alt="" />}
                  {sc >= 0 && <SchoolMark i={sc} />}
                  <span>{!art && it.label}{it.label === "Multiplayer" && waiting.length + friendAsks + plays.length > 0 && <i className="duel-badge" aria-label={`${waiting.length + friendAsks + plays.length} waiting on you`}>{waiting.length + friendAsks + plays.length}</i>}{more && <small>{art ? awayCap(aw as AwayCourse) : it.tip}</small>}{art && awayTown(aw as AwayCourse) && <small className="town">{awayTown(aw as AwayCourse)}</small>}</span>
                </button>; })}
            </nav>
            {homeMenu === "away" && <p className="away-rules">Same clubs and swing as Newport. Each course keeps its own board, so nothing here changes your Newport records.</p>}
            {finishedScore && <button type="button" className="home-recap" onClick={() => setSheet("scorecard")} aria-label="View your last round's scorecard">
              {/Glow|Frozen|Daily|Horizon Golf|PGA Tour|Pro Tour|Sugar River/.test(finishedScore.model.label) && <img className="recap-seal" src="ngc-seal.png" alt="Newport Golf Club seal" width={38} height={38} />}
              <span className="recap-what"><em>{finishedScore.model.label}</em><small>Last round{finishedScore.model.putts != null ? " · " + finishedScore.model.putts + " putts" : ""}{finishedScore.model.gir?.known ? " · GIR " + finishedScore.model.gir.made + "/" + finishedScore.model.gir.known : ""}</small></span>
              <b>{finishedScore.model.total} <span>({finishedScore.model.toPar === 0 ? "E" : (finishedScore.model.toPar > 0 ? "+" : "") + finishedScore.model.toPar})</span></b><i aria-hidden="true">›</i>
            </button>}
            {homeMenu === "main" && <div className="home-pair home-share"><ShareButton label="Share game" /></div>}
            {homeMenu === "main" && <p className="home-tip" aria-live="polite">{homeTip}</p>}
            {(() => {
              const m = waiting.find((x) => x.wants === "turn") ?? waiting.find((x) => x.wants === "result") ?? waiting[0], n = plays.length + waiting.length, rec = records().reduce((t, r) => [t[0] + r.w, t[1] + r.l, t[2] + r.t], [0, 0, 0]);
              const say = plays[0] ? ["New challenge", `${plays[0].name} wants to play you`] : !m ? null : m.belt && m.wants === "play" ? [`${m.vs} wants your belt`, "Tee off and defend it"] : m.wants === "turn" ? ["Your turn", `vs ${m.vs}`] : m.wants === "result" ? [`Match vs ${m.vs} is over`, m.line] : ["Your round is waiting", `vs ${m.vs}`];
              const who = login?.name || myName || "Guest";
              return <PlayerCard name={who} title={`${titleFor(c.level)}, level ${c.level}`} signedIn={!!login} stats={[["LL Handicap", hcpText(c.handicap)], ["Best", c.best === null ? "–" : fmtToPar(c.best)], ["Average", c.avgToPar === null ? "–" : fmtToPar(c.avgToPar)], ["Vs friends", rec[0] + rec[1] + rec[2] ? rec.slice(0, rec[2] ? 3 : 2).join("-") : "–"]]}
                belt={(() => { const x = homeMenu === "main" ? holding() : undefined; if (!x) return null; const n = beltDays(x.held); return { text: n < 1 ? "You have the belt" : `Your belt, ${daysText(n)}`, open: () => { setWeekMsg(""); setCupCode(x.code); setSheet("cup"); } }; })()} open={() => { setCMsg(""); setSheet("career"); }} alert={homeMenu === "main" && say ? { big: say[0], small: opening ? "Opening…" : say[1], n, go: m && m.wants === "result" && !plays[0] ? "See it" : "Play", busy: opening, act: () => { if (plays[0]) { setFoe(null); setPlayCode(plays[0].code); setSheet("h2h"); } else if (m) void openMatch(m.code); } } : null} />;
            })()}
          </div>
        );
      })()}
      {roadOpen && !setupOpen && <Suspense fallback={<div className="road" role="status" />}><RoadPage sound={sfx} road={road} coins={roadWon} coinsSeen={() => setRoadWon([])} keep={keepRoad} start={(e) => { void startRoad(e); }} busy={roadBusy} playing={!!roadEv && !finishedScore && home} resume={() => { setRoadOpen(false); setHome(false); setSheet(null); }} last={roadLast} card={finishedScore && roadRound(finishedScore.again) ? () => { setRoadOpen(false); setHome(false); setSheet("scorecard"); } : undefined} name={myName} close={() => setRoadOpen(false)} /></Suspense>}
      {setupOpen && (
        <div className="setup setup-a">
          <small className="sa-kicker">Player setup</small>
          <h1 className="sa-title">Set up<br />your bag</h1>
          <p className="setup-lead">How far does your driver <b>carry</b>? We'll work out the rest of your clubs.</p>
          <button className="setup-auto" onClick={() => setAcOpen(!acOpen)} aria-expanded={acOpen}><span>Not sure? Auto caddie</span></button>
          {acOpen && (
            <div className="setup-card auto-card">
              <div className="setup-label">Who's playing?</div>
              <div className="seg setup-seg auto-seg" role="group" aria-label="Who's playing">{Object.keys(AUTO_CARRY).map((w) => <button key={w} className={w === acWho ? "on" : ""} aria-pressed={w === acWho} onClick={() => setAcWho(w)}><span>{w}</span></button>)}</div>
              <div className="setup-label">How often do you play?</div>
              <div className="auto-levels" role="group" aria-label="Experience">{AUTO_LEVELS.map((lv, i) => <button key={lv} disabled={!acWho} onClick={() => {
                const w = acWho as string; const c = AUTO_CARRY[w][i]; setDriver(c); const t = autoTee(c, w); setTeeIdx(t.tee); setLadies(t.ladies);
                setAcNote(`Caddie's pick: ${c}-yard driver carry, ${teeLabel(t.tee, t.ladies)} tees. Fine-tune below any time.`); setAcOpen(false);
              }}>{lv}</button>)}</div>
            </div>
          )}
          {acNote && <p className="auto-note" role="status">{acNote}</p>}
          <div className="setup-card">
            <div className="sa-carry"><span className="setup-label">Driver carry</span><span className="big">{drv}<small> yds</small></span></div>
            <input type="range" min={DRIVER_MIN} max={DRIVER_MAX} step={5} value={drv} onChange={(e) => setDriver(Number(e.target.value))} aria-label="Driver carry"
              style={{ "--pct": `${((drv - DRIVER_MIN) / (DRIVER_MAX - DRIVER_MIN)) * 100}%` } as CSSProperties} />
            <div className="v2-ticks" aria-hidden="true">
              {[120, 150, 200, 250, 300, 340].map((t) => <span key={t} style={{ left: `calc(14px + (100% - 28px) * ${(t - DRIVER_MIN) / (DRIVER_MAX - DRIVER_MIN)})` }}><i />{t}</span>)}
            </div>
            <div className="row setup-nudge"><button onClick={() => setDriver(Math.max(DRIVER_MIN, drv - 1))} aria-label="Driver carry minus 1 yard"><span>−1 yd</span></button><button onClick={() => setDriver(Math.min(DRIVER_MAX, drv + 1))} aria-label="Driver carry plus 1 yard"><span>+1 yd</span></button></div>
            <button className="setup-link" onClick={() => setShowAll(!showAll)} aria-expanded={showAll}>{showAll ? "Hide" : "Check / edit"} the other clubs</button>
            {showAll && bagEditor}
          </div>
          <h3 className="setup-label"><label htmlFor="setup-name">Your name</label></h3>
          <input id="setup-name" className="setup-name" value={myName} maxLength={20} onChange={(e) => setMyName(e.target.value)} placeholder="Name for the leaderboard" autoComplete="nickname" />
          <h3 className="setup-label">Controls</h3>
          <SwingPick value={swingMode} set={setSwingMode} />
          {swingMode === "Meter" && <TempoPick />}
          <p className="setup-help">{swingMode === "Tap" ? "Tap HIT and the shot goes at the power shown." : "3 taps: start the swing, stop at the white line for power, then hit the yellow strip for a straight shot. Early pushes right, late pulls left."}</p>
          <button className="setup-cta primary" onClick={() => saveBag(draft)}><span>Let's play</span></button>
          <p className="setup-foot">You can change these any time: Menu → My Bag.</p>
        </div>
      )}
      {!setupOpen && <div className="credits">{away && !home ? away.course.short : CREDITS}</div>}
    </div>
  );
}

