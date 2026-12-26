// Made-up colleges for Road to the Tour. TO ADD ONE: add a line anywhere. Never rename one: saved careers remember it.
// Name | nickname | home course id | skill it teaches (0 power, 1 accuracy, 2 short game, 3 putting) | stars 1-3 | color | second color | type
export interface College { key: string; name: string; nick: string; course: string; skill: 0 | 1 | 2 | 3; stars: 1 | 2 | 3; c1: string; c2: string; state: boolean; }
const LIST = `
Massachusetts University | Harbormasters | blackthorn | 0 | 3 | #7a1f2b | #f2e6d0 | S
New Hampshire State University | Moose | cathedral | 1 | 2 | #1f4d3a | #f3c64b | S
Maine State University | Black Flies | sprucenotch | 1 | 1 | #1d2b45 | #8fd0e8 | S
Rhode Island State University | Quahogs | brinecrest | 3 | 1 | #4b3a7c | #e9e2f7 | S
Wyoming State University | Jackalopes | kettlecrown | 0 | 1 | #6b4a1e | #ffd36b | S
Alaska State University | Icebergs | blastrock | 0 | 1 | #14506b | #e6f7ff | S
Hawaii State University | Volcanoes | granitewake | 3 | 2 | #a8331b | #ffd9a0 | S
Nevada University | High Rollers | neonorbit | 3 | 2 | #17204f | #43e8e0 | S
Oregon University | Sea Lions | gullbreak | 2 | 3 | #1e5a4f | #ffc07a | S
Arizona University | Cactus Wrens | sundial | 0 | 3 | #a34414 | #ffe3b0 | S
Minnesota University | Mosquitoes | blastrock | 1 | 2 | #5b1633 | #ffcf4a | S
Texas University | Armadillos | emberhollow | 0 | 3 | #b5501f | #fff0dc | S
Kinsman Notch College | Goats | cathedral | 1 | 1 | #1f3a8a | #ffc531 | P
Suncook Valley State | Otters | suncook | 3 | 1 | #1e3524 | #e0a05a | P
Green Ridge University | Sugarmakers | sprucenotch | 1 | 1 | #2d5a27 | #f5e3b8 | P
Heronbell College | Loons | heronbell | 2 | 1 | #3a2138 | #f0c987 | P
Kettle Crown Tech | Plainsmen | kettlecrown | 0 | 2 | #33260f | #ffd36b | P
Iron Range Tech | Diggers | blastrock | 0 | 2 | #26262b | #e2c22f | P
Ember Hollow State | Foxes | emberhollow | 2 | 2 | #7a2a10 | #ffd9b0 | P
Lowcountry Coastal | Pelicans | brinecrest | 3 | 3 | #0b3550 | #fff3d6 | P
Red Mesa University | Scorpions | sundial | 2 | 2 | #7c1d1d | #ffd08a | P
Cape Gullbreak University | Storm | gullbreak | 2 | 3 | #17323a | #9fd8d2 | P
`;
export const COLLEGES: College[] = LIST.trim().split("\n").map((l) => { const [name, nick, course, skill, stars, c1, c2, t] = l.split("|").map((x) => x.trim()); return { key: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, nick, course, skill: +skill as 0, stars: +stars as 1, c1, c2, state: t === "S" }; });
export const college = (key: string): College | undefined => COLLEGES.find((c) => c.key === key);
