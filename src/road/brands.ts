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
Whiffin Wraps | G | E | Grip it before you whiff it
Ironic Grips | G | C | Designed for a surprisingly loose grip
Purr Grips | G | C | Nine lives for your old irons
Jumbo Snaximum | G | C | Sized for the clubhouse burrito
Tacky Macaroni | G | E | Al dente is the new extra firm
Star Gripe | G | C | A star grip for a grumpy golfer
Karmageddon Grips | G | C | Your last three-putt has consequences
Champ Keyhole | G | E | Unlock the swing you left at home
New Imbalance | F | E | Even your excuses have arch support
Pum-meow | F | L | Fast feet, nine lives, one ball
Achesics | F | C | For your knees after walking eighteen
Reebogey | F | E | A shoe for your extra stroke
Under Parmer | F | L | Still above par, but nicely dressed
All Bogeybirds | F | E | Wool soles, wildly optimistic scoring
Hoppa One Two | F | L | One step closer to the clubhouse
Adiduds | F | C | Three scuffs and a very clean putt
Sunscreen Mountain | K | E | Has a pocket for your sunburn
Bogio | K | E | Dedicated pocket for bad scorecards
Vess-LOL | K | C | The price made your caddie laugh
Sunday-ish Golf Bags | K | E | A weekend bag with weekday regrets
Jonesing Bags | K | C | The carry bag you keep craving
Bag Grandpa | K | E | Old enough to remember persimmon
Clickgearbox | K | E | Four wheels and one squeaky excuse
Big Maximum Bag | K | E | Enough pockets to lose your wallet
Slice-On Balls | B | E | A whole dozen for one sliced tee shot
Bridgegroan | B | L | Road-tested on the cart path
Vise Advice | B | E | For the ball caught in a tight spot
Title Missed | B | C | Every dimple knows where you aimed
Calla Wayward | B | C | It was definitely the ball's fault
Top Flight Risk | B | L | Clearance balls with a travel habit
Max Flop | B | E | Maximum optimism about that shot
Volvickery | B | L | Bright enough for the next fairway
FujiCurves | S | L | Curves are free, fairways cost extra
Project Sigh | S | C | For the golfer who mutters after impact
Graphite Doodles | S | E | Draw a little draw on your driver
False Temper | S | C | A stiff shaft with a short fuse
Kinda Bent Steel | S | E | Steel shafts, hold the salt
Nippy Shafts | S | C | Quick, light and a little cold
Al Dilly Dally | S | L | Loads fast, golfer takes all day
US Tee Mamma Mia | S | L | Even the caddie says mamma mia
Gripfen | G | C | Stay loose through the rain
Tackbirch | G | E | A softer hold for hard swings
Wickspur | G | C | Dry hands on humid days
Thumbwell Co | G | E | Find your grip by feel
Knurlpine | G | C | Cord texture for cold mornings
Wrapstead | G | C | Build up the trail hand
Palmlathe | G | E | Less squeeze on the back nine
Hickory Loop | G | E | Old-school leather feel
Taperhush | G | C | A quieter lower hand
Rainbraid | G | L | A sure hold through a drizzle
Flyntwalk | F | E | Rock steady on sidehill lies
Turfloom | F | E | A lighter step over eighteen
Dewstride Works | F | L | Dry socks at the turn
Heelbarrow | F | C | Hold your finish on a slope
Lugfern | F | E | Traction that flexes
Weltgrove | F | E | Classic leather for walking rounds
Spikemere | F | C | Dig in without digging up
Lacequarry | F | E | A snug fit from heel to toe
Soleharrier | F | L | Fast feet for a long walk
Cleatborne | F | E | Plant the lead foot with confidence
Loopwarden | K | E | Every pocket within reach
Packthrush | K | E | Carry light from tee to green
Strapglen | K | E | Even weight on both shoulders
Caddock Lane | K | E | A place for every club
Yardporter | K | E | Easy lift from the cart
Standbracken | K | E | Stands tall on uneven ground
Twillcairn | K | E | Waxed canvas for wet mornings
Brassdivot | K | E | Traditional trim and modern storage
Haulfinch | K | E | Leave the cart at the barn
Pocketfell | K | E | Keep the little things close
Pinmoth | B | C | Float it in and let it sit
Dimplewick | B | E | Soft feel off the face
Rollkestrel | B | C | Read the stripe all the way in
Skiphollow | B | L | A low flight through the wind
Pearlcarry | B | E | Extra flight for smoother swings
Zipkettle | B | C | Bite on the second bounce
Corewhistle | B | C | Speed at the center
Orbweft | B | E | Quiet off the putter
Hopmarsh | B | C | Land softly on firm greens
Flighthatch | B | L | High launch with a gentle fade
Tipforge Nine | S | E | A steady tip for a fast release
Kickspindle | S | C | Load smoothly through transition
Recoilfen | S | L | Feel the shaft unload
Torqueveil | S | E | Hold the face through impact
Flexbarrow | S | C | A smoother bend from the top
Carbonknot | S | L | Light in hand and firm at impact
Spinefalcon | S | C | A piercing flight on windy days
Bendrook | S | L | A little lift for long irons
Launchbriar | S | C | Built for an aggressive turn
Arcspoke | S | E | Match the bend to your tempo
LowScore Golf | C | E | Dress for the round you dream about
`;
export const keyOf = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const BRANDS: Brand[] = LIST.trim().split("\n").map((l) => { const [name, makes, lean, line] = l.split("|").map((x) => x.trim()); return { key: keyOf(name), name, slots: [...makes].map((c) => CODE[c]), lean: lean as Lean, line }; });
/** Your own company, if you started one. The name and logo change with the career that's open. */
export const own = { name: "Your company", logo: 0, color: "#e8591c", models: {} as Partial<Record<Slot, string>> };
const OWN: Brand[] = ["L", "C", "E"].map((lean) => ({ key: "own-" + lean, get name() { return own.name; }, slots: ["driver", "ball", "putter", "wedges"], lean: lean as Lean, line: "You started this one" }));
/** The brand a piece of gear belongs to. Everything from your own company counts as one brand, however it's built. */
export const brandKey = (id: string): string => { const k = id.split(".")[0]; return k.startsWith("own-") ? "own" : k; };
export const brandOf = (key: string): Brand | undefined => key === "own" ? OWN[2] : key.startsWith("own-") ? OWN.find((b) => b.key === key) : BRANDS.find((b) => b.key === key);
export const BRAND_NOTE = "Every brand and college here is made up. None is connected to a real company or school.";
