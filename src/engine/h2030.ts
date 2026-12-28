// Horizon 2030: Newport after a believable $1 million makeover. Same land, same routing, same river.
// Everything is placed in a hole's own yards: x is left/right of the tee-to-green line, y is yards up from the tee.
type P = [number, number]; export type Oval = [number, number, number, number, number?]; // x, y, half-width, half-length, turn in degrees
export interface Plan {
  note: string;        // one line for the before/after page
  b?: Oval[];          // bunkers, new or rebuilt
  gone?: P[];          // old bunkers filled in or replaced (the nearest one to each spot)
  tall?: Oval[];       // tall golden fescue
  green?: number;      // rebuilt or widened green, times today's size
  tee?: [number, number][]; // new tees: which set (0 Blue, 1 White, 2 Gold), yards added (minus = shorter)
  wall?: P[][]; rock?: [number, number, number][]; maple?: P[]; clear?: [number, number, number][]; // clear: trees taken out in a circle
}
export const PLAN: Record<number, Plan> = {
  1: { note: "Two fairway bunkers for the second shot, and golden grass down both sides.", b: [[34, 318, 7, 5], [-27, 452, 6, 5]], tall: [[42, 440, 9, 42], [-40, 395, 8, 45], [32, 235, 8, 32]], tee: [[2, -30]] },
  2: { note: "A bunker guards the short way home. Tall grass covers the carry off the tee.", b: [[-62.5, 255, 6, 7], [16, 310, 5, 7]], tall: [[-86, 205, 8, 35], [8, 85, 34, 24], [-12, 210, 9, 30]] },
  3: { note: "Cut the corner and you now have to clear sand and tall grass.", b: [[74, 214, 6, 8]], tall: [[52, 222, 14, 16]] },
  4: { note: "A brand-new, bigger green, a stone wall to carry and golden grass all around.", b: [[-22, 196, 5, 12], [4, 176, 8.5, 5]], tall: [[-46, 158, 17, 46], [42, 120, 17, 50]], green: 1.24, wall: [[[-92, 66], [-55, 76], [-20, 79], [22, 74], [50, 77]]], rock: [[27, 222, 3.4], [33, 211, 2.6], [25, 233, 2]] },
  5: { note: "New sand on the right of the green, tall grass around the bend and a shorter Gold tee.", b: [[25, 358, 5, 7]], tall: [[132, 214, 8, 40], [-12, 318, 7, 24]], tee: [[2, -28]] },
  6: { note: "Golden grass down both sides, and a longer Blue tee.", b: [[21, 384, 5, 9], [-15, 386, 5, 8]], tall: [[24, 262, 9, 52], [-40, 305, 7, 34]], tee: [[0, 14]] },
  7: { note: "Sand on the left, golden grass short.", b: [[-17, 154, 5, 9]], tall: [[24, 98, 8, 26], [0, 72, 16, 12]] },
  8: { note: "Tall grass frames the short par four so the smart line is easy to see.", tall: [[3, 158, 11, 36], [74, 158, 9, 34]], tee: [[1, -18]] },
  9: { note: "One bunker at the green, and grass between 9 and the next fairway.", b: [[18, 366, 5, 7]], tall: [[-19, 216, 8, 46], [-22, 316, 7, 26]] },
  10: { note: "A cross bunker makes you think on the second shot.", b: [[-20, 285, 6, 5], [-16, 462, 5, 7]], tall: [[12, 272, 7, 24], [-46, 262, 9, 34]], tee: [[2, -30]] },
  11: { note: "Golden grass waits long and right.", b: [[-5, 163, 6, 5]], tall: [[24, 194, 8, 12]] },
  12: { note: "The green gets a front bunker. Tall grass runs along the water.", b: [[14, 374, 5, 8]], tall: [[31, 178, 8, 40], [-20, 158, 7, 32]], tee: [[0, 12]] },
  13: { note: "A covered bridge over the river, a wider green and maples along the cart path.", b: [[20, 372, 6, 7], [-32, 350, 5, 7]], tall: [[-54, 290, 8, 36], [14, 322, 8, 32]], green: 1.18, rock: [[10, 292, 2.4], [15, 284, 1.8]], maple: [[-46, 384], [-50, 366], [-52, 402], [38, 396], [44, 380]] },
  14: { note: "One new bunker for the approach and golden grass down the right.", b: [[26, 371, 5, 8]], tall: [[52, 318, 9, 48], [-12, 235, 7, 28]], tee: [[2, -22]] },
  15: { note: "The approach has to miss new sand on the right.", b: [[13, 318, 5, 8]], tall: [[-100, 172, 9, 32], [-26, 172, 7, 22]] },
  16: { note: "Golden grass on both sides of the walk in, and a longer Blue tee.", tall: [[14, 112, 8, 16], [-9, 104, 7, 16]], tee: [[0, 10]] },
  17: { note: "One more bunker short right of the green, golden grass and a shorter Gold tee.", b: [[18, 402, 5, 9], [30, 352, 6, 7]], tall: [[24, 268, 8, 38], [88, 268, 7, 36]], tee: [[2, -26]] },
  18: { note: "A brand-new, bigger green with deep bunkers close on both sides.", b: [[-19, 490, 5, 11], [20, 490, 5, 11], [7, 453, 5, 6]], gone: [[-18, 492], [18, 494]], tall: [[-33, 262, 7, 20], [30, 208, 7, 20]], tee: [[2, -25]], green: 1.24, wall: [[[24, 520], [44, 526], [64, 520]]], maple: [[-40, 510], [-46, 494], [36, 508]] },
};
/** Where the money goes. */
export const BUDGET: [string, number][] = [["45 bunkers rebuilt or added", 430], ["New greens on 4 and 18", 180], ["10 new tees", 130], ["Covered bridge for carts on 13", 110], ["Maples planted, some trees cleared", 35], ["Tall golden grass", 35], ["Stone walls and boulders", 25], ["River and pond banks", 20], ["Extra for surprises", 35]];
