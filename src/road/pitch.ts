// The words for your company's gear. Kept apart so they only load with Road to the Tour.
import type { Lean } from "./brands";
import type { Make } from "./firm";

/** The ad when it comes out, and what the testers say, for each way you can build it. */
export const PITCH: Record<Make, Record<Lean, [string, string]>> = {
  driver: { L: ["Five months of winter went into this.", "Long, and a little wild off the toe."], E: ["Long enough. Straight enough.", "Nobody complained. One of them smiled."], C: ["It goes where you look.", "Dead straight. They wanted ten more yards."] },
  ball: { L: ["It doesn't want to come down.", "It flies. It also rolls off the back of the green."], E: ["One ball for every shot.", "Good at everything. They lost three of them."], C: ["It stops when you tell it to.", "It bites on every wedge. A little short off the tee."] },
  putter: { L: ["Even your bad ones look good.", "Hard to miss with. They couldn't feel much."], E: ["Made for the four-footer.", "Steady. They kept saying the word steady."], C: ["You'll feel every inch.", "Soft as butter. You can feel your mistakes, too."] },
  wedges: { L: ["It gets there.", "One club longer than they expected, every time."], E: ["Bunkers are just sand.", "They got out of the bunker. All of them. First try."], C: ["Dirty work, clean contact.", "It spins so much one came back to them."] },
};
/** How the slider reads for each product. */
export const ENDS = (k: Make): [string, string] => k === "putter" ? ["More forgiving", "More feel"] : ["More distance", "More control"];
