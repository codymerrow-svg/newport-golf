// Road to the Tour: a career of its own. You start as a shaky high school player and choose what to get better at.
// Nothing here reaches Newport's leaderboards, handicap, hole records or the 155 Local Legend trophies. Saved inside the normal save file.
import { DEFAULT_CLUBS, WEDGES, mulberry, type Club, type HoleRec } from "../engine/engine";
import type { TourBoard } from "../tourfield";
import { schools } from "../bonus28";
import { BRANDS, brandKey, brandOf, keyOf, own, type Brand, type Lean, type Slot } from "./brands";
import { COLLEGES, college, type College } from "./colleges";
import { drawNames } from "../tournames";
import { classCard, classPlace, classSpots, skips } from "./senior";
import { bracket, FINALS, natBoard, natEvent, natNow, natPoints, titles, type Match, type NatMatch } from "./nationals";
import { alone, builder, captain, WHYS, type Why } from "./fifth";
import { cleanLived, clock, COLE, ELLIE, hostKind, liftNow, type Lived } from "./lived";
import { bagOf, cleanMoney, graduate, hostDone, hostReady, settle, type Bag, type Hosted, type Purse } from "./money";
import { cleanCo, gearId, sell, type Co } from "./firm";
import { cleanOpens, openNow, openPoints, type Open } from "./rosin";
import { LEGENDS, TALES, type Fx, type Tale } from "./tales";

export const SKILLS = ["Power", "Accuracy", "Short game", "Putting"] as const;
export const STEPS = 10;
export interface Result { ev: string; toPar: number; place: number; of: number; team: number; pts: number; date: string; goal?: 1; /** a storyline paid off with a box */ bonus?: 1; ord?: string; /** strokes you beat your rival by */ gap?: number; /** senior events: where the best seniors finished */ cp?: number[]; /** senior and fifth-year Nationals: the eight schools that went on, best first */ tm?: number[]; /** you played as an individual, with no team */ solo?: 1; }
export interface Road { v: 1; name: string; school: number; seed: number; ranks: [number, number, number, number]; results: Result[]; gear: Partial<Record<Slot, string>>; owned: string[]; picked: number; college: string;
  /** Schools you left, and how many events you had played. */ moves?: Move[]; /** You told the transfer portal no, after this many events. */ stay?: number; /** What you did after senior year: turned pro, or played a fifth year. */ /** Points a career from before update 115 had already turned into skills, so nobody loses anything. */ base?: number; path?: "pro" | "fifth"; /** Your final place in The Class, which decides where you start Q-School. 0 while a fifth year is still going. */ cls?: number; /** Team matches at Nationals. */ nat?: NatMatch[]; /** Why you came back for a fifth year. */ why?: Why;
  /** Optional events you played between the main ones. */ side?: Side[]; /** Amateur championships, and Rosinwood as an amateur. */ opens?: Open[]; /** Scenes with your people, and what you picked. */ lived?: Lived[]; /** Who carries your bag, where the money went, and your own tournament. */ bag?: Bag; purse?: Purse; hosted?: Hosted[];
  /** Brand key to events played with that brand in the bag. */ use?: Record<string, number>;
  /** Your own golf company. */ co?: Co;
  /** Every contract you signed, newest last. */ deals?: Deal[];
  /** What you worked on, good for the event you play right after event number n. */ prep?: { n: number; k: number };
  /** Feats behind the legend coins: which ones, then streaks still going. */ feats?: Feats;
  /** What you chose in this event's storyline. */ tale?: { n: number; id: string; pick: 0 | 1 };
  /** The PGA Tour season you're in and how hard you set it. */ tour?: { n: number; lvl: number };
  /** Everything from finished seasons, packed small so a career can go on forever. */ past?: Past;
  /** Golfers you've retired, oldest first. */ fame?: Retiree[]; /** Head start from the Hall of Fame. */ boost?: number; /** Retired, and the next golfer isn't made yet. */ fresh?: true; }
/** Running totals. Every number only ever goes up, except low, which only goes down. */
export interface Totals { n: number; pts: number; wins: number; top5: number; beat: number; goals: number; bonus: number; under: number; low: number; money: number; tour: number; majors: number; rosin: number; cups: number; sides: number; sideWins: number; }
export interface Season { n: number; lvl: number; place: number; wins: number; pts: number; money: number; rank: number; kept: boolean; }
export interface Past { seasons: number; kept: number; backs: number; no1: number; best: number; rp: number; vs: [number, number]; deals: number; t: Totals; log: Season[]; }
/** got: legend coins by number. run: wins in a row. rival: times in a row ahead of your rival. tight: one-shot wins. maj: majors won at least once. */
export interface Feats { got: number[]; run: number; rival: number; tight: number; maj: string[]; }
export interface Retiree { name: string; college: string; seasons: number; wins: number; majors: number; money: number; hof: number; }
export interface Move { at: number; from: string; }
export interface Side { ev: string; at: number; toPar: number; place: number; of: number; date: string; got?: string; }
export interface Deal { brand: string; at: number; /** goals met before older results were packed away */ met?: number; }

// ---------- events ----------
/** After college: the amateur circuit, Q-School, a comeback season if you miss, and the PGA Tour. */
export type Stage = "am" | "q" | "back" | "tour";
export interface RoadEvent { id: string; name: string; course: string; layout: string; tee: number; field: number; about: string; year?: 1 | 2 | 3 | 4 | 5; big?: true; stage?: Stage; cut?: number; /** side events: who runs it and what you pick from */ host?: string; prize?: Slot; major?: true; /** a team match at Nationals: which round */ nat?: 1 | 2 | 3; /** high school: junior or senior year */ grade?: 11 | 12; /** an extra amateur event: the national championship, or Rosinwood by invitation */ open?: "am" | "rosin" | "own"; }
/** High school golf is nine holes. Only the State Championship goes 18. */
export const HIGH_SCHOOL: RoadEvent[] = [
  { id: "hs1", grade: 11, name: "Team tryout", course: "newport", layout: "back", tee: 2, field: 10, about: "Nine holes to show Coach you belong" },
  { id: "hs2", grade: 11, name: "Season opener", course: "newport", layout: "front", tee: 2, field: 24, about: "Eight schools at your home course" },
  { id: "hs3", grade: 11, name: "Match at Windsor", course: "windsor", layout: "all", tee: 2, field: 24, about: "Nine holes along the river" },
  { id: "hs6", grade: 11, name: "Match at Springfield", course: "springfield", layout: "front", tee: 2, field: 24, about: "Across the river, with big hills and long par 4s" },
  { id: "hs4", grade: 11, name: "Match at Claremont", course: "claremont", layout: "all", tee: 2, field: 24, about: "Big hill, small greens" },
  { id: "hs7", grade: 11, name: "Sugar River Championship", course: "newport", layout: "front", tee: 1, field: 24, about: "Nine holes at home for the league title", big: true },
  { id: "hs8", grade: 12, name: "Summer Junior Open", course: "suncook", layout: "back", tee: 1, field: 24, about: "Your first real tournament away from home" },
  { id: "hs9", grade: 12, name: "Senior opener", course: "newport", layout: "back", tee: 1, field: 24, about: "The back nine, and you're a senior now" },
  { id: "hs10", grade: 12, name: "Match at Grantham", course: "grantham", layout: "front", tee: 1, field: 24, about: "Tight holes cut through the woods" },
  { id: "hs11", grade: 12, name: "Rivalry match", course: "claremont", layout: "all", tee: 1, field: 24, about: "Back up the big hill, and nobody likes each other" },
  { id: "hs12", grade: 12, name: "State qualifier", course: "cogvalley", layout: "front", tee: 1, field: 24, about: "Nine mountain holes against the best in the region", big: true },
  { id: "hs5", grade: 12, name: "State Championship", course: "newport", layout: "all", tee: 1, field: 24, about: "All 18 at home, with college coaches watching", big: true },
];
/** Four years of college golf. "home" is the course of whichever college you signed with. */
export const COLLEGE: RoadEvent[] = [
  { id: "c1", year: 1, name: "Campus Kickoff", course: "home", layout: "front", tee: 2, field: 40, about: "Nine holes on your new home course" },
  { id: "c2", year: 1, name: "Heronbell Fall Cup", course: "heronbell", layout: "back", tee: 2, field: 40, about: "Nine holes of hillside lies" },
  { id: "c3", year: 1, name: "Freshman Championship", course: "cathedral", layout: "all", tee: 1, field: 40, about: "Your first conference title, on a river meadow", big: true },
  { id: "n1", year: 1, name: "National Championship", course: "brinecrest", layout: "all", tee: 1, field: 40, about: "Your first nationals, by the marsh and once around the lake", big: true },
  { id: "c4", year: 2, name: "Suncook Collegiate", course: "suncook", layout: "front", tee: 1, field: 40, about: "The open front nine" },
  { id: "c5", year: 2, name: "Mossveil Collegiate", course: "mossveil", layout: "all", tee: 1, field: 40, about: "Short holes, old oaks and a lot of water" },
  { id: "c6", year: 2, name: "Sophomore Championship", course: "sprucenotch", layout: "all", tee: 1, field: 40, about: "Narrow lanes and steep mountain drops", big: true },
  { id: "n2", year: 2, name: "National Championship", course: "emberhollow", layout: "all", tee: 1, field: 40, about: "The best teams in the country, between giant sand pits", big: true },
  { id: "c7", year: 3, name: "Brinecrest Collegiate", course: "brinecrest", layout: "all", tee: 1, field: 40, about: "By the marsh and once around the lake" },
  { id: "c8", year: 3, name: "Desert City Invitational", course: "neonorbit", layout: "all", tee: 1, field: 40, about: "Six par 3s in the middle of a city" },
  { id: "c9", year: 3, name: "Sandhill Scholars Cup", course: "emberhollow", layout: "all", tee: 1, field: 40, about: "Pick a safe spot between giant sand pits" },
  { id: "c10", year: 3, name: "Junior Championship", course: "granitewake", layout: "all", tee: 1, field: 40, about: "Cliffs, tiny greens and the open ocean", big: true },
  { id: "n3", year: 3, name: "National Championship", course: "greyfriar", layout: "all", tee: 1, field: 40, about: "Pot bunkers and sea wind, with a title on the line", big: true },
  { id: "c11", year: 4, name: "Sundial Collegiate", course: "sundial", layout: "all", tee: 1, field: 40, about: "Long desert holes under red rock" },
  { id: "c12", year: 4, name: "Links Scholars Trophy", course: "greyfriar", layout: "all", tee: 1, field: 40, about: "Shared greens, pot bunkers and sea wind" },
  { id: "c13", year: 4, name: "Senior Championship", course: "kettlecrown", layout: "all", tee: 1, field: 40, about: "Your last conference title, on open rolling hills", big: true },
  { id: "c14", year: 4, name: "National Championship", course: "blackthorn", layout: "all", tee: 1, field: 80, about: "The best teams in the country on the meanest course", big: true },
];
const pro = (stage: Stage, id: string, name: string, course: string, tee: number, about: string, more: Partial<RoadEvent> = {}): RoadEvent => ({ id, name, course, layout: "all", tee, field: 40, about, stage, ...more });
export const AMATEUR: RoadEvent[] = [
  pro("am", "a1", "Suncook Amateur", "suncook", 1, "Your first event without a team behind you"),
  pro("am", "a4", "Cathedral Meadow Amateur", "cathedral", 1, "Flat, tight and right along the river"),
  pro("am", "a2", "Cape Gullbreak Amateur", "gullbreak", 0, "Dunes, wind and a cliff above the beach"),
  pro("am", "a5", "Pine Notch Amateur", "sprucenotch", 1, "Mountain drops and narrow lanes"),
  pro("am", "a6", "Low Marsh Amateur", "brinecrest", 1, "Marsh on one side and a lake on the other"),
  pro("am", "a3", "All-America Amateur", "emberhollow", 1, "The best amateurs in the country. Top two go to Rosinwood", { big: true }),
];
/** The same championship in the summers between college years, each on a different course, and the invitation it can lead to. See rosin.ts. */
export const OPENS: RoadEvent[] = [
  pro("am", "u1", "All-America Amateur", "kettlecrown", 1, "The best amateurs in the country, on open rolling hills", { big: true, open: "am" }),
  pro("am", "u2", "All-America Amateur", "granitewake", 1, "The best amateurs in the country, on the cliffs", { big: true, open: "am" }),
  pro("am", "u3", "All-America Amateur", "blackthorn", 1, "The best amateurs in the country, on the meanest course", { big: true, open: "am" }),
  ...["r2", "r3", "r4", "r5", "r6"].map((id) => pro("am", id, "Rosinwood Invitational", "rosinwood", 1, "Six amateurs, and the best players in the world", { big: true, open: "rosin" })),
];
/** A fifth year of college, at any school you like. It takes the place of the amateur circuit, and Q-School comes right after. */
export const FIFTH: RoadEvent[] = [
  { id: "f1", year: 5, name: "Grad Year Kickoff", course: "home", layout: "front", tee: 1, field: 40, about: "Nine holes to meet your new team" },
  { id: "f2", year: 5, name: "Lanternsound Collegiate", course: "lanternsound", layout: "all", tee: 1, field: 40, about: "Tight tree tunnels and tiny greens" },
  { id: "f3", year: 5, name: "Grad Year Championship", course: "mossveil", layout: "all", tee: 0, field: 40, about: "One more conference title, among the old oaks", big: true },
  { id: "n5", year: 5, name: "National Championship", course: "blastrock", layout: "all", tee: 1, field: 80, about: "Your last college event, played in an old mine", big: true },
];
/** The team matches after stroke play, in senior year and in a fifth year. */
export const MATCHES: RoadEvent[] = ([[4, "blackthorn"], [5, "blastrock"]] as const).flatMap(([year, course], y) => ([["Nationals quarterfinal", "Nine holes against one player, and four more matches"], ["Nationals semifinal", "Win this one and you play for the title"], ["National final", "Eighteen holes for the team title"]] as const).map(([name, about], i): RoadEvent => ({ id: `m${y * 3 + i + 1}`, year, name, course, layout: `m${i + 1}`, tee: 1, field: 2, about, big: true, nat: i + 1 as 1 | 2 | 3 })));
/** Three stages. Miss a cut and you play a comeback season, then get another try at that same stage. */
export const QSCHOOL: RoadEvent[] = [
  pro("q", "q1", "Q-School, first stage", "heronbell", 1, "Hillside lies and a lot of nervous people", { cut: 20 }),
  pro("q", "q2", "Q-School, second stage", "mossveil", 1, "Short holes, old oaks and a lot of water", { cut: 16 }),
  pro("q", "q3", "Q-School, final stage", "blastrock", 0, "Played in an old mine, for a Pro Tour card", { cut: 12, big: true }),
];
export const COMEBACK: RoadEvent[] = [
  pro("back", "b1", "Newport Comeback Open", "newport", 1, "All 18 back at your home course"),
  pro("back", "b2", "Grantham Open", "grantham", 1, "Every hole alone in the woods"),
  pro("back", "b3", "Hilltop Open", "springfield", 1, "Farmland, tall pines and five holes near the ponds"),
];
/** One PGA Tour season. The top KEEP players in points keep their card. */
export const TOUR: RoadEvent[] = [
  pro("tour", "t1", "Desert Mirage Open", "sundial", 1, "The season starts under red rock"),
  pro("tour", "t2", "Neon City Classic", "neonorbit", 0, "Six par 3s and a waterfall in the middle of a city"),
  pro("tour", "t9", "Lowcountry Classic", "brinecrest", 0, "Marsh, wind and a par 5 around a lake"),
  pro("tour", "t3", "Harbor Lights Classic", "lanternsound", 1, "Tight tree tunnels, then a finish on the sound"),
  pro("tour", "t4", "Rosinwood Invitational", "rosinwood", 1, "Tall pines, very fast greens, and it counts double", { big: true, major: true }),
  pro("tour", "t10", "River Meadow Open", "cathedral", 0, "The shortest course all year, so everybody goes low"),
  pro("tour", "t5", "Steel City Championship", "blackthorn", 1, "Long, steep and mean", { big: true, major: true }),
  pro("tour", "t11", "Mossveil Heritage", "mossveil", 0, "Old oaks, small targets and a lot of water"),
  pro("tour", "t6", "Golden Coast Open", "granitewake", 0, "Cliffs, tiny greens and the open ocean"),
  pro("tour", "t12", "Red Fox Championship", "emberhollow", 1, "Giant sand pits and nowhere to hide"),
  pro("tour", "t7", "Old Links Open", "greyfriar", 0, "Shared greens, pot bunkers and sea wind", { big: true, major: true }),
  pro("tour", "t8", "Kettle Crown Championship", "kettlecrown", 0, "Last event of the season, and the last chance at your card", { big: true, major: true }),
];
/** More stops for later seasons. TO ADD ONE: add a line with a new id, then give it a level in KIDS. */
export const EXTRA: RoadEvent[] = [
  pro("tour", "t13", "Suncook Valley Open", "suncook", 0, "Open fairways, and a leaderboard that never sits still"),
  pro("tour", "t14", "Loon Mountain Classic", "heronbell", 0, "Nobody gets a flat lie all week"),
  pro("tour", "t15", "Pine Notch Open", "sprucenotch", 0, "Straight wins, and nothing else does"),
  pro("tour", "t16", "Eastern Woods Championship", "grantham", 0, "Eighteen holes that never see each other"),
  pro("tour", "t17", "Hilltop Heritage", "springfield", 0, "An old farm with very fast greens"),
  pro("tour", "t18", "Gull Point Open", "gullbreak", 0, "Dunes, cliffs and a wind that changes its mind"),
  pro("tour", "t19", "Old Mine Championship", "blastrock", 0, "The place you earned your card, with more people watching"),
  pro("tour", "t20", "Newport Homecoming", "newport", 0, "The Tour comes to your home course"),
];
/** The team weekend, every second season: eight against eight, one point for each pair. It doesn't count for season points. */
export const CUP: RoadEvent = pro("tour", "cup", "The Granite Cup", "newport", 1, "Eight against eight. Beat your opponent to win your point", { field: 16, big: true });
/** The fans' "fifth major": the strongest field and the richest purse of the year, right before Rosinwood every season. It isn't a major. */
export const PLAYERS: RoadEvent = pro("tour", "t21", "Gator Basin Championship", "gatorbasin", 1, "Water everywhere, and the seventeenth green is an island", { big: true });
/** The tournament with your name on it. The name and who plays in it depend on the career: see ownEvent. */
export const OWN: RoadEvent = pro("tour", "own", "Your Invitational", "newport", 1, "Your name is on the sign", { big: true, open: "own" });
export const ownEvent = (r: Road): RoadEvent => ({ ...OWN, name: `${r.name.trim().split(/\s+/).pop()} Invitational`, about: hostKind(r) === 1 ? "Forty kids, and you" : "The best in the world, at your place" });
/** The same event with the right name for this career. */
export const named = (r: Road | undefined, ev: RoadEvent | null): RoadEvent | null => ev?.id === "own" && r ? ownEvent(r) : ev;
const withPlayers = (es: RoadEvent[]): RoadEvent[] => es.flatMap((e) => e.id === "t4" ? [PLAYERS, e] : [e]);
export const SIZE = TOUR.length + 1;
/** Season 1 is always the same. After that, Gator Basin and the four majors stay put and the other eight stops change every year. */
export const schedule = (seed: number, season: number): RoadEvent[] => withPlayers(oldSchedule(seed, season));
/** The calendar before update 124, for a season that had already gone past Gator Basin's spot. */
function oldSchedule(seed: number, season: number): RoadEvent[] {
  if (season < 2) return TOUR; const rnd = mulberry(hash(`${seed}:year${season}`)), xs = [...TOUR, ...EXTRA].filter((e) => !e.major); for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
  const major = (id: string) => TOUR.find((e) => e.id === id)!, out = [...xs.slice(0, 3), major("t4"), ...xs.slice(3, 5), major("t5"), ...xs.slice(5, 7), major("t7"), xs[7], major("t8")]; if (season % 2 === 0) out.splice(9, 0, CUP); return out;
}
/** Side events: nine holes (or a nine-hole course) run by a brand. You can play one between main events. Finish in the top half and you
 *  pick from three of whatever that brand is famous for, so this is how you go after the gear you want.
 *  TO ADD ONE: add a line. when | id | name | course | holes | brand | what you pick | about. Never reuse an id. */
