// Play Away: other courses, played in the same screen as Newport. Away rounds live in their own list on the phone and their
// own online boards. They never reach Newport's rounds, leaderboard, career, hole records or handicap.
import { addAway, awayGeos, setAwayCourse, type AwayRaw } from "./engine/engine";
import { fetchBoard, postEntry, type Feat } from "./feats";
import { waitingChanged } from "./leaderboard";

export interface AwayCourse { id: string; name: string; place: string; line: string; holes: 9 | 18; par: number; yards: [number, number, number]; c1: string; c2: string; ink: string; hi: string; font: string; about: string; credit: string; short: string; /** The real course it is modeled on, named in menus only. Not affiliated: see AWAY_NOTE. */ like?: string; }
const OSM = "© OpenStreetMap contributors (ODbL)";
export const AWAY: AwayCourse[] = [
  { id: "claremont", name: "Claremont Nine", place: "Claremont, New Hampshire", line: "Big hill, small greens, a pond on 6", holes: 9, par: 34, yards: [2682, 2609, 2334], c1: "#4a1620", c2: "#a8324a", ink: "#ffe6d8", hi: "#ff9f7d", font: "Rockwell, 'Roboto Slab', Georgia, serif",
    about: "A short nine on the side of a steep hill. The first drops 95 feet from tee to green and the ninth climbs most of it back.", credit: `Holes ${OSM}. Trees and ground: NH GRANIT lidar. Photo: USDA NAIP 2023.`, short: "© OpenStreetMap contributors · NH GRANIT · USDA NAIP" },
  { id: "windsor", name: "Windsor Nine", place: "Windsor, Vermont", line: "Along the tracks by the Connecticut River", holes: 9, par: 34, yards: [2703, 2616, 2440], c1: "#43290a", c2: "#a8691a", ink: "#fff1cf", hi: "#ffc94d", font: "Georgia, 'Times New Roman', serif",
    about: "Nine tree-lined holes between the road and the railroad, just above the river. Three par 3s and one par 5.", credit: `Holes ${OSM}. Trees and ground: Vermont Center for Geographic Information lidar and imagery.`, short: "© OpenStreetMap contributors · VT Center for Geographic Info" },
  { id: "grantham", name: "Grantham Eighteen", place: "Grantham, New Hampshire", line: "Every hole alone in the woods", holes: 18, par: 71, yards: [6343, 5665, 5394], c1: "#1c2354", c2: "#5566c9", ink: "#eef0ff", hi: "#b8c4ff", font: "Optima, Candara, 'Gill Sans', sans-serif",
    about: "Eighteen separate corridors cut through tall pines and hardwoods, with homes behind the white stakes on both sides. The 12th falls 138 feet from tee to green.", credit: `Holes ${OSM}. Trees and ground: NH GRANIT lidar. Photo: USDA NAIP 2023.`, short: "© OpenStreetMap contributors · NH GRANIT · USDA NAIP" },
  { id: "springfield", name: "Springfield Eighteen", place: "Springfield, Vermont", line: "Hilltop farmland, tall pines and five holes near the ponds", holes: 18, par: 72, yards: [6612, 6125, 5537], c1: "#123c3a", c2: "#c06a1e", ink: "#fdf3df", hi: "#ffd08a", font: "Rockwell, 'Roboto Slab', Georgia, serif",
    about: "Laid out in 1953 on an old hill farm. The 15th climbs 54 feet from tee to green, and the 16th drops 48 of it right back.", credit: `Holes ${OSM}. Trees and ground: Vermont Center for Geographic Information lidar and imagery.`, short: "© OpenStreetMap contributors · VT Center for Geographic Info" },
  { id: "brinecrest", name: "Brinecrest", like: "The Dunes Golf and Beach Club", place: "The South Carolina coast", line: "Eighteen by the marsh, one around a lake", holes: 18, par: 72, yards: [6704, 6222, 5628], c1: "#0b3550", c2: "#2b8fb0", ink: "#fff3d6", hi: "#5fd8ea", font: "Futura, 'Trebuchet MS', sans-serif",
    about: "Tall pines, marsh along the back nine, and a par 5 thirteenth that bends hard around a lake. Cut off as much water as you dare.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP 2025.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "granitewake", name: "Granitewake", like: "Pebble Beach", place: "The California coast", line: "Cliffs, tiny greens and the open ocean", holes: 18, par: 72, yards: [6802, 6083, 5547], c1: "#2a2f38", c2: "#76828f", ink: "#f5f3ee", hi: "#ffd08a", font: "'Palatino Linotype', Palatino, 'Book Antiqua', serif",
    about: "Nine holes run along the ocean. The 7th is 107 yards straight downhill to a green on the rocks, the 8th makes you hit over a cove, and the 18th curls along the sea wall.", credit: `Holes and shoreline ${OSM}. Trees, ground and turf: USGS 3DEP lidar.`, short: "© OpenStreetMap contributors · USGS 3DEP" },
  { id: "rosinwood", name: "Rosinwood", like: "Pinecrest National", place: "Georgia pine country", line: "Tall pines, big hills and very fast greens", holes: 18, par: 72, yards: [7565, 6365, 5630], c1: "#14382a", c2: "#2f7f55", ink: "#fff3f7", hi: "#ff9fca", font: "Didot, 'Bodoni MT', 'Playfair Display', Georgia, serif",
    about: "The 10th drops 101 feet, the 12th is a short par 3 over a creek, and two back-nine par 5s dare you to go for it over water. Home of the Rosinwood Invitational.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "heronbell", name: "Heronbell Lake", like: "Lake St. Catherine", place: "Western Vermont", line: "Hillside fairways above a quiet valley", holes: 18, par: 72, yards: [6277, 5813, 4678], c1: "#3a2138", c2: "#7d5276", ink: "#f7f1e3", hi: "#f0c987", font: "Cambria, 'Hoefler Text', Georgia, serif",
    about: "It runs up and down the side of a valley: the 4th falls 72 feet, and the 16th is a par 3 that drops 84. The 18th climbs all the way home.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "kettlecrown", name: "Kettle Crown", like: "Erin Hills", place: "The Upper Midwest", line: "Rumpled hills, wind and nowhere to hide", holes: 18, par: 72, yards: [7734, 6252, 5078], c1: "#33260f", c2: "#7a6230", ink: "#f4e9d1", hi: "#ffd36b", font: "Constantia, 'Lucida Bright', Georgia, serif",
    about: "Ice left these hills behind, and almost no trees stand on them. The 9th is a short downhill par 3 to a tiny green ringed by sand, and the 18th is 663 yards from the back.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "gullbreak", name: "Gullbreak Links", like: "Pacific Dunes", place: "The Oregon coast", line: "Dunes, wind and a cliff above the beach", holes: 18, par: 71, yards: [6570, 6142, 5088], c1: "#17323a", c2: "#3f7a78", ink: "#fff2da", hi: "#ffc07a", font: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
    about: "The 4th and 13th run along a cliff with the beach far below. The back nine opens with two par 3s in a row and has just two par 4s.", credit: `Holes and shoreline ${OSM}. Trees and ground: Oregon DOGAMI lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · Oregon DOGAMI · USDA NAIP" },
  { id: "neonorbit", name: "Neon Orbit", like: "Wynn Golf Club", place: "The Nevada desert", line: "A creek and a waterfall in the middle of a city", holes: 18, par: 70, yards: [6670, 6256, 4779], c1: "#10122b", c2: "#1f5f6b", ink: "#f2f5ec", hi: "#43e8e0", font: "'Century Gothic', Futura, 'Avenir Next', sans-serif",
    about: "A creek winds between the trees with hotel towers along one side. Six par 3s, and the round ends on one: 249 yards from the back with water all down the left.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "emberhollow", name: "Ember Hollow", like: "Tobacco Road", place: "The North Carolina Sandhills", line: "Giant sand pits, blind shots and tall pines", holes: 18, par: 71, yards: [6532, 6317, 4368], c1: "#4a1d0c", c2: "#b5501f", ink: "#fff0dc", hi: "#ffc38a", font: "Rockwell, 'Bookman Old Style', Georgia, serif",
    about: "Fairways squeeze between huge pits of open sand. The 1st drops 50 feet, the 5th climbs 43 to a green you can go for, and several greens are far wider than they are deep.", credit: `Holes ${OSM}. Trees and ground: North Carolina Floodplain Mapping Program lidar via NOAA. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · NC & NOAA lidar · USDA NAIP" },
  { id: "lanternsound", name: "Lantern Sound", like: "Harbour Town", place: "The South Carolina sea islands", line: "Tight tree tunnels, then a finish on the sound", holes: 18, par: 71, yards: [7131, 6135, 4726], c1: "#3b1030", c2: "#9a2f63", ink: "#fff1e6", hi: "#ffd27a", font: "Baskerville, 'Times New Roman', serif",
    about: "Homes and tall trees crowd both sides and the greens are tiny. The last two holes break out onto the marsh, and the 18th runs right along the water.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "mossveil", name: "Mossveil Oaks", like: "Caledonia", place: "The South Carolina Lowcountry", line: "Old oaks, short holes and a lot of water", holes: 18, par: 70, yards: [6317, 5931, 4629], c1: "#23290f", c2: "#66752c", ink: "#f7f6dc", hi: "#e6e08a", font: "Garamond, 'EB Garamond', Georgia, serif",
    about: "Short but tight, winding past old oaks and creeks. The 9th is a par 3 of just 110 yards, and the 18th asks for one last shot over water.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "sprucenotch", name: "Spruce Notch", like: "Green Mountain National", place: "The Green Mountains, Vermont", line: "Narrow lanes cut through deep mountain woods", holes: 18, par: 71, yards: [6589, 6176, 4740], c1: "#1d2a3d", c2: "#4b6f97", ink: "#f1f6fb", hi: "#a9dcff", font: "Seravek, Calibri, 'Trebuchet MS', sans-serif",
    about: "High in the mountains. The 2nd falls 88 feet from tee to green, and the 13th is a par 3 that drops 67. Miss the fairway and you're in the forest.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "cathedral", name: "Cathedral Meadow", like: "North Conway Country Club", place: "New Hampshire's White Mountains", line: "A flat river meadow under the cliffs", holes: 18, par: 71, yards: [6560, 6224, 5404], c1: "#2f2a26", c2: "#8a7a68", ink: "#fff6ea", hi: "#ffcf9a", font: "'Iowan Old Style', Palatino, Georgia, serif",
    about: "The 1st drops 45 feet off a hill to a flat meadow in a bend of the river, and you stay down there until the end. Lines of trees split nearly every fairway.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "suncook", name: "Suncook Pines", like: "Pembroke Pines Country Club", place: "Pembroke, New Hampshire", line: "Open front nine, then a back nine in the tall pines", holes: 18, par: 72, yards: [6685, 6203, 5524], c1: "#1e3524", c2: "#8b4a2c", ink: "#fbf0dc", hi: "#ffc98a", font: "Rockwell, 'Roboto Slab', Georgia, serif",
    about: "The front nine sits up on open, rolling ground and the 9th drops 49 feet on the way in. The back nine winds down to a bend in the river, with woods on both sides.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "greyfriar", name: "Greyfriar Links", like: "St Andrews, Old Course", place: "The east coast of Scotland", line: "Shared greens, pot bunkers and sea wind", holes: 18, par: 72, yards: [6682, 6343, 6044], c1: "#2a3238", c2: "#5f7f8a", ink: "#f6f1e2", hi: "#f3dd8f", font: "Baskerville, 'Libre Baskerville', Georgia, serif",
    about: "No trees, just humps, gorse and more than a hundred little bunkers. Seven of the greens are shared by two holes, so make sure you aim at your own flag.", credit: `Holes ${OSM}. Ground and gorse: Scottish Public Sector LiDAR, Open Government Licence v3.0.`, short: "© OpenStreetMap contributors · Scottish Public Sector LiDAR (OGL v3.0)" },
  { id: "blackthorn", name: "Blackthorn Park", like: "Bethpage Black", place: "Long Island, New York", line: "Long, steep and mean", holes: 18, par: 71, yards: [7486, 6757, 6207], c1: "#121416", c2: "#463a6b", ink: "#f5ecd9", hi: "#f6ba57", font: "Oswald, 'Arial Narrow', Impact, sans-serif",
    about: "A big, hard walk in the woods. Ten par 4s play over 400 yards from the back, the 13th is 608, and the 15th climbs 30 feet to its green.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "sundial", name: "Sundial Buttes", like: "Papago Golf Club", place: "Phoenix, Arizona", line: "Desert golf under red rock", holes: 18, par: 72, yards: [7380, 6465, 5338], c1: "#08404a", c2: "#c9853a", ink: "#fff3df", hi: "#ffd08a", font: "Futura, 'Century Gothic', 'Trebuchet MS', sans-serif",
    about: "Green fairways laid across open desert. There's room off the tee, but two of the par 3s are over 240 yards from the back.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "blastrock", name: "Blast Rock Ridge", like: "Giants Ridge, The Quarry", place: "The Iron Range, Minnesota", line: "Built in an old mine, with cliffs of sand and rock", holes: 18, par: 72, yards: [7201, 6101, 5119], c1: "#26262b", c2: "#8f7d1f", ink: "#fbf6e0", hi: "#ffe04d", font: "'Arial Black', Impact, 'Trebuchet MS', sans-serif",
    about: "Carved out of old mining land and thick northern woods. The 5th drops 45 feet, the 7th is a par 3 that falls 38, and the bunkers are huge.", credit: `Holes ${OSM}. Trees and ground: USGS 3DEP lidar. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "juniperbench", name: "Juniper Bench", like: "Tetherow Golf Club", place: "Central Oregon", line: "High desert, wild bunkers and big drops", holes: 18, par: 72, yards: [6933, 6485, 5960], c1: "#2f2a45", c2: "#b5753f", ink: "#fff3e2", hi: "#ffc977", font: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
    about: "Sixty-six bunkers cut into open high desert. The short 10th drops 55 feet to the green, and the long 18th climbs 41 feet to get home.", credit: `Holes ${OSM}. Elevation: USGS 3DEP. Ground: OpenStreetMap and USGS 3DEP. 5th tee: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "burrmeadow", name: "Burr Meadow", like: "Sandy Burr Country Club", place: "Eastern Massachusetts", line: "A classic New England course, short but tricky", holes: 18, par: 72, yards: [6427, 6042, 5322], c1: "#4a1626", c2: "#8f3b34", ink: "#fff0dc", hi: "#ffc68f", font: "Didot, 'Bodoni MT', 'Times New Roman', serif",
    about: "Classic parkland with small landing areas. The 11th tumbles 79 feet downhill, and the 9th climbs 44 feet in only 280 yards.", credit: `Holes ${OSM}. Elevation: USGS 3DEP. Trees and photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "coyoterun", name: "Coyote Run", like: "Coyote Creek Golf Club", place: "Northeastern Indiana", line: "Flat, wooded and crossed by a creek", holes: 18, par: 72, yards: [6992, 6548, 6186], c1: "#1c3a4c", c2: "#4f8a5b", ink: "#f1f8ea", hi: "#cfe98a", font: "Rockwell, 'Roboto Slab', Georgia, serif",
    about: "Long, level holes through the trees, with narrow streams crossing the line on seven of them. The 14th is a par 3 over a pond.", credit: `Holes ${OSM}. Elevation: USGS 3DEP. Ground: OpenStreetMap and USGS 3DEP.`, short: "© OpenStreetMap contributors · USGS 3DEP" },
  { id: "kahalashore", name: "Kahala Shore", like: "Waiʻalae Country Club", place: "Oʻahu, Hawaiʻi", line: "Flat seaside golf with 75 bunkers", holes: 18, par: 72, yards: [7048, 6456, 5968], c1: "#07485e", c2: "#e0694a", ink: "#fff6e8", hi: "#ffe07d", font: "Futura, 'Century Gothic', 'Trebuchet MS', sans-serif",
    about: "Seventy-five bunkers on flat ground by the ocean. Back-to-back par 5s sit in the middle, then the 11th plays over water.", credit: `Holes ${OSM}. Elevation: USGS 3DEP. Ground: OpenStreetMap and USGS 3DEP.`, short: "© OpenStreetMap contributors · USGS 3DEP" },
  { id: "rockybend", name: "Rocky Bend", like: "Rocky River Golf Club", place: "North Carolina", line: "Rolling hills, creeks and a tight back nine", holes: 18, par: 72, yards: [6970, 6450, 6028], c1: "#26324a", c2: "#7d6a58", ink: "#f6f1e6", hi: "#f2c777", font: "Charter, 'Iowan Old Style', Georgia, serif",
    about: "Rolling ground from start to finish. The 3rd falls 28 feet, and the 14th needs a tee shot across the water.", credit: `Holes ${OSM}. Elevation: USGS 3DEP. Ground: OpenStreetMap and USGS 3DEP. Tees: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "lynncommon", name: "Lynn Common", like: "Gannon Municipal Golf Course", place: "Massachusetts's North Shore", line: "Short and tight, with ponds late", holes: 18, par: 70, yards: [6110, 5686, 4116], c1: "#1d3b2a", c2: "#6f8f3a", ink: "#f4f7e6", hi: "#d6e86a", font: "Georgia, 'Times New Roman', serif",
    about: "A compact old parkland course with narrow fairways. Water guards several greens on the back nine, and the last hole is the longest.", credit: `Holes © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP. Trees: estimated from USDA NAIP canopy and OpenStreetMap woods. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "cedarshoal", name: "Cedar Shoal", like: "Cedar Lake Golf Club", place: "Georgia, east of Atlanta", line: "Rolling fairways, lakes and five par 5s", holes: 18, par: 73, yards: [6450, 6033, 4959], c1: "#24351f", c2: "#b07a2a", ink: "#fff4dc", hi: "#f2c46b", font: "Cambria, 'Hoefler Text', Georgia, serif",
    about: "Tree-lined holes roll around lakes east of Atlanta. Five par 5s and four par 3s make it a par 73.", credit: `Holes © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP. Trees: estimated from USDA NAIP canopy and OpenStreetMap woods. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "redplainstrace", name: "Red Plains Trace", like: "Cimarron Trails", place: "Central Oklahoma", line: "Open prairie, tree lines and ponds", holes: 18, par: 72, yards: [6501, 6017, 5128], c1: "#4a2a16", c2: "#c46a2c", ink: "#fff1e0", hi: "#ffb36b", font: "Rockwell, 'Roboto Slab', Georgia, serif",
    about: "Wide prairie fairways broken up by tree lines and small ponds. Watch the wind more than the bunkers.", credit: `Holes © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP. Trees: estimated from USDA NAIP canopy and OpenStreetMap woods. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "copperbackridge", name: "Copperback Ridge", like: "DragonRidge Country Club", place: "The Nevada desert", line: "Desert golf through rocky ridges", holes: 18, par: 72, yards: [6975, 6458, 5888], c1: "#3b2416", c2: "#b5653a", ink: "#fff0e2", hi: "#ffc08a", font: "Futura, 'Century Gothic', 'Avenir Next', sans-serif",
    about: "Green fairways cut through copper-colored ridges, with water on several holes and long par 5s.", credit: `Holes © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP. Trees: estimated from USDA NAIP canopy and OpenStreetMap woods. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
  { id: "marchwind", name: "Marchwind Links", like: "General Old Golf Course", place: "Inland Southern California", line: "Flat, breezy and lined with trees", holes: 18, par: 72, yards: [6801, 6423, 5608], c1: "#2c3a1c", c2: "#8a9a3a", ink: "#f7f6dc", hi: "#e2ea7a", font: "'Gill Sans', 'Trebuchet MS', Calibri, sans-serif",
    about: "A flat inland course with tree-lined fairways and a long par 5 to finish. On 18 the back tee sits nearly 100 yards behind the middle one.", credit: `Holes © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP. Trees: estimated from USDA NAIP canopy and OpenStreetMap woods. Photo: USDA NAIP.`, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },
];
/** Which course a scorecard belongs to, from its title. */
export const brandOf = (label: string): AwayCourse | undefined => AWAY.find((c) => label.includes(c.name));
/** Newport as an away course: only Road to the Tour uses it, so it stays out of the Play Away list. */
export const HOME: AwayCourse = { id: "newport", name: "Newport", place: "Newport, New Hampshire", line: "The home course", holes: 18, par: 71, yards: [6543, 6005, 4816], c1: "#10291b", c2: "#2f6b46", ink: "#f3f7ec", hi: "#ffd23f", font: "Georgia, serif", about: "", credit: "", short: "© OpenStreetMap contributors · USGS 3DEP" };
export const awayCourse = (id: string): AwayCourse | undefined => id === "newport" ? HOME : AWAY.find((c) => c.id === id);
/** The one-line description under a course's name in the menu. */
export const awayTip = (c: AwayCourse): string => `${c.like ? `Inspired by ${c.like}` : c.place}. ${c.line}`;
export const AWAY_NOTE = "Built from public maps and survey data. Not affiliated with or endorsed by any club.";

export type AwayGame = "road" | "major" | "celeb" | "stroke" | "match" | "nassau" | "skins" | "points";
export const AWAY_GAMES: { id: AwayGame; name: string; line: string }[] = [
  { id: "stroke", name: "Stroke play", line: "Lowest score. This is the one with an online board." },
  { id: "match", name: "Match play", line: "Hole by hole against a made-up tour pro." },
  { id: "nassau", name: "Nassau", line: "Front, back and all 18, a point each." },
  { id: "skins", name: "Skins", line: "You against three. Low score alone takes the skin, ties carry over." },
  { id: "points", name: "Stableford", line: "Bogey 1, par 2, birdie 3, eagle 4." },
];
/** "all" is every hole once, "twice" a nine-hole course played round again, "p" + base 36 any nine you like. */
export type AwayLayout = string;
export interface AwayRound { course: AwayCourse; game: AwayGame; foe: number; layout: AwayLayout; order: number[]; }
export const pickCode = (picks: number[]): AwayLayout => "p" + picks.reduce((m, i) => m + 2 ** i, 0).toString(36);
export function orderOf(c: AwayCourse, layout: AwayLayout): number[] | null {
  const run = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);
  if (layout === "all") return run(0, c.holes); if (layout === "tryout" && c.id === "newport") return [3, 4, 5];
  if (c.holes === 9) return layout === "twice" ? [...run(0, 9), ...run(0, 9)] : null;
  if (layout === "front") return run(0, 9); if (layout === "back") return run(9, 18);
  if (!/^p[0-9a-z]{1,4}$/.test(layout)) return null; const m = parseInt(layout.slice(1), 36), out = run(0, 18).filter((i) => Math.floor(m / 2 ** i) % 2);
  return m < 2 ** 18 && out.length === 9 ? out : null;
}
export const layoutName = (c: AwayCourse, l: AwayLayout): string => l === "all" ? `${c.holes} holes` : l === "twice" ? "18 holes, twice round" : l === "front" ? "Front 9" : l === "tryout" ? "3 holes" : l === "back" ? "Back 9" : "Your nine";
const ID = /^away-([a-z0-9]+)-(stroke|match|nassau|skins|points|major|road|celeb)([0-3])-([a-z0-9]+)-/;
export function awayRound(id = ""): AwayRound | null {
  const m = ID.exec(id), course = m && awayCourse(m[1]); if (!m || !course) return null; const order = orderOf(course, m[4]);
  return order && (m[2] !== "nassau" || order.length === 18) ? { course, game: m[2] as AwayGame, foe: +m[3], layout: m[4], order } : null;
}
export const awayId = (course: string, game: AwayGame, foe: number, layout: AwayLayout): string => `away-${course}-${game}${foe}-${layout}-`;

const loading = new Map<string, Promise<void>>();
/** Fetch a course once. Safe to call again. */
export function loadAway(id: string): Promise<void> {
  if (awayGeos(id).length) return Promise.resolve(); const now = loading.get(id); if (now) return now;
  const p = fetch(`./away/${id}.json`, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error("course " + r.status); return r.json(); }).then((c: AwayRaw) => { addAway(c); }).finally(() => loading.delete(id));
  loading.set(id, p); return p;
}
export const teeOffAway = (r: AwayRound): boolean => setAwayCourse(r.course.id, r.order);

