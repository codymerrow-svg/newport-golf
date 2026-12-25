// Fourteen career tours of ten events each: 140 more trophies on top of the original fifteen. Every event has fixed tees,
// difficulty, pins and weather. Setups are written as holes + tee + difficulty: F9 / B9 / E18, 0 Blue 1 White 2 Gold, A P T.
import type { Event } from "./season";
import type { Diff } from "./game";

export interface Tour { id: string; name: string; line: string; c1: string; c2: string; /** Trophies you need before it opens. */ need: number; ease: number; ev: string[]; }
const T = (id: string, name: string, line: string, c1: string, c2: string, need: number, ease: number, ev: string): Tour => ({ id, name, line, c1, c2, need, ease, ev: ev.trim().split("\n").map((x) => x.trim()) });
export const TOURS: Tour[] = [
  T("town", "Town League", "Weeknight golf. Bragging rights at the diner.", "#1f4e3d", "#bfe8c9", 0, 4, `
    F1A Monday Mulligan|First tee nerves, last tee snacks.
    B1A Taco Tuesday Nine|Back nine before the kitchen closes.
    F2A Hump Day Handicap|Gold tees and no excuses.
    B2A Thirsty Thursday|The cart girl is rooting for you.
    F1A Friday Skins Night|Short round, long stories.
    E2A Saturday Shotgun|Everybody starts, nobody waits.
    F1P Sunday Best Nine|Wear the good shirt.
    B1P League Night Playoff|Tied on points. Settle it.
    E1A Town Team Trials|Make the traveling squad.
    E1P Town League Final|The whole diner is watching.`),
  T("diner", "Diner Circuit", "Every trophy comes with pancakes.", "#7a1f2b", "#ffe3c2", 0, 3, `
    F2A Short Stack Open|Three holes in, still full.
    F1A Bottomless Coffee Cup|Shaky hands on short putts.
    B1A Blue Plate Special|Whatever the course is serving.
    B2A Extra Bacon Classic|Go get the birdies.
    F1P Hash Brown Hustle|Crispy greens today.
    B1P Counter Seat Cup|Everyone has advice for you.
    E2P Pie Case Classic|Pick your slice, not your slice.
    E1A Grilled Cheese Invitational|Comfort golf at its best.
    E1P Late Shift Open|Long shadows, long putts.
    E0P Golden Spatula|Flip the leaderboard.`),
  T("river", "Sugar River Series", "Water on your mind all day.", "#0b4f66", "#9be7ff", 4, 3, `
    F1A Trout Stream Nine|Keep it dry.
    B1A Riffle and Run|Follow the current home.
    F2P Fly Rod Classic|Soft hands win here.
    B2P Beaver Pond Cup|He built it. You avoid it.
    E2A Spring Runoff Open|The river is up and so is the pressure.
    F0A Stepping Stone Nine|One safe spot at a time.
    B0A Swimming Hole Classic|For your ball, hopefully not.
    E1P Canoe Carry Championship|Long walk, wet socks.
    E0A High Water Mark|Set one yourself.
    E0P Headwaters Trophy|It all starts up here.`),
  T("bridge", "Covered Bridge Series", "Old boards, narrow lanes.", "#6d2318", "#ffd9a8", 8, 3, `
    F1A Lattice Truss Nine|Everything holds together.
    B1A Clearance Eight Feet|Keep it low.
    F0A Toll House Open|Pay up in pars.
    B0A Horse and Buggy Classic|Slow and straight.
    E1A Kissing Bridge Cup|Be sweet to the flagstick.
    F1P Plank Road Classic|Bumpy lies, tidy scores.
    B1P Red Paint Invitational|Finish in the red.
    E2P Keystone Championship|The piece that holds it up.
    E1P Shingle Mill Open|Layer up good holes.
    E0P Master Builder Cup|Measure twice, swing once.`),
  T("season", "Four Seasons Tour", "New Hampshire weather, all of it.", "#3d5a1e", "#e9f7a6", 12, 2, `
    F1A Mud Season Open|Plugged lies and proud of it.
    B1A Black Fly Classic|Putt fast, swat faster.
    F2P Lilac Nine|Smells like birdies.
    B2P Haying Weather Cup|Hot, dry and running.
    E1A Fourth of July Fireworks|Go off early.
    E2P Dog Days Championship|Drink some water.
    F0P Harvest Moon Nine|Big light, big number to beat.
    B0P First Frost Open|Your hands will sting.
    E1P Stick Season Cup|Every leaf is down. So are the excuses.
    E0P Snow Squall Classic|Finish before it does.`),
  T("backnine", "Back Nine Club", "All ten on the inward half.", "#40246b", "#dfc8ff", 16, 2, `
    B2A Turn and Burn|Grab a dog and go.
    B1A Second Wind Nine|You're not tired. You're warm.
    B0A Homeward Bound|The clubhouse is in sight.
    B2P Inside Lane Classic|Hug the good side.
    B1P Afternoon Shadow Cup|Pins look closer than they are.
    B0P Long Way Back|Blue tees, no shortcuts.
    B2T Closing Time|Finish what you started.
    B1T Last Call Classic|One more good swing.
    B0T Hard Way Home|Nobody said it was easy.
    B0T Eighteenth Green Invitational|It always comes down to here.`),
  T("peaks", "Mountain View Tour", "Uphill, downhill, sidehill.", "#22405e", "#cfe6ff", 21, 2, `
    F1P Base Lodge Open|Warm up down here.
    B1P Chairlift Classic|Enjoy the ride.
    F0A Switchback Nine|Work it left, then right.
    E2P Fire Tower Cup|You can see trouble from here.
    F0P Granite Ledge Classic|Hard bounces, honest scores.
    B0P Summit Fever|Don't get greedy.
    E1P Timberline Championship|Thin air, thick rough.
    E0P Notch Road Open|Straight or else.
    E2T Cairn Classic|Stack one good hole on another.
    E0T Above the Clouds|As high as it gets.`),
  T("critter", "Wildlife Classic", "Mind the locals.", "#4d3a12", "#ffe4a1", 27, 1, `
    F1P Moose Crossing Nine|He has right of way.
    B1P Loon Lake Cup|Listen for the laugh after a three-putt.
    F2T Chipmunk Challenge|Small, quick, greedy.
    B2T Fisher Cat Classic|Nobody sleeps well before this one.
    F0P Black Bear Open|Protect your snacks.
    B0P Wild Turkey Trot|Do not make eye contact.
    E2T Osprey Invitational|Eyes on the target.
    E1P Coyote Cup|Best played at dusk.
    E0P White-Tail Championship|Quiet feet, quick exit.
    E1T Bald Eagle Trophy|You know what it takes.`),
  T("mill", "Mill Town Tour", "Clock in, swing hard, clock out.", "#3a3f46", "#ffcf8b", 34, 1, `
    F1P First Whistle Nine|Early shift, dewy greens.
    B1P Loom and Shuttle|Back and forth all day.
    F0P Water Wheel Classic|Smooth tempo wins.
    B0P Brick and Mortar Cup|Solid all the way through.
    E1P Union Local Open|Together on this one.
    F1T Time Card Nine|Every stroke gets counted.
    B1T Overtime Classic|Double pay for birdies.
    E0P Smokestack Championship|High, straight flights.
    E1T Payday Invitational|Cash in.
    E0T Foreman's Trophy|Do it right the first time.`),
  T("stone", "Stone Wall Series", "Built by hand, one rock at a time.", "#4b4f45", "#e6ead2", 42, 1, `
    F2T Fieldstone Nine|Pick a good one.
    B2T Pasture Gate Cup|Close it behind you.
    F1T Cellar Hole Classic|Don't fall in.
    B1T Boundary Line Open|The white stakes mean it.
    F0T Frost Heave Nine|The ground moves on you.
    B0T Sugarhouse Classic|Boil it down to pars.
    E2T Old Farm Road|Two ruts. Stay between them.
    E1T Granite State Cup|Tough, plain and proud.
    E0P Homestead Championship|Defend it.
    E0T Cornerstone Trophy|Everything rests on this.`),
  T("bluetee", "Blue Tee Society", "Members play it all the way back.", "#0d2b78", "#bcd3ff", 50, 0, `
    F0A Blue Monday|Start the week long.
    B0A Blue Collar Classic|Earn your yardage.
    F0P Blue Jay Nine|Loud and proud.
    B0P Blueberry Cup|Pick your spots.
    E0A Blue Moon Open|Rare chance. Take it.
    F0T Blueprint Nine|Follow the plan.
    B0T Blue Heron Classic|Patience by the water.
    E0P Blue Ribbon Championship|Best in show.
    E0T Deep Blue Invitational|No bottom to this one.
    E0T True Blue Trophy|For the ones who never moved up.`),
  T("guard", "Old Guard Tour", "Gold tees. They still beat you.", "#5c4400", "#ffe58a", 58, 0, `
    F2A Penny Nassau Nine|Quarters, if you're feeling it.
    B2A Persimmon Classic|It made a better sound.
    F2P Knickers and Neckties|Look good doing it.
    B2P Bump and Run Cup|Keep it on the ground.
    E2A Early Bird Senior Open|Done by ten.
    F2T Hickory Nine|Swing easy.
    B2T Pull Cart Classic|Nobody rides.
    E2P Past Champions Dinner|They remember every shot.
    E2T Silver Fox Invitational|Smarter, not longer.
    E2T Honorary Starter|One perfect tee shot, then seventeen more.`),
  T("school", "Tour School", "Tour difficulty. Most don't make it.", "#141f2b", "#7dffb8", 68, 0, `
    F2T Pre-Qualifier|Get your name on the sheet.
    B2T Monday Qualifier|Four spots, a hundred hopefuls.
    F1T First Stage|Sleep in the car if you have to.
    B1T Second Stage|Half the field just went home.
    E2T Cut Line Classic|Right on the number.
    F0T Bubble Boy Open|One shot either way.
    B0T Medical Exemption|Play through it.
    E1T Final Stage|Everything you own is in the trunk.
    E0T Card Keeper|Keep it another year.
    E0T Rookie of the Year|They know your name now.`),
  T("grand", "Grand Newport", "The ten biggest weeks on the calendar.", "#5a0f1c", "#ffd76a", 80, -1, `
    E1P The Opener|Season starts here.
    E0P Governor's Cup|The big chair is watching.
    E2T Players' Choice|Voted hardest by the people who play it.
    E1T Heritage Invitational|A hundred years of names on the wall.
    E0P Border War|New Hampshire keeps score.
    E1T Match of the Century|It says so on the poster.
    E0T Newport Masters|Sunday roars.
    E0T The Long Weekend|Four days, one winner.
    E0T Tour Championship|Only the best get in.
    E0T Hall of Fame Trophy|Your locker is next to the legends.`),
];
const DIFF: Record<string, Diff> = { A: "Amateur", P: "Pro", T: "Tour" };
/** Third-place score for 18 holes by difficulty and tee, matched to the tuned original events. */
const BASE: Record<string, [number, number, number]> = { A: [-3, -4, -8], P: [1, 0, -7], T: [3, 2, 0] };
export const TOUR_EVENTS: Event[] = TOURS.flatMap((t, ti) => t.ev.map((row, j) => {
  const m = /^([FBE])([012])([APT]) ([^|]+)\|(.+)$/.exec(row)!, long = m[1] === "E", tee = +m[2], hard = BASE[m[3]][tee] + t.ease - (j > 7 ? 1 : 0);
  return { id: `${t.id}${j + 1}`, name: m[4], blurb: m[5], holes: long ? 18 : 9, ...(m[1] === "B" ? { start: 9 as const } : {}), tee, diff: DIFF[m[3]], target: (long ? hard : Math.round(hard / 2)) || 0, xp: (long ? 160 : 90) + ti * 12 + (j === 9 ? 100 : 0), seed: 500009 + ti * 7919 + j * 104729, pinShift: (ti * 3 + j) % 11, tour: ti, step: j };
}));
/** Two events are open to start; each trophy in a tour opens the next one along. */
export const stepOpen = (step: number, won: number): boolean => step < won + 2;