const SIDES = `
  hs | s01 | Driver Demo Day | newport | front | Hallaway | driver | Bring your biggest swing home
  hs | s02 | Nine and Dine | newport | back | Bridgerock | ball | Nine holes, then burgers at the clubhouse
  hs | s03 | Windsor Twilight | windsor | all | Golf Stride | grips | Racing the sun by the river
  hs | s04 | Claremont Hill Climb | claremont | all | FootGlee | shoes | Bring good shoes for the ninth
  hs | s05 | Woods Walk Open | grantham | front | Moon Mountain | bag | You carry your own bag all day
  hs | s06 | Hilltop Junior | springfield | front | Wilton | irons | Greens you can't see until you're there
  hs | s07 | Pond Hole Shootout | springfield | back | Bellinardi | putter | Five holes near the water
  hs | s08 | Junior Wedge Day | grantham | back | Vokely | wedges | Short shots win this one
  hs | s09 | Tiger Cub Classic | newport | front | Trevor Matthews | shirt | Wear something with a collar
  hs | s10 | Shaft Swap Nine | windsor | all | Fujimora | shaft | Try before you buy
  col | s11 | Riverbend Putt-Off | cathedral | front | Iliad | putter | Quick greens on a river meadow
  col | s12 | Meadow Money Game | cathedral | back | Strikezone Golf | ball | Loser buys the range balls
  col | s13 | Pine Lane Shootout | sprucenotch | front | Mizumi | irons | Straight or lost
  col | s14 | Big Drop Driving Day | sprucenotch | back | SailorMade | driver | Everything falls off a mountain
  col | s15 | Suncook Scramble Night | suncook | back | Jonesy | bag | Under the lights, almost
  col | s16 | Loon Lake Nine | heronbell | front | Cincinnati Golf | wedges | Sidehill wedges all afternoon
  col | s17 | Live Oak Invitational | mossveil | front | Pierre Miller | shirt | Fancy, so tuck it in
  col | s18 | Lagoon Nine | mossveil | back | Bridgerock | ball | Bring extra anyway
  col | s19 | Marsh Madness | brinecrest | front | Tribadas | shoes | Wet feet guaranteed
  col | s20 | Gull Point Nine | gullbreak | front | DuperStroke | grips | Hold on tight, it's windy
  col | s21 | Cliffside Nine | gullbreak | back | Fujimora | shaft | Low shots only
  col | s22 | Neon Nine | neonorbit | front | Tightlist | ball | City lights and short holes
  pro | s23 | Desert Long Drive Cup | sundial | front | PXQ | driver | Thin air and hard ground
  pro | s24 | Red Rock Skins Day | sundial | back | Project Why | shaft | Ten thousand reasons to be careful
  pro | s25 | Copper Pit Classic | emberhollow | front | Hanma | irons | Hit it over the sand, not into it
  pro | s26 | Fox Den Wedge Cup | emberhollow | back | Vokely | wedges | Up and down from anywhere
  pro | s27 | Old Mine Open | blastrock | front | Kettle & Co. | bag | Rocks on both sides
  pro | s28 | Quarry Nine | blastrock | back | Copperhead | driver | The walls throw it back, sometimes
  pro | s29 | Links Week Nine | greyfriar | front | Galvan Green | shirt | Four seasons in one afternoon
  pro | s30 | Seaside Putter Cup | greyfriar | back | Scooter Camden | putter | Hundred-foot putts are normal here
  pro | s31 | Cliff Walk Charity Day | granitewake | front | Over Armor | shirt | For a good cause, on a great course
  pro | s32 | Whale Watch Nine | granitewake | back | FootGlee | shoes | Look up once in a while
  pro | s33 | High Plains Nine | kettlecrown | front | Tightlist | ball | Nothing out here stops the wind
  pro | s34 | Prairie Iron Cup | kettlecrown | back | Miuro | irons | Second shots decide it
  pro | s35 | Lantern Lighting | lanternsound | front | Lambkin | grips | Tight tunnels of trees
  pro | s36 | Members and Pros | rosinwood | front | Bellinardi | putter | The fastest greens you'll ever see
`;
export type When = "hs" | "col" | "pro";
const SIDE_ROWS = SIDES.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
export const SIDE_WHEN: Record<string, When> = Object.fromEntries(SIDE_ROWS.map((x) => [x[1], x[0] as When]));
export const SIDE: RoadEvent[] = SIDE_ROWS.map(([when, id, name, course, layout, host, prize, about]) => ({ id, name, course, layout, tee: when === "hs" ? 2 : when === "col" ? 1 : 0, field: 20, about, host: keyOf(host), prize: prize as Slot }));
export const KEEP = 20;
/** The swing meter gets less forgiving when you become a junior. */
export const roadDiff = (e: RoadEvent): "Amateur" | "Pro" => ["u1", "u2", "r2"].includes(e.id) ? "Amateur" : e.stage || (e.year ?? 0) >= 3 || SIDE_WHEN[e.id] === "pro" ? "Pro" : "Amateur";
export const YEARS = ["", "Freshman", "Sophomore", "Junior", "Senior", "Fifth"] as const;
export const EVENTS = [...HIGH_SCHOOL, ...COLLEGE, ...FIFTH, ...MATCHES, ...AMATEUR, ...OPENS, ...QSCHOOL, ...COMEBACK, ...TOUR, PLAYERS, OWN, ...EXTRA, CUP, ...SIDE], byId = (id: string): RoadEvent => EVENTS.find((e) => e.id === id)!;
const NATIONALS = ["n1", "n2", "n3", "c14", "n5"];
export const TOP = 5; // finish this high for a bonus point
export const LONG = HIGH_SCHOOL.length + COLLEGE.length + 6 + 3; // events before the PGA Tour, across every stage
const at = (e: RoadEvent, course: string): RoadEvent => e.course === "home" ? { ...e, course } : e;
/** Before update 40 the amateur circuit had 3 events and a Tour season had 8. Before update 41 every season used the same 12. A career that's
 *  part-way through one of those finishes it, so no finished event is ever lost and nothing is made up. */
type Raw = readonly (Pick<Result, "ev"> | null | undefined)[];
const OLD_AM = ["a1", "a2", "a3"].map(byId), OLD_TOUR = ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"].map(byId);
/** High school and college for this career. Before update 80 only seniors had nationals, so a year already finished without them stays finished. */
const FIVE = ["hs1", "hs2", "hs3", "hs4", "hs5"];
function schoolOf(cal: Raw): RoadEvent[] { const out: RoadEvent[] = []; for (const e of HIGH_SCHOOL) { const had = cal[out.length]?.ev; if (!FIVE.includes(e.id) && had && had !== e.id) continue; out.push(e); } /* five high school events before update 115 */ for (const e of COLLEGE) { const had = cal[out.length]?.ev; if (/^n/.test(e.id) && had && had !== e.id) continue; out.push(e); } return out; }
/** How many high school events this career has. */
export const hsOf = (cal: Raw): number => schoolOf(cal).findIndex((e) => e.year);
type Way = Road["path"];
const fifthOf = (cal: Raw, S: number, path?: Way): boolean => path === "fifth" || cal[S]?.ev === "f1";
/** What comes between college and Q-School. */
const amOf = (cal: Raw, S: number, path?: Way): RoadEvent[] => fifthOf(cal, S, path) ? FIFTH : cal[S + 1]?.ev === "a2" ? OLD_AM : AMATEUR;
export const fixedOf = (cal: Raw, path?: Way): number => { const S = schoolOf(cal).length; return S + amOf(cal, S, path).length; };
/** A fifth year gives you four more spots at every Q-School stage. */
export const EXPERIENCE = 4;
const isFifth = (r: Pick<Road, "results" | "path">): boolean => fifthOf(r.results, schoolOf(r.results).length, r.path);
export const cutOf = (r: Pick<Road, "results" | "path" | "cls">, e: RoadEvent): number | undefined => { const cut = byId(e.id).cut; return cut && cut + (isFifth(r) ? EXPERIENCE : 0) + classSpots(r.cls); };
function yearOf(seed: number, season: number, cal: Raw, from: number): RoadEvent[] { const ways = [schedule(seed, season), oldSchedule(seed, season), withPlayers(TOUR), TOUR, OLD_TOUR], fits = (w: RoadEvent[]) => w.every((e, k) => !cal[from + k] || cal[from + k]!.ev === e.id); return ways.find(fits) ?? ways[0]; }
/** Events before the PGA Tour for this career. */
export const longOf = (r: Pick<Road, "results" | "path" | "cls">): number => fixedOf(r.results, r.path) + QSCHOOL.length - skips(r.cls);
type Path = Pick<Road, "results" | "past" | "seed" | "tour" | "path" | "cls">;
/** Where a career stands. Everything up to Q-School is one fixed list. After that the results decide where you go next, season after season.
 *  setup means a new PGA Tour season is about to start and you haven't picked how hard it should be. */