export interface AwayDone { id: string; tee: number; diff: number; date: string; toPar: number; total: number; won: boolean; /** Who played it. */ name?: string; /** Times the board turned it down. */ no?: number; }
const KEY = "newport-away-v1", KEEP = 200;
export function awayDone(): AwayDone[] { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(x) ? x.filter((r) => r && typeof r.id === "string" && Number.isFinite(r.toPar)) : []; } catch { return []; } }
export function saveAway(r: AwayDone): void { const all = awayDone(); if (all.some((x) => x.id === r.id)) return; try { localStorage.setItem(KEY, JSON.stringify([...all, r].slice(-KEEP))); } catch { /* storage is optional */ } }
const change = (id: string, to: Partial<AwayDone>): void => { try { localStorage.setItem(KEY, JSON.stringify(awayDone().map((r) => r.id === id ? { ...r, ...to } : r))); } catch { /* storage is optional */ } waitingChanged(); };
export const nameAway = (id: string, name: string): void => change(id, { name });
/** Best stroke-play score for one course, set of holes, tee and difficulty. Any-nine rounds rank only on this phone. */
export function awayBest(course: string, layout: AwayLayout, tee: number, diff: number): number | null {
  const s = awayDone().filter((r) => { const a = awayRound(r.id); return a?.course.id === course && a.game === "stroke" && a.layout === layout && r.tee === tee && r.diff === diff; }).map((r) => r.toPar);
  return s.length ? Math.min(...s) : null;
}
/** Each course has its own online boards, one per tee and difficulty. Newport's are named r18-…, these away-…, so they can't mix. */
export const awayBoard = (course: string, layout: AwayLayout, tee: number, diff: number): string => `away-${course}-${layout}-${tee}-${diff}`;
export const hasBoard = (layout: AwayLayout): boolean => !layout.startsWith("p");
export const fetchAway = (course: string, layout: AwayLayout, tee: number, diff: number): Promise<Feat[]> => fetchBoard(awayBoard(course, layout, tee, diff), 10);
export const postAway = (r: AwayRound, id: string, f: Feat, tee: number, diff: number): Promise<void> => postEntry(awayBoard(r.course.id, r.layout, tee, diff), id, f);

