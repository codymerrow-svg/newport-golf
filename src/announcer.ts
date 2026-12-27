// Text play-by-play. Short lines built from what actually happened, so the call is never wrong about the shot. The person in
// the booth changes from shot to shot: a polished pro, somebody's lovely aunt, or a heckler who should not have been hired.
import type { Lie } from "./engine/engine";

export interface Call { tee: boolean; putt: boolean; holed: boolean; gimme: boolean; picked: boolean; score: number; par: number; lie: Lie; penalty: number; ob: boolean; toCupFt: number; total: number; clipped: boolean; last: boolean; roundToPar: number; at?: string; }
type Lines = { pro: string[]; nice: string[]; mean: string[] };
const say = (r: () => number, x: Lines): string => { const v = r(), t = v < .3 ? x.pro : v < .5 ? x.nice : x.mean; return t[Math.floor(r() * t.length)]; };
const forWhat = (d: number) => d <= -3 ? "albatross" : d === -2 ? "eagle" : d === -1 ? "birdie" : d === 0 ? "par" : d === 1 ? "bogey" : "";
const fmt = (n: number) => n === 0 ? "even par" : n > 0 ? `${n} over` : `${-n} under`;
const feet = (ft: number) => ft < 1.5 ? "a tap-in" : `${Math.round(ft)} feet`;

// The big booth arrives after the first screen. Until then, or offline without it, the lines below do all the talking.
let booth: ((c: Call) => string) | null = null, loading = false;
export function warmBooth() {
  if (booth || loading) return; loading = true;
  import("./booth").then((m) => { let mem: Storage | undefined; try { mem = window.localStorage; } catch { /* optional */ } booth = m.createBooth(Math.random, mem); }).catch(() => { loading = false; });
}