export interface Spot { next: string; season: number; from: number; n: number; of: number; backs: number; kept: number; lost: boolean; setup: boolean; /** ids of every event in this stage, in order */ list: string[]; /** where each Tour season starts in the results */ starts: number[]; }
/** cal is the saved list a career came from. It only decides between the old and new calendars. */
export function spotOf(r: Path, cal: Raw = r.results): Spot {
  const ids = (es: RoadEvent[]) => es.map((e) => e.id), xs = r.results, k0 = xs.length, school = schoolOf(cal), S = school.length, am = amOf(cal, S, r.path), extra = (am === FIFTH ? EXPERIENCE : 0) + classSpots(r.cls), F = S + am.length, starts: number[] = [];
  const first = (es: RoadEvent[], n: number): Spot => ({ next: es[n].id, season: 0, from: 0, n, of: es.length, backs: 0, kept: 0, lost: false, setup: false, list: ids(es), starts });
  if (k0 < S) return first(school, k0); if (k0 < F) return first(am, k0 - S);
  let i = F, stage = r.past ? QSCHOOL.length : skips(r.cls), back = -1, season = r.past?.seasons ?? 0, from = F, backs = r.past?.backs ?? 0, kept = r.past?.kept ?? 0, lost = false;
  const now = (es: RoadEvent[], n: number, setup = false): Spot => ({ next: es[n].id, season, from, n, of: es.length, backs, kept, lost, setup, list: ids(es), starts });
  for (;;) {
    if (back >= 0) { if (i >= k0) return now(COMEBACK, back); i++; if (++back >= COMEBACK.length) back = -1; continue; }
    if (stage < QSCHOOL.length) { const e = QSCHOOL[stage]; if (i >= k0) return now(QSCHOOL, stage); if (xs[i++].place <= e.cut! + extra) stage++; else { back = 0; backs++; lost = false; } continue; }
    const year = yearOf(r.seed, season + 1, cal, i); starts.push(i); if (i + year.length > k0) { season++; from = i; lost = false; return now(year, k0 - i, k0 === i && r.tour?.n !== season); }
    season++; from = i; i += year.length; if (standings(xs.slice(from, i))[0].place <= KEEP) kept++; else { stage = QSCHOOL.length - 1; back = 0; backs++; lost = true; } // lose your card: a comeback season, then the final stage again
  }
}
export const nextEvent = (r: Road): RoadEvent | null => { const m = natEvent(r); if (m) return byId(m); const e = byId(spotOf(r).next), c = college(r.college), cut = cutOf(r, e); return e.id.startsWith("hs") || c ? at(cut ? { ...e, cut } : e, c?.course ?? "newport") : null; };
// ---------- a PGA Tour season ----------
const ORD = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const MAJORS = TOUR.filter((e) => e.major).map((e) => e.id);
/** Points by place: 500 for a win, 250 for second, down to a few for last. Majors pay half again, and Rosinwood counts double. */
export const tourPoints = (place: number, ev = ""): number => ev === "cup" ? 0 : Math.round((ev === "t4" ? 2 : MAJORS.includes(ev) ? 1.5 : ev === PLAYERS.id ? 1.25 : 1) * 500 / place);
/** Pretend prize money, in dollars. */
export const cash = (place: number, ev = "", lvl = 1): number => ev === "cup" ? 0 : Math.round((ev === PLAYERS.id ? 3.6e6 : MAJORS.includes(ev) ? 3.2e6 : 1.6e6) * LEVEL[lvl].pay / place ** 1.15 / 500) * 500;
/** The points table. You come first in the list; every row has its own place. i is the player's number in the field. */
export function standings(xs: Result[]): { i: number; pts: number; place: number }[] {
  const t = Array.from({ length: 40 }, (_, i) => ({ i, pts: 0, place: 0 }));
  for (const x of xs) { t[0].pts += tourPoints(x.place, x.ev); [...(x.ord ?? "")].forEach((c, k) => { const i = ORD.indexOf(c) + 1; if (t[i]) t[i].pts += tourPoints(k + 1 + (k + 1 >= x.place ? 1 : 0), x.ev); }); }
  for (const a of t) a.place = 1 + t.filter((b) => b.pts > a.pts).length; return t;
}
export function seasonTable(r: Road, xs: Result[], season?: number): { name: string; you: boolean; pts: number; place: number }[] { const who = people(r, "tour", 40, season); return standings(xs).map((x) => ({ name: x.i ? who[x.i] : "You", you: !x.i, pts: x.pts, place: x.place })).sort((a, b) => a.place - b.place || Number(b.you) - Number(a.you)); }
/** You against your rival, in events. The high school one and the college one are teammates. On Tour it's always Cole. */
export function versus(r: Road): [number, number] { const hs = r.results.length < hsOf(r.results), xs = r.results.slice(r.past ? fixedOf(r.results, r.path) : 0).filter((x, _, all) => x.gap != null && (all.some((y) => y.ev[0] === "t") ? x.ev[0] === "t" : x.ev.startsWith("hs") === hs)), [a, b] = r.past?.vs ?? [0, 0]; return [a + xs.filter((x) => x.gap! > 0).length, b + xs.filter((x) => x.gap! < 0).length]; }
/** One number for each skill and one overall, like a player card. Skill points move them most and gear adds a little. */
export const rating = (rank: number): number => 50 + Math.round(rank * 4.5);
export const overall = (r: Road): number => Math.min(99, Math.round(r.ranks.reduce((t, x) => t + rating(x), 0) / r.ranks.length + Object.keys(r.gear).length * .4));
/** A rookie only hits it straight. The punch comes first: it gets you out of trouble. New shots open as your overall goes up, and the power shot comes last. TO CHANGE ONE: edit its number. */
export const SHOTS: readonly (readonly [string, number])[] = [["Punch", 55], ["Fade", 60], ["Draw", 65], ["High", 75], ["Power", 80]];
export const shotNeed = (r: Road | null | undefined, shot: string): number => { const n = SHOTS.find((x) => x[0] === shot)?.[1] ?? 0; return r && overall(r) < n ? n : 0; };
/** How hard a season is. Harder seasons pay more, count for more in the world ranking, and end with extra boxes. */
export const LEVEL = [
  { name: "Relaxed", field: .13, pay: .75, rank: .7, box: 0, note: "Easier players, smaller checks" },
  { name: "Tour", field: 0, pay: 1, rank: 1, box: 0, note: "The regular Pro Tour" },
  { name: "Elite", field: -.14, pay: 1.5, rank: 1.35, box: 1, note: "Better players, half again the money, and a box if you keep your card" },
  { name: "Legend", field: -.27, pay: 2.25, rank: 1.8, box: 2, note: "The best there ever were. More than double the money, and two boxes if you keep your card" },
];
export const lvlOf = (r: Pick<Road, "tour">): number => LEVEL[r.tour?.lvl ?? 1] ? r.tour?.lvl ?? 1 : 1;
const ZERO: Totals = { n: 0, pts: 0, wins: 0, top5: 0, beat: 0, goals: 0, bonus: 0, under: 0, low: 0, money: 0, tour: 0, majors: 0, rosin: 0, cups: 0, sides: 0, sideWins: 0 };
function tally(xs: Result[], sd: Side[], lvl: number): Totals {
  const t = { ...ZERO, n: xs.length, sides: sd.length, sideWins: sd.filter((x) => x.place === 1).length };
  for (const x of xs) { const w = x.place === 1, cup = x.ev === "cup"; t.pts += x.pts; if (x.goal) t.goals++; if (x.bonus) t.bonus++; if ((x.gap ?? 0) > 0) t.beat++; if (x.toPar < 0) t.under++; t.low = Math.min(t.low, x.toPar); if (cup) { if (x.team === 1) t.cups++; continue; } if (w) t.wins++; if (x.place <= TOP) t.top5++; if (x.ev[0] === "t") { t.money += cash(x.place, x.ev, lvl); if (w) { t.tour++; if (MAJORS.includes(x.ev)) t.majors++; if (x.ev === "t4") t.rosin++; } } }
  return t;
}
const plus = (a: Totals, b: Totals): Totals => { const out = { ...a }; for (const k of Object.keys(ZERO) as (keyof Totals)[]) out[k] = k === "low" ? Math.min(a.low, b.low) : a[k] + b[k]; return out; };
/** Your whole career added up, packed seasons included. */
const opened = (xs: Open[]): Totals => { const t = { ...ZERO, n: xs.length }; for (const x of xs) { const w = x.place === 1, big = x.ev[0] === "r"; if (x.toPar < 0) t.under++; t.low = Math.min(t.low, x.toPar); if (x.place <= TOP) t.top5++; if (w) { t.wins++; if (big) { t.majors++; t.rosin++; } } } return t; };
const hosted = (xs: Hosted[]): Totals => { const t = { ...ZERO, n: xs.length }; for (const x of xs) { t.money += x.money; t.low = Math.min(t.low, x.toPar); if (x.toPar < 0) t.under++; if (x.place <= TOP) t.top5++; if (x.place === 1 && !x.kids) t.wins++; } return t; };
export const totals = (r: Road): Totals => plus(hosted(r.hosted ?? []), plus(plus(r.past?.t ?? ZERO, tally(r.results, r.side ?? [], lvlOf(r))), opened(r.opens ?? [])));
export const earnings = (r: Road): number => totals(r).money;
// ---------- the world ranking, the Hall of Fame and the record book ----------
/** Ranking points: this season's, plus what's left of the ones before. Old points fade a little with every event. */
export function rankPoints(r: Road): number { const xs = r.results.slice(r.past ? 0 : spotOf(r).from).filter((x) => x.ord), mine = xs.reduce((t, x) => t + tourPoints(x.place, x.ev), 0) * LEVEL[lvlOf(r)].rank; return Math.round((r.past?.rp ?? 0) * (1 - .4 * Math.min(1, xs.length / SIZE)) + mine); }
/** Your place in the world out of 200, or 0 when you aren't ranked. */
export function worldRank(r: Road, pts = rankPoints(r)): number { if (!pts) return 0; let n = 1; for (let j = 1; j <= 200; j++) if (9000 * j ** -.6 > pts) n++; return n > 200 ? 0 : n; }
export const HALL: [string, number][] = [["Local hero", 50], ["Fan favorite", 150], ["Star", 350], ["Hall of Fame", 700], ["All-time great", 1400], ["Legend", 2800]];
export const fameOf = (r: Road): number => { const t = totals(r), p = r.past; return t.wins * 4 + t.tour * 8 + t.majors * 25 + t.cups * 10 + (p?.kept ?? 0) * 5 + (p?.no1 ?? 0) * 30 + t.sideWins + titles(r) * 15 + builder(r) + (r.opens ?? []).filter((x) => x.low).length * 10; };
/** Your Hall of Fame level, what comes next and how far along you are. Past the last one it just keeps going. */
export function hallOf(pts: number): { name: string; next: string; from: number; to: number } { let k = 0; while (k < HALL.length && pts >= HALL[k][1]) k++; if (k < HALL.length) return { name: k ? HALL[k - 1][0] : "", next: HALL[k][0], from: k ? HALL[k - 1][1] : 0, to: HALL[k][1] }; const g = Math.floor((pts - 2800) / 1400); return { name: g ? `Legend ${g + 1}` : "Legend", next: `Legend ${g + 2}`, from: 2800 + g * 1400, to: 4200 + g * 1400 }; }
export type Page = keyof typeof LEGENDS;
export const RECORDS: [Page, string][] = [["wins", "Pro Tour wins"], ["majors", "Majors"], ["money", "Prize money"], ["no1", "Seasons at number 1"], ["low", "Lowest round"]];
/** A page of the record book with you in it. */
export function record(r: Road, k: Page): { name: string; n: number; you: boolean }[] { const t = totals(r), me = { wins: t.tour, majors: t.majors, money: t.money, no1: r.past?.no1 ?? 0, low: t.low }[k], xs = LEGENDS[k].map(([name, n]) => ({ name, n, you: false })); return [...xs, { name: "You", n: me, you: true }].sort((a, b) => (k === "low" ? a.n - b.n : b.n - a.n) || Number(b.you) - Number(a.you)); }
// ---------- starting the next season, and retiring ----------
/** Begin the season you're about to play at the level you picked. The season before it is packed into the totals. */
export function newSeason(r: Road, lvl: number): Road {
  const s = spotOf(r); if (!s.setup || !LEVEL[lvl]) return r; const tour = { n: s.season, lvl }; if (s.season < 2) return { ...r, tour };
  const F = fixedOf(r.results, r.path), cur = r.results.slice(F), old = s.season - 1, L = lvlOf(r), year = r.results.slice(s.starts[s.starts.length - 2] ?? F).filter((x) => x.ord), t = tally(cur, r.side ?? [], L), rp = rankPoints(r), rank = worldRank(r, rp), me = standings(year)[0], kept = me.place <= KEEP, vs = versus(r), d = r.deals?.[r.deals.length - 1], p = r.past;
  if (kept) t.bonus += LEVEL[L].box; const log: Season = { n: old, lvl: L, place: me.place, wins: t.tour, pts: me.pts, money: t.money, rank, kept };
  const past: Past = { seasons: old, kept: s.kept, backs: s.backs, no1: (p?.no1 ?? 0) + Number(rank === 1), best: rank ? Math.min(p?.best || 999, rank) : p?.best ?? 0, rp, vs, deals: (p?.deals ?? 0) + Math.max(0, (r.deals?.length ?? 0) - 1), t: plus(p?.t ?? ZERO, t), log: [...(p?.log ?? []), log].slice(-40) };
  const next: Road = { ...r, results: r.results.slice(0, F), tour, past, ...(d ? { deals: [{ brand: d.brand, at: d.at - cur.length, met: Math.min(TERM, dealMet(r, d)) }] } : {}) }; delete next.prep; delete next.tale; delete next.side; return next;
}
/** Retire into the Hall of Fame. The next golfer starts with a skill point for every step up the Hall you made. */
export function retire(r: Road): Road {
  const t = totals(r), s = spotOf(r), me: Retiree = { name: r.name, college: r.college, seasons: s.setup ? s.season - 1 : s.season, wins: t.tour, majors: t.majors, money: t.money, hof: fameOf(r) };
  return { ...newRoad(r.name, r.school), fame: [...(r.fame ?? []), me].slice(-30), fresh: true };
}
export const headStart = (fame: Retiree[] = []): number => Math.min(6, Math.max(0, ...fame.map((x) => HALL.filter((h) => x.hof >= h[1]).length)));
/** Make the next golfer after somebody retired. */
export const nextGen = (fame: Retiree[] | undefined, name: string, school: number): Road => ({ ...newRoad(name, school), ...(fame?.length ? { fame, ...(headStart(fame) ? { boost: headStart(fame) } : {}) } : {}) });
export const roadId = (e: RoadEvent): string => `away-${e.course}-road0-${e.layout}-${e.id}-`;
export function roadRound(id = ""): RoadEvent | null { const m = /^away-([a-z0-9]+)-road0-[a-z0-9]+-([a-z0-9]+)-/.exec(id), e = m && EVENTS.find((x) => x.id === m[2]); return e ? at(e, m![1]) : null; }

