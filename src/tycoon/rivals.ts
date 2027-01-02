// The other golf courses around here. All made up. From year 3 they want the same golfers you do, and they notice what you're up to.
import type { Club } from "./rules";

export type Plan = "still" | "fix" | "cut" | "ads";
/** `fee` is their weekend price, `left` how many months they stick with the plan. */
export interface Rival { id: string; rep: number; fee: number; plan: Plan; left: number; }
/** `top` is as good as they can get, `ask` how proud their prices are. */
export const CLUBS: { id: string; name: string; rep: number; top: number; ask: number }[] = [
  { id: "porch", name: "Cold Porch Country Club", rep: 62, top: 92, ask: 1.12 },
  { id: "barns", name: "Three Barns Golf Club", rep: 46, top: 76, ask: .98 },
  { id: "boot", name: "Mud Boot Links", rep: 24, top: 44, ask: .9 },
];
export const PLANS: Record<Plan, string> = { still: "Taking it easy", fix: "Fixing up the course", cut: "Just cut their prices", ads: "All over the radio" };
export const FROM = 104, rivalFee = (rep: number, ask: number) => Math.round(1.58 * (28.5 + .23 * rep) * ask);
export const rivals0 = (): Rival[] => CLUBS.map((k) => ({ id: k.id, rep: k.rep, fee: rivalFee(k.rep, k.ask), plan: "still", left: 1 }));
/** The ones still open and not yours. */
export const around = (c: Club) => c.week < FROM ? [] : c.rivals.filter((r) => !(r.id === "boot" && c.built.buyout));
/** How hard one of them pulls, where 1 is as hard as you do. `steep` is your weekend price next to what it's worth. */
export const pullOf = (c: Club, r: Rival, steep: number) => Math.exp(.03 * (r.rep - c.rep) - 1.3 * (r.fee / rivalFee(r.rep, 1) - 1) + 1.1 * Math.max(-.35, Math.min(1, steep - 1))) * (r.plan === "ads" ? 1.3 : 1);
/** Your part of the golfers around here, 0 to 1. */
export const share = (c: Club, steep: number) => 1 / (1 + around(c).reduce((a, r) => a + pullOf(c, r, steep), 0));
/** What's left of your crowd once they've had their pick. It creeps in over year 3 and bites by year 5. */
export const fight = (c: Club, steep: number) => c.week < FROM ? 1 : 1 - Math.min(1, (c.week - FROM) / 156) ** 1.5 * .25 * (1 - share(c, steep));
/** Once a month they look around and decide what to do. */
export function plot(c: Club, steep: number, roll: () => number): Rival[] {
  const win = share(c, steep) > .4; return c.rivals.map((r0) => { const k = CLUBS.find((q) => q.id === r0.id)!, r = { ...r0 }, x = roll(), y = roll(); if (--r.left <= 0) { r.left = 2 + Math.floor(y * 4); const cheap = c.fee[1] < r.fee * .85; r.plan = cheap && x < .5 ? "cut" : win ? x < .42 ? "fix" : x < .64 ? "cut" : x < .84 ? "ads" : "still" : x < .28 ? "fix" : x < .36 ? "cut" : x < .48 ? "ads" : "still"; }
    r.rep = Math.max(k.rep * .8, Math.min(k.top, r.rep + (r.plan === "fix" ? (k.top - r.rep) * .1 : -.35))); const want = rivalFee(r.rep, k.ask) * (r.plan === "cut" ? .8 : 1); r.fee = Math.round(r.fee + Math.sign(want - r.fee) * Math.min(Math.abs(want - r.fee), r.plan === "cut" ? 9 : 4)); return r; });
}
