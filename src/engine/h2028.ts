// Horizon 2028: eleven holes get bunkers modeled on famous ones, shaped to Newport's own greens and fairways.
// The old sand they replace is filled in first, so nothing ever sits on top of anything else. Rings after the first are grass islands.
import { hug, place, pot, smooth } from "./shapes";
type P = [number, number]; type Ring = P[];
export interface Work28 { like: string; at: string; note: string; gone?: P[]; b: (green: Ring) => Ring[][]; }
/** 2027: small jobs a club could do in one season. 2028 and 2030 keep all of them. `tee` is [set, yards], minus = shorter. */
export const WORK27: Record<number, { note: string; tee?: [number, number][]; gone?: P[]; b?: (green: Ring) => Ring[] }> = {
  1: { note: "Gold tee 30 yards forward. Both greenside bunkers are rebuilt against the green, so a near miss finds sand instead of bouncing past it.", tee: [[2, -30]], gone: [[21, 509], [-17, 496]], b: (g) => [hug(g, 196, 244, 2.6, 7, 2, 2), hug(g, -46, 8, 2.6, 6.5, 2, 1)] },
  5: { note: "Gold tee 28 yards forward.", tee: [[2, -28]] },
  6: { note: "The left bunker sat 9 yards from the green. It is rebuilt against the edge.", gone: [[-23, 366]], b: (g) => [hug(g, 206, 250, 2.6, 7, 2, 3)] },
  8: { note: "White tee 18 yards forward, so more players can go for the green.", tee: [[1, -18]] },
  10: { note: "Gold tee 30 yards forward. Two bunkers on the far right are filled in: they only caught shots that were already lost.", tee: [[2, -30]], gone: [[31, 220], [29, 236]] },
  14: { note: "Gold tee 22 yards forward.", tee: [[2, -22]] },
  17: { note: "Gold tee 26 yards forward.", tee: [[2, -26]] },
  18: { note: "Gold tee 25 yards forward.", tee: [[2, -25]] },
};
const pew = (y: number, w = 5): Ring => smooth([[-w, y - 1.3], [0, y - 1.7], [w, y - 1.4], [w + 1, y], [w, y + 1.4], [0, y + 1.7], [-w, y + 1.4], [-w - 1, y]], 3);
export const WORK28: Record<number, Work28> = {
  1: { like: "The glacier cross bunker", at: "Bethpage Black, 4th hole", note: "One long diagonal to carry on the second shot. The right side stays open.",
    b: () => [[smooth(place([[-31, -3], [-24, 4], [-14, 3], [-6, 8], [4, 6], [13, 9], [24, 7], [31, 2], [27, -4], [17, -5], [9, -3], [1, -7], [-9, -5], [-18, -9], [-27, -8]], [-7, 393], 33, .78))]] },
  4: { like: "The Coffin and its neighbors", at: "The Postage Stamp, Royal Troon, 8th hole", note: "The green had no sand at all. Now a long, narrow bunker runs down the left and two deep ones wait on the right.",
    b: (g) => [[hug(g, 148, 226, 2.4, 6, 1, 2)], [hug(g, -44, -6, 2.4, 6.5, 2, 1)], [hug(g, 10, 44, 2.4, 6, 2, 3)]] },
  6: { like: "The big sprawling bunker", at: "Augusta National, 10th hole", note: "MacKenzie's showpiece sits 45 yards short of the green, so a weak approach finds it and a good one never sees it.",
    b: () => [[smooth(place([[-13, -4], [-16, 1], [-13, 6], [-8, 7], [-5, 10.5], [1, 10], [4, 7], [10, 8.5], [15, 5], [14, 0], [10, -2.5], [9, -7], [3, -8.5], [-1, -5.5], [-6, -8.5], [-11, -7.5]], [-12, 326], 8))]] },
  8: { like: "The wraparound", at: "Riviera, 10th hole", note: "Five old bunkers become three that wrap the green. Drive it from the right or lay back: the left side is now the wrong side.", gone: [[-23, 261], [-15, 240], [-1, 234]],
    b: (g) => [[hug(g, 176, 262, 2.6, 8, 3, 2)], [hug(g, 72, 140, 2.8, 6.5, 2, 1)], [hug(g, -8, 40, 2.8, 6.5, 2, 4)]] },
  10: { like: "The Church Pews", at: "Oakmont, 3rd and 4th holes", note: "Four scattered bunkers become one, with rows of grass running across it. It sits outside the fairway, right where a push lands.", gone: [[31, 220], [29, 236], [10, 218], [3, 228]],
    b: () => [[smooth([[8, 203], [14, 200], [21, 203], [23, 215], [21.5, 230], [23, 246], [20, 259], [13, 262], [7, 257], [6, 243], [7.5, 229], [6, 215]]), ...[209.5, 218.5, 227.5, 236.5, 245.5, 253.5].map((y) => place(pew(y), [14.4, 0]))]] },
  11: { like: "The Redan", at: "North Berwick, 15th hole", note: "A deep bunker follows the whole front-left edge. Land it right and let the ground feed it across.",
    b: (g) => [[hug(g, 222, 286, 2.2, 7.6, 1, 3)]] },
  12: { like: "The Spectacles", at: "Carnoustie, 14th hole", note: "A matching pair 60 yards short of the green, with a way past on the right.",
    b: () => [[smooth(place([[-5, 0], [-3.4, 3.4], [.5, 4], [4.4, 2.6], [4.8, -1], [2, -3.6], [-2.6, -3.4]], [-1, 331], 6))], [smooth(place([[-4.8, -1], [-4.4, 2.6], [-.5, 4], [3.4, 3.4], [5, 0], [2.6, -3.4], [-2, -3.6]], [10.5, 332], -4))]] },
  14: { like: "The Principal's Nose", at: "St Andrews Old Course, 16th hole", note: "Three pots in the middle of the fairway. Pick a side off the tee.",
    b: () => [[pot([10, 243], 3.3, 1)], [pot([5.4, 250.5], 2.7, 2)], [pot([14.4, 250.8], 2.7, 3)]] },
  16: { like: "The Short", at: "National Golf Links, 6th hole", note: "Two old bunkers become four that ring the green. There's one way in along the ground, front right.", gone: [[-11, 190], [14, 169]],
    b: (g) => [[hug(g, -30, 34, 2.4, 6.5, 2, 1)], [hug(g, 56, 128, 2.4, 6, 3, 2)], [hug(g, 150, 210, 2.4, 6.5, 2, 3)], [hug(g, 230, 292, 2.4, 6, 2, 5)]] },
  17: { like: "The Road Hole bunker", at: "St Andrews Old Course, 17th hole", note: "A small, deep pot right against the front-left edge. Same hole number as the real one.", gone: [[-15, 417]],
    b: (g) => [[hug(g, 210, 243, 1.2, 7.6, 1, 4)], [hug(g, 122, 166, 2.8, 6, 2, 2)]] },
  18: { like: "Hell's Half Acre", at: "Pine Valley, 7th hole", note: "A wild stretch of sand and grass islands at the end of the first fairway. Clear it and the river in one, or lay up short of both.",
    b: () => [[smooth([[-88, 301.5], [-84, 308.5], [-79, 312.5], [-73, 318.5], [-64, 317.5], [-56, 321.5], [-48, 319.5], [-41, 322.5], [-36, 318.5], [-36, 311.5], [-42, 307.5], [-48, 307.5], [-56, 304.5], [-64, 305.5], [-71, 303.5], [-77, 304.5], [-80, 299.5]]), smooth(place([[-4, 0], [0, 2.2], [4.4, .5], [2, -2]], [-72, 311], 12)), smooth(place([[-3.4, 0], [-.4, 2.4], [3.6, .8], [1.6, -2.2]], [-58, 312.1], -14)), smooth(place([[-4.2, 0], [.4, 2.1], [4, 0], [.6, -2.1]], [-44.5, 314.5], 15))]] },
};
