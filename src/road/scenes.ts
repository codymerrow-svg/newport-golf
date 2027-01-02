// The people in Road to the Tour: Dad, Coach Pell, Benny, Cole and Ellie, from high school to the end. Every scene remembers what you picked.
// TO ADD ONE: copy a block. Never reuse an id or change the order of a scene's choices, because saved careers remember the number.
// Scenes never touch your skills for good. A choice can make you a little sharper or calmer at the next event, and the note says so.
import type { Place, Light } from "./places";

/** Everything a scene can ask about the career so far. */
export interface Mem {
  name: string; last: string; nick: string; school: string; /** the next event */ next: string; hs: boolean; col: boolean; tour: boolean;
  season: number; /** which event of the season comes next, from 0 */ slot: number; events: number; wins: number; majors: number; backs: number; fifth: boolean;
  /** what you picked in a scene: 0, 1 or 2, 9 if you skipped it, -1 if it never happened */ did: (id: string) => number;
  /** where you finished in a main event, or 0 */ at: (ev: string) => number; /** rounds against Cole on Tour */ cole: [number, number]; /** what just happened, if it was the first time */ fresh: "" | "win" | "major" | "card"; /** what's in the bank */ bank: number; /** who has the bag */ bag: "benny" | "vet" | "none";
  /** your golf company: its name, how many events it has been open, the driver if it makes one, and how many pros use it */ co: { name: string; n: number; driver: string; pros: number } | null;
}
type Say = string | ((m: Mem) => string);
export interface Choice { label: string; /** what it does for your next event, if anything */ note?: string; /** what it costs, or a minus for what it pays */ cost?: number; /** a few letters on the right, like a caddie's cut */ tag?: string; /** how it goes */ then: Say; lift?: [number, number, number, number]; }
export interface Scene { id: string; who: Who; title: Say; when: Say; place: Place; light: Light; text: Say; picks: Choice[]; ok: (m: Mem) => boolean; /** something hanging in front of the picture */ prop?: "bib" | "ball" | "sign"; /** words on it */ word?: Say; /** can come right after another one */ now?: true; }
export type Who = "you" | "dad" | "pell" | "benny" | "cole" | "ellie" | "maya";
const on = (ev: string) => (m: Mem) => m.next === ev, pro = (season: number, slot: number) => (m: Mem) => m.tour && (m.season > season || (m.season === season && m.slot >= slot));
export const seen = (m: Mem, id: string) => m.did(id) >= 0, caddie = (m: Mem) => m.bag === "benny";
const thaw = (m: Mem) => m.did("cole-range") === 0 || m.did("cole-bucket") === 0 || m.did("cole-desert") === 0, season = (m: Mem) => `Pro Tour, season ${m.season}`;

/** Your company has been open for at least this many events. */
const shop = (m: Mem, n: number) => !!m.co && m.co.n >= n && m.did("co-buyout") !== 0;

