// Two-man scramble: your partner hits from the same spot after every shot you hit, and the team plays the better ball.
import { simulate, expStrokes, dist, PUTT_CAP, PUTT_DM, type BallState, type Club, type Pt, type ShotResult, type Wind } from "./engine/engine";
import { bagToClubs } from "./engine/save";
import { bagFromDriver } from "./bag";
import { autoSetup, lieForShot, puttTarget, type HoleCtx, type Setup } from "./game";
import { GUESTS } from "./invitational";

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** Bag estimated from the listed handicap: better players hit it further. */
export function mateBag(i: number): Club[] { const p = GUESTS[i]; return bagToClubs(bagFromDriver(p.women ? clamp(235 - 4 * p.hcp, 150, 255) : clamp(275 - 4 * p.hcp, 185, 310))); }
export function mateShot(i: number, h: HoleCtx, ball: BallState, wind: Wind): { r: ShotResult; s: Setup } {
  const clubs = mateBag(i), s = autoSetup(h, ball, clubs, wind, "Pro"), c = clubs[s.clubIdx], k = clamp(1.05 + .07 * GUESTS[i].hcp, .6, 2.8);
  const putt = c.id === "P", aim: Pt = putt ? puttTarget(ball, s, h.cup) : s.aim;
  return { s, r: simulate(h.g, ball.pos, lieForShot(ball), c, s.power, aim, wind, h.cup, "Straight", { pm: 1, ang: 0, dm: putt ? PUTT_DM.Pro * clamp(1.1 + .04 * GUESTS[i].hcp, .8, 2) : k, cap: putt ? PUTT_CAP.Pro : undefined }) };
}
/** Expected strokes still to come, counting the penalty: lower is the ball to play. */
export const worth = (r: ShotResult, cup: Pt): number => r.holed ? -1 : expStrokes(r.lie, dist(r.final, cup)) + r.penalty;