// ---------- points and skills ----------
/** Turning pro right after senior year comes with these. A college gives you its stars, and only the best school you played for counts. */
export const PRO_POINTS = 3;
export const earned = (r: Road): number => (r.boost ?? 0) + (r.past?.t.pts ?? 0) + r.results.reduce((t, x) => t + x.pts, 0) + Math.max(0, ...[r.college, ...(r.moves ?? []).map((m) => m.from)].map((k) => college(k)?.stars ?? 0)) + (r.path === "pro" ? PRO_POINTS : 0) + natPoints(r) + (r.opens ?? []).reduce((t, x) => t + openPoints(x), 0);
export const spent = (r: Road): number => r.ranks.reduce((a, b) => a + b, 0);
/** Skill points for the next step of a skill. The first ones are quick and the last ones take years: a strong player tops out after about ten Pro Tour seasons. TO CHANGE ONE: edit the list, first step to last. */
export const COST = [1, 2, 3, 4, 5, 6, 8, 9, 10, 13] as const;
export const costOf = (ranks: readonly number[]): number => ranks.reduce((t, n) => t + COST.slice(0, n).reduce<number>((a, b) => a + b, 0), 0);
export const toSpend = (r: Road): number => earned(r) + (r.base ?? 0) - costOf(r.ranks);
/** Can you afford the next step of this skill, or of any skill? */
export const canTrain = (r: Road, i?: number): boolean => i === undefined ? r.ranks.some((_, k) => canTrain(r, k)) : r.ranks[i] < STEPS && toSpend(r) >= COST[r.ranks[i]];
export function train(r: Road, i: number): Road { if (!canTrain(r, i)) return r; const ranks = [...r.ranks] as Road["ranks"]; ranks[i]++; return { ...r, ranks }; }

// ---------- gear ----------
export interface Item { id: string; brand: Brand; slot: Slot; name: string; yards: number; spread: number; wedge: number; putt: number; /** share of a meter miss that counts */ calm: number; /** share of the rough and sand penalty that counts */ trouble: number; color: string; note: string; }
const MODEL: Record<Slot, string[]> = {
  driver: ["Rocket 9", "Big Moose", "Freight", "Tailwind", "Max Out"], irons: ["Forged 3", "Blade Runner", "Cavity 7", "Players Cut", "Slotline"], wedges: ["Raw 56", "Full Bite", "Low Bounce", "Milled 60", "Sand Dog"],
  putter: ["Mallet 2", "Anchor", "Straight Edge", "No. 5", "Counterweight"], ball: ["Tour X", "Soft Tour", "Distance", "V Spin", "Ion"], shaft: ["Red 60", "Blue Tour", "Black Stiff", "Kick 55", "Low Launch"],
  grips: ["Cord", "Midsize", "Pistol", "Tack", "Wrap"], shoes: ["Spikeless", "Classic", "Boa", "Low Top", "All Weather"], shirt: ["Polo", "Quarter Zip", "Sunday Polo", "Blade Collar", "Vest"], bag: ["Stand Bag", "Carry Bag", "Staff Bag", "Sunday Bag", "Cart Bag"],
};
const COLORS = ["#c43c2c", "#2b5fb0", "#2f6b46", "#e0a02c", "#6a3f8f", "#23201f", "#d8d2c6", "#16808a", "#b8527a", "#7a5230"];
export const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// yards, spread, wedge spread, putting spread, then how much of a meter miss counts, then how much rough and sand hurt. Longer costs control and control costs length.
const FX: Record<Slot, Record<Lean, number[]>> = {
  driver: { L: [8, 1.06, 1, 1], C: [-4, .92, 1, 1], E: [2, .97, 1, 1] }, irons: { L: [4, 1.05, 1, 1], C: [-2, .92, 1, 1], E: [1, .97, 1, 1] },
  wedges: { L: [3, 1, .97, 1], C: [-2, 1, .88, 1], E: [0, 1, .93, 1] }, putter: { L: [0, 1, 1, .95], C: [0, 1, 1, .91], E: [0, 1, 1, .93] },
  ball: { L: [4, 1.02, 1.05, 1.03], C: [-3, .98, .93, .97], E: [1, 1, .98, .98] }, shaft: { L: [4, 1.03, 1, 1], C: [-2, .95, 1, 1], E: [1, .98, 1, 1] },
  grips: { L: [1, .98, 1, 1], C: [0, .99, .98, .95], E: [0, .98, .98, .98] }, shoes: { L: [2, 1, 1, 1], C: [0, .97, 1, 1], E: [1, .985, 1, 1] },
  shirt: { L: [2, 1, 1, 1, .96], C: [0, 1, 1, 1, .92], E: [1, 1, 1, 1, .94] }, bag: { L: [2, 1, 1, 1, 1, .88], C: [0, 1, 1, 1, 1, .78], E: [1, 1, 1, 1, 1, .83] },
};
/** Brand levels: play events with a brand in your bag and everything it makes for you gets better. */
export const LEVELS = [0, 4, 10], EACH = 8;
export const brandLevel = (use: number): number => use < 10 ? LEVELS.filter((n) => use >= n).length : 3 + Math.floor((use - 10) / EACH);
/** Events of wear a level starts at. */
export const levelAt = (lv: number): number => lv <= 3 ? LEVELS[lv - 1] : 10 + (lv - 3) * EACH;
/** How much better gear gets: 20% at level 2, 40% at level 3, then smaller and smaller steps toward double, forever. */
export const boostOf = (lv: number): number => lv <= 3 ? 1 + (lv - 1) * .2 : 2 - .6 * .9 ** (lv - 3);
export const SIGNATURE = 6;
const better = (m: number, k: number) => m < 1 ? 1 - (1 - m) * k : m;
const pct = (m: number): number => Math.round((1 - m) * 100);
export function item(id: string, level = 1): Item | null {
  const [key, slot] = id.split("."), brand = brandOf(key); if (!brand || !brand.slots.includes(slot as Slot)) return null;
  const s = slot as Slot, h = hash(id), sig = level >= SIGNATURE, up = boostOf(level) + (sig ? .1 : 0), fx = id === PRIZE ? [2, 1, 1, 1, .85] : FX[s][brand.lean], yards = fx[0] > 0 ? Math.round(fx[0] * up) : fx[0], [spread, wedge, putt, calm, trouble] = [1, 2, 3, 4, 5].map((k) => better(fx[k] ?? 1, up));
  const bits = [yards ? `${yards > 0 ? "+" : "−"}${Math.abs(yards)} yd` : "", ...([["shots", spread], ["wedges", wedge], ["putts", putt]] as const).map(([n, m]) => pct(m) > 0 ? `${pct(m)}% straighter ${n}` : pct(m) < 0 ? `${-pct(m)}% wilder ${n}` : ""), pct(calm) ? `${pct(calm)}% more forgiving meter` : "", pct(trouble) ? `${pct(trouble)}% easier from rough and sand` : ""].filter(Boolean);
  const mineOwn = key.startsWith("own-"); return { id, brand, slot: s, name: `${brand.name} ${sig ? "Signature " : ""}${(mineOwn && own.models[s]) || MODEL[s][h % MODEL[s].length]}`, yards, spread, wedge, putt, calm, trouble, color: mineOwn ? own.color : id === PRIZE ? "#101f35" : COLORS[(h >>> 5) % COLORS.length], note: bits.join(", ") };
}
export const ALL_GEAR: string[] = BRANDS.flatMap((b) => b.slots.map((s) => `${b.key}.${s}`));
/** Only for winners: a college title gets you a polo from LowScore Golf, the calmest shirt in the game. It never turns up in a box. */
export const PRIZE = "lowscore-golf.shirt";
/** One box for every event, one more for every sponsor goal you hit, and one for every milestone. */
export const picks = (r: Road): number => ((t) => t.n + t.goals + t.bonus)(totals(r)) + milestones(r).filter((m) => m.now >= m.need).length;
const useOf = (r: Pick<Road, "use">, key: string): number => r.use?.[key] ?? 0;
/** An item the way you own it, at the level you've reached with its brand. */
export const mine = (r: Pick<Road, "use">, id: string): Item | null => item(id, brandLevel(useOf(r, brandKey(id))));
/** A side event you did well in, whose prize you haven't picked. Skipped when you already own every one of them. */
export const pendingSide = (r: Road): number => (r.side ?? []).findIndex((x) => x.place <= x.of / 2 && !x.got && ALL_GEAR.some((g) => g !== PRIZE && g.endsWith("." + byId(x.ev).prize) && !r.owned.includes(g)));
/** You open one box out of three: different brands, different parts of the bag, nothing you already own. While you're under contract one of
 *  the three is always from your brand. A side event's box is three of the same thing, and one is always from the brand that ran it. */
export function boxes(r: Road): string[] {
  const s = pendingSide(r), side = s >= 0 ? r.side![s] : null; if (!side && r.picked >= picks(r)) return [];
  const rnd = mulberry((r.seed ^ (side ? hash(`side${side.at}${side.ev}`) : Math.imul(r.picked + 1, 0x9e3779b1))) >>> 0), pool = ALL_GEAR.filter((x) => x !== PRIZE && !r.owned.includes(x)), out: string[] = [];
  if (side) { const ev = byId(side.ev), xs = pool.filter((x) => x.endsWith("." + ev.prize)), first = `${ev.host}.${ev.prize}`; if (xs.includes(first)) out.push(first); while (out.length < Math.min(3, xs.length)) { const x = xs[Math.floor(rnd() * xs.length)]; if (!out.includes(x)) out.push(x); } return out; }
  const d = dealNow(r), own = d ? pool.filter((x) => x.startsWith(d.brand + ".")) : []; if (own.length) out.push(own[Math.floor(rnd() * own.length)]);
  for (let k = 0; k < 400 && out.length < 3 && pool.length; k++) { const x = pool[Math.floor(rnd() * pool.length)], [b, sl] = x.split("."); if (!out.some((y) => y.startsWith(b + ".") || y.endsWith("." + sl))) out.push(x); }
  if (out.length < 3) { const own = [...new Set(r.owned.filter((x) => !x.startsWith("own-")).map((x) => x.split(".")[0]))]; for (let k = 0; k < 200 && out.length < Math.min(3, own.length); k++) { const x = `${TUNEUP}${own[Math.floor(rnd() * own.length)]}`; if (!out.includes(x)) out.push(x); } } // you own nearly everything: tune-ups instead
  return out;
}
/** When there's no new gear left, a box holds tune-ups: four events of wear for one brand. */
export const TUNEUP = "up.", WEAR = 4;
export const tuneUp = (id: string): Brand | null => id.startsWith(TUNEUP) ? BRANDS.find((b) => b.key === id.slice(TUNEUP.length)) ?? null : null;
export function openBox(r: Road, id: string): Road { const tb = tuneUp(id); if (tb) return boxes(r).includes(id) ? { ...r, use: { ...r.use, [tb.key]: useOf(r, tb.key) + WEAR }, picked: r.picked + 1 } : r; const it = item(id); if (!it || !boxes(r).includes(id)) return r; const s = pendingSide(r), next = { ...r, owned: [...r.owned, id], gear: { ...r.gear, [it.slot]: id } }; return s >= 0 ? { ...next, side: r.side!.map((x, i) => i === s ? { ...x, got: id } : x) } : { ...next, picked: r.picked + 1 }; }

// ---------- contracts ----------
/** A contract lasts five main events. You can sign one from the day you get to college. */
export const TERM = 5;
export const dealNow = (r: Road): Deal | null => { const d = r.deals?.[r.deals.length - 1]; return d && r.results.length < d.at + TERM ? d : null; };
const dealMet = (r: Road, d: Deal): number => (d.met ?? 0) + r.results.slice(d.met != null ? fixedOf(r.results, r.path) : Math.max(0, d.at), Math.max(0, d.at + TERM)).filter((x) => x.goal).length;
const SIGNERS = BRANDS.filter((b) => b.slots.length > 1);
/** Three brands that want you, always with different strengths. The brand you just left asks again if you met most of its goals. */
export function dealOffers(r: Road): Brand[] {
  if (!college(r.college) || dealNow(r)) return []; const last = r.deals?.[r.deals.length - 1], rnd = mulberry(hash(`${r.seed}:deal:${(r.past?.deals ?? 0) + (r.deals?.length ?? 0)}`)), out: Brand[] = [];
  if (last && dealMet(r, last) >= 3) { const b = SIGNERS.find((x) => x.key === last.brand); if (b) out.push(b); }
  for (const lean of ["L", "C", "E"] as Lean[]) { if (out.some((b) => b.lean === lean)) continue; const all = SIGNERS.filter((b) => b.lean === lean && b.key !== last?.brand), some = all.filter((b) => b.slots.some((s) => !r.owned.includes(`${b.key}.${s}`))), xs = some.length ? some : all; if (xs.length) out.push(xs[Math.floor(rnd() * xs.length)]); }
  return out;
}
/** What a brand hands you on signing day: the first thing it makes that you don't own yet. */
export const gift = (r: Road, b: Brand): string | null => b.slots.map((s) => `${b.key}.${s}`).find((x) => !r.owned.includes(x)) ?? null;
export function signDeal(r: Road, key: string): Road { const b = dealOffers(r).find((x) => x.key === key); if (!b) return r; const g = gift(r, b), it = g ? item(g) : null; return { ...r, deals: [...(r.deals ?? []), { brand: key, at: r.results.length }], ...(it ? { owned: [...r.owned, it.id], gear: { ...r.gear, [it.slot]: it.id } } : {}) }; }

