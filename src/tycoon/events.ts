// Things that happen, and what you do about them. To add one: an entry here. Nobody real, nothing mean, and every answer costs something.
import type { Club } from "./rules";

/** What an answer does. `draw` and `joy` last a number of weeks: how many more golfers come, and how happy they leave. */
export interface Effect { cash?: number; rep?: number; turf?: number; members?: number; draw?: [number, number]; joy?: [number, number]; then: string; }
/** `or` is the other way it can go, and how likely that is. */
export interface Answer { say: string; note: string; do: Effect; or?: [number, Effect]; }
/** `m` are the months it can happen in, January is 1. `at` is where on the course to look. */
export interface Happening { id: string; name: string; text: string; m?: number[]; at?: [number, number]; has?: string; not?: string; when?: (c: Club) => boolean; picks: Answer[]; }
const SEASON = [5, 6, 7, 8, 9, 10], SUMMER = [6, 7, 8], COLD = [12, 1, 2, 3];
const LATER = (c: Club) => c.week >= 156;
export const EVENTS: Happening[] = [
  { id: "moose", name: "Moose on the 7th green", m: SEASON, at: [103, 308], text: "She's standing on the 7th green like she paid for it. Groups are backing up to the 5th.", picks: [
    { say: "Close the hole for the day", note: "Safe. Slow.", do: { cash: -900, joy: [-3, 2], then: "She leaves at sunset, on her own schedule. Nobody got hurt and everybody got a photo." } },
    { say: "Let people play around her", note: "Could go either way", do: { rep: 2, draw: [.1, 3], then: "Half the county drives over to putt past a moose. Best ad you never bought." }, or: [.4, { turf: -4, rep: -1, then: "She walks across the green twice, slowly, in no mood. Hoof prints an inch deep." }] },
    { say: "Honk the cart horn at her", note: "Free, and brave", do: { cash: -2600, turf: -2, then: "The moose wins. You owe the shop for one cart." }, or: [.35, { then: "She gives you a long look, then walks off. You need to sit down for a minute." }] }] },
  { id: "bear", name: "A bear in the dumpster", m: [4, 5, 6, 9, 10, 11], at: [205, -318], text: "He found the hot dog buns. He's told his friends.", picks: [
    { say: "Buy a bear-proof dumpster", note: "Ends it for good", do: { cash: -3800, then: "He tries it for one night, gives up and moves on to the neighbor's bird feeder." } },
    { say: "Bring the trash in at night", note: "More work for the crew", do: { cash: -400, joy: [-1, 6], then: "It works. The pro shop smells like Tuesday." } },
    { say: "Name him and sell T-shirts", note: "Money now, mess later", do: { cash: 3200, rep: -1, then: "You sell 200 shirts that say Dumpster Dave. Dave also gets into the cart barn." } }] },
  { id: "mower", name: "The fairway mower died", m: SEASON, at: [30, -60], text: "It coughed twice on the 1st fairway and rolled to a stop. The smoke was blue, which is apparently the bad color.", picks: [
    { say: "Buy a used one", note: "Fixes it right", do: { cash: -19000, turf: 2, then: "It starts on the first try. Two greenkeepers hug it." } },
    { say: "Fix the old one", note: "Cheaper, might not last", do: { cash: -6500, then: "New belts, new pump, same old noise. It'll do." }, or: [.35, { cash: -11000, turf: -4, then: "It dies again nine days later. You fixed it twice and the fairways still look like a hayfield." }] },
    { say: "Borrow one from a farm", note: "Free, and it shows", do: { turf: -6, rep: -1, then: "It cuts hay beautifully. Your fairways are now very short hay." } }] },
  { id: "drought", name: "It hasn't rained in a month", m: [7, 8], at: [240, -120], text: "The 9th fairway crunches when you walk on it. The forecast is a picture of the sun, laughing.", picks: [
    { say: "Truck in water", note: "Saves the grass", do: { cash: -14000, turf: 1, then: "Tank trucks at dawn for three weeks. The greens hold on." } },
    { say: "Save the greens, let the rest go", note: "Cheap, brown", do: { cash: -2500, turf: -6, joy: [-3, 5], then: "Tee shots roll forever. Golfers call it links golf and hit it 290." } },
    { say: "Wait for rain", note: "It has to rain sometime", do: { turf: -14, rep: -2, then: "It rains on day 41. By then you could strike a match on the 14th." }, or: [.3, { turf: -3, then: "It pours that Thursday. You take full credit." }] }] },
  { id: "wedding", name: "A wedding on league night", m: [6, 7, 8, 9], at: [168, -325], text: "A couple wants the clubhouse on Thursday. Thursday is league night, and has been since before the couple was born.", picks: [
    { say: "Take the wedding", note: "Good money, grumpy league", do: { cash: 9500, members: -5, joy: [-4, 4], then: "The bride is glowing. The league eats chips in the parking lot and takes names." } },
    { say: "Keep league night", note: "Loyal beats rich", do: { members: 3, joy: [3, 4], then: "The league hears about it. Someone buys you a beer, which has never happened before." } },
    { say: "Do both at once", note: "What could go wrong", do: { cash: 7000, rep: 1, then: "The league wins the bouquet toss. Best wedding anyone can remember, including the couple." }, or: [.5, { cash: -1500, rep: -3, then: "A shank lands in the cake. Nobody has admitted it yet." }] }] },
  { id: "review", name: "A one-star review", m: [5, 6, 7, 8, 9, 10], text: "\"Lost nine balls. Course should have fewer trees and less water. Hot dog was fine.\" 412 people found it helpful.", picks: [
    { say: "Answer nicely, offer a free round", note: "Takes the sting out", do: { cash: -120, rep: 1, then: "He comes back, loses seven balls and gives you four stars. Progress." } },
    { say: "Answer with a joke", note: "Could catch on", do: { rep: 3, draw: [.05, 4], then: "\"We found your balls. All nine. Different zip codes.\" It gets shared everywhere." }, or: [.4, { rep: -3, then: "He did not think it was funny. He has a lot of friends and they all have phones." }] },
    { say: "Let it go", note: "Costs nothing today", do: { rep: -1, then: "You read it eleven more times that night anyway." } }] },
  { id: "mud", name: "Mud season", m: [4], at: [88, -360], text: "The driveway has become a noun. Two cars are stuck and one of them is the tow truck.", picks: [
    { say: "Pay for gravel", note: "Dry shoes, happy people", do: { cash: -6200, joy: [3, 6], then: "Forty tons of gravel. People can find the front door again." } },
    { say: "Put down plywood", note: "It's spring, it'll pass", do: { cash: -500, joy: [-2, 4], then: "Golfers walk the plank to the pro shop. Two lose a shoe." } },
    { say: "Open late this year", note: "Saves the grass, loses the days", do: { turf: 4, draw: [-.6, 2], then: "The ground dries out. So does the cash drawer." } }] },
  { id: "tv", name: "A TV crew calls", m: [6, 7, 8, 9], text: "A morning show wants to film here on Saturday. They need the whole front nine and \"something that looks like New Hampshire.\"", when: (c) => c.rep > 45, picks: [
    { say: "Give them the front nine", note: "Lose a Saturday, gain some fame", do: { cash: -5200, rep: 4, draw: [.14, 6], then: "You get four whole minutes on TV. In the background, a member tops three in a row." } },
    { say: "They can film from a cart", note: "A little fame", do: { rep: 2, draw: [.05, 4], then: "The host falls out of the cart. It's the most watched clip of the week." } },
    { say: "Say no, we're busy", note: "Keep your Saturday", do: { cash: 900, then: "They film at a place with a waterslide instead." } }] },
  { id: "league", name: "A factory wants a league", m: [4, 5, 6], text: "Sixty people, every Tuesday at four, all summer. They want a deal and they will drink the snack bar dry.", picks: [
    { say: "Yes, at a discount", note: "Steady money, slow Tuesdays", do: { cash: 11000, draw: [.04, 16], joy: [-1.5, 16], then: "Every Tuesday sounds like a bowling alley. The register loves it." } },
    { say: "Yes, at full price", note: "They might walk", do: { cash: 16500, then: "They grumble and sign. Good for you." }, or: [.5, { rep: -1, then: "They go to the bowling alley instead." }] },
    { say: "No thanks", note: "Keep Tuesdays quiet", do: { members: 3, joy: [1, 10], then: "The regulars play in three and a half hours and tell everyone about it." } }] },
  { id: "geese", name: "Two hundred geese", m: [9, 10], at: [300, -385], text: "They've stopped at the pond on 18 on their way south. They eat grass all day. Then, well.", picks: [
    { say: "Hire a border collie", note: "The classic answer", do: { cash: -2200, turf: 1, rep: 1, then: "Her name is Biscuit. The geese leave in a day. Biscuit is now the most popular person here." } },
    { say: "Put out a plastic coyote", note: "$60 and a prayer", do: { cash: -60, turf: -3, then: "By noon a goose is sitting on it." }, or: [.3, { cash: -60, then: "It works. Nobody is more surprised than the coyote." }] },
    { say: "Wait till they go", note: "Two weeks of stepping around", do: { turf: -5, joy: [-3, 3], then: "They go. What they left takes until Halloween." } }] },
  { id: "foliage", name: "Peak leaf week", m: [10], at: [-60, -60], text: "Every hill is orange and every road is full of cars going 20. They'd all love a picture. Some of them golf.", picks: [
    { say: "Raise weekend prices for it", note: "They'll pay. Once.", do: { cash: 8200, rep: -1, then: "They pay, take 4,000 photos and hold up every group behind them." } },
    { say: "Sell cider doughnuts", note: "Everybody wins", do: { cash: 3600, rep: 1, then: "A line out the door. You will smell like cinnamon until April." } },
    { say: "Send them to the overlook", note: "Keep the course moving", do: { joy: [3, 3], then: "The golfers golf and the leaf people look at leaves. Order is restored." } }] },
  { id: "frost", name: "Frost delay", m: [4, 5, 10, 11], text: "The greens are white at 7 a.m. and 40 people want to putt on them right now.", picks: [
    { say: "Everybody waits until nine", note: "Right for the grass", do: { cash: -700, turf: 2, then: "You hand out coffee. One man says he's played in worse. He has not." } },
    { say: "Let them go", note: "They did drive an hour", do: { cash: 1100, turf: -6, then: "By noon the greens are covered in black footprints. You can tell who pronates." } }] },
  { id: "scramble", name: "The fire department scramble", m: [6, 7, 8, 9], text: "They want the course for a fundraiser. A hundred and forty-four golfers, one fire truck and a very loud raffle.", picks: [
    { say: "Give them the day free", note: "The whole town notices", do: { cash: -4200, rep: 4, members: 4, then: "They raise enough for new radios. Your driveway gets plowed first for the rest of time." } },
    { say: "Charge half", note: "Fair enough", do: { cash: 2600, rep: 1, then: "Good day. The truck's ladder gets a ball out of a pine from 1994." } },
    { say: "Full price", note: "Business is business", do: { cash: 7400, rep: -4, then: "They pay. They also mention it, politely, to everyone." } }] },
  { id: "porcupine", name: "Something's eating the signs", m: [5, 6, 7, 8, 9], at: [130, -160], text: "It's a porcupine. He likes the salt from people's hands. He has finished the 9th tee and started on a bench.", picks: [
    { say: "Metal signs, all 18 holes", note: "He hates metal", do: { cash: -5400, rep: 1, then: "They look sharp. He sniffs one and moves to the woods in a huff." } },
    { say: "Put out a salt lick", note: "$20, in the woods", do: { cash: -20, then: "He's thrilled. You are now a man with a porcupine." }, or: [.35, { cash: -1900, then: "He brings three friends. They eat the steps." }] },
    { say: "Leave it", note: "Who reads signs", do: { joy: [-3, 5], then: "Two groups play the 9th hole from the 10th tee. It goes fine, for one of them." } }] },
  { id: "raise", name: "The head greenkeeper has an offer", m: [1, 2, 3, 8, 9], at: [168, -325], text: "Another course wants her. She knows where every pipe is buried. That's not written down anywhere.", picks: [
    { say: "Give her the raise", note: "She's worth it", do: { cash: -12000, turf: 4, then: "She stays. She also finally tells you about the pipe under 14." } },
    { say: "Offer a title instead", note: "Director of Grass", do: { cash: -800, turf: 1, then: "She has it printed on a hat. It means a lot to her, it turns out." }, or: [.5, { turf: -10, then: "She laughs, shakes your hand and takes the map in her head with her." }] },
    { say: "Wish her well", note: "Save the money", do: { turf: -9, then: "The new fellow finds the pipe under 14. With a shovel." } }] },
  { id: "pro", name: "The pro has a big idea", m: [1, 2, 3, 4, 11, 12], text: "\"Night golf. Glow balls. Every Friday.\" He has already bought the balls.", picks: [
    { say: "Let's do it", note: "Costs a bit to start", do: { cash: -3500, rep: 2, draw: [.06, 12], then: "Fridays sell out. From the road it looks like aliens looking for car keys." } },
    { say: "One night only", note: "Test it", do: { cash: -400, rep: 1, then: "A good time. They find a glowing ball in the gutter in March." } },
    { say: "Return the balls", note: "Money back", do: { cash: 600, joy: [-1, 4], then: "He's quiet for a week, which is a first." } }] },
  { id: "storm", name: "A thunderstorm took down trees", m: [6, 7, 8, 9], at: [230, 40], text: "Three pines across the 10th fairway. One of them was 120 years old and, until last night, undefeated.", picks: [
    { say: "Bring in a crew today", note: "Open by lunch", do: { cash: -8600, then: "Chainsaws by seven, golf by noon. The stump gets a small plaque." } },
    { say: "Our people will do it", note: "Takes a week", do: { cash: -1800, draw: [-.18, 1], turf: -2, then: "Nine days, two chainsaws and one sore back. You do have firewood." } },
    { say: "Play around them", note: "Call it a hazard", do: { rep: -2, joy: [-4, 3], then: "Someone makes a birdie through the branches. Everyone else makes a complaint." } }] },
  { id: "bees", name: "Bees in the 4th tee box", m: [6, 7, 8], at: [-255, 108], text: "About twenty thousand. Nobody is reading the yardage.", picks: [
    { say: "Call a beekeeper", note: "Nice and calm", do: { cash: -350, rep: 1, then: "She lifts them into a box like kittens. She leaves you two jars of honey." } },
    { say: "Keep them, sell honey", note: "You need to learn about bees", do: { cash: 1800, rep: 1, then: "Fairway Honey, $12 a jar. It's mostly clover from the rough you never mow." }, or: [.4, { cash: -900, joy: [-3, 3], then: "You did not learn enough about bees." }] },
    { say: "Play it from the front tee", note: "Free", do: { joy: [-1, 4], then: "Most birdies on 4 in club history." } }] },
  { id: "pilgrim", name: "A man finds his lost ball", m: [5, 6, 7, 8, 9, 10], text: "He lost it on the 12th in 1987. He would like it known that he never took a penalty stroke. The newspaper is here.", picks: [
    { say: "Frame the ball", note: "A nice story", do: { cash: -250, rep: 2, then: "It hangs in the clubhouse. He visits it." } },
    { say: "Ask him to sign his card", note: "Rules are rules", do: { rep: 1, members: 1, then: "He signs for an 83. It was an 82 for forty years. He joins the club to fix it." } }] },
  { id: "pipe", name: "A frozen pipe burst", m: [1, 2], at: [168, -325], text: "There's a skating rink in the pro shop. It's actually pretty good ice.", picks: [
    { say: "Fix it properly", note: "New pipe, new floor", do: { cash: -13500, joy: [1, 20], then: "New floor and no more bucket. People ask if you've lost weight." } },
    { say: "Patch it", note: "Might hold", do: { cash: -3200, then: "Tape, a clamp and a stern word. It holds." }, or: [.4, { cash: -12500, rep: -1, then: "It lets go again the night of the big thaw. Now there's a pool." }] }] },
  { id: "snow", name: "Forty inches in two days", m: COLD, at: [60, -215], text: "You can see the top of the flagpole. The roof of the cart shed is making a sound.", picks: [
    { say: "Hire the big plow", note: "Roof and lot, done", do: { cash: -3400, then: "A man in a huge truck clears it all before breakfast, nods once and drives off. Nobody got his name." } },
    { say: "Everybody shovels", note: "Free, and heavy", do: { cash: -700, joy: [-1, 4], then: "Nine hours. The pro discovers muscles. Chili after." } },
    { say: "Open a sledding hill", note: "Make the best of it", do: { cash: 2800, rep: 2, then: "Two hundred kids on cafeteria trays. You sell all of the cocoa in town." }, or: [.3, { cash: -3900, rep: 1, then: "A great day, right up until the sled met the ball washer." }] }] },
  { id: "carnival", name: "The winter carnival wants the 18th", m: [2], at: [230, -400], text: "Bonfire, ski jump, a snow sculpture of a duck. They need a hill and a place to put the duck.", picks: [
    { say: "Host it", note: "The whole town on your lawn", do: { cash: 4600, turf: -2, rep: 3, then: "The duck is fourteen feet tall. It's still there in April, sort of." } },
    { say: "Lend them the parking lot", note: "Safe for the grass", do: { cash: 900, rep: 1, then: "A smaller duck. Still a good duck." } },
    { say: "Not this year", note: "Quiet weekend", do: { rep: -2, turf: 2, then: "The grass sleeps under clean snow. You can hear them having fun from here." } }] },
  { id: "simleague", name: "The simulator league is a hit", m: [12, 1, 2], has: "simbarn", text: "There's a waiting list and a fistfight's worth of trash talk. They want to play until midnight.", picks: [
    { say: "Stay open late", note: "More money, more chili", do: { cash: 7800, then: "They finish at 12:40. Somebody shoots 61 and somebody else checks the settings." } },
    { say: "Home by ten", note: "Keep the staff sane", do: { rep: 1, members: 4, then: "A calmer league. A few of them sign up for summer." } }] },
  { id: "cabinbear", name: "Something's outside cabin 3", m: [5, 6, 7, 8, 9, 10], has: "cabins", text: "The guests are from the city. They say it's breathing. They'd like a manager.", picks: [
    { say: "Go look with a flashlight", note: "You are the manager", do: { rep: 2, then: "It's a cow from up the road. You walk her home at 2 a.m. Five stars." }, or: [.35, { cash: -900, then: "It's Dave, from the dumpster. You both scream. You refund the night and keep the flashlight." }] },
    { say: "Move them to the clubhouse", note: "Give them a free night", do: { cash: -600, rep: 1, then: "They sleep on the couch and call it an adventure." } },
    { say: "Tell them it's the wind", note: "Go back to sleep", do: { rep: -2, then: "The wind eats their cooler." } }] },
  { id: "bigwedding", name: "A three-hundred-person wedding", m: [3, 4, 5, 6], has: "tent", text: "They want the tent, the 1st fairway and every chair in the county. In peak season.", picks: [
    { say: "Yes to all of it", note: "Big check, closed Saturday", do: { cash: 24000, draw: [-.12, 1], joy: [-4, 3], then: "There's confetti in the 1st fairway until the snow comes. The check clears in a day." } },
    { say: "Yes, but Sunday evening", note: "Less money, happier golfers", do: { cash: 13500, rep: 1, then: "Sunset over the 1st, everyone cries, nobody misses a tee time." } },
    { say: "Too big for us", note: "Keep it simple", do: { members: 3, then: "They get married on a boat. You hear the boat was fine." } }] },
  { id: "chef", name: "The cook quit before the dinner rush", m: [6, 7, 8, 9], has: "patio", text: "He left a note. The note says \"fish.\"", picks: [
    { say: "Hire a real chef", note: "She's not cheap", do: { cash: -9000, rep: 3, joy: [2, 20], then: "People start coming for the chowder and playing nine while they wait for a table." } },
    { say: "You cook tonight", note: "How hard can it be", do: { cash: 500, rep: 1, then: "Grilled cheese for 90. They love it." }, or: [.55, { cash: -1200, rep: -2, then: "The fire department scramble comes back, this time without the golf." }] },
    { say: "Pizza for two weeks", note: "It's round, people like it", do: { cash: -900, joy: [-1, 3], then: "Nobody complains. Nobody brags either." } }] },
  { id: "kidsday", name: "Forty kids want golf camp", m: [6, 7], text: "One week in July, every morning, all energy. Somebody has to hide the ball washers.", picks: [
    { say: "Run the camp", note: "Future golfers, loud mornings", do: { cash: 5200, rep: 2, joy: [-2, 2], then: "By Friday they can all chip. One of them beats the pro and has the scorecard laminated." } },
    { say: "Make it free for local kids", note: "Costs you, and it lasts", do: { cash: -3800, rep: 4, draw: [.05, 20], then: "All forty come back in August with a parent. The parents rent clubs." } },
    { say: "Too much noise", note: "Peace and quiet", do: { members: 2, rep: -1, then: "You enjoy a silent July. A bit too silent, if you're honest." } }] },
  { id: "pine", name: "A famous tree is dying", m: [5, 6, 7, 8, 9], at: [86, 20], text: "The big pine on the 1st. Everyone here has hit it, and everyone here loves it.", picks: [
    { say: "Save it", note: "A tree doctor, yes, really", do: { cash: -5600, rep: 2, then: "He puts his ear on the bark and nods. By fall it's greener, and hit twice as often." } },
    { say: "Take it down", note: "The hole gets easier", do: { cash: -2400, rep: -2, turf: 2, then: "People stand there with their hats off. Then they all hit driver." } },
    { say: "Turn it into benches", note: "A nice goodbye", do: { cash: -3900, rep: 1, then: "Eight benches. Each one has a plaque and a dent." } }] },
  { id: "inspector", name: "The water inspector is early", m: [5, 6, 7, 8], at: [322, -240], text: "He's standing by the pond with a clipboard and very clean boots. You own one rusty pump and no paperwork.", not: "water", picks: [
    { say: "Show him everything", note: "Be honest", do: { cash: -2800, then: "A small fine and a long list. He shakes your hand, which he apparently never does." } },
    { say: "Offer him lunch first", note: "He looks hungry", do: { cash: -40, then: "Two hot dogs and a story about his father's tractor. He'll be back next year." }, or: [.4, { cash: -5600, then: "He writes down the hot dog. That's on the list now too." }] }] },
  { id: "oldclubs", name: "Forty sets of clubs in the attic", m: [11, 12, 1, 2, 3], at: [168, -325], text: "Wood heads, leather grips and one putter that might be a fireplace tool.", picks: [
    { say: "Sell them", note: "Collectors like old things", do: { cash: 4800, then: "A man drives up from two states away and pays cash for the fireplace tool." } },
    { say: "Hickory day", note: "Everyone plays the old clubs", do: { cash: 1100, rep: 3, then: "Knickers, moustaches and the highest scores of the year. They want it every year now." } },
    { say: "Give them to kids", note: "It's what they're for", do: { rep: 2, members: 2, then: "A nine-year-old makes a putt with the fireplace tool." } }] },
  { id: "pace", name: "Five-hour rounds", m: [6, 7, 8], when: (c) => (c.last?.full ?? 0) > .72, text: "Saturday took five hours and ten minutes. Somebody finished a book on the 13th tee.", picks: [
    { say: "Space out the tee times", note: "Fewer golfers, happier ones", do: { cash: -3600, joy: [6, 12], then: "Four hours flat. People don't know what to do with the rest of the day." } },
    { say: "Put a ranger in a cart", note: "He's friendly, mostly", do: { cash: -2100, joy: [3, 10], then: "He says \"how we doing, folks\" in a way that makes people jog." } },
    { say: "It's a nice day out", note: "Keep every dollar", do: { rep: -3, joy: [-4, 6], then: "They agree it's a nice day. They've now seen all of it." } }] },
  { id: "cartrace", name: "Somebody's racing the carts", m: [6, 7, 8, 9], at: [128, -294], text: "There's a stopwatch in the cart barn and a chalkboard with times on it. The record is the 74-year-old from the men's group.", picks: [
    { say: "Shut it down", note: "Before someone gets hurt", do: { joy: [-2, 4], then: "You keep the chalkboard. You tell yourself it's evidence." } },
    { say: "Make it a charity race", note: "Helmets on", do: { cash: 3400, rep: 2, then: "The 74-year-old defends his title. He takes the inside line past the ball washer." }, or: [.3, { cash: -4800, rep: 1, then: "Two carts in the pond. Both drivers say they'd do it again." }] },
    { say: "Put a limiter on the carts", note: "Eleven miles an hour, for all", do: { cash: -1500, then: "Safe and slow. Somebody draws a sad face on the board." } }] },
  { id: "ace", name: "Two aces in one day", m: SEASON, at: [452, 302], text: "Same hole, an hour apart. By custom they each buy the bar a drink. There's a tour bus in the lot.", picks: [
    { say: "The house pays", note: "People will talk", do: { cash: -2300, rep: 3, joy: [2, 4], then: "One hundred and six drinks. You are briefly the most popular person in Sullivan County." } },
    { say: "They buy, that's the rule", note: "Good night at the bar", do: { cash: 1900, then: "One of them asks if it counts when nobody saw it. It does now." } }] },
  { id: "beaver", name: "Beavers built a dam", m: [4, 5, 9, 10, 11], at: [560, 90], text: "It's very good work. It has also turned the 12th into a lake.", picks: [
    { say: "Put in a drain pipe", note: "Everyone stays", do: { cash: -4400, turf: 1, rep: 1, then: "The water drops. The beavers don't notice, or are too proud to say." } },
    { say: "Pull the dam apart", note: "It's only sticks", do: { cash: -900, turf: -2, then: "They rebuild it in one night. It's nicer." }, or: [.4, { cash: -900, then: "They take the hint and move upstream." }] },
    { say: "Make it a par 3 for now", note: "Free", do: { joy: [-3, 5], then: "A lovely 140 yards over water that wasn't there on Monday." } }] },
  { id: "buyer", name: "Someone wants to buy the back field", m: [11, 12, 1, 2], text: "A man in a very nice coat would like to put up storage units. He keeps calling it \"the dirt.\"", picks: [
    { say: "Rent him a corner for a year", note: "Money for doing nothing", do: { cash: 15000, rep: -4, then: "Forty orange doors, right in the view from the 3rd. The check is on time, at least." } },
    { say: "No, it's a golf course", note: "Felt good to say", do: { rep: 1, members: 3, then: "It gets around. Two people you don't know shake your hand at the gas station." } }] },
  { id: "flu", name: "Half the staff is out sick", m: [6, 7, 8, 9, 10], text: "It went around at the cookout. The only people left are you, the pro and a teenager named after a month.", picks: [
    { say: "Pay for temps", note: "Keeps things moving", do: { cash: -4800, then: "They don't know a wedge from a doorstop, but they're nice and on time." } },
    { say: "Everybody does everything", note: "Long week", do: { joy: [-5, 2], turf: -2, then: "You mow at five, cook at noon and lock up at nine. The teenager is now assistant manager." } }] },
  // ---------- year 4 and later: a bigger place has bigger problems ----------
  { id: "barnsad", name: "Three Barns is on the radio", m: [4, 5, 6, 7, 8, 9], when: LATER, text: "\"Why pay Newport prices? We've got three barns.\" It plays every eleven minutes. You know all the words now.", picks: [
    { say: "Run your own ad", note: "Fight fire with jingles", do: { cash: -18000, draw: [.08, 8], then: "Yours has a banjo. By Friday the whole town is humming it and nobody can stop." } },
    { say: "Match their price for a month", note: "Costs you, wins people over", do: { cash: -26000, members: 9, joy: [4, 5], then: "People came for the price and noticed the greens. Nine of them signed up on the way out." } },
    { say: "Send them a fourth barn", note: "It's a kit, in a box", do: { cash: -2900, rep: 4, then: "They laugh, you laugh, the newspaper laughs. Everybody wants to play the course with the sense of humor." }, or: [.4, { cash: -2900, rep: -2, then: "They build it. It's a very nice barn. The new ad says four." }] }] },
  { id: "chefsteal", name: "Cold Porch wants your cook", m: [3, 4, 5, 9, 10, 11], when: LATER, has: "patio", text: "They offered her more money and a hat with her name on it. She's told you because she's polite.", picks: [
    { say: "Beat the offer", note: "Money and a taller hat", do: { cash: -32000, joy: [3, 20], then: "She stays. She makes a lobster roll so good that a grown man sits down on the floor." } },
    { say: "Promote the dishwasher", note: "He says he's been watching", do: { cash: -2000, joy: [-4, 8], then: "He was watching the dishes. Lunch is brown for two months." }, or: [.45, { cash: -2000, rep: 4, then: "He was watching very closely. His chowder wins a ribbon at the fair." }] },
    { say: "Short menu, no cook", note: "Hot dogs are a menu", do: { cash: 14000, rep: -4, then: "You save a salary. People eat at Cold Porch, where the food got better." } }] },
  { id: "bigraise", name: "Everybody would like a raise", m: [1, 2, 3, 4], when: LATER, text: "There are a lot of people working here now, and they've made a chart. You hate to say it, but it's a good chart.", picks: [
    { say: "Raises all around", note: "It's a lot. They earned it.", do: { cash: -68000, joy: [4, 36], rep: 1, then: "Somebody cries. Somebody else re-paints the cart barn without being asked. Best season of service you've ever had." } },
    { say: "A bonus and a cookout", note: "Half measures, full plates", do: { cash: -29000, joy: [1, 12], then: "Good ribs. They're happy until about July, and then the chart comes back out." } },
    { say: "Maybe next year", note: "Keep the money", do: { rep: -3, joy: [-4, 16], then: "They say they understand. The coffee gets weaker. The smiles do too." } }] },
  { id: "chopper", name: "A guest wants to land a helicopter", m: [6, 7, 8, 9, 10], at: [-7, 207], when: LATER, has: "lodge", text: "He'd like to skip the traffic. There is no traffic. He'd still like to skip it.", picks: [
    { say: "Land on the 1st fairway", note: "He'll pay for the grass", do: { cash: 21000, turf: -5, joy: [-3, 2], then: "It takes off three hats and a toupee. You return two of the hats." } },
    { say: "Use the hayfield", note: "Plenty of room. And hay.", do: { cash: 9000, rep: 1, then: "Smooth as anything. The cows next door stand up, look, and lie back down." }, or: [.4, { cash: -7000, rep: 1, then: "It had just been cut. There's hay in the trees, in the soup and in the next town." }] },
    { say: "Send the old pickup for him", note: "It has one working window", do: { rep: 2, then: "He loves it. He asks the driver about wood stoves for forty minutes and tips him a hundred." } }] },
  { id: "roof", name: "The clubhouse roof", m: [3, 4, 5, 10, 11], at: [168, -325], when: LATER, text: "The roofer came down the ladder very slowly and took his hat off. That's never good.", picks: [
    { say: "A new metal roof", note: "Done for fifty years", do: { cash: -82000, rep: 2, then: "It's green and it's perfect. When it rains, people stop talking and just listen." } },
    { say: "Patch the bad parts", note: "Which parts are good?", do: { cash: -24000, then: "He finds the three worst spots. It holds, and he looks as surprised as you." }, or: [.45, { cash: -98000, rep: -1, then: "It holds until the members' dinner. Then it's the members' pool party." }] },
    { say: "Buy more buckets", note: "Cheap, and a bit musical", do: { cash: -200, joy: [-5, 20], then: "Eleven buckets. The pro can play a song on them. It's not enough." } }] },
  { id: "maples", name: "Four hundred maple trees", m: [2, 3], at: [-60, -60], when: LATER, text: "It turns out you own them. A man with a tractor and a sticky beard would like to talk about it.", picks: [
    { say: "Build a sugar house", note: "Syrup with your name on it", do: { cash: -34000, rep: 3, draw: [.05, 14], then: "Every scorecard comes with a tiny jug. People drive up just for the jug, then stay and lose balls." } },
    { say: "Rent him the trees", note: "He does all the work", do: { cash: 9500, then: "He pays in cash and syrup. The cash is also a little sticky." } },
    { say: "Free pancakes for the town", note: "Costs batter, makes friends", do: { cash: -6000, rep: 2, members: 5, then: "Six hundred people, nine hundred pancakes. You shake so many hands that you can't let go of the last one." } }] },
  { id: "movie", name: "A movie needs a fancy golf course", m: [5, 6, 9, 10], when: LATER, text: "It's about a golfer who is also a vet. They need your front nine for two weeks. They keep asking if the hills can move.", picks: [
    { say: "Give them two weeks", note: "Great money, no front nine", do: { cash: 92000, draw: [-.4, 2], turf: -4, then: "The star can't hit it past the forward tees. The dog in it is a scratch golfer." } },
    { say: "Evenings only", note: "Less money, everybody plays", do: { cash: 34000, joy: [-3, 4], then: "They light up the 9th like a ball game. Two groups finish at ten o'clock and ask to do it again." } },
    { say: "No, we're a golf course", note: "The members cheer", do: { members: 6, joy: [2, 6], then: "They film it on a golf course in another country and call it New Hampshire. There's a palm tree." } }] },
  { id: "townmeeting", name: "You're on the town meeting list", m: [3], when: LATER, text: "Article 14, right after the new plow: should the golf resort pay more for the road it's wearing out?", picks: [
    { say: "Pay for the road", note: "Everybody drives on it", do: { cash: -56000, rep: 5, members: 4, then: "You get a round of applause and a folding chair with your name on it. Nobody gets the chair." } },
    { say: "Stand up and speak", note: "You have five minutes", do: { rep: 1, then: "You're brief and you're funny and it's voted down. Then they argue about the plow until midnight." }, or: [.5, { cash: -62000, then: "You speak for eleven minutes. The man after you says four words and wins." }] },
    { say: "Send a lawyer", note: "He owns a tie", do: { cash: -19000, rep: -4, then: "He wins. In a room full of boots, he was the only shoes." } }] },
  { id: "magazine", name: "A magazine is coming to rate you", m: [6, 7, 8, 9], when: (c) => LATER(c) && c.rep > 70, text: "She rates the best courses in New England. She won't say which day. She will say that she hates slow greens and dry muffins.", picks: [
    { say: "Polish everything", note: "Extra crew, fresh muffins", do: { cash: -44000, turf: 4, rep: 2, then: "Every blade combed, every muffin moist. She writes two pages and one of them is about a muffin." } },
    { say: "Just be ourselves", note: "Brave", do: { rep: 5, then: "A greenkeeper helps her find her ball and tells her about his knees. She calls it the most honest course in America." }, or: [.5, { rep: -5, then: "She came on cart-race day." }] },
    { say: "Say we're not a contest", note: "Skip it", do: { members: 4, then: "She rates Cold Porch. Your members frame the letter you sent." } }] },
  { id: "buses", name: "Nine tour buses in one morning", m: [9, 10], at: [66, -228], when: LATER, text: "They're here for the leaves, the lunch and the bathrooms, in no order you can predict.", picks: [
    { say: "Feed them all", note: "All hands on the grill", do: { cash: 27000, joy: [-5, 3], then: "Four hundred sandwiches. A lady from bus six is now in charge of your kitchen, and it's running better." } },
    { say: "Half-price nine holes for anyone", note: "Turn leaf people into golfers", do: { cash: -8000, draw: [.06, 6], rep: 1, then: "Sixty of them try it. One hits a maple, looks up and says it's the best view of it all day." } },
    { say: "Send them to Mud Boot Links", note: "Be a good neighbor, sort of", do: { cash: -300, joy: [2, 3], then: "A quiet morning. You do feel a little bad about it. Mud Boot has one bathroom." } }] },
  { id: "seats", name: "Everyone wants a seat on 18", m: [6, 7, 8, 9], at: [215, -365], when: LATER, has: "stadium", text: "It's the club championship and the stands are full. Both finalists are over seventy and neither one has looked up yet.", picks: [
    { say: "Sell tickets", note: "It's a show", do: { cash: 31000, rep: -1, then: "Sold out. The winning putt is four feet long and takes eleven minutes." } },
    { say: "Free for the whole town", note: "Lemonade too", do: { cash: -9000, rep: 4, then: "Two thousand people stand up for a man named Walt. Walt asks if something's wrong." } },
    { say: "Send the crowd home", note: "Let them play in peace", do: { members: 5, joy: [1, 4], then: "It's so quiet that you can hear both knees. They thank you with a pie." } }] },
];
export const happening = (id: string) => EVENTS.find((e) => e.id === id);
