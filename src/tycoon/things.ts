// Everything you can build, and where it can go. To add one: an entry here, and its picture in art.ts if it stands on a plot.

/** A spot on the map. Yards on the course map, the way the building faces (a) and how much ground it needs (r). */
export interface Plot { id: string; name: string; x: number; y: number; a: number; r: number; /** Only these fit. Without it, any "open" building does. */ only?: string[]; }
export const PLOTS: Plot[] = [
  { id: "club", name: "The clubhouse", x: 168, y: -325, a: .16, r: 27, only: ["shop"] },
  { id: "terrace", name: "Next to the clubhouse", x: 228, y: -318, a: .2, r: 20, only: ["patio"] },
  { id: "front", name: "The front lawn", x: 107, y: -345, a: .3, r: 29 },
  { id: "north", name: "Across the road, north end", x: 18, y: -318, a: .32, r: 29 },
  { id: "mid", name: "Across the road, big field", x: 22, y: -412, a: .24, r: 34 },
  { id: "south", name: "Across the road, south end", x: 6, y: -512, a: .3, r: 29 },
  { id: "back", name: "Across the road, back field", x: -66, y: -372, a: .26, r: 29 },
  { id: "river", name: "The river meadow", x: 124, y: -668, a: .3, r: 31 },
  { id: "pines", name: "Across the road, by the pines", x: -32, y: -232, a: .3, r: 29 },
  { id: "tee", name: "The driving range", x: 122, y: -434, a: .62, r: 33, only: ["range"] },
  { id: "turn", name: "Between 9 and 10", x: 181, y: -274, a: .2, r: 12, only: ["snack"] },
  { id: "start", name: "The cart path", x: 128, y: -294, a: .2, r: 15, only: ["carts"] },
  { id: "green", name: "Beside the putting green", x: 105, y: -236, a: .25, r: 20, only: ["putt"] },
  { id: "pond", name: "The pond on 14", x: 322, y: -240, a: .2, r: 10, only: ["water"] },
  { id: "cross", name: "The river crossing on 15", x: 318, y: -412, a: .12, r: 17, only: ["bridge"] },
  { id: "sand", name: "Bunkers all over", x: 285, y: -120, a: 0, r: 0, only: ["sand", "grass"] },
  { id: "woods", name: "The trees on 9", x: 130, y: -160, a: 0, r: 0, only: ["trees"] },
  { id: "tees", name: "Tee boxes, all 18", x: 216, y: -198, a: 0, r: 0, only: ["tees"] },
  // the big projects, each in its own spot
  { id: "wing", name: "Across the road, on the hill", x: -152, y: -385, a: .26, r: 36, only: ["spa"] },
  { id: "west", name: "The old hayfield out west", x: -136, y: -512, a: .1, r: 62, only: ["nine"] },
  { id: "last", name: "Around the 18th green", x: 215, y: -365, a: .2, r: 27, only: ["stadium"] },
  { id: "over", name: "Mud Boot Links, over the hill", x: -300, y: -585, a: .2, r: 46, only: ["buyout"] },
];