// ---------- side events ----------
const whenOf = (r: Road): When => r.results.length < hsOf(r.results) ? "hs" : byId(spotOf(r).next).year ? "col" : "pro";
/** Two side events between main ones, and time for one of them. Nothing before your first event, or in the middle of Q-School. */
export function sideOffers(r: Road): RoadEvent[] {
  const n = r.results.length, { next, setup } = spotOf(r); if (!n || (n >= hsOf(r.results) && !r.college) || setup || next === "cup" || next === "q2" || next === "q3" || natNow(r) || (r.side ?? []).some((x) => x.at === n)) return [];
  const pool = SIDE.filter((e) => SIDE_WHEN[e.id] === whenOf(r)), rnd = mulberry(hash(`${r.seed}:side:${n}${r.past ? ":" + r.past.seasons : ""}`)), old = new Set((r.side ?? []).slice(-3).map((x) => x.ev)), out: RoadEvent[] = [];
  for (let k = 0; k < 300 && out.length < 2; k++) { const e = pool[Math.floor(rnd() * pool.length)]; if (!old.has(e.id) && !out.some((x) => x.id === e.id || x.prize === e.prize || x.course === e.course)) out.push(e); }
  return out;
}
/** (A Rosinwood round that was under way when Gator Basin joined the calendar still counts.) */
export const canPlay = (r: Road, ev: RoadEvent): boolean => (ev.id === "t4" && spotOf(r).next === PLAYERS.id) || (nextEvent(r)?.id === ev.id && !spotOf(r).setup) || sideOffers(r).some((x) => x.id === ev.id) || openNow(r)?.id === ev.id || (ev.id === "own" && hostReady(r));

// ---------- practice ----------
const step = (r: Pick<Road, "results" | "side" | "opens" | "hosted">): number => r.results.length + (r.side?.length ?? 0) + (r.opens?.length ?? 0) + (r.hosted?.length ?? 0);
export const PREP = 1.5;
export const prepNow = (r: Pick<Road, "results" | "side" | "opens" | "hosted" | "prep">): number => r.prep && r.prep.n === step(r) ? r.prep.k : -1;
export const practice = (r: Road, k: number): Road => ({ ...r, prep: { n: step(r), k } });

// ---------- storylines ----------
/** Something happens before about a third of events, from college on. Never the same thing twice in a row. */
export function taleNow(r: Road): Tale | null { const n = r.results.length; if (n <= hsOf(r.results) || !r.college || spotOf(r).setup || natNow(r)) return null; const at = (k: number) => hash(`${r.seed}:tale:${k}:${r.past?.seasons ?? 0}`), hit = (k: number) => at(k) % 100 < 36; if (!hit(n)) return null; let i = (at(n) >>> 8) % TALES.length; if (hit(n - 1) && (at(n - 1) >>> 8) % TALES.length === i) i = (i + 1) % TALES.length; return TALES[i]; }
export const talePick = (r: Road): number => r.tale && r.tale.n === r.results.length && taleNow(r)?.id === r.tale.id ? r.tale.pick : -1;
export const choose = (r: Road, pick: 0 | 1): Road => { const t = taleNow(r); return t ? { ...r, tale: { n: r.results.length, id: t.id, pick } } : r; };
const taleFx = (r: Road): Fx | null => { const k = talePick(r), t = k >= 0 ? taleNow(r) : null; return t ? (k ? t.b : t.a).fx : null; };

// ---------- milestones ----------
export { bracket, natNow };
export interface Milestone { name: string; now: number; need: number; }
/** Things to chase. Every one is worth a box, and none can ever be un-earned. After the first batch, the big ones keep going forever. */
export function milestones(r: Road): Milestone[] {
  const t = totals(r), xs = r.results, w = xs.filter((x) => x.place === 1), lv = Object.values(r.use ?? {}).map(brandLevel), spot = spotOf(r), deals = (r.past?.deals ?? 0) + (r.deals?.length ?? 0), carded = r.past || spot.next[0] === "t" || spot.season > 0;
  const m = (name: string, now: number, need: number): Milestone => ({ name, now: Math.min(now, need), need }), best = r.past?.best ?? 0;
  const out = [m("Finish in the top five", t.top5, 1), m("Win an event", t.wins, 1), m("Beat your rival 5 times", t.beat, 5), m("Meet 3 sponsor goals", t.goals, 3), m("Play 3 side events", t.sides, 3), m("Reach level 2 with a brand", lv.filter((x) => x >= 2).length, 1), m("Sign a contract", deals, 1), m("Shoot under par", t.under, 1),
    m("Win a side event", t.sideWins, 1), m("Win 3 events", t.wins, 3), m("Finish in the top five 10 times", t.top5, 10), m("Shoot 5 under or better", -t.low, 5), m("Win a college title", w.filter((x) => ["c3", "c6", "c10", "c13", "f3", ...NATIONALS].includes(x.ev)).length, 1), m("Reach level 3 with a brand", lv.filter((x) => x >= 3).length, 1), m("Meet 10 sponsor goals", t.goals, 10), m("Beat your rival 15 times", t.beat, 15),
    m("Win the National Championship", w.filter((x) => NATIONALS.includes(x.ev)).length, 1), m("Earn your Pro Tour card", carded ? 1 : 0, 1), ...(r.opens?.length || !carded ? [m("Play Rosinwood as an amateur", (r.opens ?? []).filter((x) => x.ev[0] === "r").length, 1), m("Be the low amateur at Rosinwood", (r.opens ?? []).filter((x) => x.low).length, 1)] : []), m("Shoot under par 10 times", t.under, 10), m("Play 10 side events", t.sides, 10), m("Win on the Pro Tour", t.tour, 1), m("Win $5 million", Math.floor(t.money / 1e6), 5), m("Win at Rosinwood", t.rosin, 1), m("Keep your Pro Tour card", spot.kept, 1),
    m("Win 10 events", t.wins, 10), m("Reach level 3 with 5 brands", lv.filter((x) => x >= 3).length, 5), m("Win 3 times on the Pro Tour", t.tour, 3), m("Win $20 million", Math.floor(t.money / 1e6), 20), m("Shoot 10 under or better", -t.low, 10), m("Keep your card 3 times", spot.kept, 3),
    m("Win the Granite Cup", t.cups, 1), m("Reach the top 50 in the world", best && best <= 50 ? 1 : 0, 1), m("Reach the top 10 in the world", best && best <= 10 ? 1 : 0, 1), m("Finish a season at number 1", r.past?.no1 ?? 0, 1), m("Win 2 majors", t.majors, 2), m("Win the team title at Nationals", titles(r), 1)];
  const on = (name: (n: number) => string, now: number, first: number, each: number) => { for (let n = first; ; n += each) { out.push(m(name(n), now, n)); if (now < n) break; } };
  on((n) => `Win ${n} events`, t.wins, 20, 10); on((n) => `Win ${n} majors`, t.majors, 5, 3); on((n) => `Beat your rival ${n} times`, t.beat, 40, 25); on((n) => `Meet ${n} sponsor goals`, t.goals, 25, 15); on((n) => `Keep your card ${n} times`, spot.kept, 5, 3); on((n) => `Win $${n} million`, Math.floor(t.money / 1e6), 50, 40); on((n) => `Play ${n} side events`, t.sides, 25, 15); return out;
}
/** Which of the 25 ball marker icons and 25 legend coins this career has earned, by number. Icons are in the order of WON in coinIcons.ts, legends start at 25 in the order of legends.ts. */
export function roadCoins(r: Road): number[] {
  const t = totals(r), xs = r.results, p = r.past, won = (...ids: string[]) => xs.some((x) => x.place === 1 && ids.includes(x.ev)), lv = Object.values(r.use ?? {}).map(brandLevel), spot = spotOf(r), best = Math.min(p?.best || 999, worldRank(r) || 999), fame = r.fame ?? [], old = (k: "wins" | "majors" | "money" | "seasons") => Math.max(0, ...fame.map((x) => x[k])), hof = Math.max(fameOf(r), 0, ...fame.map((x) => x.hof));
  return [!!p || fame.length > 0 || xs.length >= hsOf(xs), t.wins + old("wins") > 0, t.beat >= 5, t.goals >= 3, t.sideWins > 0, (p?.deals ?? 0) + (r.deals?.length ?? 0) > 0, t.low <= -5, won("c3", "c6", "c10", "c13", "f3", ...NATIONALS), won(...NATIONALS), !!p || old("seasons") > 0 || spot.season > 0 || spot.next[0] === "t", lv.some((x) => x >= 3), spot.kept > 0,
    t.tour + old("wins") > 0, Math.max(t.money, old("money")) >= 5e6, Math.max(t.wins, old("wins")) >= 10, t.rosin > 0, best <= 50, t.majors + old("majors") > 0, t.cups > 0, t.low <= -10, Math.max(t.money, old("money")) >= 2e7, best <= 10, (p?.no1 ?? 0) > 0, hof >= 700, hof >= 2800].flatMap((x, i) => x ? [i] : []).concat([...new Set([...(r.feats?.got ?? []), ...([[2, t.majors >= 10], [3, t.wins >= 100], [9, (p?.no1 ?? 0) >= 3], [13, (p?.no1 ?? 0) >= 5], [14, t.cups >= 3], [16, t.money >= 1e8], [19, t.low <= -13]] as const).filter(([, ok]) => ok).map(([k]) => k)])].sort((a, b) => a - b).map((k) => 25 + k));
}
export function wear(r: Road, id: string): Road { const it = item(id); if (!it || !r.owned.includes(id)) return r; const gear = { ...r.gear }; if (gear[it.slot] === id) delete gear[it.slot]; else gear[it.slot] = id; return { ...r, gear }; }

// ---------- what it does on the course ----------
export const TUNE = { carry: [.75, .031], acc: [2.5, .12], short: [4.2, .31], putt: [1.75, .09] };
/** Three or more pieces from one brand make a matched bag: a little longer and a little straighter. */
export const MATCH = { need: 3, yards: 2, spread: .97, putt: .97 };
export function matched(gear: Road["gear"]): string { const n: Record<string, number> = {}; for (const id of Object.values(gear)) { const k = brandKey(id!); n[k] = (n[k] ?? 0) + 1; } const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return best && best[1] >= MATCH.need ? best[0] : ""; }
/** Your golfer: carry, spread off full shots, spread with wedges, spread on putts. Below 1 is better than a stock player. */
/** Benny keeps you calm: this much less of a meter miss counts at big events. */
export const BENNY = .93;
export function golfer(r: Road): { clubs: Club[]; putt: number; driver: number; calm: number } {
  const its = Object.values(r.gear).map((x) => mine(r, x!)).filter((x): x is Item => !!x), of = (s: Slot) => its.find((x) => x.slot === s), k = prepNow(r), fx = taleFx(r), up = liftNow(r), [P, A, S, Q] = r.ranks.map((x, i) => Math.max(0, x + (i === k ? PREP : 0) + (fx?.lift?.[i] ?? 0) + (up?.[i] ?? 0))), set = matched(r.gear) ? MATCH : { yards: 0, spread: 1, putt: 1 };
  const all = its.filter((x) => !["driver", "irons", "wedges", "putter"].includes(x.slot)), mul = (k: "spread" | "wedge" | "putt", xs: (Item | undefined)[]) => xs.reduce((m, x) => m * (x?.[k] ?? 1), 1), yd = all.reduce((t, x) => t + x.yards, 0) + set.yards, trouble = of("bag")?.trouble;
  const clubs = DEFAULT_CLUBS.map((c): Club => {
    if (c.id === "P") return c; const w = WEDGES.includes(c.id), it = c.id === "D" ? of("driver") : w ? of("wedges") : of("irons"), size = c.carry / DEFAULT_CLUBS[0].carry;
    const carry = Math.round(c.carry * (TUNE.carry[0] + TUNE.carry[1] * P) + (it?.yards ?? 0) * (it?.slot === "driver" ? 1 : Math.max(.5, size)) + yd * size);
    return { ...c, ...(trouble ? { trouble } : {}), carry, lr: 0, sb: 0, sp: (w ? (TUNE.short[0] - TUNE.short[1] * S) * mul("wedge", [it, ...all]) : (TUNE.acc[0] - TUNE.acc[1] * A) * mul("spread", [it, ...all])) * set.spread };
  });
  return { clubs, putt: (TUNE.putt[0] - TUNE.putt[1] * Q) * mul("putt", [of("putter"), ...all]) * set.putt, driver: clubs[0].carry, calm: (of("shirt")?.calm ?? 1) * (bagOf(r) === "benny" && byId(spotOf(r).next).big ? BENNY : 1) };
}

// ---------- sponsor goals ----------
// What it is, a nine-hole target, then an 18-hole target for each year of college.
type Stat = "fairways" | "greens" | "putts" | "birdies" | "pars" | "doubles";
export const GOALS: Record<Stat, [number, [number, number, number, number]]> = { fairways: [4, [6, 7, 8, 9]], greens: [2, [4, 5, 6, 7]], putts: [18, [36, 35, 34, 33]], birdies: [1, [1, 1, 2, 2]], pars: [3, [6, 7, 8, 9]], doubles: [2, [4, 3, 2, 2]] };
const LOW: Stat[] = ["putts", "doubles"], SAY: Record<Stat, (n: number) => string> = { fairways: (n) => `Hit ${n} fairways`, greens: (n) => `Hit ${n} greens in regulation`, putts: (n) => `Take ${n} putts or fewer`, birdies: (n) => n === 1 ? "Make a birdie" : `Make ${n} birdies`, pars: (n) => `Make ${n} pars or better`, doubles: (n) => `Make no more than ${n} double bogeys` };
export const stat = (k: Stat, holes: HoleRec[], pars: number[]): number => holes.reduce((t, x, i) => { const d = (x.score ?? 0) - pars[i]; return t + (k === "putts" ? x.putts ?? 0 : Number(k === "fairways" ? x.fir === true : k === "greens" ? x.gir === true : k === "birdies" ? d < 0 : k === "pars" ? d <= 0 : d >= 2)); }, 0);
export interface Goal { stat: Stat; n: number; text: string; brand: Brand; met: (holes: HoleRec[], pars: number[]) => boolean; }
/** From college on, a sponsor wants one small thing from you at every event. */
export function goalOf(r: Road, ev: RoadEvent): Goal | null {
  if ((!ev.year && !ev.stage) || ev.id === "cup" || ev.nat || ev.open) return null; const again = played(r, ev), h = hash(`${r.seed}:goal:${ev.id}${again || ""}`), k = (Object.keys(GOALS) as Stat[])[h % 6], n = ev.layout === "all" ? GOALS[k][1][Math.min(4, ev.year ?? 4) - 1] : GOALS[k][0], pool = BRANDS.filter((b) => b.key !== PRIZE.split(".")[0]);
  return { stat: k, n, text: SAY[k](n), brand: brandOf(dealNow(r)?.brand ?? "") ?? pool[(h >>> 6) % pool.length], met: (holes, pars) => LOW.includes(k) ? stat(k, holes, pars) <= n : stat(k, holes, pars) >= n };
}