export function callShot(c: Call, r: () => number = Math.random): string {
  // One call in four stays with the lines below, which quote yards and feet. So does the last putt of a round, which gives the score.
  if (booth && r === Math.random && !(c.last && c.holed) && r() < .75) { const s = booth(c); if (s) return s; }
  const d = c.score - c.par;
  if (c.holed) {
    if (c.picked) return say(r, { pro: ["The player will pick up there and move to the next tee.", "That ball goes in the pocket."], nice: ["Pick it up, honey. The next one's a fresh start.", "No shame in it. On we go."], mean: ["Mercy rule. For us, not you.", "Pick it up. We have dinner plans.", "Ten? I ran out of fingers.", "Somebody call the group behind and apologize."] });
    if (c.score === 1) return `IT'S IN! A hole in one at ${c.at ?? "Newport"}! ` + say(r, { pro: ["Simply extraordinary.", "You will not see a better golf shot today."], nice: ["I'm crying. Are you crying? I'm crying!", "Oh, I am so proud of you!"], mean: ["Dumb luck. Drinks are on you.", "Even a broken clock, folks.", "Great, now we'll hear about this forever."] });
    const end = c.last ? ` That's the round, ${fmt(c.roundToPar)}.` : "";
    if (!c.putt && !c.gimme) return say(r, { pro: ["From off the green, and it drops.", "Holed from off the putting surface. Superb."], nice: ["It went in! You didn't even need the putter!", "What a lovely surprise!"], mean: ["You meant to do that? Sure you did.", "Put the putter back before you ruin it.", "The hole got in the way."] }) + end;
    return (d <= -2 ? say(r, { pro: ["Eagle. A magnificent hole of golf.", "That's an eagle, and it was never in doubt."], nice: ["An eagle! Somebody hug this person!", "Oh, well done you!"], mean: ["An eagle? From you? Check the card.", "Who are you and what did you do with the hacker from the last hole?"] })
      : d === -1 ? say(r, { pro: ["Birdie. Right in the middle.", "Down it goes for birdie.", "A well-earned birdie."], nice: ["Birdie! You're having such a good day.", "That's a birdie! I knew you had it."], mean: ["Birdie. Don't get used to it.", "A birdie. The odds caught up eventually.", "Relax, it's one birdie. Your mother isn't watching.", "Fine. That was good. I hated saying it."] })
      : d === 0 ? say(r, { pro: ["In for par.", "A solid par.", "Par, and no harm done."], nice: ["Par is wonderful. Good for you.", "Nice and steady. I like it."], mean: ["Par. Try to contain your excitement.", "Congratulations on doing the minimum.", "Par. Thrilling stuff. I nearly woke up."] })
      : d === 1 ? say(r, { pro: ["A bogey there.", "One dropped on that hole."], nice: ["Just a bogey. You'll get it back.", "Shake it off, you're fine."], mean: ["Bogey. There's the golfer we know.", "Bogey. Shocking absolutely nobody.", "You had one job. You needed one fewer shot."] })
      : say(r, { pro: ["A big number there.", "That one will sting on the card."], nice: ["Every great round has one of those.", "It's only a game, sweetheart."], mean: ["I've seen better golf at a windmill.", "That hole should press charges.", "We'll be leaving that out of the highlights. And the broadcast.", "Have you thought about bowling?"] })) + end;
  }
  if (c.penalty) return c.ob ? say(r, { pro: ["That is out of bounds.", "Over the white stakes. That's a penalty."], nice: ["Oh dear, that one went visiting.", "Out of bounds, but what a nice high shot!"], mean: ["Out of bounds. New zip code, same swing.", "That ball just left the area code to get away from you.", "Fore! And sorry about your windshield."] })
    : say(r, { pro: ["That has found the water.", "In the water, and that will cost a stroke."], nice: ["Splash! The fish say hello.", "It happens to everyone, dear."], mean: ["Splash. The pond thanks you for your donation.", "Water. You know you're supposed to go over it, right?", "Another one for the turtles.", "I'd say nice shot, but I was raised not to lie."] });
  if (c.clipped) return say(r, { pro: ["That caught a branch.", "The trees knock that one down."], nice: ["Poor tree! Poor you!", "Just a little leaf trouble."], mean: ["Timber! The tree was there the whole time, genius.", "Trees are ninety percent air. You found the other ten.", "The tree is fine. Your ego, less so."] });
  const next = forWhat(d + 1);
  if (c.putt) return c.toCupFt < 1.5 ? say(r, { pro: ["Just by the edge. A tap-in remains.", "Very close indeed."], nice: ["Ooh, so close! Just a baby one left.", "What a lovely roll!"], mean: ["Missed it. My grandmother makes that, and she's asleep.", "So close. Still counts as a stroke, though.", "The hole's right there. RIGHT there."] })
    : c.toCupFt > 6 ? say(r, { pro: ["Still work to do,", "Not the pace the player wanted,"], nice: ["Good try! You've got the next one,", "Now you know the speed,"], mean: ["What was that? A putt or a chip?", "Did you hit that with a shovel?", "Three-putt watch is on,"] }) + ` ${feet(c.toCupFt)} left.`
    : `That leaves ${feet(c.toCupFt)}${next ? ` for ${next}` : ""}.` + say(r, { pro: [""], nice: [" You've got this."], mean: [" Try not to throw up.", " No pressure. Everyone's staring.", ""] });
  if (c.lie === "green") return (c.toCupFt < 6 ? say(r, { pro: ["A superb approach.", "That is tight."], nice: ["Oh, that's beautiful!", "Look at that! Right next to it!"], mean: ["Wow. Who hit that for you?", "Stuffed it. Now go miss the putt like always.", "Take a picture. You won't see that again."] })
    : c.toCupFt < 20 ? say(r, { pro: ["A good look from there.", "Nicely onto the putting surface."], nice: ["Lovely! You're on the dance floor.", "Nicely done!"], mean: ["You're on. Even a blind squirrel, etc.", "On the green. I had money on the bunker."] })
    : say(r, { pro: ["On the green, with a long one to come.", "It's on, with some work left."], nice: ["You're on! That's what counts.", "Safe and sound on the green."], mean: ["It's on the green the way Nebraska is near the ocean.", "On the green. Pack a lunch for that putt."] })) + (next ? ` ${feet(c.toCupFt)} for ${next}.` : "");
  if (c.lie === "sand") return say(r, { pro: ["Into the sand.", "That has found the bunker."], nice: ["A little beach day! You'll be fine.", "Sand's not so bad."], mean: ["Bunker. Hope you brought a towel and some shame.", "Sand. Big, yellow, impossible to miss. And you didn't.", "Build a castle while you're in there."] });
  if (c.lie === "trees") return say(r, { pro: ["That's into the trees.", "Off line, and in the woods."], nice: ["A nature walk! Lovely.", "You'll find a way out, I just know it."], mean: ["In the woods. Say hi to the squirrels.", "Trees. Leave some bread crumbs.", "Nobody's looking for that one but you."] });
  if (c.lie === "fringe") return say(r, { pro: ["Just off the putting surface.", "Settles on the fringe."], nice: ["Oh, almost! Just off the edge.", "That'll do nicely."], mean: ["Fringe. The participation trophy of greens.", "So close to being good."] });
  if (c.lie === "fairway") return c.tee ? (c.total >= 260 ? say(r, { pro: [`Crushed. ${Math.round(c.total)} yards and in the short grass.`, `A tremendous drive of ${Math.round(c.total)} yards.`], nice: [`My goodness, ${Math.round(c.total)} yards!`, `${Math.round(c.total)} yards! Look at you go!`], mean: [`${Math.round(c.total)} yards. All that gym time and no short game.`, `${Math.round(c.total)} yards. Now go chunk the wedge.`] })
    : say(r, { pro: ["Split the fairway.", "Safely in the short grass."], nice: ["Right down the middle, lovely.", "Perfect. Just perfect."], mean: ["A fairway! Alert the media.", "Fairway. Must have been aiming at the trees.", "Straight. Short, but straight. We'll allow it."] }))
    : say(r, { pro: ["Back in position.", "A good spot from there."], nice: ["That's better! Good thinking.", "Nicely placed."], mean: ["Back in play. The bar is on the floor, and you cleared it.", "The fairway. You remember those."] });
  if (c.lie === "rough" || c.lie === "tall") return c.tee ? say(r, { pro: ["That has missed the fairway.", "Settles down in the rough."], nice: ["Just a touch off line. No trouble at all.", "You can play from there easily."], mean: ["Missed the fairway. It's only thirty yards wide, no rush.", "Rough. Describes the lie and the swing."] })
    : say(r, { pro: ["Comes up in the rough.", "In the longer grass there."], nice: ["Not quite, but you're getting closer.", "Keep your chin up!"], mean: ["Rough. Did you close your eyes?", "I've seen better swings on a playground."] });
  return "";
}
export function callHole(n: number, par: number, yards: number, played: number, toPar: number, left: number, r: () => number = Math.random): string {
  const so = fmt(toPar)[0].toUpperCase() + fmt(toPar).slice(1);
  return `Hole ${n}, par ${par}, ${yards} yards.` + (left === 1 && played > 0 ? ` Last one to play, ${fmt(toPar)}.` : played > 0 ? ` ${so} so far.` + say(r, { pro: [""], nice: ["", " You're doing great."], mean: toPar > played ? [" Yikes.", " We've all seen the card.", ""] : ["", " Don't get cocky."] })
    : say(r, { pro: [" Here we go."], nice: [" Have fun out there!", " Here we go."], mean: [" Try to hit the ball.", " Lower your expectations.", " Here we go. Again."] }));
}