/** What a thing does once it's open. Numbers add up across everything you've built. */
export interface Does {
  /** Extra dollars each golfer spends on food. */ food?: number; /** Other dollars per golfer. */ spend?: number;
  /** A week's other money in golf season, and in winter, before how well known you are. */ side?: number; winter?: number;
  /** Share more golfers who want to come. */ draw?: number; /** What a round feels worth, in dollars. */ worth?: number;
  /** Course condition it can add. */ turf?: number; /** How happy people leave. */ joy?: number; /** Members it brings. */ join?: number; /** Share of the crowd kept in bad weather. */ wet?: number;
}
export interface Thing { id: string; name: string; /** Under it on the button: what you get, in a few words. */ gain: string; text: string; cost: number; weeks: number; keep: number; does: Does; /** Needs this many stars first. */ stars?: number; /** Work on the course itself: golfers stay away a bit until it's done. */ dig?: number; /** A big one, for year 4 and later. */ big?: boolean; /** Needs this built first. */ needs?: string; /** The bad part, in a few words. */ catch?: string; }
export const THINGS: Thing[] = [
  { id: "snack", name: "Snack bar", gain: "Golfers buy lunch", text: "Hot dogs between 9 and 10. A hungry golfer with a wallet walks past that spot 200 times a day.", cost: 26000, weeks: 3, keep: 130, does: { food: 2.6, joy: 1.5 } },
  { id: "tees", name: "Forward tees", gain: "More beginners and families", text: "Shorter tees on all 18. New golfers finish before dark and come back.", cost: 30000, weeks: 3, keep: 60, does: { draw: .05, joy: 2 }, dig: .04 },
  { id: "trees", name: "Tree work", gain: "Healthier greens", text: "Thin the pines so the greens get sun and air. Grass likes both. The trees have been winning since 1970.", cost: 38000, weeks: 4, keep: 0, does: { turf: 6 }, dig: .05 },
  { id: "putt", name: "Putting course", gain: "Busy evenings, happy kids", text: "Eighteen short putts under string lights. Grandparents are undefeated.", cost: 42000, weeks: 4, keep: 160, does: { side: 1150, joy: 2, draw: .02 } },
  { id: "kids", name: "Junior academy", gain: "New golfers every year", text: "A small building, a small green and a lot of small clubs. It grows the crowd slowly, and for good.", cost: 48000, weeks: 5, keep: 300, does: { side: 900, draw: .04, join: 8 } },
  { id: "shop", name: "Clubhouse makeover", gain: "Better first impression", text: "New roof, new paint and a pro shop that sells something other than one glove, left hand, large.", cost: 84000, weeks: 5, keep: 300, does: { spend: 1.7, worth: 1, joy: 5, join: 6 } },
  { id: "sand", name: "Bunker work", gain: "A round feels worth more", text: "Real sand in all 54 bunkers. Right now a few of them are mostly gravel and regret.", cost: 72000, weeks: 7, keep: 260, does: { worth: 2.5, turf: 2, joy: 2 }, dig: .09 },
  { id: "grass", name: "Golden grass", gain: "Less mowing, great photos", text: "Let the far corners grow tall and gold. Less to mow, more to photograph, more balls to lose.", cost: 34000, weeks: 5, keep: -200, does: { worth: 1, draw: .02 }, dig: .03 },
  { id: "tent", name: "Wedding tent", gain: "Summer weddings", text: "White tent, string lights, mountain air. Big money from June to October. The members will have opinions.", cost: 88000, weeks: 5, keep: 380, does: { side: 3100, food: .6, joy: -2 } },
  { id: "shed", name: "Maintenance barn", gain: "Every greenkeeper does more", text: "A dry home for the mowers and a lift to fix them on. They live under a tarp today.", cost: 92000, weeks: 7, keep: 240, does: { turf: 7 } },
  { id: "bridge", name: "Covered bridge", gain: "The picture people post", text: "A red covered bridge to the far side of the river. This is New Hampshire. It was always going to happen.", cost: 96000, weeks: 8, keep: 110, does: { worth: 2, draw: .03, joy: 2 }, dig: .03 },
  { id: "range", name: "Covered range", gain: "Practice in any weather", text: "Roof, lights and new mats on the range you have. Hit balls in the rain, after dark and in a winter coat.", cost: 110000, weeks: 7, keep: 420, does: { side: 1700, winter: 1100, spend: .8, join: 8 } },
  { id: "carts", name: "New cart fleet", gain: "More rides, fewer tows", text: "Fifty new carts that go up hills. The old ones know one speed and it's a noise.", cost: 125000, weeks: 3, keep: 620, does: { spend: 4, joy: 3, wet: .05 } },
  { id: "patio", name: "Restaurant and patio", gain: "Dinner money, all summer", text: "A real kitchen and a patio over the 18th green. Golfers stay for dinner. So do people who don't golf.", cost: 155000, weeks: 9, keep: 1300, does: { food: 4.6, side: 2100, winter: 900, joy: 5, join: 10, worth: 1 } },
  { id: "simbarn", name: "Simulator barn", gain: "Winter money", text: "Four golf simulators in a warm red barn. In February it's this or ice fishing.", cost: 175000, weeks: 10, keep: 560, does: { winter: 5600, side: 500, join: 14 } },
  { id: "trails", name: "Snow trails", gain: "A little winter money", text: "Groomed trails and a warming hut. Skis, snowshoes, cocoa.", cost: 46000, weeks: 4, keep: 150, does: { winter: 1500, joy: 1 } },
  { id: "water", name: "Irrigation", gain: "Green grass in a dry July", text: "A pump house on the pond and pipe to every fairway. Today it's two hoses and a prayer.", cost: 190000, weeks: 9, keep: 520, does: { turf: 15, worth: 1 }, dig: .1 },
  { id: "cabins", name: "Cabins", gain: "Golfers who stay the night", text: "Five cabins and a fire pit. Drive up Friday, play three rounds, complain about Monday.", cost: 240000, weeks: 12, keep: 1100, does: { side: 4200, winter: 1300, draw: .03, food: 1 } },
  { id: "lodge", name: "The lodge", gain: "A real golf resort", text: "Forty rooms, stone fireplaces and a view of the hills. This is the big one. Nobody drives three hours to sleep at a three-star course.", cost: 640000, weeks: 20, keep: 4800, does: { side: 10500, winter: 4800, draw: .05, food: 2, worth: 3, joy: 3 }, stars: 3.5 },
  { id: "nine", name: "Short course", gain: "Nine more holes, all small", text: "Nine par 3s in the old hayfield. Kids, beginners and people who have to be home by six. It's nine more greens to mow, and the same crew mowing them.", cost: 1600000, weeks: 40, keep: 3800, does: { side: 27500, draw: .03, join: 10, joy: 2, turf: -6 }, big: true, catch: "Your greenkeepers are spread thin" },
  { id: "spa", name: "Hotel wing and spa", gain: "Guests all year, even in March", text: "Sixty more rooms, a hot pool outside and a man named Gary who does massages. Golfers will share the patio with people in robes.", cost: 1900000, weeks: 48, keep: 8200, does: { side: 24000, winter: 17000, worth: 2, food: .6, joy: -3 }, stars: 4, big: true, needs: "lodge", catch: "Crowded. Robes everywhere" },
  { id: "stadium", name: "Stadium green on 18", gain: "Big crowds, big finish", text: "Seats all around the last green, so a thousand strangers can watch you three-putt. The 18th is a mess for most of a year while it goes up.", cost: 2200000, weeks: 44, keep: 3200, does: { side: 28000, worth: 5, draw: .05, joy: 3, turf: -3 }, stars: 4.2, dig: .1, big: true, catch: "Fewer golfers while they dig" },
  { id: "buyout", name: "Buy Mud Boot Links", gain: "One less rival, one more course", text: "They're broke, they're tired and they'd like to go fishing. You get 18 more holes and every problem that comes with them. It only pays if people already love you.", cost: 2800000, weeks: 36, keep: 14500, does: { side: 64000, join: 12, turf: -4 }, stars: 4, big: true, catch: "A second course to look after" },
];
export const thing = (id: string) => THINGS.find((t) => t.id === id);
/** What could go on this plot. */
export const fits = (p: Plot) => p.only ?? THINGS.map((t) => t.id).filter((id) => !PLOTS.some((q) => q.only?.includes(id)));