// ---------- the other kids ----------
const FIRST = ["Mason", "Eli", "Owen", "Caleb", "Wyatt", "Lucas", "Henry", "Sawyer", "Nolan", "Colby", "Brady", "Tucker", "Emma", "Hannah", "Maddie", "Riley", "Quinn", "Avery", "Dylan", "Gavin", "Trevor", "Parker", "Jonah", "Silas", "Reed", "Cooper", "Grady", "Tessa", "Paige", "Logan", "Wes", "Theo"];
const LAST = ["Bouchard", "Whitlock", "Pelletier", "Sargent", "Hodgdon", "Cutter", "Thibault", "Lovering", "Stark", "Fifield", "Colburn", "Gagnon", "Perley", "Tilton", "Marsh", "Beaulieu", "Hadley", "Kimball", "Wentworth", "Ouellette", "Sanborn", "Dow", "Prescott", "Leavitt", "Morrill", "Rollins", "Tasker", "Emery", "Nutting", "Hale", "Cota", "Philbrick"];
const draw = (seed: number, a: number, b: number): number => mulberry((Math.imul(seed ^ 0x51ed270b, 31) + a * 104729 + b * 7919) >>> 0)();
const played = (r: Road, ev: RoadEvent): number => ev.host ? (r.side ?? []).filter((x) => x.ev === ev.id).length + (r.past?.seasons ?? 0) * 10 : (r.past?.seasons ?? 0) * 10 + r.results.filter((x) => x.ev === ev.id).length;
/** The 40 people you meet after college. Number 0 is you and number 1 is your old college teammate, who turned pro too. */
export const presenter = (ev: RoadEvent): Brand | null => { if (ev.host) return BRANDS.find((b) => b.key === ev.host) ?? null; return ev.stage && !ev.open ? SIGNERS[hash("by" + ev.id) % SIGNERS.length] : null; };
/** Cole Haverford is your rival on Tour for as long as you play. Everybody else has a career of four to nine seasons, then somebody new takes the spot. */
const genOf = (seed: number, i: number, season: number): number => { const life = 4 + hash(`${seed}:life${i}`) % 6, start = hash(`${seed}:start${i}`) % life; return Math.floor((season - 1 + start) / life); };
/** Who left the Tour and who took their place when this season began. */
export function movers(r: Road, season: number): { out: string[]; in: string[] } { if (season < 2) return { out: [], in: [] }; const a = people(r, "tour", 40, season - 1), b = people(r, "tour", 40, season); return { out: a.slice(2).filter((x) => !b.includes(x)), in: b.slice(2).filter((x) => !a.includes(x)) }; }
function people(r: Road, stage: Stage | "side", size = 40, year?: number): string[] {
  const me = COLLEGES.findIndex((c) => c.key === r.college), w = me < 0 ? hash(`${r.seed}:${r.school * 3 + 1}`) : hash(`${r.seed}:c${me}:1`), mate = `${FIRST[w % FIRST.length]} ${LAST[(w >>> 8) % LAST.length]}`, out = ["You", mate];
  const season = Math.max(1, year ?? spotOf(r).season);
  if (stage === "tour") { const pool = drawNames(hash(`${r.seed}:tour`), 494); for (let i = 0; i < 38; i++) out.push(pool[(genOf(r.seed, i, season) * 38 + i) % 494]); out[1] = COLE; if (r.lived?.some((l) => l.id === "ellie-pro")) out[3] = ELLIE; const grad = graduate(r, season); if (grad && !out.includes(grad)) out[4] = grad; }
  else for (let i = 2, k = 0; i < size; k++) { const h = hash(`${r.seed}:${stage === "back" ? "am" : stage}:${k}`), n = `${FIRST[h % FIRST.length]} ${LAST[(h >>> 8) % LAST.length]}`; if (!out.includes(n)) { out.push(n); i++; } }
  if (stage !== "tour" && stage !== "side") out[2] = COLE; return out;
}
/** A college golfer by school and spot on the team. */
export function nameOf(r: Pick<Road, "seed">, school: number, i: number, k = 0): string { const who = hash(`${r.seed}:c${school}:${i}`); return `${FIRST[(who + k) % FIRST.length]} ${LAST[(who >>> 8) % LAST.length]}`; }
export interface Row { /** an amateur in a field of pros */ am?: true; /** spot on a college team, best first */ slot?: number; name: string; you: boolean; school: number; toPar: number; place: number; tied: boolean; }
export interface Board { ev: RoadEvent; rows: Row[]; you: Row; thru: number; over: boolean; teams: { school: number; toPar: number; place: number }[]; mine: number; mate: Row; ord?: string; pairs?: [Row, Row][]; match?: Match; }
/** How far over par an average player in the field is, per hole. Set from simulated careers with the swing meter. */
export const KIDS = { hs1: 0.1, hs2: -0.16, hs3: 0.65, hs4: 0.18, hs5: 0.14, hs6: 0.75, hs7: 0.37, hs8: 0.62, hs9: 0.43, hs10: 0.36, hs11: 0.32, hs12: 0.28, c1: -0.43, c2: -0.44, c3: 0.54, c4: 0.48, c5: 0.43, c6: 0.64, c7: 0.87, c8: 0.83, c9: 0.74, c10: 0.52, c11: 0.86, c12: 0.18, c13: 0.19, c14: 1, n1: 0.37, n2: 0.09, n3: 0.09, f1: 0.44, f2: 1.65, f3: 1.29, n5: 0.56, m1: 0.35, m2: 0.3, m3: 0.25, m4: 0.3, m5: 0.25, m6: 0.2, u1: -0.42, u2: 0, u3: 1.15, r2: 0.35, r3: 1, r4: 1.05, r5: 0.95, r6: 0.82, a1: 0.49, a2: 0.27, a3: 0.51, q1: 0.61, q2: 1.1, q3: 1, b1: 0.55, b2: 0.82, b3: 0.8, t1: 0.4, t2: 0.88, t3: 1.61, t4: 0.82, t5: 0.52, t6: 0.54, t7: -0.02, t8: 0.48, a4: 0.99, a5: 1.27, a6: 0.88, t9: 0.68, t10: 1.06, t11: 1.11, t12: 0.31, t13: 0.6, t14: 0.66, t15: 1.14, t16: 0.77, t17: 0.82, t18: 0.06, t19: 0.88, t20: 0.5, t21: 0.74, own: 0.5, cup: 0.5 } as Record<string, number>;
/** The Pro Tour gets stronger every year: season 1 plays at KIDS, season 10 and on plays at these. */
export const PEAK = { t1: -0.12, t2: 0.05, t9: 0.24, t3: 0.97, t4: 0.58, t10: 0.34, t5: 0.06, t11: 0.22, t6: -0.09, t12: -0.27, t7: -0.64, t8: -0.07, t13: 0.11, t14: -0.18, t15: 0.34, t16: -0.01, t17: 0.31, t18: -0.55, t19: -0.05, t20: -0.07, t21: 0.5, own: -0.07, cup: 0.05 } as Record<string, number>;
/** Careers from before update 115 grew faster, so they keep the tougher fields they were used to. */
const BEFORE = { c4: 0.32, c6: 0.32, c7: 0.82, c8: 0.65, c9: 0.3, c11: 0.4, c12: -0.1, c13: -0.1, c14: 0.32, n3: 0.05, f1: 0.22, f2: 1.3, f3: 0.62, n5: 0.12, m1: 0.1, m2: 0.05, m3: 0, m4: 0.05, m5: 0, m6: -0.05, a1: 0.3, a2: 0.15, a3: -0.05, q1: 0.12, q2: 0.1, q3: 0, b1: 0.05, b2: 0.1, b3: 0.35, a4: 0.35, a5: 0.3, a6: 0.3 } as Record<string, number>;
/** How good the field is at this event, for this career. Lower is better. */
export function fieldLevel(r: Road, ev: RoadEvent): number {
  const L = KIDS[ev.id] ?? .5, old = (r.base ?? 1) !== 0, top = PEAK[ev.id]; if (top === undefined) return old ? Math.min(L, BEFORE[ev.id] ?? L) : L;
  const k = Math.max((spotOf(r).season - 1) / 9, old ? (spent(r) - 20) / 20 : 0); return L + (top - L) * Math.max(0, Math.min(1, k)) + LEVEL[lvlOf(r)].field + (ev.id === "own" && hostKind(r) === 1 ? .4 : 0);
}
export function kid(seed: number, i: number, hole: number, level: number, par: number): number {
  const form = (draw(seed, i, 71) + draw(seed, i, 72) + draw(seed, i, 73) - 1.5) * .42, m = level + form + (par === 5 ? -.08 : par === 3 ? -.05 : .05), z = Math.sqrt(-2 * Math.log(Math.max(1e-9, draw(seed, i, hole * 2 + 200)))) * Math.cos(2 * Math.PI * draw(seed, i, hole * 2 + 201));
  return Math.max(-1, Math.min(5, Math.round(m + z * .85)));
}
/** The eight teams at a college event: yours and the seven in your conference, or seven from all over at nationals. Senior and fifth-year nationals have sixteen. */
export function teamsAt(r: Road, ev: RoadEvent): number[] {
  if (!ev.year) return schools.map((_, i) => i); const me = COLLEGES.findIndex((c) => c.key === r.college), rnd = mulberry(hash(`${r.seed}:${NATIONALS.includes(ev.id) ? "nation" : "conference"}`)), rest = COLLEGES.map((_, i) => i).filter((i) => i !== me);
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } if (NATIONALS.includes(ev.id)) rest.sort((a, b) => COLLEGES[b].stars - COLLEGES[a].stars); return [me, ...rest.slice(0, FINALS.includes(ev.id) ? 15 : 7)];
}
/** Everybody through the holes you've finished. Drawn once from the career's own seed, so a reload never rerolls it. */
export function roadBoard(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Board {
  if (ev.nat) return natBoard(r, ev, holes, pars); if (ev.id === "cup") return cupBoard(r, ev, holes, pars); if (ev.stage || ev.host) return proBoard(r, ev, holes, pars);
  const own = alone(r, ev), lead = captain(r), seed = hash(r.seed + ev.id), done = pars.map((_, k) => k).filter((k) => holes[k]?.score != null), solo = ev.field === 10, used = new Set<string>(), all = teamsAt(r, ev), out = own && r.why === "build", squads = out ? [COLLEGES.findIndex((_, i) => !all.includes(i)), ...all.slice(1)] : all, size = ev.year ? 5 : 3, base = fieldLevel(r, ev), mine = ev.year ? all[0] : r.school;
  const row = (i: number): Row => { const school = solo ? r.school : squads[Math.floor(i / size)], who = hash(ev.year ? `${r.seed}:c${school}:${i % size}` : `${r.seed}:${solo ? r.school * 3 + i + 100 : i}`), level = base - (ev.year ? (COLLEGES[school].stars - 2) * .05 + (school === mine ? lead : 0) : 0); let n = `${FIRST[who % FIRST.length]} ${LAST[(who >>> 8) % LAST.length]}`; for (let k = 1; used.has(n); k++) n = `${FIRST[(who + k) % FIRST.length]} ${LAST[(who >>> 8) % LAST.length]}`; used.add(n);
    return { ...(ev.year ? { slot: i % size } : {}), name: n, you: false, school, toPar: done.reduce((t, k) => t + kid(seed, i, k, level, pars[k]), 0), place: 0, tied: false }; };
  const me = solo || ev.year ? 0 : r.school * 3, rows = Array.from({ length: ev.field }, (_, i) => row(i)), mate = rows[me + 1]; if (!ev.year && !solo) { const c = ((r.school + 1) % squads.length) * 3; if (rows[c] && c !== me) rows[c].name = COLE; } rows[me] = { name: "You", you: true, school: mine, toPar: done.reduce((t, k) => t + (holes[k].score as number) - pars[k], 0), place: 0, tied: false };
  const teams = solo ? [] : squads.map((s) => ({ school: s, toPar: rows.filter((x) => x.school === s && !(own && x.you)).map((x) => x.toPar).sort((a, b) => a - b).slice(0, size - 1).reduce((a, b) => a + b, 0), place: 0 }));
  for (const x of rows) { x.place = 1 + rows.filter((y) => y.toPar < x.toPar).length; x.tied = rows.some((y) => y !== x && y.toPar === x.toPar); }
  for (const t of teams) t.place = 1 + teams.filter((y) => y.toPar < t.toPar).length;
  rows.sort((a, b) => a.toPar - b.toPar || Number(b.you) - Number(a.you)); teams.sort((a, b) => a.toPar - b.toPar || Number(b.school === mine) - Number(a.school === mine));
  return { ev, rows, you: rows.find((x) => x.you)!, thru: done.length, over: done.length === pars.length, teams, mine, mate };
}
/** Side events invite people about as good as you: par per hole for a new golfer and for a finished one, and you land in between. */
export const SIDE_KIDS: Record<string, [number, number]> = {
  s01: [0.24, -0.59], s02: [0.36, -0.40], s03: [1.48, -1.09], s04: [0.49, -0.51], s05: [1.29, 0.20], s06: [0.56, 0.19],
  s07: [1.02, 0.26], s08: [0.70, -0.26], s09: [0.29, -0.69], s10: [0.93, -0.31], s11: [1.38, -0.45], s12: [1.26, -0.24],
  s13: [1.43, -0.49], s14: [1.24, -0.24], s15: [0.99, -0.24], s16: [0.72, -0.36], s17: [1.58, -0.28], s18: [1.94, 0.20],
  s19: [0.87, -0.43], s20: [0.55, -0.71], s21: [0.44, -0.84], s22: [1.11, -0.56], s23: [1.82, 0.36], s24: [2.18, 0.18],
  s25: [1.35, -0.29], s26: [1.49, 0.11], s27: [2.26, 0.00], s28: [1.84, -0.02], s29: [0.59, -0.51], s30: [1.51, -0.13],
  s31: [1.99, 0.09], s32: [1.90, -0.04], s33: [1.38, -0.18], s34: [2.11, 0.07], s35: [3.30, 1.76], s36: [2.42, 1.00] };
export const sideLevel = (r: Road, ev: RoadEvent): number => { const [a, b] = SIDE_KIDS[ev.id] ?? [.9, .2]; return a + (b - a) * Math.min(1, spent(r) / 40); };
/** You and five more amateurs at Rosinwood. Everybody else plays golf for a living, and it shows. */
export const AMS = 6; const AM_GAP = .24;
const rosinField = (r: Road): string[] => { const pros = people(r, "tour", 40, 1), am = people(r, "am", AMS + 3).filter((n, i) => i !== 1 && !pros.includes(n)).slice(0, AMS); return [...am, ...pros.slice(2, 2 + 40 - AMS)]; };
/** Forty new kids every year, at your own tournament. */
const juniors = (r: Road): string[] => { const out = ["You"], s = spotOf(r).season; for (let k = 0; out.length < 40; k++) { const h = hash(`${r.seed}:junior:${s}:${k}`), n = `${FIRST[h % FIRST.length]} ${LAST[(h >>> 8) % LAST.length]}`; if (!out.includes(n)) out.push(n); } return out; };
/** No teams any more: 40 players, each about as good every week, plus how they feel that day. */
function proBoard(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Board {
  const seed = hash(`${r.seed}${ev.id}:${played(r, ev)}`), done = pars.map((_, k) => k).filter((k) => holes[k]?.score != null), rosin = ev.open === "rosin", names = rosin ? rosinField(r) : ev.id === "own" && hostKind(r) === 1 ? juniors(r) : people(r, ev.stage ?? "side", ev.field), base0 = ev.host ? sideLevel(r, ev) : fieldLevel(r, ev), life = hash(`${r.seed}:${ev.stage === "tour" ? "tour" : "am"}`), base = { place: 0, tied: false, school: -1 };
  const rows = names.map((name, i): Row & { i: number } => i ? { ...base, i, name, you: false, toPar: done.reduce((t, k) => t + kid(seed, i, k, base0 + (rosin && i < AMS ? AM_GAP : 0) + (i === 1 && !rosin ? -.08 : (draw(life, i, 9) - .5) * .36), pars[k]), 0) } : { ...base, i, name, you: true, toPar: done.reduce((t, k) => t + (holes[k].score as number) - pars[k], 0) }), mate = rows[1];
  if (rosin) rows.slice(0, AMS).forEach((x) => { x.am = true; });
  for (const x of rows) { x.place = 1 + rows.filter((y) => y.toPar < x.toPar).length; x.tied = rows.some((y) => y !== x && y.toPar === x.toPar); }
  rows.sort((a, b) => a.toPar - b.toPar || Number(b.you) - Number(a.you));
  return { ev, rows, you: rows.find((x) => x.you)!, thru: done.length, over: done.length === pars.length, teams: [], mine: -1, mate, ord: rows.filter((x) => !x.you).map((x) => ORD[x.i - 1]).join("") };
}
/** The Granite Cup: you and seven others against the next eight. Each pair plays 18 holes, the lower score takes the point, a tie is half each. */
export const TEAMS = ["Team Granite", "Team Ocean"];
function cupBoard(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[]): Board {
  const seed = hash(`${r.seed}cup:${played(r, ev)}`), done = pars.map((_, k) => k).filter((k) => holes[k]?.score != null), names = people(r, "tour"), level = fieldLevel(r, ev), order = [0, ...Array.from({ length: 7 }, (_, i) => i + 2), 1, ...Array.from({ length: 7 }, (_, i) => i + 9)];
  const all = order.map((who, i): Row => ({ name: names[who], you: !i, school: i < 8 ? 0 : 1, place: 0, tied: false, toPar: done.reduce((t, k) => t + (i ? kid(seed, i, k, level, pars[k]) : (holes[k].score as number) - pars[k]), 0) })), pairs = all.slice(0, 8).map((x, i): [Row, Row] => [x, all[i + 8]]), rows = [...all];
  for (const x of rows) { x.place = 1 + rows.filter((y) => y.toPar < x.toPar).length; x.tied = rows.some((y) => y !== x && y.toPar === x.toPar); } rows.sort((a, b) => a.toPar - b.toPar || Number(b.you) - Number(a.you));
  const won = pairs.reduce((t, [x, y]) => t + (x.toPar < y.toPar ? 1 : x.toPar > y.toPar ? 0 : .5), 0);
  return { ev, rows, you: all[0], thru: done.length, over: done.length === pars.length, teams: [{ school: 0, toPar: won, place: won >= 4 ? 1 : 2 }, { school: 1, toPar: 8 - won, place: won > 4 ? 2 : 1 }], mine: 0, mate: all[8], pairs };
}
/** The brand you carry most of, for when a storyline helps "your brand" and you have no contract. */
const favorite = (r: Road): string => Object.values(r.gear).map((x) => brandKey(x!)).sort((a, b) => (r.use?.[b] ?? 0) - (r.use?.[a] ?? 0))[0] ?? BRANDS[0].key;
/** One event of wear for every brand in the bag, plus any extra a brand gives you. */
function wearIn(r: Road, extra: Record<string, number>): { use?: Record<string, number> } { const use = { ...r.use }; for (const k of new Set(Object.values(r.gear).map((x) => brandKey(x!)))) use[k] = (use[k] ?? 0) + 1; for (const [k, n] of Object.entries(extra)) use[k] = (use[k] ?? 0) + n; return Object.keys(use).length ? { use } : {}; }
const last = (xs: Result[], ok: (x: Result) => boolean): number => { let n = 0; for (let i = xs.length - 1; i >= 0 && ok(xs[i]); i--) n++; return n; };
/** Where the feats stand. A career from before they were counted starts from the events it still has. */
export const featsOf = (r: Road): Feats => r.feats ?? { got: [], run: last(r.results.filter((x) => x.ev !== "cup"), (x) => x.place === 1), rival: last(r.results, (x) => (x.gap ?? 0) > 0), tight: 0, maj: [...new Set(r.results.filter((x) => x.place === 1 && MAJORS.includes(x.ev)).map((x) => x.ev))] };
/** Everything one finished event did for the legend coins that need the card itself. The rest come from career totals in roadCoins. */
function featsAfter(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[], b: Board, x: Result): Feats {
  const was = featsOf(r), cup = ev.id === "cup", won = x.place === 1 && !cup, tour = ev.stage === "tour" && !cup, major = won && MAJORS.includes(ev.id), full = pars.length === 18, next = Math.min(...b.rows.filter((y) => !y.you).map((y) => y.toPar)), under = holes.filter((h, i) => (h.score as number) <= pars[i] - 2).length, total = holes.reduce((t, h) => t + (h.score as number), 0), putts = holes.reduce((t, h) => t + (h.putts ?? 9), 0), end = pars.length - 1;
  const f: Feats = { got: was.got, run: cup ? was.run : won ? was.run + 1 : 0, rival: (x.gap ?? 0) > 0 ? was.rival + 1 : 0, tight: was.tight + Number(won && next - x.toPar === 1), maj: major ? MAJORS.filter((m) => m === ev.id || was.maj.includes(m)) : was.maj }, season = r.results.filter((y) => y.place === 1 && MAJORS.includes(y.ev)).length + Number(major), before = r.results[r.results.length - 1];
  const turn = major && full ? roadBoard(r, ev, holes.map((h, i) => i < 9 ? h : { ...h, score: null }), pars) : null, down = turn ? turn.you.toPar - Math.min(...turn.rows.map((y) => y.toPar)) : 0;
  const did: Record<number, boolean> = { 0: f.run >= 5, 1: tour && holes.some((h) => h.score === 1), 4: major && holes.some((h, i) => (h.score as number) >= pars[i] + 2), 5: major && holes.every((h) => h.putts !== null && h.putts < 3), 6: under >= 3, 7: major && !!before && before.of >= 40 && before.place > 30, 8: season >= 3, 10: tour && full && total <= 59, 11: f.rival >= 10, 12: down >= 5, 15: tour && won && (holes[end].score as number) <= pars[end] - 2, 17: ev.stage === "tour" && MAJORS.includes(ev.id) && full && holes.every((h) => h.gir === true), 18: major && holes.every((h, i) => (h.score as number) <= pars[i]), 20: tour && won && full && putts <= 22, 21: major && !r.past, 22: f.maj.length >= MAJORS.length, 23: f.tight >= 5, 24: season >= MAJORS.length };
  f.got = [...new Set([...was.got, ...Object.keys(did).map(Number).filter((k) => did[k])])].sort((p, q) => p - q); return f;
}
export function finish(r: Road, ev: RoadEvent, holes: HoleRec[], pars: number[], date: string): Road {
  if (nextEvent(r)?.id !== ev.id && !canPlay(r, ev)) return r; const b = roadBoard(r, ev, holes, pars); if (b.match ? !b.over : b.thru !== pars.length) return r;
  if (b.match) { const m = b.match, next: Road = { ...r, ...wearIn(r, {}), nat: [...(r.nat ?? []), { yr: m.yr, rd: m.rd, foe: m.foe, us: m.us, them: m.them, me: m.up > 0 ? 1 : 0, by: m.by }] }; return m.yr === 5 && r.cls === 0 && !natNow(next) ? { ...next, cls: classPlace(next) } : next; }
  if (ev.host) return { ...r, ...wearIn(r, b.you.place <= TOP ? { [ev.host]: 1 } : {}), side: [...(r.side ?? []), { ev: ev.id, at: r.results.length, toPar: b.you.toPar, place: b.you.place, of: ev.field, date }] };
  if (ev.id === "own") return { ...hostDone(r, b), ...wearIn(r, {}) };
  if (ev.open) { const low = ev.open === "rosin" && b.rows.every((x) => x.you || !x.am || x.toPar >= b.you.toPar); return { ...r, ...wearIn(r, {}), opens: [...(r.opens ?? []), { ev: ev.id, at: r.results.length, toPar: b.you.toPar, place: b.you.place, of: ev.field, date, ...(low ? { low: 1 as const } : {}) }] }; }
  const prize = !!ev.year && b.you.place === 1 && !r.owned.includes(PRIZE);
  const x: Result = { ev: ev.id, toPar: b.you.toPar, place: b.you.place, of: ev.field, team: alone(r, ev) ? 0 : b.teams.find((t) => t.school === b.mine)?.place ?? 0, pts: b.you.place <= TOP ? 2 : 1, date }; if (goalOf(r, ev)?.met(holes, pars)) x.goal = 1; if (b.ord && ev.stage === "tour") x.ord = b.ord; if ((ev.year ?? 0) >= 4) x.cp = classCard(b); if (FINALS.includes(ev.id)) x.tm = b.teams.slice(0, 8).map((t) => t.school); if (alone(r, ev)) x.solo = 1; const fx = taleFx(r), did = !!fx?.if && { top5: x.place <= TOP, top10: x.place <= 10, win: x.place === 1 || (ev.id === "cup" && x.team === 1), beat: b.mate.toPar > b.you.toPar, under: x.toPar < 0 }[fx.if]; if (did && fx?.gain === "box") x.bonus = 1; x.gap = b.mate.toPar - b.you.toPar;
  const pay = settle(r, ev, b, x); if (pay.box) x.bonus = 1;
  const d = dealNow(r), wear: Record<string, number> = d && x.goal ? { [d.brand]: 1 } : {}; if (did && fx?.gain === "brand") { const k = d?.brand ?? favorite(r); wear[k] = (wear[k] ?? 0) + 3; } return { ...r, ...wearIn(r, wear), feats: featsAfter(r, ev, holes, pars, b, x), results: [...r.results, x], ...(pay.purse ? { purse: pay.purse } : {}), ...(r.co ? { co: sell(r, ev, b) } : {}), ...(ev.id === "n5" && r.cls === 0 && !natNow({ ...r, results: [...r.results, x] }) ? { cls: classPlace({ ...r, results: [...r.results, x] }) } : {}), ...(prize ? { owned: [...r.owned, PRIZE], gear: { ...r.gear, shirt: PRIZE } } : {}) };
}

/** The same board in the shape the PGA Tour strip and table already draw. */
export function asTour(b: Board): TourBoard { const rows = (b.pairs ? [...b.pairs[0]].sort((x, y) => x.toPar - y.toPar).map((x, i, p) => ({ ...x, place: p[0].toPar === p[1].toPar ? 1 : i + 1, tied: p[0].toPar === p[1].toPar })) : b.rows).map((x) => ({ name: x.am && !x.you ? `${x.name} (a)` : x.name, short: x.you ? "You" : x.name.split(" ").pop()!, you: x.you, toPar: x.toPar, place: x.place, tied: x.tied })); return { event: b.ev.name, ...(b.match ? { m: b.match } : {}), rows, you: rows.find((x) => x.you)!, thru: b.thru, over: b.over }; }

// ---------- recruiting ----------
/** 0 to 1: how you finished against each field. The championship counts double. */
export function buzz(r: Road): number { let w = 0, t = 0; for (const x of r.results.slice(0, hsOf(r.results))) { const k = x.ev === "hs5" ? 2 : x.ev === "hs1" ? .5 : 1; w += k; t += k * (x.of - x.place) / (x.of - 1); } return w ? t / w : 0; }
export function offers(r: Road): College[] {
  if (r.results.length < hsOf(r.results) || r.college) return []; const q = buzz(r), want = q >= .8 ? [3, 3, 2] : q >= .6 ? [3, 2, 2] : q >= .4 ? [2, 2, 1] : q >= .2 ? [2, 1, 1] : [1, 1], rnd = mulberry((r.seed ^ 0x7f4a7c15) >>> 0), out: College[] = [];
  want.forEach((s, k) => { const pool = COLLEGES.filter((c) => c.stars === s && !out.includes(c)), mine = pool.filter((c) => c.state === (k % 2 === 0)); out.push((mine.length ? mine : pool)[Math.floor(rnd() * (mine.length || pool.length))]); });
  return out;
}
export const sign = (r: Road, key: string): Road => offers(r).some((c) => c.key === key) ? { ...r, college: key } : r;

// ---------- the transfer portal ----------
export const MOVES = 3; // other schools you can go to in four years
/** The college year you just finished, if another one comes next. */
export function yearDone(r: Road): 0 | 1 | 2 | 3 { const n = r.results.length, k = n > hsOf(r.results) ? byId(r.results[n - 1].ev).year ?? 0 : 0; return k >= 1 && k <= 3 && byId(spotOf(r).next).year === k + 1 ? k as 1 | 2 | 3 : 0; }
export const portalOpen = (r: Road): boolean => !!college(r.college) && yearDone(r) > 0 && r.stay !== r.results.length && !(r.moves ?? []).some((m) => m.at === r.results.length) && (r.moves?.length ?? 0) < MOVES;
/** How the year went: 0 to 1 against each field (nationals count double), plus what coaches would look at. */
export function yearForm(r: Road, year = yearDone(r)): { q: number; best: number; wins: number; under: number } {
  let w = 0, t = 0, best = 99, wins = 0, under = 0; for (const x of r.results) { if (byId(x.ev).year !== year) continue; const k = NATIONALS.includes(x.ev) ? 2 : 1; w += k; t += k * (x.of - x.place) / (x.of - 1); best = Math.min(best, x.place); wins += Number(x.place === 1); under += Number(x.toPar < 0); }
  return { q: w ? t / w : 0, best, wins, under };
}
export const grade = (q: number): string => q >= .9 ? "A+" : q >= .8 ? "A" : q >= .65 ? "B" : q >= .5 ? "C" : q >= .3 ? "D" : "F";
/** Three schools that want you now. A better year brings better schools, and never one you already played for. */
export function portalOffers(r: Road): College[] {
  if (!portalOpen(r)) return []; const { q } = yearForm(r), want = q >= .8 ? [3, 3, 3] : q >= .65 ? [3, 3, 2] : q >= .5 ? [3, 2, 2] : q >= .3 ? [2, 2, 1] : [2, 1, 1], been = new Set([r.college, ...(r.moves ?? []).map((m) => m.from)]), rnd = mulberry(hash(`${r.seed}:portal:${yearDone(r)}`)), out: College[] = [];
  for (const s of want) { const free = COLLEGES.filter((c) => !been.has(c.key) && !out.includes(c)), pool = free.filter((c) => c.stars === s), xs = pool.length ? pool : free; if (xs.length) out.push(xs[Math.floor(rnd() * xs.length)]); }
  return out;
}
const leave = (r: Road, key: string): Road => ({ ...r, college: key, moves: [...(r.moves ?? []), { at: r.results.length, from: r.college }] });
export const transfer = (r: Road, key: string): Road => portalOffers(r).some((c) => c.key === key) ? leave(r, key) : r;
export const stayPut = (r: Road): Road => portalOpen(r) ? { ...r, stay: r.results.length } : r;
/** Senior year is over: turn pro, or play a fifth year, at your own school or any other. */
export const crossroads = (r: Road): boolean => !r.path && r.results.length > hsOf(r.results) && r.results.length === schoolOf(r.results).length && !!college(r.college) && !natNow(r);
export const turnPro = (r: Road): Road => crossroads(r) ? { ...r, path: "pro", cls: classPlace(r) } : r;
export const fifthYear = (r: Road, key: string, why?: Why): Road => !crossroads(r) || !college(key) ? r : key === r.college ? why === "stay" ? { ...r, path: "fifth", cls: 0, why } : r : { ...leave(r, key), path: "fifth", cls: 0, ...(why && why !== "stay" ? { why } : {}) };

// ---------- starting and saving ----------
export const newRoad = (name: string, school: number, seed = Math.floor(Math.random() * 2 ** 31)): Road => ({ v: 1, name: name.trim().slice(0, 20) || "Rookie", school, seed, ranks: [0, 0, 0, 0], base: 0, results: [], gear: {}, owned: [], picked: 0, college: "" });
const int = (n: unknown, lo: number, hi: number): n is number => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi;
function cleanPast(p: Past | undefined): Past | undefined {
  if (!p || typeof p !== "object" || !int(p.seasons, 1, 1e5) || !p.t || !Array.isArray(p.vs)) return undefined; const num = (n: unknown): number => Number.isFinite(n) && (n as number) >= 0 ? n as number : 0, t = { ...ZERO }; for (const k of Object.keys(ZERO) as (keyof Totals)[]) t[k] = k === "low" ? Math.min(0, Math.max(-40, Number(p.t.low) || 0)) : num(p.t[k]);
  return { seasons: p.seasons, kept: num(p.kept), backs: num(p.backs), no1: num(p.no1), best: num(p.best), rp: num(p.rp), vs: [num(p.vs[0]), num(p.vs[1])], deals: num(p.deals), t, log: (Array.isArray(p.log) ? p.log : []).filter((x) => x && int(x.n, 1, 1e5) && int(x.lvl, 0, LEVEL.length - 1)).slice(-40).map((x): Season => ({ n: x.n, lvl: x.lvl, place: num(x.place), wins: num(x.wins), pts: num(x.pts), money: num(x.money), rank: num(x.rank), kept: x.kept === true })) };
}
/** Never trust stored or pasted data. Gear or a college that no longer exists is dropped, and the rest of the career is kept. */
export function cleanRoad(x: unknown): Road | undefined {
  const r = x as Road; if (!r || r.v !== 1 || typeof r.name !== "string" || !int(r.school, 0, schools.length - 1) || !int(r.seed, 0, 2 ** 32) || !Array.isArray(r.ranks) || r.ranks.length !== 4 || !r.ranks.every((n) => int(n, 0, STEPS)) || !Array.isArray(r.results) || r.results.length > 5000) return undefined;
  const past = cleanPast(r.past), tour = r.tour && int(r.tour.n, 1, 1e5) && int(r.tour.lvl, 0, LEVEL.length - 1) ? { n: r.tour.n, lvl: r.tour.lvl } : undefined;
  const wantPath = r.path === "pro" || r.path === "fifth" ? r.path : undefined;
  const cls = wantPath && int(r.cls, 0, 99) ? r.cls : undefined;
  const results: Result[] = []; for (const [i, e] of r.results.entries()) { const want = byId(spotOf({ results, seed: r.seed, past, path: wantPath, cls }, r.results).next), scored = want.stage === "tour" && want.id !== "cup"; if (!e || e.ev !== want.id || (i >= hsOf(r.results) && !college(r.college)) || (scored && (typeof e.ord !== "string" || e.ord.length !== 39 || new Set(e.ord).size !== 39 || !/^[0-9A-Za-c]+$/.test(e.ord))) || !int(e.toPar, -40, 200) || !int(e.place, 1, 200) || !int(e.of, 1, 200) || !int(e.team, 0, 50) || !int(e.pts, 0, 5)) break; results.push({ ev: e.ev, toPar: e.toPar, place: e.place, of: e.of, team: e.team, pts: e.pts, date: String(e.date ?? "").slice(0, 10), ...(e.goal === 1 && (want.year || want.stage) ? { goal: 1 as const } : {}), ...(e.bonus === 1 ? { bonus: 1 as const } : {}), ...(scored ? { ord: e.ord } : {}), ...(Number.isInteger(e.gap) && Math.abs(e.gap as number) < 200 ? { gap: e.gap } : {}), ...((want.year ?? 0) >= 4 && Array.isArray(e.cp) && e.cp.length <= 40 && e.cp.every((c) => int(c, 1, 9999)) ? { cp: [...e.cp] } : {}), ...(FINALS.includes(want.id) && Array.isArray(e.tm) && e.tm.length === 8 && new Set(e.tm).size === 8 && e.tm.every((c) => int(c, 0, COLLEGES.length - 1)) ? { tm: [...e.tm] } : {}), ...(want.year === 5 && e.solo === 1 ? { solo: 1 as const } : {}) }); }
  const owned = Array.isArray(r.owned) ? [...new Set(r.owned.filter((s) => typeof s === "string" && item(s)))] : [], gear: Road["gear"] = {}; for (const [s, id] of Object.entries(r.gear ?? {})) if (typeof id === "string" && owned.includes(id) && id.endsWith("." + s)) gear[s as Slot] = id;
  const out: Road = { v: 1, name: r.name.slice(0, 20), school: r.school, seed: r.seed, ranks: [...r.ranks] as Road["ranks"], results, gear, owned, picked: 0, college: results.length >= hsOf(r.results) && college(r.college) ? r.college : "" };
  { const S = schoolOf(results).length, done = results.length >= S && !!out.college, next = results[S]?.ev; if (done && wantPath && (!next || (wantPath === "fifth") === (next === "f1"))) out.path = wantPath; else if (next === "f1") out.path = "fifth"; if (out.path && cls !== undefined) out.cls = cls; if (out.path === "fifth" && WHYS.includes(r.why!)) out.why = r.why;
    if (out.college && Array.isArray(r.moves)) { const yr = (n: number) => byId(results[n - 1]?.ev ?? "hs1").year ?? 0, ok = (m: Move) => m && int(m.at, hsOf(results) + 1, results.length) && !!college(m.from) && (m.at === S ? out.path === "fifth" : yr(m.at) >= 1 && yr(m.at) <= 3 && m.at < S && (m.at === results.length ? /^(n|c)/.test(results[m.at - 1].ev) && byId(spotOf({ results, seed: r.seed, past, path: out.path }).next).year === yr(m.at) + 1 : yr(m.at + 1) === yr(m.at) + 1)), moves = r.moves.filter(ok).filter((m, i, a) => !i || m.at > a[i - 1].at).slice(0, MOVES + 1).map((m): Move => ({ at: m.at, from: m.from })); if (moves.length) out.moves = moves; }
    if (int(r.stay, hsOf(results) + 1, results.length)) out.stay = r.stay; }
  if (Array.isArray(r.nat)) for (const n of r.nat.slice(0, 6)) { if (!n || (n.yr !== 4 && n.yr !== 5)) break; const b = bracket(out, n.yr), t = b?.rounds[b.rd - 1]?.find((z) => z.you); if (!b || !t || b.rd !== n.rd || (n.foe !== t.a && n.foe !== t.b) || !int(n.us, 0, 5) || n.us + n.them !== 5 || (n.me !== 0 && n.me !== 1) || typeof n.by !== "string") break; out.nat = [...(out.nat ?? []), { yr: n.yr, rd: n.rd, foe: n.foe, us: n.us, them: n.them, me: n.me, by: n.by.slice(0, 20) }]; }
  { const opens = cleanOpens(out, r.opens), lived = cleanLived(r.lived, clock({ ...out, past })); if (lived.length) out.lived = lived; cleanMoney(out, r); const co = cleanCo(r.co, clock({ ...out, past })); if (co) out.co = co; const ok = (id: string) => !id.startsWith("own-") || !!co?.line.some((p) => gearId(p) === id); out.owned = owned.filter(ok); for (const [k, id] of Object.entries(gear)) if (!ok(id!)) delete gear[k as Slot]; if (opens.length) out.opens = opens; }
  if (past && results.length >= fixedOf(results, out.path)) out.past = past; if (tour && results.length >= fixedOf(results, out.path)) out.tour = tour;
  if (Array.isArray(r.fame)) { const fame = r.fame.filter((x) => x && typeof x.name === "string" && [x.seasons, x.wins, x.majors, x.money, x.hof].every((n) => Number.isFinite(n) && n >= 0)).slice(-30).map((x): Retiree => ({ name: x.name.slice(0, 20), college: college(x.college) ? x.college : "", seasons: x.seasons, wins: x.wins, majors: x.majors, money: x.money, hof: x.hof })); if (fame.length) { out.fame = fame; if (int(r.boost, 1, headStart(fame))) out.boost = r.boost; if (r.fresh === true && !results.length) out.fresh = true; } }
  if (r.feats && typeof r.feats === "object") { const f = r.feats, n = (x: unknown) => int(x, 0, 5000) ? x as number : 0; out.feats = { got: Array.isArray(f.got) ? [...new Set(f.got.filter((k) => int(k, 0, 24)))] : [], run: n(f.run), rival: n(f.rival), tight: n(f.tight), maj: Array.isArray(f.maj) ? MAJORS.filter((m) => f.maj.includes(m)) : [] }; }
  if (r.tale && int(r.tale.n, 0, 5000) && TALES.some((t) => t.id === r.tale!.id) && int(r.tale.pick, 0, 1)) out.tale = { n: r.tale.n, id: r.tale.id, pick: r.tale.pick as 0 | 1 };
  const use: Record<string, number> = {}; if (r.use && typeof r.use === "object") for (const [k, n] of Object.entries(r.use)) if ((k === "own" || BRANDS.some((b) => b.key === k)) && int(n, 1, 1e6)) use[k] = n; if (Object.keys(use).length) out.use = use;
  if (Array.isArray(r.side)) { const side = r.side.filter((x) => x && SIDE_WHEN[x.ev] && int(x.at, 1, results.length) && int(x.toPar, -40, 200) && int(x.place, 1, 20)).filter((x, i, a) => a.findIndex((y) => y.at === x.at) === i).slice(0, 200).map((x): Side => ({ ev: x.ev, at: x.at, toPar: x.toPar, place: x.place, of: 20, date: String(x.date ?? "").slice(0, 10), ...(typeof x.got === "string" && item(x.got) ? { got: x.got } : {}) })); if (side.length) out.side = side; }
  if (Array.isArray(r.deals) && out.college) { const deals = r.deals.filter((d, i, a) => d && SIGNERS.some((b) => b.key === d.brand) && int(d.at, out.past ? -5000 : hsOf(results), results.length) && (!i || d.at >= (a[i - 1]?.at ?? 0) + TERM)).map((d): Deal => ({ brand: d.brand, at: d.at, ...(out.past && int(d.met, 0, TERM) ? { met: d.met } : {}) })); if (deals.length) out.deals = deals; }
  if (r.prep && int(r.prep.n, 0, 999) && int(r.prep.k, 0, 3)) out.prep = { n: r.prep.n, k: r.prep.k };
  out.picked = int(r.picked, 0, picks(out)) ? r.picked : picks(out);
  if (int(r.base, -20000, 1000)) out.base = r.base; else { const had = out.ranks.reduce((a, b) => a + b, 0), all = earned(out), max = STEPS * SKILLS.length; out.base = costOf(out.ranks) - had - Math.max(0, all - max); if (had > Math.min(all, max)) out.base = 0; }
  while (toSpend(out) < 0) { const k = out.ranks.indexOf(Math.max(...out.ranks)); out.ranks[k]--; } return out;
}
const deep = (r: Road): number => spent(r) + r.picked + (r.college ? 1 : 0) + (r.moves?.length ?? 0) + (r.stay ? 1 : 0) + (r.nat?.length ?? 0) + (r.path ? 1 : 0) + (r.side?.length ?? 0) * 2 + (r.opens?.length ?? 0) * 2 + (r.lived?.length ?? 0) + (r.hosted?.length ?? 0) * 2 + (r.co ? 2 + r.co.line.length * 3 + (r.co.saw ? 1 : 0) : 0) + (r.purse ? 1 + r.purse.won + r.purse.lost : 0) + (r.side ?? []).filter((x) => x.got).length + (r.deals?.length ?? 0);
/** Two copies of the same career (this phone and online): the one that has gone further wins. */
export const further = (a: Road | undefined, b: Road | undefined): Road | undefined => { if (!a || !b) return a ?? b; const key = (r: Road) => [r.fame?.length ?? 0, r.past?.seasons ?? 0, r.results.length, deep(r)], x = key(a), y = key(b), i = x.findIndex((n, k) => n !== y[k]); return i >= 0 && y[i] > x[i] ? b : a; };
