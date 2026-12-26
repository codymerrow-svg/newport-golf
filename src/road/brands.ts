// The gear brands in Road to the Tour. Every one is made up, as a friendly wink at the real golf aisle.
// TO ADD A BRAND: add a line anywhere. Name | what they make | how they lean | one-line pitch.
//   Makes: D driver, I irons, W wedges, P putter, B ball, S shaft, G grips, F shoes, C clothes, K golf bag
//   Leans: L long, C control, E even (a bit of both). Never rename one: saved careers remember gear by brand name.
export type Slot = "driver" | "irons" | "wedges" | "putter" | "ball" | "shaft" | "grips" | "shoes" | "shirt" | "bag";
export type Lean = "L" | "C" | "E";
export interface Brand { key: string; name: string; slots: Slot[]; lean: Lean; line: string; }
const CODE: Record<string, Slot> = { D: "driver", I: "irons", W: "wedges", P: "putter", B: "ball", S: "shaft", G: "grips", F: "shoes", C: "shirt", K: "bag" };
const LIST = `
Tightlist | DIWB | C | The ball your uncle swears by
Hallaway | DIWB | L | Big faces, bigger promises
SailorMade | DIW | L | Loud, long and a little salty
Pling | DIWP | E | You'll know it by the sound
L.O.B. Golf | P | C | Looks like a branding iron, rolls like a dream
Iliad | P | E | An epic for every green
Scooter Camden | P | C | Milled by hand, priced by nerve
Copperhead | DI | L | Strikes first
Mizumi | IW | C | Nothing feels like a flush one
Strikezone Golf | IB | E | Quietly very good
Cincinnati Golf | WI | C | Grooves for days
Bellinardi | P | C | Honeycomb face, sweet roll
PXQ | DIWP | L | More screws than a hardware store
Wilton | DIB | E | Been here since your grandfather
Bridgerock | BI | E | Fits every swing, eventually
Vokely | W | C | Eleven grinds, one bunker problem
Evenstroll | P | E | Every putt goes the same distance
Hanma | DI | E | Gold plated, just because
Miuro | IW | C | Forged by people who don't rush
XXVO | DI | L | Light enough to lose
Tour Ledge | DIW | E | Great value, no bragging
Addams Golf | DI | E | Creepy good hybrids
Big Swoosher | FC | L | Just hit it
Tribadas | FC | E | Three stripes and a waffle sole
FootGlee | F | C | Shoes your pro would approve of
Over Armor | C | L | Sweat is the point
Ocelot | FC | L | Bright colors, quick feet
G/THREE | FC | E | Socks not included
Trevor Matthews | C | E | From the couch to the first tee
Pierre Miller | C | C | Fancy enough for the grill room
DuperStroke | G | C | Putter grips the size of a burrito
Golf Stride | G | E | On most of the clubs you've ever held
Lambkin | G | C | Soft hands, soft grips
Fujimora | S | L | Smooth, then suddenly fast
Project Why | S | C | Stiff, stiffer, and why
Graffiti Design | S | E | Tour shafts with street paint
Bad Temper | S | C | The iron shaft that bends for nobody
KBZ | S | E | Steel with some spring in it
Kettle & Co. | K | E | The bag that gets asked about
Moon Mountain | K | E | Carries itself, almost
Oreggio | K | E | Eleven pockets, one works
Malbone | CK | E | Streetwear that wandered onto a golf course
Toulouse | P | E | French name, honest roll
SeeLess | P | C | Hide the red dot, make the putt
Axle One | P | C | Balanced on paper and on greens
Kirkwood Reserve | BWP | E | Comes in a pack of forty-eight
Volviko | B | L | Every ball a highlighter
Virtue Golf | BK | E | The cheaper ball with the better party
Snail Golf | B | C | Slow off the driver, stops on a dime
McGreggor | DI | E | Persimmon in its bones
Len Hoagie | IW | C | The secret is in the dirt
Yondex | DI | L | They also make badminton rackets
Tacoma Irons | I | C | Bought online, bragged about in person
Sub 80 | DIW | E | Named after a goal
Edelwise | WP | C | Fit so well it's unsettling
Echoe | F | C | Comfortable, and a bit Danish
SKI Putters | P | L | Four lofts on one face
Perretti | P | E | Heavy head, calm hands
Minfli | B | E | Back from the bargain bin
Low Flite | B | L | Rock hard and goes forever
Foothill | B | L | You found three of these in the woods
Linguine | B | C | Long and very soft
Ewe Golf | DI | E | The set at the back of the garage
Bobkat | IP | E | Big in the eighties
Kranky | D | L | For people who only hit driver
Avocado Golf | IP | E | Curved faces, ripe for a week
Nippin | S | L | Featherweight steel from Japan
Mitsubashi | S | L | Launches like it has somewhere to be
Aldilo | S | L | Green shaft, green light
Peerless Pete | S | C | Hand rolled, hard to find
Galvan Green | C | C | Stays dry in a car wash
Sundae Red | C | E | Bold in the final round
Johnnie-Q | C | E | Untucked on purpose
Two Under | C | L | Named for what they wish you'd shoot
Jonesy | K | C | Single strap, old soul
Stitchwork | KG | E | Headcovers people try to steal
Cuatro Golf | FC | L | A boot company gone golfing
Skecherz | F | E | Slip on, stripe it, slip off
Tru Lungz | F | L | Barefoot with extra steps
Swag Bandits | PK | L | Sold out before you clicked
`;
export const keyOf = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const BRANDS: Brand[] = LIST.trim().split("\n").map((l) => { const [name, makes, lean, line] = l.split("|").map((x) => x.trim()); return { key: keyOf(name), name, slots: [...makes].map((c) => CODE[c]), lean: lean as Lean, line }; });
export const BRAND_NOTE = "Every brand and college here is made up. None is connected to a real company or school.";