const SENT = "newport-away-sent-v1";
const sentIds = (): string[] => { try { const x = JSON.parse(localStorage.getItem(SENT) || "[]"); return Array.isArray(x) ? x : []; } catch { return []; } };
export const markSent = (id: string): void => { try { localStorage.setItem(SENT, JSON.stringify([...new Set([...sentIds(), id])].slice(-KEEP))); } catch { /* storage is optional */ } waitingChanged(); };
export const wasSent = (id: string): boolean => sentIds().includes(id);
const GIVE_UP = 6, sendable = (r: AwayDone): AwayRound | null => { const a = awayRound(r.id); return a && a.game === "stroke" && hasBoard(a.layout) && !!r.name?.trim() && (r.no ?? 0) < GIVE_UP && r.tee >= 0 && r.tee <= 2 && r.diff >= 0 && r.diff <= 3 ? a : null; };
/** Saved on this phone and still worth sending. */
export const awayWaiting = (id: string): boolean => !wasSent(id) && awayDone().some((r) => r.id === id && !!sendable(r));
let sending = false;
/** Stroke rounds the online board never took go up on their own next time, under the name they were played with. A round saved
 *  without a name stays on this phone, so it can't land under the next player's. A round's id is its entry id, so a second try
 *  can never double it: "already there" (409) counts as sent. No signal stops the pass; a refusal only skips that round. */
export async function resendAway(skip = ""): Promise<number> {
  if (sending) return 0; sending = true; let n = 0;
  try {
    const have = new Set(sentIds());
    for (const r of awayDone()) {
      const a = have.has(r.id) || r.id === skip ? null : sendable(r); if (!a) continue;
      try { await postAway(a, r.id, { name: r.name!.trim().slice(0, 20), value: r.toPar, note: "", date: r.date }, r.tee, r.diff); n++; }
      catch (e) { const code = Number(/post (\d{3})/.exec(String(e))?.[1] ?? 0); if (code !== 409) { if (code >= 400 && code < 500 && code !== 429) { change(r.id, { no: (r.no ?? 0) + 1 }); continue; } break; } }
      markSent(r.id);
    }
  } finally { sending = false; }
  return n;
}
