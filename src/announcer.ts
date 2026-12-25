// Text play-by-play. Short lines built from what actually happened, so the call is never wrong about the shot.
import type { Lie } from "./engine/engine";

export interface Call { tee: boolean; putt: boolean; holed: boolean; gimme: boolean; picked: boolean; score: number; par: number; lie: Lie; penalty: number; ob: boolean; toCupFt: number; total: number; clipped: boolean; last: boolean; roundToPar: number; at?: string; }
const say = (r: () => number, xs: string[]) => xs[Math.floor(r() * xs.length)];
const forWhat = (d: number) => d <= -3 ? "albatross" : d === -2 ? "eagle" : d === -1 ? "birdie" : d === 0 ? "par" : d === 1 ? "bogey" : "";
const fmt = (n: number) => n === 0 ? "even par" : n > 0 ? `${n} over` : `${-n} under`;
const feet = (ft: number) => ft < 1.5 ? "a tap-in" : `${Math.round(ft)} feet`;

export function callShot(c: Call, r: () => number = Math.random): string {
  const d = c.score - c.par;
  if (c.holed) {
    if (c.picked) return say(r, ["And that one goes in the pocket. On we go.", "Enough of that hole. Next tee, please."]);
    if (c.score === 1) return `IT'S IN! A hole in one at ${c.at ?? "Newport"}!`;
    const end = c.last ? ` That's the round, ${fmt(c.roundToPar)}.` : "";
    if (!c.putt && !c.gimme) return say(r, ["From off the green, and it drops!", "No putter needed. It's in!"]) + end;
    return (d <= -2 ? say(r, ["Eagle! That will move the needle.", "An eagle! Listen to that clubhouse deck."]) : d === -1 ? say(r, ["Birdie! Right in the middle.", "Down it goes for birdie.", "That's a birdie, and it never looked like missing."])
      : d === 0 ? say(r, ["In for par.", "Par, and no harm done.", "Steady stuff. That's a par."]) : d === 1 ? say(r, ["A bogey there.", "One dropped on that hole."]) : say(r, ["That hole won't make the highlights.", "Finally in. A big number there."])) + end;
  }
  if (c.penalty) return c.ob ? say(r, ["That's over the line. Out of bounds.", "White stakes. That one's gone."]) : say(r, ["Splash. That's wet.", "Oh no, it's found the water."]);
  if (c.clipped) return say(r, ["Timber! It caught a branch.", "The trees knock that one down."]);
  const next = forWhat(d + 1);
  if (c.putt) return c.toCupFt < 1.5 ? say(r, ["So close. Just the tap-in left.", "It shaved the edge."]) : c.toCupFt > 6 ? `Still work to do, with ${feet(c.toCupFt)} left.` : `That leaves ${feet(c.toCupFt)}${next ? ` for ${next}` : ""}.`;
  if (c.lie === "green") return (c.toCupFt < 6 ? say(r, ["Oh, what a shot!", "Stuck it in there!", "That is tight."]) : c.toCupFt < 20 ? say(r, ["That's a look.", "Nicely done, on the dance floor."]) : say(r, ["On the green, with a long one to come.", "It's on, but there's a way to go."])) + (next ? ` ${feet(c.toCupFt)} for ${next}.` : "");
  if (c.lie === "sand") return say(r, ["Into the sand.", "The bunker grabs it."]);
  if (c.lie === "trees") return say(r, ["That's in the woods.", "Off into the trees. This could get interesting."]);
  if (c.lie === "fringe") return say(r, ["Just off the putting surface.", "Settles on the fringe."]);
  if (c.lie === "fairway") return c.tee ? (c.total >= 260 ? say(r, [`Crushed! ${Math.round(c.total)} yards and in the short grass.`, `That's a rocket. ${Math.round(c.total)} yards.`]) : say(r, ["Split the fairway.", "Safely in the short stuff.", "That'll play."])) : say(r, ["Back in position.", "Good spot from there."]);
  if (c.lie === "rough") return c.tee ? say(r, ["It's missed the fairway.", "Settles down in the rough."]) : say(r, ["Comes up in the rough.", "Not quite. It's in the longer grass."]);
  return "";
}
export function callHole(n: number, par: number, yards: number, played: number, toPar: number, left: number): string {
  return `Hole ${n}, par ${par}, ${yards} yards.` + (left === 1 && played > 0 ? ` Last one to play, ${fmt(toPar)}.` : played > 0 ? ` ${fmt(toPar)[0].toUpperCase() + fmt(toPar).slice(1)} so far.` : " Here we go.");
}