export const SCENES: Scene[] = [
  // ---------- high school ----------
  { id: "dad-drive", who: "dad", ok: on("hs1"), place: "truck", light: "dawn", title: "Six in the morning", when: "High school, junior year",
    text: "Dad's truck smells like coffee and cut grass. It's tryout day. He's been working on something to say since the bridge, and you're almost at the course.",
    picks: [{ label: "Ask what he's thinking", then: "\"Keep your head down,\" he says. He waits a while. \"That's all I've got. I was up most of the night.\"" }, { label: "Turn up the radio", then: "He turns it back down at the gate. \"Have fun,\" he says, like he's telling you a secret." }] },
  { id: "pell-clipboard", who: "pell", ok: on("hs3"), place: "range", light: "dusk", title: "Coach Pell's clipboard", when: "High school, junior year",
    text: "Coach Pell has run this team for thirty-one years. He says you have the best hands he's seen in ten of them, and the worst patience he's seen in all of them.",
    picks: [{ label: "Stay late and hit balls", note: "Straighter at your next event", lift: [0, .7, 0, 0], then: "He turns on his headlights so you can see the flags. Neither of you brings it up again." }, { label: "Go eat with the team", note: "Better wedges at your next event", lift: [0, 0, .7, 0], then: "He writes that down too. \"Also patience,\" he says." }] },
  { id: "cole-grip", who: "cole", ok: on("hs4"), place: "locker", light: "day", title: "The other kid", when: "High school, junior year",
    text: "Cole Haverford plays for the school across the river. He's the best junior in the county, and somebody has told him so. He shakes your hand and says your grip is weak.",
    picks: [{ label: "Fix your grip", note: "Straighter at your next event", lift: [0, .7, 0, 0], then: "It was weak. You will never, ever tell him." }, { label: "Keep it and beat him with it", note: "Longer at your next event", lift: [.7, 0, 0, 0], then: "\"Suit yourself,\" he says. He watches your whole warm-up, though." }] },
  { id: "cole-ball", who: "cole", ok: on("hs7"), place: "c:newport", light: "day", title: "Nobody else saw it", when: "High school, junior year",
    text: "Practice round before the league title. Cole sets his club behind his ball in the trees, and the ball moves. He looks up. You're the only one looking back.",
    picks: [{ label: "Say something", then: "He calls the penalty on himself before you finish the sentence. He doesn't talk to you for the rest of the day." }, { label: "Let it go", then: "He knows you saw. Somehow that's worse. He misses a two-footer on the next hole." }] },
  { id: "mow", who: "dad", ok: on("hs8"), place: "c:newport", light: "dawn", title: "Summer job", when: "The summer before senior year",
    text: "You cut the greens at Newport for gas money. It's five in the morning, the grass is wet, and you have the whole course to yourself.",
    picks: [{ label: "Putt on every green you cut", note: "Better putting at your next event", lift: [0, 0, 0, 1], then: "Eighteen greens, every morning, all summer. You learn which way the whole hill leans." }, { label: "Take the extra shifts", then: "You buy Dad breakfast with your first real paycheck. He folds up the receipt and puts it in his wallet." }] },
  { id: "pell-last", who: "pell", ok: on("hs10"), place: "range", light: "dusk", title: "He tells you first", when: "High school, senior year",
    text: "Coach Pell is stacking range baskets, which he never does. He's retiring when the season's over. He hasn't told anybody else yet.",
    picks: [{ label: "Promise him State", then: "He writes it on the clipboard. In pen. He has never once used a pen." }, { label: "Ask him to stay one more year", then: "\"Somebody has to go home and bother my wife,\" he says. But he takes a long time putting the baskets away." }] },
  { id: "dad-state", who: "dad", ok: on("hs5"), place: "truck", light: "dawn", title: "State Championship", when: "High school, senior year",
    text: (m) => `Same truck, same coffee. ${m.did("dad-drive") === 1 ? "He left the radio on this time." : "He hasn't said a word since the gas station."} He's more nervous than you are, and he's wearing the good jacket.`,
    picks: [{ label: "Ask him to walk with you", then: "He walks all eighteen, one hole's width away, and doesn't say a thing. He'll be at every big one from now on." }, { label: "Ask him to wait by 18", then: "He picks a spot by the eighteenth green at seven in the morning. He's still standing in it when you get there." }] },

  // ---------- college ----------
  { id: "move-in", who: "dad", ok: on("c1"), place: "dorm", light: "day", title: "One trip", when: "College, move-in day",
    text: "Dad carried everything you own up three flights of stairs in one trip. You realize later it was so he wouldn't have to come back up and leave twice.",
    picks: [{ label: "Call him tonight", then: "He picks up before it rings. \"Just checking the phone,\" he says." }, { label: "Walk him to the truck", then: "He shows you how the jack works. You've known how the jack works since you were eleven. You let him show you." }] },
  { id: "van-seat", who: "benny", ok: on("c2"), place: "van", light: "dusk", title: "Six hours to go", when: "College, freshman year",
    text: (m) => `The ${m.nick} van has one seat left up front. Whoever you sit with is who you'll get to know.`,
    picks: [{ label: "Benny, the walk-on", then: "Benny Ruiz has the worst swing on the team and the best snacks. He asks you forty questions about golf and listens to all the answers." }, { label: "Maya, the captain", then: "Maya Okafor is a senior and doesn't talk until Vermont. Then she tells you exactly how she gets ready to hit a shot she's afraid of." }, { label: "The back row, alone", then: "You sleep for five hours. When you wake up there's a sweatshirt over you. Nobody admits to it. It smells like barbecue chips, so it's Benny's." }] },
  { id: "benny-truth", who: "benny", ok: on("c4"), place: "range", light: "dusk", title: "Last in qualifying, again", when: "College, sophomore year",
    text: (m) => `${m.did("van-seat") === 0 ? "Benny" : "Benny Ruiz, the walk-on,"} finished last in qualifying for the fifth time in a row. He asks if you'll tell him the truth.`,
    picks: [{ label: "\"You should be a caddie.\"", then: "He laughs. Then he stops laughing, and asks what a good one does." }, { label: "\"Keep going.\"", then: "He keeps going. He's still last. He has never been happier, and the whole team plays better when he's around." }] },
  { id: "dad-sunday", who: "dad", ok: on("c6"), place: "dorm", light: "night", title: "Four missed calls", when: "College, sophomore year",
    text: "Dad calls on Sundays. You've missed the last four. There's a voicemail that's mostly him trying to hang up.",
    picks: [{ label: "Call him right now", then: "You talk for forty minutes about a lawnmower. You feel better than you have in weeks." }, { label: "Text him", then: "He sends back a thumbs up. It takes him six minutes. You can see him typing the whole time." }] },
  { id: "maya-call", who: "maya", ok: on("c7"), place: "dorm", light: "night", title: "Maya calls from Tour school", when: "College, junior year",
    text: (m) => `${m.did("van-seat") === 1 ? "Maya" : "Maya Okafor, your old captain,"} turned pro last summer. She's in a motel with a broken ice machine. She wants to know who's looking after the freshmen.`,
    picks: [{ label: "\"I am.\"", then: "\"Good,\" she says. \"Learn what each of them is scared of. Don't ever say it out loud.\"" }, { label: "\"Somebody better should.\"", then: "\"That's what I said, too,\" she says, and hangs up on you." }] },
  { id: "cole-desert", who: "cole", ok: on("c8"), place: "c:sundial", light: "dusk", title: "Cole, again", when: "College, junior year",
    text: (m) => `Cole Haverford went to school out west. Now he's an All-American with sunglasses on his hat. ${m.did("cole-ball") === 0 ? "\"You still calling penalties on people?\" he says." : m.did("cole-ball") === 1 ? "He waits until nobody else is around. \"That ball moved,\" he says. \"I think about it a lot.\"" : "\"Your grip looks better,\" he says."}`,
    picks: [{ label: "Ask how he's really doing", then: "He says he's fine. Then he says he hasn't slept since September. Then somebody calls his name and he's fine again." }, { label: "Just nod", then: "He nods back. It's the longest conversation you've had in two years." }] },
  { id: "van-dead", who: "benny", ok: on("c10"), place: "van", light: "night", title: "The van died", when: "College, junior year",
    text: "It's eleven at night, it's raining a little, and the van has made its last noise. Coach is on the phone. Benny has found a deck of cards.",
    picks: [{ label: "Get out and push", note: "Longer at your next event", lift: [.7, 0, 0, 0], then: "Five of you push it half a mile to a gas station that turns out to be closed. It's still the best night of the year." }, { label: "Play cards", note: "Better putting at your next event", lift: [0, 0, 0, .7], then: "You lose eleven dollars and a sleeve of balls to Benny. He's been counting cards, out loud, the whole time." }] },
  { id: "pell-letter", who: "pell", ok: on("c12"), place: "dorm", light: "dusk", title: "A letter from Coach Pell", when: "College, senior year",
    text: (m) => m.did("pell-last") === 0 ? m.at("hs5") === 1 ? "It's one page off the old clipboard. It says \"State\" in pen, and he's drawn a box around it so many times the paper's nearly through." : "It's one page off the old clipboard. It says \"State\" in pen. Underneath, in pencil, he's written: \"Best year I ever had anyway.\"" : "It's one page off the old clipboard, from your first week. \"Best hands in ten years,\" it says. He's crossed out \"ten\" and written \"thirty-one.\"",
    picks: [{ label: "Put it in your golf bag", then: "It goes in the pocket with the spare glove. It's been there ever since." }, { label: "Write him back", then: "You write three pages. He mails them back with the spelling fixed and a note that says he's very proud." }] },
  { id: "benny-ride", who: "benny", ok: on("c14"), place: "van", light: "dusk", title: "Last ride", when: "College, senior year",
    text: (m) => `Four years, and this is the last time you'll all be in this van. Benny looks at your bag. "If you turn pro, somebody's going to have to carry that."${m.did("benny-truth") === 0 ? " He's clearly been waiting two years to say it." : ""}`,
    picks: [{ label: "\"It's yours if you want it.\"", then: "He looks out the window for about ten miles. \"Okay,\" he says. \"But I'm picking the music.\"" }, { label: "\"Finish your degree first.\"", then: "\"Accounting,\" he says, like it's a diagnosis. He'll finish it. He won't forget you said it, either." }] },

  // ---------- turning pro ----------
  { id: "garys-van", who: "dad", ok: (m) => m.next === "a1" || m.next === "q1" && !seen(m, "garys-van"), place: "van", light: "day", title: "Dad bought a van", when: "No team, no bus",
    text: "He paid nine hundred dollars for it so you'd have a way to get to events. He's painted over the name of a plumbing company on the side. You can still read all of it.",
    picks: [{ label: "Hug him", then: "He pats the hood so he has something to do with his hands. \"New tires,\" he says. \"Almost.\"" }, { label: "Ask who Gary is", then: "\"Gary was very good,\" Dad says, and hands you the keys." }] },
  { id: "benny-bag", who: "benny", ok: on("q1"), now: true, prop: "bib", word: (m) => m.last, place: "c:heronbell", light: "dawn", title: "Who's on the bag?", when: "Q-School, first stage",
    text: (m) => `${m.did("benny-ride") === 0 ? "Benny drove all night. He's wearing the caddie bib backwards." : m.did("benny-ride") === 1 ? "Benny is in the parking lot with his diploma in a folder. \"Finished it,\" he says." : "Benny Ruiz, from your college team, is in the parking lot with two coffees."} There's also a veteran named Rosa Delgado who knows every green out here.`,
    picks: [{ label: "Give Benny the bag", tag: "7%", then: "He picks it up, and everything in the top pocket falls out. \"I've got it,\" he says. And he does." }, { label: "Hire Rosa", tag: "10%", then: "Benny says he understands. Then he walks all eighteen outside the ropes anyway, with a coffee in each hand." }] },
  { id: "cole-bucket", who: "cole", ok: on("q3"), place: "range", light: "dawn", title: "One bucket left", when: "Q-School, final stage",
    text: "It's barely light. There's one bucket of balls left, and Cole Haverford gets to it the same second you do. Forty players, twelve cards, and you've both done the math.",
    picks: [{ label: "Split it", then: "You hit for twenty minutes without a word. He leaves you the last ball. It's the nicest thing he's ever done, and he looks annoyed about it." }, { label: "Let him have it", then: "\"You sure?\" he says. Then he dumps half of it at your feet and walks to the far end." }] },
  { id: "pell-dawn", who: "pell", ok: (m) => m.next === "b1" || m.next === "b2", now: true, place: "range", light: "dawn", title: "Same spot as always", when: "Back in Newport",
    text: "You didn't tell anyone you were home. Coach Pell is on the range at six anyway. He says he's just here for the quiet. He has brought two stools.",
    picks: [{ label: "Hit balls until he says stop", note: "Straighter at your next event", lift: [0, 1, 0, 0], then: "He says stop after nine. \"There it is,\" he says. \"You were trying to be somebody else.\"" }, { label: "Just sit", note: "Better putting at your next event", lift: [0, 0, 0, 1], then: "You talk about everything except golf. When you leave, he says, \"Same time tomorrow,\" and it isn't a question." }] },

  // ---------- the Pro Tour ----------
  { id: "dad-tour", who: "dad", ok: (m) => m.next === "t1" && m.season === 1, now: true, place: "c:sundial", light: "dawn", title: "First tee on Tour", when: season,
    text: (m) => `Dad flew. He hates flying. He's wearing a tie at a golf tournament in the desert. ${m.did("dad-state") === 0 ? "He's already found the spot by the rope where he likes to walk." : "He asks a marshal where the eighteenth green is, so he can get a good spot."}`,
    picks: [{ label: "\"You look great.\"", then: "He straightens the tie. He'll wear that same tie to every first round you ever play." }, { label: "\"You're overdressed.\"", then: "He loosens it about one inch. \"Your mother picked it,\" he says." }] },
  { id: "ellie-rope", who: "ellie", ok: pro(1, 2), place: "c:brinecrest", light: "day", title: "A kid by the rope", when: season,
    text: "She's eleven. Her putter was cut down by hand and the grip is electrical tape. Everybody else wants an autograph. She wants to know why you missed left on nine.",
    picks: [{ label: "Tell her the truth", then: "\"I got scared of the water,\" you say. She nods like a doctor. \"Me too,\" she says. Her name is Ellie Tran." }, { label: "Give her your glove", then: "It comes down to her elbow. \"But why'd you miss left?\" she says. Her name is Ellie Tran." }] },
  { id: "receipt", who: "dad", ok: (m) => m.next === "t4", now: true, place: "c:rosinwood", light: "dawn", title: "Dad at the gate", when: (m) => `Rosinwood, season ${m.season}`,
    text: (m) => m.did("mow") === 1 ? "Dad goes to pay for the coffee, and a piece of paper falls out of his wallet. It's the receipt from that breakfast, the one you bought him with your mowing money. He's had it this whole time." : "Dad hasn't said anything since the gate. He's just looking at the grass. \"Somebody cuts this every morning,\" he finally says. \"Like you did.\"",
    picks: [{ label: "Ask him to walk in with you", then: "They don't let him past the clubhouse. He tells the guard whose dad he is, and the guard shakes his hand." }, { label: "Tell him you'll buy lunch", then: "\"I'll need the receipt,\" he says." }] },
  { id: "wrong-club", who: "benny", ok: (m) => pro(1, 6)(m) && caddie(m), place: "c:mossveil", light: "dusk", title: "Wrong club", when: season,
    text: "Benny gave you the seven on sixteen. It was the eight. It cost you two shots and maybe a check. He hasn't touched his dinner, and Benny always touches his dinner.",
    picks: [{ label: "\"I swung it. It's mine.\"", then: "He writes every number down twice from now on. He never mentions it again. He's never wrong about that hole again, either." }, { label: "\"It can't happen again.\"", then: "\"It won't,\" he says. He walks the whole course that night with a flashlight and a tape measure." }] },
  { id: "benny-again", who: "benny", ok: (m) => pro(1, 6)(m) && m.did("benny-bag") !== 0 && m.bag !== "benny", place: "c:mossveil", light: "dusk", title: "Rosa's retiring", when: season,
    text: "Rosa, your caddie, is done. Twenty-two years, and she wants to see her garden. She already called her replacement. He's been outside the ropes every week, she says, writing down your yardages. It's Benny.",
    picks: [{ label: "Give Benny the bag", then: "He has a notebook for every course you've played this year. \"In case,\" he says." }, { label: "Make him interview for it", then: "He shows up in a suit. Rosa asks the questions. She's much harder on him than you would have been. He gets it." }] },
  { id: "ellie-letter", who: "ellie", ok: (m) => pro(2, 1)(m) && seen(m, "ellie-rope"), place: "porch", light: "day", title: "A letter with a graph in it", when: season,
    text: "Ellie Tran has charted every putt you missed on TV this year. There's a key. There's a color for \"looked up too early.\" She'd like to know if you have any questions.",
    picks: [{ label: "Write back with questions", note: "Better putting at your next event", lift: [0, 0, 0, .7], then: "You get eleven pages by return mail. She's right about almost all of it." }, { label: "Send her a real putter", then: "She sends a photo of it with the electrical tape already on the grip." }] },
  { id: "cole-range", who: "cole", ok: pro(2, 5), place: "range", light: "dusk", title: "Everyone else went home", when: season,
    text: (m) => `Cole has missed six cuts in a row. He's alone at the end of the range, hitting the same shot over and over. ${m.did("cole-bucket") >= 0 && m.did("cole-bucket") < 9 ? "There's an empty spot next to him, and half a bucket." : "There's an empty spot next to him."}`,
    picks: [{ label: "Take the spot", then: "You hit balls until it's too dark to see them land. \"Your grip's good,\" he says on the way to the lot. You almost drive into a fence." }, { label: "Leave him be", then: "He makes the cut next week. He tells a reporter that some people know when to leave a guy alone." }] },
  { id: "dad-knees", who: "dad", ok: pro(3, 2), place: "c:cathedral", light: "day", title: "Dad's on the cart path", when: season,
    text: (m) => `${m.did("dad-state") === 0 ? "He's walked every big round since State. " : ""}Today you saw him stop twice on the back nine, holding on to a tree, acting like he was looking at it.`,
    picks: [{ label: "Get him a cart", then: "He says he doesn't need it. By Sunday he's giving rides to half the gallery and has a horn." }, { label: "Save him a chair by 18", then: "He takes it. He claps for everybody who comes through, first place to last. The players start looking for him." }] },
  { id: "ellie-newport", who: "ellie", ok: (m) => pro(3, 7)(m) && seen(m, "ellie-letter"), place: "c:newport", light: "day", title: "Three holes, loser buys lunch", when: season,
    text: "Ellie is thirteen now. Her mom drove her five hours to Newport to play you. She's not nervous. She has a yardage book she drew herself.",
    picks: [{ label: "Play her straight up", then: "You win by one. She's furious, and she says thank you. She wants to know if you're here next summer." }, { label: "Give her a shot a hole", then: "She takes your money and your fries. \"Don't do that again,\" she says." }] },
  { id: "pell-range", who: "pell", ok: pro(4, 3), place: "range", light: "day", title: "The Pell Range", when: season,
    text: "The school is naming the practice range after Coach Pell. He asked them not to. He's wearing a jacket nobody knew he had, and they want you to say something.",
    picks: [{ label: "Tell them about the headlights", then: (m) => m.did("pell-clipboard") === 0 ? "\"He turned on his headlights so I could see the flags,\" you say. Nine other players in the crowd start nodding." : "You tell them how he kept his headlights on for anyone who stayed late. Nine people in the crowd start nodding. He did it for all of them." }, { label: "Hand him the clipboard", then: "He reads the names on it for a long time. \"Patience,\" he says into the microphone, and sits down." }] },
  { id: "benny-job", who: "benny", ok: (m) => pro(5, 2)(m) && caddie(m), place: "porch", light: "dusk", title: "Benny got an offer", when: season,
    text: "A big accounting firm wants him. Good money, his own office, home every night. He's put the letter on the table between you, face down.",
    picks: [{ label: "\"You should take it.\"", then: "He takes it. He lasts eleven days. \"Nobody there even has a favorite wedge,\" he says." }, { label: "\"I need you out here.\"", then: "\"I know,\" he says. \"I already told them no. I just wanted to hear it.\"" }] },
  { id: "ellie-college", who: "ellie", ok: (m) => pro(6, 1)(m) && seen(m, "ellie-newport"), place: "porch", light: "day", title: "She got in everywhere", when: season,
    text: (m) => `Ellie has nine offers and a spreadsheet. She's driven to your house to ask you one question: was ${m.school} worth it?`,
    picks: [{ label: "\"Pick the people, not the place.\"", then: "She writes that down. Then she picks the team with the worst van." }, { label: "\"Every minute of it.\"", then: (m) => `She signs with the ${m.nick}. She sends you a photo from the front seat of the van.` }] },
  { id: "ellie-pro", who: "ellie", ok: (m) => pro(7, 0)(m) && seen(m, "ellie-college"), now: true, place: "c:sundial", light: "dawn", title: "There's a new name on the board", when: season,
    text: "Ellie Tran left college early, won Q-School, and is in the field this week. She's on the putting green with tape on her grip. She looks up. \"Any questions?\" she says.",
    picks: [{ label: "\"Just one. You nervous?\"", then: "\"No,\" she says. Then: \"Yes.\" You stand there with her until they call her name." }, { label: "\"Don't miss left.\"", then: "She laughs so hard she has to start her routine again. She birdies the first. You'll see her on the leaderboard from here on." }] },
  { id: "cole-quit", who: "cole", ok: pro(8, 4), place: "locker", light: "dusk", title: "Cole's locker is empty", when: season,
    text: (m) => `${thaw(m) ? "He's sitting on the bench with his shoes in his hand. He only told you." : "He's sitting on the bench with his shoes in his hand. He seems surprised you stopped."} He thinks he might be done.${m.cole[0] + m.cole[1] ? ` "What is it between us now?" he asks. You both know it's ${m.cole[0]} to ${m.cole[1]}.` : ""}`,
    picks: [{ label: "\"One more year.\"", then: "\"You just want somebody to beat,\" he says. He's on the tee sheet Monday, same as always." }, { label: "\"You've earned the rest.\"", then: "He thinks about it all weekend. On Monday he's on the tee sheet. \"I hated resting,\" he says." }] },
  { id: "dad-shoebox", who: "dad", ok: pro(10, 1), place: "porch", light: "dusk", title: "The shoebox", when: season,
    text: (m) => `Dad needs help getting something down from the closet. It's a shoebox full of scorecards. Every event you've ever finished, ${m.events} of them, in order, starting with a high school tryout.`,
    picks: [{ label: "Read them together", then: "It takes until two in the morning. He remembers every one. He remembers what you had for lunch." }, { label: "Ask which one's his favorite", then: (m) => m.at("hs5") === 1 || m.majors ? "He doesn't pick the one you'd think. It's the tryout. \"I was up most of the night,\" he says." : "He doesn't even look. It's the tryout. \"I was up most of the night,\" he says." }] },
  { id: "ellie-ask", who: "ellie", ok: (m) => pro(12, 3)(m) && seen(m, "ellie-pro"), place: "c:granitewake", light: "dusk", title: "Any questions?", when: season,
    text: "Ellie won last week. She doesn't look like somebody who won last week. She asks you what nobody told you about being good at this.",
    picks: [{ label: "\"It gets quiet after.\"", then: "She nods for a long time. \"Is that why you answer my letters?\" she says." }, { label: "\"Call home first.\"", then: "She's already dialing." }] },
  { id: "full-circle", who: "pell", ok: pro(15, 2), place: "truck", light: "dawn", title: "Six in the morning", when: season,
    text: "Coach Pell called. There's a kid at the high school with good hands and no ride to tryouts. So you're driving. The truck still smells like coffee and cut grass.",
    picks: [{ label: "Say \"keep your head down\"", then: "The kid looks at you like that's the smartest thing anyone's ever said. You were up most of the night." }, { label: "Turn up the radio", then: "You turn it back down at the gate. \"Have fun,\" you say." }] },

  // ---------- what money is for ----------
  { id: "gary-offer", who: "dad", ok: (m) => pro(2, 9)(m) && seen(m, "garys-van"), place: "van", light: "dusk", title: "An offer on the van", when: season,
    text: "You've slept in Gary's van for more events than you'd admit. A man in the parking lot says he'll give you $2,000 for it, cash, right now.",
    picks: [{ label: "Keep it", then: "It lives behind your parents' house now. Dad starts it every Sunday so it doesn't feel forgotten." }, { label: "Sell it", cost: -2000, then: "He pays in twenties. He runs his hand along the side where the name used to be, and he doesn't say why." }] },
  { id: "parents-house", who: "dad", ok: (m) => pro(2, 4)(m) && m.bank >= 800000, place: "porch", light: "dusk", title: "Eleven years left", when: season,
    text: "There are eleven years left on your parents' house. Dad has never mentioned it. You only know because you saw the envelope on the counter before he put a magazine over it.",
    picks: [{ label: "Pay it off", cost: 800000, then: "He reads the letter twice. Then he goes outside and mows a lawn that doesn't need mowing." }, { label: "Leave it for now", then: "You put the magazine back where it was. He straightens it after you leave the room." }] },
  { id: "ellie-fees", who: "ellie", ok: (m) => pro(4, 6)(m) && seen(m, "ellie-newport") && !seen(m, "ellie-college") && m.bank >= 40000, place: "porch", light: "day", title: "Ellie's mom called", when: season,
    text: "Junior golf costs more than her car did. She isn't asking for anything. She just wanted you to know Ellie might have to sit out the summer.",
    picks: [{ label: "Cover the whole summer", cost: 40000, then: "You get a thank-you note, a receipt for every dollar, and a graph." }, { label: "Call the tournament people", then: "You talk three of them into letting her play free. It takes all day, and it's the best round of your week." }] },
  { id: "pell-clubs", who: "pell", ok: (m) => pro(5, 6)(m) && m.bank >= 150000, place: "range", light: "day", title: "Forty kids, nine sets of clubs", when: season,
    text: "Coach Pell is running a free clinic for anybody who shows up. Forty kids showed up. He's been handing out one club each and telling them it builds character.",
    picks: [{ label: "Buy clubs for all of them", cost: 150000, then: "A truck pulls up on Saturday. He checks every set himself. He keeps the nine old ones, in case character comes back." }, { label: "Teach the clinic with him", then: "You each take twenty kids. By noon yours can all putt, and his can all wait their turn." }] },
  { id: "host-offer", who: "you", ok: (m) => pro(4, 4)(m) && m.bank >= 600000, prop: "sign", word: (m) => `The ${m.last} Invitational`, place: "c:newport", light: "dusk", title: "Your name on the sign", when: season,
    text: "Newport wants to host a real tournament, and they want it to be yours. You used to cut this grass for gas money. You'd play in it once every season.",
    picks: [{ label: "Big purse", cost: 2000000, then: "The best players in the world say yes. Cole says yes before you finish asking, which annoys both of you." }, { label: "Invite the juniors", cost: 600000, then: "Forty kids, and you. They're going to play for a trophy with your name on it, and not one of them is scared of you." }, { label: "Not yet", then: "They say the offer stands. Somebody has already painted half the sign." }] },
  { id: "host-again", who: "you", ok: (m) => pro(7, 3)(m) && (m.did("host-offer") === 2 || m.did("host-offer") === 9) && m.bank >= 600000, prop: "sign", word: (m) => `The ${m.last} Invitational`, place: "c:newport", light: "dawn", title: "Half a sign", when: season,
    text: "The sign at Newport still says half your name. They'd like to finish it or paint over it.",
    picks: [{ label: "Big purse", cost: 2000000, then: "They finish the sign by lunch. The best players in the world say yes." }, { label: "Invite the juniors", cost: 600000, then: "Forty kids, and you. The sign gets finished by all of them, in several colors." }, { label: "Paint over it", then: "They don't. They say it was too much paint. It still says half your name." }] },
  // ---------- your company ----------
  { id: "co-dad", who: "dad", ok: (m) => m.tour && shop(m, 3), place: "porch", light: "day", title: "Dad wants a job", when: season,
    text: (m) => `Dad has read the whole ${m.co!.name} website. He has notes. He's also wondering who's working the counter on Saturdays.`,
    picks: [{ label: "Give him Saturdays", then: "He's there every Saturday at six. You open at nine. He tells every customer about your first tryout, and most of them buy something." }, { label: "\"Dad, you're retired.\"", then: "\"Right,\" he says. On Saturday you find him out front, sweeping." }] },
  { id: "co-cole", who: "cole", ok: (m) => m.tour && shop(m, 8), place: "locker", light: "day", title: "Asking for a friend", when: season,
    text: (m) => `Cole is standing by your locker, looking at the ceiling. He has a friend who might want to try something from ${m.co!.name}. The friend is exactly his height.`,
    picks: [{ label: "Hand him one", then: "He puts it in the bag that week. He tells the TV people it's a prototype from Japan." }, { label: "Full price", then: "He pays it in twenties. He asks for a receipt, for the friend." }] },
  { id: "co-kids", who: "pell", ok: (m) => m.tour && shop(m, 13) && m.bank >= 60000, place: "range", light: "dusk", title: "Seven sets, twelve kids", when: season,
    text: "Your old high school team is sharing clubs again. Coach Pell isn't asking. He just mentions it, and then he mentions it a second time.",
    picks: [{ label: "Send twelve full bags", cost: 60000, then: "They take a team picture with the bags lined up like trophies. It's on the wall at your shop now. People notice." }, { label: "Sell them at cost", then: "\"Fair,\" he says. He writes the check himself, slowly, so you can watch." }] },
  { id: "co-crack", who: "you", ok: (m) => m.tour && shop(m, 18) && !!m.co!.driver, place: "c:newport", light: "dusk", title: "The drivers are cracking", when: season,
    text: (m) => `Eleven ${m.co!.driver} drivers split on the range this week. A reporter has the photos. Nobody has asked you yet.`,
    picks: [{ label: "Recall all of them", cost: 640000, then: "Every driver comes back, and every one gets replaced. It's the worst month you ever had. Two years later people still bring it up, and they mean it as a compliment." }, { label: "Fix the next batch", then: "The next batch is perfect. The photos come out anyway, on a Sunday, while you're on the sixth tee. The phone stops ringing." }, { label: "Call the reporter first", then: "You tell her everything before she asks. The story runs on page six instead of page one. Some people are mad. Most of them aren't." }] },
  { id: "co-copy", who: "you", ok: (m) => m.tour && shop(m, 27) && m.bank >= 250000, place: "range", light: "dawn", title: "That's your color", when: season,
    text: (m) => `A company two hundred times your size just put out a club that looks exactly like yours. Same color. Same stripe. They even copied the smudge from your first photo of it. ${m.co!.pros > 2 ? "Three of your pros texted you the same picture." : ""}`.trim(),
    picks: [{ label: "Get a lawyer", cost: 250000, then: "It takes a year. They change the color and pay for nothing. Your lawyer buys a boat." }, { label: "Send them a thank-you card", then: "You post a picture of the card. It gets seen more than their ad did, and you sell out by Friday." }] },
  { id: "co-buyout", who: "you", ok: (m) => m.tour && shop(m, 40), place: "porch", light: "dusk", title: "Twenty-five million dollars", when: season,
    text: (m) => `Two people in very clean shoes drove up from Boston. They want to buy ${m.co!.name}. All of it, the name and the logo too. They wrote the number on a napkin and turned it around.`,
    picks: [{ label: "Sell it", cost: -25000000, then: "You sign on the porch rail. They keep the name, and they keep making your clubs. You keep the napkin." }, { label: "It's not for sale", then: "One of them looks relieved. He's been playing your clubs since spring. He asks if you can sign one." }] },
  { id: "van-back", who: "dad", ok: (m) => pro(5, 9)(m) && m.did("gary-offer") === 1, place: "van", light: "day", title: "You know that van", when: season,
    text: "It's in the players' lot, washed and waxed. The name on the side has been painted again, neatly this time. \"Gary's Plumbing.\" An old man gets out. It's Gary.",
    picks: [{ label: "Ask for the tour", then: "He's kept your parking passes on the dash. \"Good luck van,\" he says. \"Always was.\"" }, { label: "Offer to buy it back", then: "\"Not for sale,\" he says. Then he hands you a business card. \"But if you ever have a leak.\"" }] },

  // ---------- whenever they happen ----------
  { id: "first-win", who: "dad", ok: (m) => m.fresh === "win", now: true, place: "van", light: "night", title: "One new voicemail", when: "After your first Pro Tour win",
    text: "It's three minutes long. It's Dad, and he forgot to hang up. It's just him in his truck, listening to them say your name on the radio.",
    picks: [{ label: "Save it", then: "You still have it. You play it before every major." }, { label: "Call him back", then: "\"I wasn't crying,\" he says, which isn't what you asked." }] },
  { id: "first-major", who: "cole", ok: (m) => m.fresh === "major", now: true, place: "locker", light: "dusk", title: "Something in your locker", when: "After your first major",
    text: (m) => `It's a range bucket with a bow on it. ${m.did("cole-bucket") >= 0 && m.did("cole-bucket") < 9 ? "There's exactly half a bucket of balls inside." : "There's one ball inside."} The note says, "Grip's still weak. C.H."`,
    picks: [{ label: "Keep the bucket", then: "It's on a shelf with the trophies. People ask about it more than the trophies." }, { label: "Send it back with a ball in it", then: "It's been going back and forth between you ever since. Nobody has ever explained it to a reporter." }] },
  { id: "lost-card", who: "dad", ok: (m) => m.fresh === "card", now: true, place: "porch", light: "night", title: "The light's on", when: "The night you lost your card",
    text: "You didn't call ahead. It's almost midnight when you pull in. The porch light is on, and there's a plate in the oven.",
    picks: [{ label: "Talk about it", then: "He listens to the whole thing. \"Well,\" he says at the end, \"you've driven this road before.\"" }, { label: "Just eat", then: "He sits with you until you're done. He washes the plate. \"Truck leaves at six,\" he says." }] },
];
/** What your people say after an event. Good, fine or rough. Each line only turns up once you know them. */
export const WORDS: Record<Exclude<Who, "maya" | "you">, [string[], string[], string[]]> = {
  dad: [["I told the whole diner. Then I told them again.", "Your mother says I yelled. I don't remember yelling.", "I kept the scorecard. They let me have it."], ["Solid. I liked the part where you didn't give up.", "I had a good spot. Saw most of it.", "That's a check, isn't it? That's a check."], ["You want me to come get you?", "I thought you hit it better than that.", "Supper's at six if you're close by."]],
  pell: [["Patience. I've been saying it.", "Saw it. Wrote it down.", "You waited on that back nine. I noticed."], ["You were in a hurry on the par 5s.", "Good hands. Work on the rest.", "That's a fine week. Don't let it bother you."], ["You were trying to be somebody else again.", "Nine balls. Then stop. Call me after.", "I've seen worse. From you, in fact."]],
  benny: [["I'm not crying. It's the sunscreen.", "Write this one down. Actually, I already did.", "We should eat something enormous."], ["I've got three things for next week, and one's about lunch.", "You were two good putts from a very loud evening.", "We're close. I have a chart."], ["Okay. Nobody look at the card. Let's get tacos.", "That one's on both of us. Mostly on the wind.", "I threw out the scorecard. Then I went back and got it."]],
  cole: [["Fine. That was good. Don't make it weird.", "I had you beat through twelve.", "Enjoy it. I'm on the range."], ["You left the door open. I'd have shut it.", "Your grip held up.", "See you next week. Bring a putter."], ["Happens. Don't tell anyone I said that.", "I've had that round. Twice this year.", "You rushed eleven. You always rush eleven."]],
  ellie: [["I updated the chart. You needed a new color.", "You didn't miss left once.", "My mom says hi. She also says wow."], ["Seven putts I'd like to discuss.", "You looked up early on fourteen. Just saying.", "Better than last time. I checked."], ["Any questions? I have some.", "I had a day like that. I was nine.", "You got scared of the water again. Me too."]],
};
